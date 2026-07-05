Add-Type -AssemblyName System.Drawing
$src = 'images\logo.jpeg'
$dst = 'images\logo-opt.jpeg'
$img = [System.Drawing.Image]::FromFile($src)
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 65)
$img.Save($dst,$codec,$encParams)
$img.Dispose()
Get-Item $dst | Select-Object Name,Length
