# Minimal QR Code encoder (byte mode, version 2, ECC level M) for the System.Drawing OG generator.
# No external dependencies. Part 1 of 2: Galois field tables and Reed-Solomon error correction.

function Get-QrGfTables {
  $exp = New-Object int[] 512
  $log = New-Object int[] 256
  $x = 1
  for ($i = 0; $i -lt 255; $i++) {
    $exp[$i] = $x
    $log[$x] = $i
    $x = $x -shl 1
    if ($x -band 0x100) { $x = $x -bxor 0x11D }
  }
  for ($i = 255; $i -lt 512; $i++) { $exp[$i] = $exp[$i - 255] }
  return @{ Exp = $exp; Log = $log }
}

function Get-QrGfMul([int]$a, [int]$b, $gf) {
  if ($a -eq 0 -or $b -eq 0) { return 0 }
  return $gf.Exp[$gf.Log[$a] + $gf.Log[$b]]
}

function Get-QrRsEcc([int[]]$data, [int]$eccCount, $gf) {
  # Generator polynomial in descending order: product of (x + a^i), i = 0..eccCount-1
  $gen = @(1)
  for ($i = 0; $i -lt $eccCount; $i++) {
    $next = New-Object int[] ($gen.Count + 1)
    for ($j = 0; $j -lt $gen.Count; $j++) {
      $next[$j] = $next[$j] -bxor $gen[$j]
      $next[$j + 1] = $next[$j + 1] -bxor (Get-QrGfMul $gen[$j] $gf.Exp[$i] $gf)
    }
    $gen = $next
  }
  $rem = New-Object int[] $eccCount
  foreach ($byte in $data) {
    $factor = $byte -bxor $rem[0]
    for ($k = 0; $k -lt $eccCount - 1; $k++) { $rem[$k] = $rem[$k + 1] }
    $rem[$eccCount - 1] = 0
    for ($k = 0; $k -lt $eccCount; $k++) {
      $rem[$k] = $rem[$k] -bxor (Get-QrGfMul $gen[$k + 1] $factor $gf)
    }
  }
  return ,$rem
}


# Part 2 of 2: data codewords, function patterns and zig-zag data placement (version 2, 25x25).

function New-QrCodewords([string]$text) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
  $bits = New-Object System.Collections.Generic.List[int]
  $add = { param($value, $count) for ($b = $count - 1; $b -ge 0; $b--) { $bits.Add(($value -shr $b) -band 1) } }
  & $add 4 4
  & $add $bytes.Length 8
  foreach ($byte in $bytes) { & $add $byte 8 }
  $capacityBits = 28 * 8
  for ($t = 0; $t -lt 4 -and $bits.Count -lt $capacityBits; $t++) { $bits.Add(0) }
  while ($bits.Count % 8 -ne 0) { $bits.Add(0) }
  $codewords = New-Object System.Collections.Generic.List[int]
  for ($i = 0; $i -lt $bits.Count; $i += 8) {
    $value = 0
    for ($j = 0; $j -lt 8; $j++) { $value = ($value -shl 1) -bor $bits[$i + $j] }
    $codewords.Add($value)
  }
  $pad = 0xEC
  while ($codewords.Count -lt 28) { $codewords.Add($pad); $pad = if ($pad -eq 0xEC) { 0x11 } else { 0xEC } }
  return ,$codewords.ToArray()
}

function New-QrFunctionMatrix {
  $size = 25
  $modules = New-Object 'bool[,]' $size, $size
  $isFunction = New-Object 'bool[,]' $size, $size
  $setFn = { param($x, $y, $dark) $modules[$y, $x] = $dark; $isFunction[$y, $x] = $true }
  $drawFinder = {
    param($cx, $cy)
    for ($dy = -4; $dy -le 4; $dy++) {
      for ($dx = -4; $dx -le 4; $dx++) {
        $x = $cx + $dx; $y = $cy + $dy
        if ($x -lt 0 -or $y -lt 0 -or $x -ge $size -or $y -ge $size) { continue }
        $dist = [math]::Max([math]::Abs($dx), [math]::Abs($dy))
        & $setFn $x $y ($dist -ne 2 -and $dist -ne 4)
      }
    }
  }
  & $drawFinder 3 3
  & $drawFinder ($size - 4) 3
  & $drawFinder 3 ($size - 4)
  for ($i = 8; $i -lt $size - 8; $i++) {
    & $setFn $i 6 ($i % 2 -eq 0)
    & $setFn 6 $i ($i % 2 -eq 0)
  }
  for ($dy = -2; $dy -le 2; $dy++) {
    for ($dx = -2; $dx -le 2; $dx++) {
      $dist = [math]::Max([math]::Abs($dx), [math]::Abs($dy))
      & $setFn (18 + $dx) (18 + $dy) ($dist -ne 1)
    }
  }
  # Reserve format information areas (filled later)
  for ($i = 0; $i -lt 9; $i++) {
    if ($i -ne 6) { $isFunction[8, $i] = $true; $isFunction[$i, 8] = $true }
  }
  for ($i = 0; $i -lt 8; $i++) {
    $isFunction[8, ($size - 1 - $i)] = $true
    $isFunction[($size - 1 - $i), 8] = $true
  }
  $modules[($size - 8), 8] = $true
  $isFunction[($size - 8), 8] = $true
  return @{ Modules = $modules; IsFunction = $isFunction; Size = $size }
}

function Set-QrDataModules($grid, [int[]]$codewords) {
  $size = $grid.Size
  $bitIndex = 0
  $total = $codewords.Count * 8
  $upward = $true
  for ($right = $size - 1; $right -ge 1; $right -= 2) {
    if ($right -eq 6) { $right = 5 }
    for ($vert = 0; $vert -lt $size; $vert++) {
      for ($j = 0; $j -lt 2; $j++) {
        $x = $right - $j
        $y = if ($upward) { $size - 1 - $vert } else { $vert }
        if ($grid.IsFunction[$y, $x]) { continue }
        $dark = $false
        if ($bitIndex -lt $total) {
          $byte = $codewords[[math]::Floor($bitIndex / 8)]
          $dark = (($byte -shr (7 - ($bitIndex % 8))) -band 1) -eq 1
        }
        $grid.Modules[$y, $x] = $dark
        $bitIndex++
      }
    }
    $upward = -not $upward
  }
}

function Set-QrFormatBits($grid) {
  # ECC level M = 00, mask 0 => 5-bit data 00000, BCH-coded, XOR 0x5412.
  $data = 0
  $v = $data -shl 10
  for ($i = 14; $i -ge 10; $i--) {
    if ((($v -shr $i) -band 1) -eq 1) { $v = $v -bxor (0x537 -shl ($i - 10)) }
  }
  $bits = (($data -shl 10) -bor ($v -band 0x3FF)) -bxor 0x5412
  $size = $grid.Size
  $get = { param($i) (($bits -shr $i) -band 1) -eq 1 }
  # Bits 0-7 around top-left and mirrored placement per ISO 18004
  # Copy 1 (top-left): bit i at (x, y) in ISO 18004 order
  $copy1 = @(@(8,0),@(8,1),@(8,2),@(8,3),@(8,4),@(8,5),@(8,7),@(8,8),@(7,8),@(5,8),@(4,8),@(3,8),@(2,8),@(1,8),@(0,8))
  # Copy 2 (split between bottom-left and top-right)
  for ($i = 0; $i -lt 15; $i++) {
    $dark = & $get $i
    $x1 = $copy1[$i][0]; $y1 = $copy1[$i][1]
    $grid.Modules[$y1, $x1] = $dark
    if ($i -lt 8) {
      $grid.Modules[8, ($size - 1 - $i)] = $dark
    } else {
      $grid.Modules[($size - 15 + $i), 8] = $dark
    }
  }
  $grid.Modules[($size - 8), 8] = $true
}

function Set-QrMaskZero($grid) {
  for ($y = 0; $y -lt $grid.Size; $y++) {
    for ($x = 0; $x -lt $grid.Size; $x++) {
      if (-not $grid.IsFunction[$y, $x] -and ((($x + $y) % 2) -eq 0)) {
        $grid.Modules[$y, $x] = -not $grid.Modules[$y, $x]
      }
    }
  }
}

function New-QrMatrix([string]$text) {
  $gf = Get-QrGfTables
  $data = New-QrCodewords $text
  $ecc = Get-QrRsEcc $data 16 $gf
  $all = @($data) + @($ecc)
  $grid = New-QrFunctionMatrix
  Set-QrDataModules $grid $all
  Set-QrMaskZero $grid
  Set-QrFormatBits $grid
  return ,$grid.Modules
}
