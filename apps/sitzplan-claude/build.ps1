<#
  Baut „Sitzplan Claude“ reproduzierbar und offline mit der lokalen Werkzeugkette.
  Aufruf:  powershell -ExecutionPolicy Bypass -File build.ps1
  Ergebnis: dist/Sitzplan-Claude-2.8.0.apk (signiert) und SHA-256-Prüfsumme
  Voraussetzung: Werkzeugkette in ..\sitzplan\.toolchain (JDK 17, Android SDK 35, Gradle 8.9 mit Abhängigkeits-Cache)
  oder eigene Pfade über die Umgebungsvariablen SP_TOOLCHAIN bzw. JAVA_HOME/ANDROID_HOME.
#>
param([switch]$SkipTests, [switch]$Online)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$tc = if ($env:SP_TOOLCHAIN) { $env:SP_TOOLCHAIN } else { Join-Path $root '..\sitzplan\.toolchain' }
$tc = (Resolve-Path $tc).Path
$env:JAVA_HOME = Join-Path $tc 'jdk'
$env:ANDROID_HOME = Join-Path $tc 'android-sdk'
$env:ANDROID_USER_HOME = Join-Path $tc 'android-user'
$env:GRADLE_USER_HOME = Join-Path $tc 'gradle-home'
$gradle = Join-Path $tc 'gradle-8.9\bin\gradle.bat'

# 1) Fachlogik-Tests der Oberfläche (Node.js, falls vorhanden)
if (-not $SkipTests -and (Get-Command node -ErrorAction SilentlyContinue)) {
  & node (Join-Path $root 'tests\domain.test.js')
  if ($LASTEXITCODE -ne 0) { throw 'Fachlogik-Tests fehlgeschlagen' }
}

# 2) Signaturschlüssel (einmalig, wird nicht eingecheckt)
& (Join-Path $root 'tools\create-release-key.ps1')

# 3) Gradle: Unit-Tests, Lint, signierter Release-Build
$tasks = @()
if (-not $SkipTests) { $tasks += 'testReleaseUnitTest'; $tasks += 'lintRelease' }
$tasks += 'assembleRelease'
$gargs = @('-p', $root, '--console=plain') + $tasks
if (-not $Online) { $gargs = @('--offline') + $gargs }
& $gradle @gargs
if ($LASTEXITCODE -ne 0) { throw 'Gradle-Build fehlgeschlagen' }

New-Item -ItemType Directory -Force -Path (Join-Path $root 'dist') | Out-Null
$src = Join-Path $root 'app\build\outputs\apk\release\app-release.apk'
$dst = Join-Path $root 'dist\Sitzplan-Claude-2.8.0.apk'
Copy-Item -LiteralPath $src -Destination $dst -Force
$hash = Get-FileHash -LiteralPath $dst -Algorithm SHA256
"$($hash.Hash)  Sitzplan-Claude-2.8.0.apk" | Set-Content -Encoding ascii -Path ($dst + '.sha256')
Write-Host "Fertig: $dst"
Write-Host "SHA-256: $($hash.Hash)"
