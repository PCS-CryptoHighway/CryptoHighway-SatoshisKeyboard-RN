$ErrorActionPreference = "Stop"

$dir = "\\wsl.localhost\Ubuntu\home\lolcu\projeler\CryptoHighwayRN\diagnostics\unity"
New-Item -ItemType Directory -Force -Path $dir | Out-Null

Write-Host "1) Log temizleniyor..."
adb logcat -c

Write-Host "2) Test akisini yap:"
Write-Host "   - TerminalScreenV2: 5-10 sn"
Write-Host "   - MergeFall: 20-30 sn"
Write-Host "   - Terminal'e geri don"
Write-Host "   - Titreme anini tetikle"
Read-Host "Hazir olunca Enter'a bas, log dump alinacak"

Write-Host "3) Log dump aliniyor..."
adb logcat -d -v time > "$dir\run_raw.log"

Write-Host "4) Mem/Gfx dump aliniyor..."
adb shell dumpsys meminfo com.pcs.cryptohighway > "$dir\meminfo.txt"
adb shell dumpsys gfxinfo com.pcs.cryptohighway > "$dir\gfxinfo.txt"

Write-Host "Tamamlandi:"
Write-Host " - $dir\run_raw.log"
Write-Host " - $dir\meminfo.txt"
Write-Host " - $dir\gfxinfo.txt"
