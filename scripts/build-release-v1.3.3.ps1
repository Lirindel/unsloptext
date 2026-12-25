$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = '1.3.3'
$dist = Join-Path $root 'dist'
$names = @('index.html', 'robots.txt', 'sitemap.xml', '_headers', 'og-image.png')
$sha = [System.Security.Cryptography.SHA256]::Create()

function Get-CspHash([string]$text) {
  $normalized = $text -replace "`r`n?", "`n"
  'sha256-' + [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($normalized)))
}

$html = [IO.File]::ReadAllText((Join-Path $root 'index.html'), [Text.Encoding]::UTF8)
if ([regex]::Matches($html, '<style>').Count -ne 1 -or [regex]::Matches($html, '<script>').Count -ne 1) {
  throw 'Expected exactly one plain <style> and one plain <script> block'
}

$styleHash = Get-CspHash ([regex]::Match($html, '<style>([\s\S]*?)</style>').Groups[1].Value)
$scriptHash = Get-CspHash ([regex]::Match($html, '<script>([\s\S]*?)</script>').Groups[1].Value)
$ldJsonHash = Get-CspHash ([regex]::Match($html, '<script type="application/ld\+json">([\s\S]*?)</script>').Groups[1].Value)

$csp = "default-src 'none'; script-src '$ldJsonHash' '$scriptHash'; style-src '$styleHash'; font-src data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'"
$headers = "/*`n  Content-Security-Policy: $csp`n  X-Content-Type-Options: nosniff`n  X-Frame-Options: DENY`n  Referrer-Policy: no-referrer`n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`n  Strict-Transport-Security: max-age=31536000`n  Cache-Control: public, max-age=0, must-revalidate`n"
[IO.File]::WriteAllText((Join-Path $root '_headers'), $headers, (New-Object Text.UTF8Encoding($false)))

$written = [IO.File]::ReadAllText((Join-Path $root '_headers'))
foreach ($h in @($styleHash, $scriptHash, $ldJsonHash)) {
  if (-not $written.Contains($h)) { throw "CSP hash missing from _headers: $h" }
}
"CSP hashes verified in _headers: style=$styleHash script=$scriptHash ld-json=$ldJsonHash"

New-Item -ItemType Directory -Force -Path $dist | Out-Null
foreach ($n in $names) { Copy-Item -LiteralPath (Join-Path $root $n) -Destination (Join-Path $dist $n) -Force }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = Join-Path $dist "unsloptext-v$version.zip"
if (Test-Path -LiteralPath $zip) { throw "Refusing to overwrite existing archive: $zip" }
$fs = [IO.File]::Open($zip, [IO.FileMode]::CreateNew)
$arc = New-Object IO.Compression.ZipArchive($fs, [IO.Compression.ZipArchiveMode]::Create)
foreach ($n in $names) {
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc, (Join-Path $root $n), $n, [IO.Compression.CompressionLevel]::Optimal)
}
$arc.Dispose(); $fs.Dispose()

$reader = [IO.Compression.ZipFile]::OpenRead($zip)
$entries = @($reader.Entries | ForEach-Object { $_.FullName })
$reader.Dispose()
if (($entries -join ',') -ne ($names -join ',')) { throw "Unexpected ZIP entries: $($entries -join ', ')" }
"ZIP ENTRIES: $($entries -join ', ')"

$zipHash = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash
"ZIP SHA256: $zipHash"
[IO.File]::WriteAllText((Join-Path $dist "unsloptext-v$version.sha256"), "$($zipHash.ToLower())  unsloptext-v$version.zip`n", (New-Object Text.UTF8Encoding($false)))

foreach ($n in $names) {
  $same = (Get-FileHash -LiteralPath (Join-Path $root $n)).Hash -eq (Get-FileHash -LiteralPath (Join-Path $dist $n)).Hash
  "DIST $n identical=$same"
  if (-not $same) { throw "dist copy differs: $n" }
}
