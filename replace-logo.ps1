$files = Get-ChildItem -Path . -Recurse -Filter *.html
$replacements = 0
foreach ($file in $files) {
    $content = Get-Content $file.FullName
    $newContent = $content -replace 'logo\.jpeg','logo.svg'
    if ($newContent -ne $content) {
        $newContent | Set-Content $file.FullName
        $replacements += 1
        Write-Output "Updated $($file.FullName)"
    }
}
Write-Output "Replaced references in $replacements files"
