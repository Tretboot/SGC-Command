# SGC Command · tools/png2jpg.ps1 — PNG→JPEG-Konvertierung (System.Drawing)
# Nutzung: powershell -ExecutionPolicy Bypass -File tools/png2jpg.ps1
Add-Type -AssemblyName System.Drawing
$files = @(
  'G:/AgentHome/SGC-Command/scratch/blender-shots/ui_portal_s.png',
  'G:/AgentHome/SGC-Command/scratch/blender-shots/ui_game_s.png'
)
foreach ($p in $files) {
  if (-not (Test-Path $p)) { Write-Output ("MISSING " + $p); continue }
  $o = [System.IO.Path]::ChangeExtension($p, '.jpg')
  $img = [System.Drawing.Image]::FromFile($p)
  $img.Save($o, [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $img.Dispose()
  Write-Output ("OK " + $o + " " + (Get-Item $o).Length)
}