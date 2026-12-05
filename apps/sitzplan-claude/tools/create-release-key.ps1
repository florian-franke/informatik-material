<# Legt einmalig einen Release-Signaturschlüssel in .signing/ an (nicht im Repository!).
   Für spätere Updates muss genau dieser Schlüssel erhalten bleiben – sicher aufbewahren. #>
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dir = Join-Path $root '.signing'
$props = Join-Path $dir 'keystore.properties'
if (Test-Path $props) { return }
if (-not $env:JAVA_HOME) { throw 'JAVA_HOME ist nicht gesetzt' }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$bytes = New-Object byte[] 24
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$pw = [Convert]::ToBase64String($bytes).Replace('+','A').Replace('/','B').Replace('=','')
$ks = Join-Path $dir 'sitzplan-claude-release.jks'
& (Join-Path $env:JAVA_HOME 'bin\keytool.exe') -genkeypair -v -keystore $ks -alias sitzplanclaude -keyalg RSA -keysize 3072 -validity 10000 `
  -storepass $pw -keypass $pw -dname 'CN=Sitzplan Claude, OU=Unterricht, O=Privat, C=DE' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'keytool fehlgeschlagen' }
@"
storeFile=.signing/sitzplan-claude-release.jks
storePassword=$pw
keyAlias=sitzplanclaude
keyPassword=$pw
"@ | Set-Content -Encoding ascii -Path $props
Write-Host 'Neuer Release-Schlüssel angelegt in .signing/ – bitte sicher aufbewahren und nicht einchecken.'
