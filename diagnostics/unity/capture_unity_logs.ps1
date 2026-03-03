param(
    [string]$PackageName = "com.pcs.cryptohighway",
    [switch]$LiveOnly
)

$ErrorActionPreference = "Stop"

$filterRegex = "UnityModule|UnityBridge|UnityGameLayer|ROUTER_AVAILABLE|SCENE_READY|SCENE_LOAD_FAILED|SCENE_UNLOADED|GAME_UNLOAD|SceneRouter|UnityPlayerUtils|windowFocus|WINDOW_STATE_(HIDDEN|SHOWING)|GameObject .*not found|UnitySendMessage"

if (-not (Get-Command adb -ErrorAction SilentlyContinue)) {
    throw "adb bulunamadi. Android platform-tools PATH'e ekli olmali."
}

$dir = $PSScriptRoot
New-Item -ItemType Directory -Force -Path $dir | Out-Null

if ($LiveOnly) {
    Write-Host "Canli filtreli log (Ctrl+C ile durdur):"
    adb logcat -v time | Select-String -Pattern $filterRegex
    exit 0
}

Write-Host "1) Log temizleniyor..."
adb logcat -c

Write-Host "2) Test akisini yap:"
Write-Host "   - TerminalScreenV2: 5-10 sn"
Write-Host "   - MergeFall: 20-30 sn"
Write-Host "   - Terminal'e geri don"
Write-Host "   - Sorunu tetikle"
Read-Host "Hazir olunca Enter'a bas, log dump alinacak"

$rawLogPath = Join-Path $dir "run_raw.log"
$filteredLogPath = Join-Path $dir "run_filtered.log"
$memInfoPath = Join-Path $dir "meminfo.txt"
$gfxInfoPath = Join-Path $dir "gfxinfo.txt"

Write-Host "3) Log dump aliniyor..."
adb logcat -d -v time | Out-File -FilePath $rawLogPath -Encoding utf8

Write-Host "4) Filtreli log olusturuluyor..."
Get-Content -Path $rawLogPath | Select-String -Pattern $filterRegex | ForEach-Object { $_.Line } | Out-File -FilePath $filteredLogPath -Encoding utf8

Write-Host "5) Mem/Gfx dump aliniyor..."
adb shell dumpsys meminfo $PackageName | Out-File -FilePath $memInfoPath -Encoding utf8
adb shell dumpsys gfxinfo $PackageName | Out-File -FilePath $gfxInfoPath -Encoding utf8

Write-Host "Tamamlandi:"
Write-Host " - $rawLogPath"
Write-Host " - $filteredLogPath"
Write-Host " - $memInfoPath"
Write-Host " - $gfxInfoPath"
Write-Host ""
Write-Host "Canli filtreli izlemek icin:"
Write-Host "powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" -LiveOnly"
