# DURUM — RN (2.0 hattı)

## 2026-09-28 · A-1 REST senkron (`sk-rest`, worktree `RN-rest`)

**REBOOT öncesi (09-28 03:4x):** son commit `25bceaf`, commit'siz dosyalar 0, sıradaki adım: yok — A-1 bitti, rapor orkestrada; Reader arşivler.

Dal `sk-rest` ← `sk` (= `main` @ `bdcced8`; `sk` zaten vardı). Server
kaynağı: ana `Server/` `sk` @ `13a91769` (salt okundu). `openapi.json`
(S-A1) henüz yok → doğruluk kaynağı **Express rota tablosu** (kaynaktan AST;
`@openapi` blokları gerçek rotadan ayrışıyor, örnek aşağıda).

| Adım | Durum | Kanıt |
|---|---|---|
| 1 · Sözleşme nöbeti `src/services/__contract__/` | ✅ `53ca125` | 363 sunucu rotası · 0 çözülemeyen · 180 RN çağrısı · başlangıçta **36 kırık** (`bilinen-kirik.json`, sahip+neden; liste yalnız küçülür, bayat kayıt testi kırar) |
| 2 · `/positions*` → `/active-intel`, `/orders*` → `/processing-queue` | ✅ | jest `market.wire` 5/5; gövde `baseEnergy` + ham enum `REINFORCE/ATTACK` + `X-Side-Semantics: 2`; TP/SL `X-TpSl-Semantics: 2` tam değiştirme; yanıtta `side ← direction`; kırık 36 → 26 |
| 3 · `/signals*` → `/intel*` (Signal içeriği) | ✅ | Not §1.1 "sunucuda yok" dedi; **ölçüm: var**, `/intel` altına taşınmış (iOS `SignalService.swift` aynı yolları çağırıyor) → OFFLINE gerekmedi. `/positions?source==SIGNAL` → `/intel/positions` (sunucuda kaynak adı `MISSION`, `SIGNAL` hiç yoktu); liderlik iki sabit yol. Kırık 26 → 13 |
| 4 · `/click` sökümü | ✅ | `click.service.ts` + `click.hook.ts` silindi; tüketici sayısı 0 (grep: `useClick` hiçbir ekrandan çağrılmıyordu). Sunucuda `/click` yok |
| 5 · `/roles` (Admin › Subscriptions) OFFLINE-dürüst | ✅ | Server `role.route.ts` **var ama `app.ts` bağlamıyor** → 404. İstek atılır (sunucu bağlarsa kendiliğinden çalışır), 404 = "Roles not connected" kartı; rol alanı kilitli, plan oluşturma nedeni söyleyerek durur; ürün listesi artık rol hatasıyla birlikte düşmüyor (eskiden `Promise.all`). Kayıt `bilinen-kirik`te sahip **Server** (add-only istek: `app.use('/roles', roleRouter)`). Kırık 13 → 12 |
| 6 · Cüzdan: `/users/:id/wallet` → `/users/:id/memory-core`, `/wallets/strategy-mode` → `/memory-cores/strategy-mode` | ✅ | Sunucuda alan adı değişmiş (Prisma `MemoryCore`: `p1xBalance/p1xReserved`, havuzda `memoryCoreId`, strateji `MISSION_FOLLOW`). Çevirici `services/profile/wallet.wire.ts` (jest 5/5); ekranlar değişmedi. Yeni alan `marketAvailableUsd` (`null` = bilinmiyor). Solana alanları sunucuda yok → uydurulmaz, tip opsiyonel (okuyan ekran 0). Kırık 12 → 10 |
| 7 · Marketplace: `/marketplace/orders*` → `/marketplace/deployments*`; gövde/sorgu `tradePairId` → `techNetworkId`; teklif kabul/ret iki sabit yol | ✅ | **Gövde kayması yol taramasına görünmez**: yolu doğru olan `market/buy · sell · quote` da `techNetworkId` zorunlu olduğu için 400 alıyordu. Çevirici `services/marketplace/marketplace.wire.ts` (jest 3/3). Emir geçmişi sayfalaması: sunucu `meta` değil `cursor` döner → eskiden ikinci sayfa hiç istenmiyordu, düzeldi. Kırık 10 → 6 |
| 8 · `Accept-Language` | ✅ | `apiClient` her isteğe UYGULAMA dilini koyar (iOS ile aynı; Server `resolveLocale.ts`: tr → tr, gerisi en). Bütün `ApiClient` örnekleri (auth, caravan, leaderboard) dahil; ham `fetch` yalnız `stats/user-count` (herkese açık sayı) |

**Kalan 6 kırık çağrı — hepsi sahibiyle `bilinen-kirik.json`da (nöbet yeşil, liste yalnız küçülür):**

| Çağrı | Sahip | Ne yapılmalı |
|---|---|---|
| `GET /roles` (Admin plan formu) | **Server** | add-only: `app.use('/roles', roleRouter)` — dosya var, bağlanmamış. RN hazır: bağlandığı gün çalışır, kayıt bayatlar |
| `GET /lfa/stats` · `POST lfa/claim` · `POST lfa/score` | **A-2** | LFA sunucuda WS'e taşınmış (`lfa.socket.ts`: `lfa:action` → `lfa:state_update` / `lfa:omegatsu_result`); REST'te yalnız `/lfa/badge` |
| `POST /caravan/ad-reward` | **A-4** | ödül artık SSV geri çağrısıyla sunucuda; istemci `GET /caravan/ad-reward/status` okur (iOS böyle) |
| `GET /users/:id/wallet` (Admin › Users › UserDetailScreen) | **A-12** | `/users/:id/memory-core` + `services/profile/wallet.wire.ts` `fromMemoryCore` (dosya A-1 sahipliği dışında) |

**Bulgular (başka oturumlara):**
- **S-A1:** Server `@openapi` blokları gerçek rotadan ayrışıyor: `mission.route.ts` `/intel/active-missions` yazıyor, rota `/intel/positions`; `deployment.route.ts` gövdeyi `coin/amount/powerMultiplier` diye belgeliyor, şema `symbol/baseEnergy` istiyor. `openapi.json` üretilince bu farklar tipe taşınır → spec'i rotadan doğrula (A-1'in `rotalar-uret.js`i kaynaktan tablo çıkarıyor, kullanılabilir).
- **A-9/A-12 (UI):** Classic emir ekranında kaldıraç kaydırıcısı var ama sunucu kaldıracı **takılı klavyeden** türetir, istemcinin değerini almaz (şema `.strict()`; A-1 artık göndermiyor). Ekranda seçilen kaldıraç uygulanmıyor → ekran bunu söylemeli ya da kaydırıcı klavye değerini göstermeli.
- **Bekleyen emre TP/SL:** sunucu desteklemiyor (`editOrderHandler` gövdeyi okumuyor); RN artık istek atmadan dürüst hata veriyor. Sheet'i emir için gizlemek UI işi (A-12).

**Ölçülemedi:** (1) emülatör/cihaz karesi — Android SDK yok · (2) yerel sunucuda gerçek aç/kapat — Firebase test jetonu yok; kimliksiz her yol 401, bağlı/bağsız ayırt edilemiyor · (3) **gövde sözleşmesi yalnız dokunulan servislerde** (market, signal, wallet, marketplace, roles) doğrulandı; öteki ~140 çağrının gövdesi taranmadı — marketplace örneği gövde kaymasının yol taramasına görünmediğini gösterdi · (4) OpenAPI'den tip üretimi — `openapi.json` (S-A1) yok; tipler elle, kaynak satırlarıyla.

**Taban (değişmedi, A-0'ın):** `tsc` 7 hata, hepsi `@env` tip bildirimi eksik; `__tests__/App.test.tsx` jest dönüşümünde düşüyor. A-1'in eklediği hiçbir dosya yeni `tsc`/eslint hatası üretmiyor; `jest src/services` 18/18.


**Ölçülemedi:** emülatör/cihaz karesi (Android SDK yok) · yerel sunucuda
gerçek pozisyon aç/kapat (Firebase test jetonu yok; kimliksiz her yol 401
döner, bağlı/bağsız ayırt edilemiyor).

## 2026-09-21 · Hijyen (G)

**İmza parolaları HEAD'den çıkarıldı.** `android/gradle.properties` iki
parolayı DÜZ METİN taşıyordu ve dosya versiyonlanıyor:
`MYAPP_UPLOAD_STORE_PASSWORD` · `MYAPP_UPLOAD_KEY_PASSWORD`. İkisi de
silindi; **değerler bu depoda hiçbir yere yazılmadı, okunmadı, taşınmadı.**
Yerlerini dosyanın kendisi anlatıyor: depo dışında
(`~/.gradle/gradle.properties` ya da CI gizli değişkeni), Gradle aynı adla
okur. `KEY_ALIAS` ve `STORE_FILE` kaldı — onlar sır değil.

⚠ **`build.gradle` artık sessiz kalmıyor:** imza yapılandırması yalnız üç
özellik birden varsa kurulur; eksikse **hangisinin eksik olduğunu yazar**.
Eskiden yalnız `STORE_FILE` denetleniyordu ve parola eksikken derleme ham
bir Gradle hatasıyla düşüyordu.

**Stok `ios/` klasörü silindi** (88 KB, React Native'in varsayılan iOS
projesi). 2.0'ın iOS uygulaması ayrı repoda (`IOS/`); bu klasör hiçbir şey
tarafından kullanılmıyordu. `package.json`daki `ios` betiği de kaldırıldı —
olmayan bir klasörü çağırıyordu.

**Beş ölü ekran silindi** (3.288 satır): `ForgotPasswordScreen` ·
`PVPArenaScreen` · `SignalScreen` · `TerminalScreenV2` · `TestScreen`.
Ölçüm: 39 ekranın bu beşi kendi klasörü DIŞINDA hiçbir yerden anılmıyordu
(navigasyon, App.tsx, index.js dâhil). Silmeden önce ve sonra atıf sayısı
sıfırdı.

⚠ **İkisi ikinci bir bakışı hak ediyor ve bu yüzden yazılıyor:**
`SignalScreen` (1.121 satır) — "Signal" 2.0'ın beş dünyasından biri
(plan §0.3); bu ekran o dünyanın erken bir denemesi olabilir.
`TerminalScreenV2` (636 satır) — terminalin ikinci denemesi. İkisi de git
geçmişinde duruyor ve bu commit'ten geri alınabilir; **silinen şey koddur,
karar değil.**

## Reader adımları

1. 🔴 **Play Store upload key RESET gerekiyor.** Parolalar HEAD'den çıktı
   ama **git GEÇMİŞİNDE duruyor**: bu depoyu klonlayan herkes eski
   commit'lerden okuyabilir. Geçmişi yeniden yazmak (filter-repo) uzak
   depodaki her klonu bozar ve eski repo 1.3'ün canlı hattıdır — bu yüzden
   **yapılmadı**. Doğru çözüm anahtarı değiştirmektir: Play Console ›
   Setup › App signing › **Request upload key reset** (yeni keystore üret,
   Google'a yükle, eski upload key'i iptal ettir). Bu adım Reader'ındır:
   parola ve anahtar üretimi ajan işi değildir.
2. Yeni parolalar **depoya girmez**: `~/.gradle/gradle.properties` ya da CI
   gizli değişkeni.
3. `upload-keystore.jks` zaten `.gitignore`da (satır 37) — orada kalmalı.

## 2026-09-20 · M1-A2/A6
Klon alındı (4 dal, tam geçmiş), `origin` yeni repo, `eski` = `CryptoHighwayRN`
(`no_push`). Defterler yazıldı. **Sırada bir şey yok:** Android hattı M7'de açılır.
