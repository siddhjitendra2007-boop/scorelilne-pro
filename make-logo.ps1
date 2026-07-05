Add-Type -AssemblyName System.Drawing
$width = 48
$height = 48
$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255, 15, 23, 42))
$font = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Bold)
$brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
$g.DrawString('S', $font, $brush, 6, 2)
$g.Dispose()
$bmp.Save('images/logo.png', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Output 'logo.png created'
