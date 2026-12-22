$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$env:JAVA_HOME="$root/.toolchain/jdk"
$env:ANDROID_HOME="$root/.toolchain/android-sdk"
$env:ANDROID_USER_HOME="$root/.toolchain/android-user"
$env:ANDROID_AVD_HOME="$root/.toolchain/avd"
$env:ANDROID_I_WANT_MY_TCG='yes'
$config=Join-Path $env:ANDROID_AVD_HOME 'Sitzplan_API26.avd/config.ini'
$configText=Get-Content -LiteralPath $config -Raw
$values=@{'hw.lcd.width'='1920';'hw.lcd.height'='1200';'hw.lcd.density'='224';'hw.ramSize'='1536';'hw.initialOrientation'='landscape';'showDeviceFrame'='no';'skin.name'='1920x1200';'skin.dynamic'='yes';'hw.keyboard'='yes'}
foreach($entry in $values.GetEnumerator()) { $pattern='(?m)^'+[regex]::Escape($entry.Key)+'=.*$'; if($configText -match $pattern){$configText=[regex]::Replace($configText,$pattern,($entry.Key+'='+$entry.Value))}else{$configText+="`n"+$entry.Key+'='+$entry.Value} }
Set-Content -LiteralPath $config -Value $configText -Encoding ascii
$process=Start-Process -FilePath "$root/.toolchain/android-sdk/emulator/emulator.exe" -ArgumentList '-avd Sitzplan_API26 -no-window -no-audio -no-boot-anim -no-snapshot -accel off -gpu swiftshader -cores 2 -memory 1536' -WindowStyle Hidden -PassThru -RedirectStandardOutput "$root/.toolchain/emulator.out.log" -RedirectStandardError "$root/.toolchain/emulator.err.log"
Write-Output ('Emulator process: '+$process.Id)
& "$root/.toolchain/android-sdk/platform-tools/adb.exe" start-server
