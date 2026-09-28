# DURUM — RN (2.0 hattı)

## 2026-09-28 · A-4 · Para yolu (dal `sk-para`, worktree `../RN-para`, taban `bdcced8` = origin/sk; Fable 5.1 · High; Android notu §1.1 IAP · §4 · §5 B5 · §8 A-4)
**REBOOT öncesi (09-28 03:4x):** son commit `84b7f0c` (origin/sk-para ile eşit), commit'siz dosya 0, sıradaki adım: orkestra `sk`ye birleştirir → S-A1 iki add-only istek → SDK gelince `assembleDebug` + emülatör.

**Kanıt defteri:** `docs/A4-PARA-YOLU-2026-09-28.md` (karar tablosu, PBL ölçümü, sunucu kanıtı, ölçülemeyenler).
**Yapılan (4 commit):**
- `09ccce3` `hook/iap/teslimKarari.ts` — sunucu cevabı → "Play işlemini bitir / bırak" hükmü (iOS `handleIncoming` ikizi; kodlar sunucudan: `TRANSACTION_ALREADY_CLAIMED` · `SUBSCRIPTION_OWNED_BY_OTHER_ACCOUNT` · `RESTORE_OWNERSHIP_MISMATCH` bırak; 410/503/400-reddi/ağ bırak; 200 ve sade 409 bitir) · `hook/iap/hesapJetonu.ts` — Server/iOS ile aynı UUID (saf SHA-256; Server vektörleri) → `obfuscatedAccountIdAndroid`. **42 jest yeşil** (`__tests__/iap`).
- `c0ad622` `useIAPController` yeniden: `pending` sunucuya gitmez · misafir kapısı · gövde `REQUEST_SHAPES` birebir (ITEM/TOPUP/**PACK** — PACK RN'de yoktu) · `delivered` okunur · tek seferlik **consume** (TOPUP `isConsumable:false` idi → K5) · bırakılan işlem bırakılır · sunucu önce consume ettiyse bitmiş sayılır · bağlantıda `availablePurchases` kurtarma (rota defteri `iap.grantRoutes.v1`, iOS ikizi) · `caravan.service.purchase` `{delivered}` döner · `AppError.backendCode` (release'de sahiplik 409 ayrımı için) · EN/TR `iap.*` (parite 711/711 → 712/712).
- `28610d4` `useSubscriptionController`: restore **sonsuz döngüsü** kapandı (isRestoring ↔ effect) · yalnız plan ürünleri restore edilir · `teslimKarari` · dürüst 6 dallı özet · jeton · i18n (gömülü Türkçe kalktı) · `useSubscriptionCheck` i18n.
- `2d1b7b4` Reklam: `services/ads/adReward.service.ts` + `hook/ads/useAdPlacementStatus.ts` (`GET /caravan/ad-reward/status`, fail-closed) · `WatchAdSection` placement başına kart, sunucu Gold miktarı + kalan hak, `custom_data="<uid>:<placement>"`; "USD kazan" yazısı kalktı · hesap silme `DELETE /users/me` (204; sunucu Firebase kullanıcısını da siler), LogoutSheet sunucu reddinde çıkış yapmaz, `auth/user-not-found` = başarı; `deleteAccount.failed` EN+TR.
**Kanıt:** `tsc` 0 hata (taban 7 `@env` hatası A-0'da kapanıyor, aynen) · eslint sahip dosyalarda 0 hata (CaravanContent'te 2 eski hata: `CaravanTabBar` / `index.tsx`, dokunulmadı) · jest 42/42 · **PBL 8.0.0** (`openiap-google 1.3.10` POM → `billing-ktx 8.0.0`) · yerel sunucu mock adapter TEST DB **8/8** (ITEM · TOPUP+idempotent · kurtarma dizesi · PACK · 409 sahiplik · 400 · 503+PurchaseIncident · sıkı şema) — kaynak `docs/a4-sunucu-kaniti.test.ts.txt`, Server ağacında iz yok.
**ÖLÇÜLEMEDİ:** Play sandbox (Reader: upload key reset + internal track) · gradle/PBL çözümlemesi ve her Android karesi (SDK/emülatör yok) · ⚠ kanıt koşusunda başka oturumun jest'i test DB'deydi.
**Birleştirene not (dosya sahipliği dışı, küçük):** `src/services/caravan/caravan.service.ts` (`purchase` sözleşmesi) · `src/services/profile/profile.service.ts` (`/users/me`) · `src/utils/error.ts` (`backendCode`) · `src/hook/terminal/terminal.hook.ts` (1 satır) · `src/components/Sheet/LogoutSheet.tsx` · `CaravanContent/{index.tsx,hooks/useCaravanController.ts,components/WatchAdSection.tsx}` · `locales/{en,tr}.json` (ekleyici). A-1 `src/services/**` ile çakışırsa bu dalın satırları korunur (sözleşme değişikliği).
**Server add-only istekleri (S-A1'e):** `google.adapter.ts` `obfuscatedExternalAccountId` okusun (jeton bugün gönderiliyor, sunucu bakmıyor) · `GET /purchases/packs/catalog` `googleProductId` döndürsün.
**Açık (A-12 / Classic yüzeyi):** `SubscriptionBody.tsx` gömülü Türkçe + `'N/A'` fiyat; `caravan.iapNotReady` bandı.
**Sıradaki:** orkestra `sk`ye birleştirir (A-0 `sk-hijyen` ile `package.json`/locale çakışması elle) → SDK gelince `assembleDebug` + emülatörde Play test kartı (`android.test.purchased`) → Reader sandbox: TOPUP iki kez al (ikincisi teslim), başka hesapla restore (409 metni), sunucu kapalıyken al (kuyruk metni + sonraki açılışta teslim).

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
