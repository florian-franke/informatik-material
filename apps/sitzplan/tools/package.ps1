$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$staging=Join-Path $root '.toolchain/package/Sitzplan-Lokal-2.7.0'
New-Item -ItemType Directory -Force -Path "$staging/app","$staging/tools","$root/dist" | Out-Null
Copy-Item -LiteralPath "$root/app/src" -Destination "$staging/app" -Recurse -Force
Copy-Item -LiteralPath "$root/app/build.gradle.kts" -Destination "$staging/app" -Force
Get-ChildItem -LiteralPath "$root/tools" -Filter '*.ps1' | Copy-Item -Destination "$staging/tools" -Force
$files=@('settings.gradle.kts','build.gradle.kts','gradle.properties','build.ps1','.gitignore','ANLEITUNG.txt','TECHNIK.txt','PRUEFBERICHT.txt','AENDERUNGEN-2.0.0.txt','AENDERUNGEN-2.1.0.txt','AENDERUNGEN-2.1.1.txt','AENDERUNGEN-2.2.0.txt','AENDERUNGEN-2.3.0.txt','AENDERUNGEN-2.4.0.txt','AENDERUNGEN-2.5.0.txt','AENDERUNGEN-2.5.1.txt','AENDERUNGEN-2.6.0.txt','AENDERUNGEN-2.7.0.txt','beispiel-klasse.csv')
foreach($file in $files){Copy-Item -LiteralPath (Join-Path $root $file) -Destination $staging -Force}
$spec=Join-Path $root '../../konzepte/sitzplan-app-implementierungsprompt.txt'
if(Test-Path -LiteralPath $spec){Copy-Item -LiteralPath $spec -Destination "$staging/SPEZIFIKATION.txt" -Force}
Compress-Archive -LiteralPath $staging -DestinationPath "$root/dist/Sitzplan-Lokal-2.7.0-Quellcode.zip" -Force
Write-Output "$root/dist/Sitzplan-Lokal-2.7.0-Quellcode.zip"
