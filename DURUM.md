# DURUM — RN (2.0 hattı)

## 2026-09-28 · A-3 kimlik + bayrak (dal `sk-kimlik`, worktree `RN-kimlik`)

**Adım 1 — bayraklar + kabuk kapısı + `SkNavigator` iskeleti.**
- `src/services/sk/sk.service.ts`: `GET /sk/bootstrap` (açık uç, girişten
  önce de) + `GET /config/flags` (kimlikli). Okunamadı → `undefined`, uydurulmaz.
  `androidGuncellemeGerekli()` hazır ama **bağlı değil**: sunucu `android`
  alanını bugün göndermiyor (S-A1) ve aynı satırı `AppNavigator`
  `/app-info/ANDROID` ile zaten okuyor.
- `src/store/flagsStore.ts`: `useFlag(key)` — kullanıcı seti → dünya seti →
  bilinmiyorsa **KAPALI** (iOS `RemoteConfigManager` ile aynı). Önbellek adı
  iOS'unki (`remoteConfig.flags.v1`); çıkışta unutulur.
- **`SK_ENABLED` adı yok** (iOS/Server/web grep 0). iOS'un kabuk kapısı
  sunucu bayrağı değil, kalıcı seçim: `SKKabukDurumu.swift › KabukModu`,
  anahtar `sk_kabuk`, `classic | sk`, varsayılan `classic`. RN aynı adı ve
  aynı değerleri kullanır; **yeni ad açılmadı.**
- `RootNavigator`: tek `if`, iki kök aynı `Main` yuvasında;
  `navigationKey={kabuk}` kabuk değişince eski yığını söker (iOS denetim #43).
  `SkNavigator`: tek rota, boş zemin (`testID sk-kok`), yazı yok.
- **Kapalı doğar:** `sk`ye geçişin oyuncuya açık yolu yok; anahtarın üç yeri A-10.

**Kanıt (jest, `__tests__/sk-kimlik/`):** kapalı → `classic-kok` var, `sk-kok`
yok · açık (`sk_kabuk=sk`) → `sk-kok` var, `classic-kok` yok · canlı geçiş
sk→classic eski kökü söker · girişsizken kabuk ne olursa Auth. tsc: yeni hata
0 (kalan 7 hata tabandaki `@env` tipi; A-0 `env.d.ts` ekliyor).
⚠ Jest koşusu A-0'ın `transformIgnorePatterns`ini bekler (`jest.config.js`
A-0'ın dosyası); kanıt aynı desen CLI'dan verilerek alındı. A-0 birleşmeden
`yarn test` bu dosyada ESM hatası verir.

**Ölçülemedi:** iki kare (Google girişi → `/config/flags` 200 → kapalı/açık).
Android SDK/AVD bu Mac'te yok (not §1.3).

**Adım 2 — Apple ile giriş (Android), bayrak ardında.**
- `auth.service.ts › signInWithApple`: `OAuthProvider('apple.com')` +
  `signInWithPopup` (RNFB'de yerel `signInWithProvider`). İstemcide gizli değer
  YOK; Firebase konsolunda Apple **Services ID** tanımı Reader'dadır.
- `hook/useAuthApple.ts`: akış Google'ınkiyle aynı (var → içeri, yok → kayıt,
  `socialProvider 'apple'`). `gorunur` = Android **ve** `SK_APPLE_OAUTH_ENABLED`.
  Bayrak girişten önce okunmalı, bu yüzden `SK_` önekli (yalnız o önek
  `/sk/bootstrap › globalFlags`e girer). Sunucuda satırı yok → **kapalı**.
- `SignInScreen` + `RegEmail`: bayrak açıkken Apple, Google'ın solunda aynı
  satırda (iOS sırası); kapalıyken ağaç 1.3'le birebir.
- **Kanıt (jest):** bayrak yok → görünmez · açık+Android → görünür, iOS →
  görünmez · var olan kullanıcı içeri · yeni kullanıcı kayda (`RegName`) ·
  Firebase reddederse içeri alınmaz. Toplam `__tests__/sk-kimlik` **22/22**.
- **Açan koşul (sıra):** (Reader) Firebase › Authentication › Apple ›
  Services ID + Apple Developer'da return URL → sonra Server'da
  `SK_APPLE_OAUTH_ENABLED` satırı (add-only, önce `allowUserIds` test hesabı).
  Sıra ihlal edilemez: bayrak önce açılırsa düğme `operation-not-allowed` alır.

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
