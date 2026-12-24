# SGC Command · tools/img-palette.ps1 — dominante Farbpalette + Maße aus Bilddateien
# Nutzung: powershell -ExecutionPolicy Bypass -File tools/img-palette.ps1 <img.png> [...]
param([string[]]$Files = @())
Add-Type -AssemblyName System.Drawing
foreach ($p in $Files) {
  if (-not (Test-Path $p)) { Write-Output ("MISSING " + $p); continue }
  $img = [System.Drawing.Image]::FromFile($p)
  $w = $img.Width; $h = $img.Height
  $bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, 0, 0, $w, $h)
  $g.Dispose()
  # Pixel in Gitter abrufen (max 120x120 Samples), quantisieren auf 32er-Stufen
  $step = [Math]::Max(1, [Math]::Floor([Math]::Min($w, $h) / 120))
  $counts = @{}
  for ($y = 0; $y -lt $h; $y += $step) {
    for ($x = 0; $x -lt $w; $x += $step) {
      $c = $bmp.GetPixel($x, $y)
      $rq = [int]([Math]::Round($c.R / 32) * 32) % 256
      $gq = [int]([Math]::Round($c.G / 32) * 32) % 256
      $bq = [int]([Math]::Round($c.B / 32) * 32) % 256
      $q = $rq.ToString('X2') + $gq.ToString('X2') + $bq.ToString('X2')
      if ($counts.ContainsKey($q)) { $counts[$q]++ } else { $counts[$q] = 1 }
    }
  }
  $top = $counts.GetEnumerator() | Sort-Object -Property Value -Descending | Select-Object -First 8
  Write-Output ("== " + (Split-Path $p -Leaf) + " " + $w + "x" + $h)
  foreach ($t in $top) { Write-Output ("  #" + $t.Key + " x" + $t.Value) }
  $bmp.Dispose(); $img.Dispose()
}