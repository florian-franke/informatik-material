param([ValidateSet('java','gradle','sdk','packages','all')][string]$Part='all')
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$projectRoot = Split-Path -Parent $PSScriptRoot
$toolchainRoot = Join-Path $projectRoot '.toolchain'
New-Item -ItemType Directory -Force -Path $toolchainRoot | Out-Null
function Download-Checked([string]$Uri,[string]$Destination,[string]$Hash='',[string]$Algorithm='SHA256') {
    if (!(Test-Path -LiteralPath $Destination)) {
        Write-Output ('Downloading ' + $Uri)
        Invoke-WebRequest -Uri $Uri -OutFile ($Destination+'.part') -UseBasicParsing -TimeoutSec 600
        Move-Item -LiteralPath ($Destination+'.part') -Destination $Destination -Force
    }
    if ($Hash -and ((Get-FileHash -LiteralPath $Destination -Algorithm $Algorithm).Hash -ne $Hash)) { throw ('Checksum mismatch: '+$Destination) }
}
if ($Part -in @('java','all')) {
    $javaDir=Join-Path $toolchainRoot 'jdk'
    if (!(Test-Path -LiteralPath (Join-Path $javaDir 'bin/java.exe'))) {
        $assets=Invoke-RestMethod 'https://api.adoptium.net/v3/assets/latest/17/hotspot?architecture=x64&image_type=jdk&os=windows'
        $package=$assets[0].binary.package
        $archive=Join-Path $toolchainRoot 'jdk.zip'
        Download-Checked $package.link $archive $package.checksum
        $unpack=Join-Path $toolchainRoot 'jdk-unpack'
        New-Item -ItemType Directory -Force -Path $unpack | Out-Null
        & tar.exe -xf $archive -C $unpack
        if ($LASTEXITCODE -ne 0) { throw 'JDK extraction failed' }
        $extracted=Get-ChildItem -LiteralPath $unpack -Directory | Select-Object -First 1
        Move-Item -LiteralPath $extracted.FullName -Destination $javaDir
    }
    & (Join-Path $javaDir 'bin/java.exe') -version
}
if ($Part -in @('gradle','all')) {
    $gradleDir=Join-Path $toolchainRoot 'gradle-8.9'
    if (!(Test-Path -LiteralPath $gradleDir)) {
        $uri='https://services.gradle.org/distributions/gradle-8.9-bin.zip'
        $hash=(Invoke-RestMethod -Uri ($uri+'.sha256')).ToString().Trim()
        $archive=Join-Path $toolchainRoot 'gradle.zip'
        Download-Checked $uri $archive $hash
        & tar.exe -xf $archive -C $toolchainRoot
        if ($LASTEXITCODE -ne 0) { throw 'Gradle extraction failed' }
    }
    Write-Output $gradleDir
}
if ($Part -in @('sdk','all')) {
    $sdkDir=Join-Path $toolchainRoot 'android-sdk'
    $cliDir=Join-Path $sdkDir 'cmdline-tools/19.0'
    if (!(Test-Path -LiteralPath (Join-Path $cliDir 'bin/sdkmanager.bat'))) {
        [xml]$repo=(Invoke-WebRequest 'https://dl.google.com/android/repository/repository2-1.xml' -UseBasicParsing).Content
        $archiveInfo=$repo.SelectNodes("//*[local-name()='remotePackage' and @path='cmdline-tools;19.0']/*[local-name()='archives']/*[local-name()='archive']") | Where-Object { $_.'host-os' -eq 'windows' } | Select-Object -First 1
        if (!$archiveInfo) { throw 'Android CLI 19.0 not found in official repository metadata' }
        $complete=$archiveInfo.complete
        $archive=Join-Path $toolchainRoot 'android-cli.zip'
        Download-Checked ('https://dl.google.com/android/repository/'+$complete.url) $archive $complete.checksum.'#text' 'SHA1'
        $unpack=Join-Path $toolchainRoot 'android-unpack'
        New-Item -ItemType Directory -Force -Path $unpack,(Split-Path -Parent $cliDir) | Out-Null
        & tar.exe -xf $archive -C $unpack
        if ($LASTEXITCODE -ne 0) { throw 'Android CLI extraction failed' }
        Move-Item -LiteralPath (Join-Path $unpack 'cmdline-tools') -Destination $cliDir
    }
    Write-Output $cliDir
}
if ($Part -in @('packages','all')) {
    $env:JAVA_HOME=Join-Path $toolchainRoot 'jdk'
    $env:ANDROID_HOME=Join-Path $toolchainRoot 'android-sdk'
    $env:ANDROID_USER_HOME=Join-Path $toolchainRoot 'android-user'
    $manager=Join-Path $env:ANDROID_HOME 'cmdline-tools/19.0/bin/sdkmanager.bat'
    1..12 | ForEach-Object { 'y' } | & $manager ('--sdk_root='+$env:ANDROID_HOME) --licenses
    & $manager ('--sdk_root='+$env:ANDROID_HOME) 'platform-tools' 'platforms;android-35' 'build-tools;35.0.0'
    if ($LASTEXITCODE -ne 0) { throw 'SDK package installation failed' }
}
