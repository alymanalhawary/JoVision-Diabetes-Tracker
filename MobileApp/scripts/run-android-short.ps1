$ErrorActionPreference = 'Stop'

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$drive = 'J:'
$driveRoot = "$drive\"
$port = 8090

if (-not (Test-Path $driveRoot)) {
  subst $drive $projectRoot.Path
}

Push-Location "$driveRoot\android"
try {
  .\gradlew.bat --stop | Out-Host
}
finally {
  Pop-Location
}

$generatedDirs = @(
  "$driveRoot\node_modules\@react-native\gradle-plugin\shared\build",
  "$driveRoot\node_modules\@react-native\gradle-plugin\settings-plugin\build",
  "$driveRoot\node_modules\@react-native\gradle-plugin\react-native-gradle-plugin\build",
  "$driveRoot\node_modules\react-native-safe-area-context\android\build",
  "$driveRoot\android\app\build",
  "$driveRoot\android\app\.cxx"
)

foreach ($dir in $generatedDirs) {
  if (Test-Path $dir) {
    try {
      Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction Stop
    }
    catch {
      cmd /c rmdir /s /q "$dir" 2>$null
    }
  }
}

Set-Location $driveRoot
adb reverse "tcp:$port" "tcp:$port" | Out-Host
npx react-native run-android --no-packager --port $port
