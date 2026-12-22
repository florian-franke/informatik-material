param([switch]$Bootstrap,[switch]$Release)
$ErrorActionPreference='Stop'
$root=$PSScriptRoot
if ($Bootstrap) { & "$root/tools/bootstrap.ps1" -Part all }
$env:JAVA_HOME="$root/.toolchain/jdk"
$env:ANDROID_HOME="$root/.toolchain/android-sdk"
$env:ANDROID_USER_HOME="$root/.toolchain/android-user"
$env:GRADLE_USER_HOME="$root/.toolchain/gradle-home"
if ($Release) { & "$root/tools/create-release-key.ps1" }
$task=if($Release){'assembleRelease'}else{'assembleDebug'}
& "$root/.toolchain/gradle-8.9/bin/gradle.bat" -p $root --console=plain testDebugUnitTest lintDebug $task
if($LASTEXITCODE -ne 0){ throw 'Build or verification failed' }
New-Item -ItemType Directory -Force -Path "$root/dist" | Out-Null
$source=if($Release){"$root/app/build/outputs/apk/release/app-release.apk"}else{"$root/app/build/outputs/apk/debug/app-debug.apk"}
$destination=if($Release){"$root/dist/Sitzplan-Lokal-2.7.0.apk"}else{"$root/dist/Sitzplan-Lokal-Test-2.7.0.apk"}
Copy-Item -LiteralPath $source -Destination $destination -Force
Get-FileHash -LiteralPath $destination -Algorithm SHA256
