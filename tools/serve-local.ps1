param(
    [string]$BindAddress = '127.0.0.1',
    [int]$Port = 8080
)

$projectRoot = Split-Path -Parent $PSScriptRoot
$router = Join-Path $projectRoot 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php'
Push-Location (Join-Path $projectRoot 'public')
try {
    php -d upload_max_filesize=32M -d post_max_size=72M -S "${BindAddress}:$Port" $router
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
