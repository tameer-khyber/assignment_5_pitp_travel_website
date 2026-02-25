New-Item -ItemType Directory -Force -Path "images"
$files = Get-ChildItem -Path "*.html"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $matches = [regex]::Matches($content, 'src="(https://images\.unsplash\.com/(photo-[a-zA-Z0-9-]+)[^"]*)"')
    foreach ($match in $matches) {
        $url = $match.Groups[1].Value
        $filename = $match.Groups[2].Value + ".jpg"
        $filepath = Join-Path "images" $filename
        if (-not (Test-Path $filepath)) {
            Write-Host "Downloading $filename..."
            try {
                Invoke-WebRequest -Uri $url -OutFile $filepath -UseBasicParsing
            } catch {
                Write-Host "Failed to download $url"
            }
        }
        $content = $content.Replace($url, "images/$filename")
    }
    Set-Content -Path $file.FullName -Value $content
}
Write-Host "Done!"
