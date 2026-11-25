# test-verification.ps1
# Tests the email/phone verification flow end to end.
# Usage:  .\test-verification.ps1 -Email you@example.com -Password yourpass

param(
    [Parameter(Mandatory=$true)][string]$Email,
    [Parameter(Mandatory=$true)][string]$Password,
    [ValidateSet('email','phone')][string]$Target = 'email',
    [string]$BaseUrl = 'http://localhost:8080/v1'
)

$ErrorActionPreference = 'Stop'

function Show($label, $value) {
    Write-Host "$label " -ForegroundColor Cyan -NoNewline
    Write-Host $value
}

# ---- 1. Log in to get an access token ----
Write-Host "`n=== 1. Logging in ===" -ForegroundColor Yellow
$loginBody = @{ email = $Email; password = $Password } | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "$BaseUrl/accounts/authentication/login" `
        -Method Post -Body $loginBody -ContentType 'application/json'
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

$token = $login.data.access_token
if (-not $token) {
    Write-Host "No access token in response. Full response:" -ForegroundColor Red
    $login | ConvertTo-Json -Depth 5
    exit 1
}
Show "Access token:" "$($token.Substring(0,20))..."

$authHeader = @{ Authorization = "Bearer $token" }

# ---- 2. Send the verification code ----
Write-Host "`n=== 2. Sending $Target code ===" -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "$BaseUrl/accounts/current/verification/$Target/send" `
        -Method Post -Headers $authHeader -ContentType 'application/json' | Out-Null
    Write-Host "Code sent (204). " -ForegroundColor Green -NoNewline
    Write-Host "Check your SERVER CONSOLE for the 6-digit code."
} catch {
    Write-Host "Send failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# ---- 3. Prompt for the code you saw in the server log ----
Write-Host ""
$code = Read-Host "Enter the 6-digit code from the server console"

# ---- 4. Verify ----
Write-Host "`n=== 4. Verifying $Target ===" -ForegroundColor Yellow
$verifyBody = @{ code = $code } | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "$BaseUrl/accounts/current/verification/$Target/verify" `
        -Method Post -Headers $authHeader -Body $verifyBody -ContentType 'application/json' | Out-Null
    Write-Host "`n✅ $Target verified successfully!" -ForegroundColor Green
} catch {
    $resp = $_.ErrorDetails.Message
    Write-Host "`n❌ Verification failed: $resp" -ForegroundColor Red
    exit 1
}

# ---- 5. Confirm via /current ----
Write-Host "`n=== 5. Fetching updated user ===" -ForegroundColor Yellow
$me = Invoke-RestMethod -Uri "$BaseUrl/accounts/current" -Headers $authHeader
Show "email_verified_at:" $me.data.email_verified_at
Show "phone_number_verified_at:" $me.data.phone_number_verified_at