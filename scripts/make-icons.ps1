$ErrorActionPreference = 'Stop'
# Generates the PWA icons from the UnslopText brand mark (circular "U").
# Brand mark (see the favicon in src/template.html): white disc, dark ring, dark U stroke.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root 'icons'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

function New-BrandIcon([int]$size, [string]$path) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
  $ink = [System.Drawing.Color]::FromArgb(255, 0x17, 0x17, 0x17)
  $scale = $size / 32.0
  $ringWidth = [float](2.0 * $scale)
  $inset = [float](1.0 * $scale)
  $disc = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
  $g.FillEllipse($disc, $inset, $inset, $size - 2 * $inset, $size - 2 * $inset)
  $pen = New-Object System.Drawing.Pen ($ink, $ringWidth)
  $g.DrawEllipse($pen, $inset, $inset, $size - 2 * $inset, $size - 2 * $inset)
  $uPen = New-Object System.Drawing.Pen ($ink, [float](2.4 * $scale))
  $uPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $uPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $left = 10 * $scale; $right = 22 * $scale; $top = 10 * $scale; $bottomY = 17 * $scale
  $radius = ($right - $left) / 2
  $g.DrawLine($uPen, [float]$left, [float]$top, [float]$left, [float]$bottomY)
  $g.DrawLine($uPen, [float]$right, [float]$top, [float]$right, [float]$bottomY)
  $g.DrawArc($uPen, [float]$left, [float]($bottomY - $radius), [float]($right - $left), [float](2 * $radius), 0, 180)
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $uPen.Dispose(); $pen.Dispose(); $disc.Dispose(); $g.Dispose(); $bmp.Dispose()
}

New-BrandIcon 192 (Join-Path $dir 'icon-192.png')
New-BrandIcon 512 (Join-Path $dir 'icon-512.png')
"icons written to $dir"
