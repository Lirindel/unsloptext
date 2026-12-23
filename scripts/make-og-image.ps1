param(
  [string]$OutputPath = (Join-Path (Split-Path -Parent $PSScriptRoot) 'og-image.png')
)
# Generates the 1200x630 Open Graph / Twitter card with System.Drawing (no dependencies).
Add-Type -AssemblyName System.Drawing

function Get-Color([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }

function New-RoundRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

$width = 1200
$height = 630
$bitmap = New-Object System.Drawing.Bitmap $width, $height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graphics.Clear((Get-Color '#FAF9F6'))

# Card with subtle border
$cardPath = New-RoundRectPath 40 40 1120 550 24
$cardFill = New-Object System.Drawing.SolidBrush (Get-Color '#FFFFFF')
$graphics.FillPath($cardFill, $cardPath)
$cardPen = New-Object System.Drawing.Pen (Get-Color '#DEDFDB'), 2
$graphics.DrawPath($cardPen, $cardPath)

# Brand mark: docs/unsloptext-logo.svg (64 unit viewBox) scaled to 208 px at origin (76, 211)
$scale = 3.25
$originX = 76
$originY = 211
function Get-Point([float]$x, [float]$y) { New-Object System.Drawing.PointF ([float]($originX + $x * $scale)), ([float]($originY + $y * $scale)) }
$markPen = New-Object System.Drawing.Pen (Get-Color '#18181B'), (4 * $scale)
$markPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$markPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$markPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$circleFill = New-Object System.Drawing.SolidBrush (Get-Color '#FFFFFF')
$circleCenter = Get-Point 32 32
$circleRadius = 27 * $scale
$graphics.FillEllipse($circleFill, $circleCenter.X - $circleRadius, $circleCenter.Y - $circleRadius, $circleRadius * 2, $circleRadius * 2)
$graphics.DrawEllipse($markPen, $circleCenter.X - $circleRadius, $circleCenter.Y - $circleRadius, $circleRadius * 2, $circleRadius * 2)
$uPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$uPath.StartFigure()
$uPath.AddLine((Get-Point 20 19), (Get-Point 20 34))
$uPath.AddBezier((Get-Point 20 34), (Get-Point 20 42), (Get-Point 24.5 46), (Get-Point 32 46))
$uPath.AddBezier((Get-Point 32 46), (Get-Point 39.5 46), (Get-Point 44 42), (Get-Point 44 34))
$uPath.AddLine((Get-Point 44 34), (Get-Point 44 19))
$graphics.DrawPath($markPen, $uPath)

# Headline and subtitle
$textBrush = New-Object System.Drawing.SolidBrush (Get-Color '#18181B')
$headlineFont = New-Object System.Drawing.Font 'Segoe UI', 84, ([System.Drawing.FontStyle]::Bold), ([System.Drawing.GraphicsUnit]::Pixel)
$subtitleFont = New-Object System.Drawing.Font 'Segoe UI', 36, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$pillFont = New-Object System.Drawing.Font 'Segoe UI', 28, ([System.Drawing.FontStyle]::Regular), ([System.Drawing.GraphicsUnit]::Pixel)
$graphics.DrawString('UnslopText', $headlineFont, $textBrush, 330, 178)
$graphics.DrawString('Local-first cleanup for copied AI text', $subtitleFont, $textBrush, 334, 290)

# Pills
$pillFill = New-Object System.Drawing.SolidBrush (Get-Color '#F0F0ED')
$pillPen = New-Object System.Drawing.Pen (Get-Color '#B9BCB7'), 2
$arrow = [string][char]0x2192
$pillLabels = @("Slop: High $arrow Clean", '100% In-Browser')
$pillX = 334
$pillY = 384
$pillHeight = 60
foreach ($label in $pillLabels) {
  $size = $graphics.MeasureString($label, $pillFont)
  $pillWidth = [math]::Ceiling($size.Width) + 48
  $pill = New-RoundRectPath $pillX $pillY $pillWidth $pillHeight ($pillHeight / 2)
  $graphics.FillPath($pillFill, $pill)
  $graphics.DrawPath($pillPen, $pill)
  $graphics.DrawString($label, $pillFont, $textBrush, $pillX + 24, $pillY + (($pillHeight - $size.Height) / 2))
  $pillX += $pillWidth + 20
}

# QR code for https://unsloptext.com: 6 px modules, 4-module quiet zone (25 + 8 = 33 modules = 198 px), right side of card
. (Join-Path $PSScriptRoot 'qr-matrix.ps1')
$qrMatrix = New-QrMatrix 'https://unsloptext.com'
$qrModule = 6
$qrQuiet = 4
$qrSize = ($qrMatrix.GetLength(0) + 2 * $qrQuiet) * $qrModule
# Right-aligned inside the card, clear of the subtitle and the second pill (text ends near x=930)
$qrX = 1143 - $qrSize
# Vertically centered on the brand mark axis (circle center y = originY + 32 * scale = 315)
$markCenterY = $originY + 32 * $scale
$qrY = [math]::Round($markCenterY - $qrSize / 2)
$qrDark = New-Object System.Drawing.SolidBrush (Get-Color '#18181B')
$qrLight = New-Object System.Drawing.SolidBrush (Get-Color '#FFFFFF')
$graphics.FillRectangle($qrLight, $qrX, $qrY, $qrSize, $qrSize)
for ($row = 0; $row -lt $qrMatrix.GetLength(0); $row++) {
  for ($col = 0; $col -lt $qrMatrix.GetLength(1); $col++) {
    if ($qrMatrix[$row, $col]) {
      $px = $qrX + ($col + $qrQuiet) * $qrModule
      $py = $qrY + ($row + $qrQuiet) * $qrModule
      $graphics.FillRectangle($qrDark, $px, $py, $qrModule, $qrModule)
    }
  }
}

$bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose()
$bitmap.Dispose()
Write-Output "Wrote $OutputPath"
