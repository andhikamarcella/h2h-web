param(
    [switch]$Release
)

$ErrorActionPreference = "Stop"

$AndroidDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $AndroidDir

# 1. Discover JDK 17+
$JdkCandidates = @(
    $env:JAVA_HOME
    "$env:LOCALAPPDATA\Programs\Microsoft\jdk-17*"
    "C:\Program Files\Microsoft\jdk-17*"
    "C:\Program Files\Eclipse Adoptium\jdk-17*"
    "C:\Program Files\Android\Android Studio\jbr"
) | Where-Object { $_ }

$ResolvedJavaHome = $null
foreach ($pattern in $JdkCandidates) {
    $matched = Get-Item -Path $pattern -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1
    if ($matched -and (Test-Path (Join-Path $matched.FullName "bin\javac.exe"))) {
        $ResolvedJavaHome = $matched.FullName
        break
    }
}

if (-not $ResolvedJavaHome) {
    throw "JDK 17+ not found. Install Microsoft OpenJDK 17 via: winget install Microsoft.OpenJDK.17 --scope user"
}

$env:JAVA_HOME = $ResolvedJavaHome
$env:PATH = "$ResolvedJavaHome\bin;$env:PATH"
Write-Host "Using JAVA_HOME=$ResolvedJavaHome"

# 2. Discover Android SDK & update local.properties
$SdkCandidates = @(
    $env:ANDROID_HOME
    $env:ANDROID_SDK_ROOT
    "$env:LOCALAPPDATA\Android\Sdk"
) | Where-Object { $_ }

$ResolvedSdk = $null
foreach ($candidate in $SdkCandidates) {
    if ($candidate -and (Test-Path $candidate)) {
        $ResolvedSdk = $candidate
        break
    }
}

if (-not $ResolvedSdk) {
    throw "Android SDK not found. Set ANDROID_HOME or install Android SDK at $env:LOCALAPPDATA\Android\Sdk."
}

$env:ANDROID_HOME = $ResolvedSdk
$EscapedSdk = $ResolvedSdk.Replace("\", "\\").Replace(":", "\:")
Set-Content -Path (Join-Path $AndroidDir "local.properties") -Value "sdk.dir=$EscapedSdk" -Encoding ASCII
Write-Host "Using ANDROID_HOME=$ResolvedSdk"

# 3. Ensure Gradle Wrapper exists (bootstraps Gradle 8.11.1 once if missing)
$Gradlew = Join-Path $AndroidDir "gradlew.bat"
if (-not (Test-Path $Gradlew)) {
    $ToolsDir = Join-Path $env:USERPROFILE ".gradle\tools"
    $GradleBin = Join-Path $ToolsDir "gradle-8.11.1\bin\gradle.bat"
    if (-not (Test-Path $GradleBin)) {
        New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
        $ZipPath = Join-Path $ToolsDir "gradle-8.11.1-bin.zip"
        if (-not (Test-Path $ZipPath) -or ((Get-Item $ZipPath).Length -lt 120000000)) {
            Remove-Item -Force -ErrorAction SilentlyContinue $ZipPath
            Write-Host "Downloading Gradle 8.11.1..."
            curl.exe -fSL --retry 3 -o $ZipPath "https://services.gradle.org/distributions/gradle-8.11.1-bin.zip"
            if ($LASTEXITCODE -ne 0) {
                throw "Failed to download Gradle 8.11.1"
            }
        }
        Write-Host "Extracting Gradle 8.11.1..."
        tar.exe -xf $ZipPath -C $ToolsDir
        if ($LASTEXITCODE -ne 0) {
            Remove-Item -Force -ErrorAction SilentlyContinue $ZipPath
            throw "Failed to extract Gradle 8.11.1"
        }
    }
    Write-Host "Generating Gradle Wrapper..."
    & $GradleBin wrapper --gradle-version 8.11.1 --no-daemon
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to generate Gradle wrapper"
    }
}

# 4. Compile Universal Android & Google TV APK
$GradleTask = if ($Release) { "assembleRelease" } else { "assembleDebug" }
Write-Host "Building Universal Android & Google TV APK ($GradleTask)..."
& $Gradlew $GradleTask --no-daemon
if ($LASTEXITCODE -ne 0) {
    throw "Gradle $GradleTask failed with exit code $LASTEXITCODE"
}

$ApkPath = if ($Release) {
    Join-Path $AndroidDir "app\build\outputs\apk\release\app-release.apk"
} else {
    Join-Path $AndroidDir "app\build\outputs\apk\debug\app-debug.apk"
}
if (-not (Test-Path $ApkPath)) {
    throw "APK output not found at $ApkPath"
}

Write-Host "SUCCESS: Universal Android & Google TV APK built at $ApkPath"
Get-Item $ApkPath | Select-Object FullName, Length, LastWriteTime
