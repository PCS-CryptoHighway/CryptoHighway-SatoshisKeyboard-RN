# Session Compact - 2026-02-19

## Scope
- Unity as a Library + React Native Android entegrasyonunda flicker, offscreen render, performans ve memory leak riski incelendi.
- MergeFall ekrani odakli yasam dongusu ve Unity surface teardown akisi duzeltildi.

## Kod Degisiklikleri
- `android/app/src/main/java/com/cryptohighwayrn/unity/UnityPlayerUtils.java`
- Unity detach sirasinda once `windowFocusChanged(false)` + `onPause()`, sonra remove yapisi korunuyor.
- Remove islemi bir frame gecikmeli (`Choreographer.postFrameCallback`) hale getirildi.

- `src/screens/MergeFallScreen/index.tsx`
- `GAME_UNLOAD` mesaji geldiginde once `unityRef.current?.pause()` cagrisi eklendi.
- Ardindan kisa gecikme ile (`32ms`) `setSelectedModule('Terminal')` yapiliyor.

- `diagnostics/unity/capture_unity_logs.ps1`
- Windows tarafinda tek komutla log + meminfo + gfxinfo capture scripti eklendi.

- `diagnostics/unity/UNITY_TEAM_HANDOFF.md`
- Unity ekibi icin teknik handoff notlari ve aksiyonlar yazildi.

## Profil/Log Bulgulari (son test)
- `diagnostics/unity/meminfo.utf8.txt`
- `TOTAL PSS: 909960 KB`
- `Native Heap: 305588 KB`
- `Graphics: 166580 KB`

- `diagnostics/unity/gfxinfo.utf8.txt`
- `Janky frames: 10.95%`
- `99th percentile: 121ms`
- `Slow UI thread: 92`

- `diagnostics/unity/run_raw.utf8.log`
- Unity focus/unfocus akisi var.
- `GAME_UNLOAD` sonrasi hala `BufferQueue has been abandoned` goruluyor (surface teardown race tam bitmedi).

## Durum Ozeti
- Offscreen surekli Unity render problemi ciddi oranda azaldi.
- Cikis aninda tekil surface teardown hatasi halen goruluyor.
- Memory/jank seviyesi multi-game hedefi icin yuksek; Unity tarafi optimizasyon gerekli.

## Evde Devam Icin Hızli Plan
1. Yeni build + ayni test akisini tekrar kos.
2. `run_raw.utf8.log` icinde `BufferQueue has been abandoned` tekrarini kontrol et.
3. 10 dongu gir/cik testinde `meminfo` trendine bak (Native Heap/Graphics artisi kalici mi).
4. Unity ekibiyle `diagnostics/unity/UNITY_TEAM_HANDOFF.md` uzerinden aksiyonlari uygulamaya al.

## Mevcut Degisen Dosyalar (working tree)
- `android/app/src/main/java/com/cryptohighwayrn/unity/UnityPlayerUtils.java`
- `src/screens/MergeFallScreen/index.tsx`
- `diagnostics/unity/UNITY_TEAM_HANDOFF.md`
- `diagnostics/unity/capture_unity_logs.ps1`
- `diagnostics/unity/run_raw.log`
- `diagnostics/unity/run_raw.utf8.log`
- `diagnostics/unity/meminfo.txt`
- `diagnostics/unity/meminfo.utf8.txt`
- `diagnostics/unity/gfxinfo.txt`
- `diagnostics/unity/gfxinfo.utf8.txt`
