# Unity Team Handoff (Android + RN Unity as a Library)

Tarih: 19 Feb 2026  
Uygulama: `com.pcs.cryptohighway`  
Build tipi: `debug` (profiling run)

## Gozlem Ozeti
- Unity ekrani artik sadece odaktayken aciliyor, offscreen surekli render paterni gorulmedi.
- Cikis aninda hala `BufferQueue has been abandoned` goruluyor.
- Bellek ve jank degerleri yuksek, coklu oyun/sahne hedefi icin optimizasyon gerekli.

## Log ve Profil Ozetleri
- `run_raw.utf8.log`:
- `Unity Screen Focused`: satir `17382`
- `Unity Screen Unfocused - Clearing Interval`: satir `17877`
- `GAME_UNLOAD`: satir `17863`
- `BufferQueue has been abandoned`: satir `17885`, `17886`

- `meminfo.utf8.txt`:
- `TOTAL PSS`: `909960 KB`
- `Native Heap`: `305588 KB`
- `Graphics`: `166580 KB`

- `gfxinfo.utf8.txt`:
- `Janky frames`: `10.95%`
- `99th percentile frame`: `121ms`
- `Slow UI thread`: `92`

## Unity Tarafindan Beklenen Aksiyonlar
- `OnApplicationPause(bool)` ve `OnApplicationFocus(bool)` callbacklerinde render ve update yukunu dusurun.
- Pause durumunda:
- `Application.targetFrameRate = 15` (veya 1)
- gereksiz `Update` looplarini ve coroutine'leri durdurun
- ses ve websocket/polling islerini askiya alin
- Resume durumunda frame rate ve sistemleri kontrollu geri acin

- Sahne cikisinda net teardown yapin:
- aktif network/socket baglantilarini kapatin
- tum event subscription'lari unsubscribe edin
- tekil singletonlarda `DontDestroyOnLoad` birikimi olmadigini garantileyin

- Bellek bosaltma:
- sahne degisimlerinde `Resources.UnloadUnusedAssets()` kullanin
- gerekli noktalarda `GC.Collect()` tetikleyin (frame-disrupt etmeyecek sekilde)
- buyuk assetleri Addressables/AssetBundle ile yukleyip is bitince explicit release edin

- Render maliyeti:
- mobil kalite profili olusturun (postprocess, shadow, particle, transparan overdraw azaltma)
- tek frame spike ureten init islerini parcalayin (lazy init / warmup adimlari)

## Onerilen Bridge Protokolu (Unity <-> RN)
- RN -> Unity:
- `APP_VISIBILITY:HIDDEN` (pause mode)
- `APP_VISIBILITY:VISIBLE` (resume mode)
- `RESTART_GAME`

- Unity -> RN:
- `GAME_UNLOAD` (kullanici cikis istedi)
- `GAME_UNLOAD_ACK` (Unity teardown tamam, view detach guvenli)

Not: `GAME_UNLOAD_ACK` eklendiginde RN tarafi modulu ACK sonrasinda degistirir; Surface teardown race daha da azalir.

## Kabul Kriterleri (Release hedefi)
- 10 kez MergeFall gir/cik dongusunda:
- Native Heap artisi dongu basina kalici artmiyor (stabil trend)
- `BufferQueue has been abandoned` tekrari yok veya anlamli sekilde azalmis
- p99 frame suresi belirgin iyilesmis
- kullanici hissiyatinda gorunur titreme/flicker yok
