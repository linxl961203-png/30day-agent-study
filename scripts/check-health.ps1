param(
    [string]$ApiBaseUrl = 'http://127.0.0.1:8000',
    [ValidateSet('ok', 'unavailable')]
    [string]$ExpectedDatabase = 'ok'
)

$ErrorActionPreference = 'Stop'
$uri = $ApiBaseUrl.TrimEnd('/') + '/api/v1/health'
$origin = 'http://127.0.0.1:5173'
$response = Invoke-WebRequest -Uri $uri -Headers @{ Origin = $origin } -SkipHttpErrorCheck -TimeoutSec 12
$body = $response.Content | ConvertFrom-Json
$expectedStatus = if ($ExpectedDatabase -eq 'ok') { 200 } else { 503 }

if ($response.StatusCode -ne $expectedStatus -or $body.api -ne 'ok' -or $body.database -ne $ExpectedDatabase) {
    throw "Unexpected health response. HTTP $($response.StatusCode) $($response.Content)"
}
if ($response.Headers['Access-Control-Allow-Origin'] -ne $origin) {
    throw 'The response does not allow the WorkMate development origin.'
}

Write-Output "HTTP $($response.StatusCode) $($response.Content)"
