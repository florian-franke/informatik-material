$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$directory=Join-Path $root '.signing'
$key=Join-Path $directory 'release.p12'
$settings=Join-Path $directory 'key.properties'
if((Test-Path -LiteralPath $key) -and (Test-Path -LiteralPath $settings)){Write-Output 'Existing release key retained.';return}
if((Test-Path -LiteralPath $key) -or (Test-Path -LiteralPath $settings)){throw 'Incomplete signing configuration. Restore the original key and properties; do not replace them for an existing installation.'}
New-Item -ItemType Directory -Force -Path $directory | Out-Null
$random=[System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
$password=[Convert]::ToBase64String($random)
$env:SITZPLAN_SIGNING_PASSWORD=$password
try {
    & "$root/.toolchain/jdk/bin/keytool.exe" -genkeypair -keystore $key -storetype PKCS12 -storepass:env SITZPLAN_SIGNING_PASSWORD -keypass:env SITZPLAN_SIGNING_PASSWORD -alias sitzplan -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Sitzplan Lokal, OU=Offline Application, O=Local Development, C=DE'
    if($LASTEXITCODE -ne 0){throw 'Release key generation failed'}
    @(('storePassword='+$password),'keyAlias=sitzplan',('keyPassword='+$password)) | Set-Content -LiteralPath $settings -Encoding ascii
    Write-Output 'Created local release key. Keep the ignored .signing directory for future updates; store a separate secure backup.'
} finally { Remove-Item Env:SITZPLAN_SIGNING_PASSWORD; [Array]::Clear($random,0,$random.Length); $password=$null }
