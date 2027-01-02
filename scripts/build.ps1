$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'src'
$enc = New-Object Text.UTF8Encoding($false)
$sha = [System.Security.Cryptography.SHA256]::Create()

function Read-Lf([string]$path) {
  ([IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)) -replace "`r`n?", "`n"
}

function Get-CspHash([string]$text) {
  $normalized = $text -replace "`r`n?", "`n"
  'sha256-' + [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($normalized)))
}

# 1. Assemble the single-file index.html from src/
$template = Read-Lf (Join-Path $src 'template.html')
$styles = (Read-Lf (Join-Path $src 'styles.css')).TrimEnd("`n")
$engine = (Read-Lf (Join-Path $src 'engine.js')).TrimEnd("`n")
$dictText = (@('en', 'de', 'es', 'ru') | ForEach-Object {
  (Read-Lf (Join-Path $src "dictionaries\$_.js")).TrimEnd("`n")
}) -join "`n"

$engine = $engine.Replace('      /*@@DICTIONARIES@@*/', $dictText)
if ($engine.Contains('@@')) { throw 'Unresolved placeholder in engine.js' }
$html = $template.Replace('@@STYLE@@', $styles).Replace('@@SCRIPT@@', $engine)
if ($html.Contains('@@')) { throw 'Unresolved placeholder in template.html' }
$indexPath = Join-Path $root 'index.html'
[IO.File]::WriteAllText($indexPath, ($html -replace "`n", "`r`n"), $enc)

# 2. Recalculate LF-normalized CSP hashes from the compiled index.html
if ([regex]::Matches($html, '<style>').Count -ne 1 -or [regex]::Matches($html, '<script>').Count -ne 1) {
  throw 'Expected exactly one plain <style> and one plain <script> block'
}
$styleHash = Get-CspHash ([regex]::Match($html, '<style>([\s\S]*?)</style>').Groups[1].Value)
$scriptHash = Get-CspHash ([regex]::Match($html, '<script>([\s\S]*?)</script>').Groups[1].Value)
$ldJsonHash = Get-CspHash ([regex]::Match($html, '<script type="application/ld\+json">([\s\S]*?)</script>').Groups[1].Value)

$csp = "default-src 'none'; script-src '$ldJsonHash' '$scriptHash'; style-src '$styleHash'; font-src data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; manifest-src 'self'; worker-src 'self'"
$headers = "/*`n  Content-Security-Policy: $csp`n  X-Content-Type-Options: nosniff`n  X-Frame-Options: DENY`n  Referrer-Policy: no-referrer`n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`n  Strict-Transport-Security: max-age=31536000`n  Cache-Control: public, max-age=0, must-revalidate`n"
[IO.File]::WriteAllText((Join-Path $root '_headers'), $headers, $enc)
"index.html written ($((Get-Item $indexPath).Length) bytes)"
"style=$styleHash"
"script=$scriptHash"
"ld-json=$ldJsonHash"

# 3. Package dist/unsloptext-v1.4.0.zip (same layout and checks as the v1.3.3 release script)
$version = '1.4.1'
$dist = Join-Path $root 'dist'
$names = @('index.html', 'robots.txt', 'sitemap.xml', '_headers', 'og-image.png', 'manifest.json', 'sw.js', 'icons/icon-192.png', 'icons/icon-512.png')
New-Item -ItemType Directory -Force -Path $dist | Out-Null
foreach ($n in $names) {
  $target = Join-Path $dist ($n -replace '/', '\')
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
  Copy-Item -LiteralPath (Join-Path $root ($n -replace '/', '\')) -Destination $target -Force
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = Join-Path $dist "unsloptext-v$version.zip"
if (Test-Path -LiteralPath $zip) { throw "Refusing to overwrite existing archive: $zip" }
$fs = [IO.File]::Open($zip, [IO.FileMode]::CreateNew)
$arc = New-Object IO.Compression.ZipArchive($fs, [IO.Compression.ZipArchiveMode]::Create)
foreach ($n in $names) {
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($arc, (Join-Path $root ($n -replace '/', '\')), $n, [IO.Compression.CompressionLevel]::Optimal)
}
$arc.Dispose(); $fs.Dispose()
$reader = [IO.Compression.ZipFile]::OpenRead($zip)
$entries = @($reader.Entries | ForEach-Object { $_.FullName })
$reader.Dispose()
if (($entries -join ',') -ne ($names -join ',')) { throw "Unexpected ZIP entries: $($entries -join ', ')" }
$zipHash = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLower()
[IO.File]::WriteAllText((Join-Path $dist "unsloptext-v$version.sha256"), "$zipHash  unsloptext-v$version.zip`n", $enc)
"ZIP written: $zip"
"ZIP SHA256: $zipHash"
exit 0

