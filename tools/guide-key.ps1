param([switch]$Replace)
# Run locally, keep the protected string outside of the project and web root.
$ErrorActionPreference = 'Stop'
$folder = Join-Path $env:LOCALAPPDATA 'YonglianGuide'
$target = Join-Path $folder 'deepseek.protected'
if ((Test-Path -LiteralPath $target) -and -not $Replace) {
    Write-Output 'ALREADY_CONFIGURED'
    exit 0
}
$secret = Read-Host 'DeepSeek API key (hidden)' -AsSecureString
try {
    if ($secret.Length -lt 24 -or $secret.Length -gt 192) {throw 'Invalid key length. No settings changed.'}
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try {
        if ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) -cnotmatch '^sk-[A-Za-z0-9_-]+$') {throw 'Invalid key format.'}
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
    $null = New-Item -ItemType Directory -Force -Path $folder
    $protected = ConvertFrom-SecureString -SecureString $secret
    [IO.File]::WriteAllText($target, $protected, [Text.Encoding]::ASCII)
    Write-Output 'LOCAL_KEY_READY'
} finally {
    $secret.Dispose()
}
