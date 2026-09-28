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

## 2026-09-28 · A-0 hijyen (`sk-hijyen` ← `sk` @ `bdcced8`)

`sk` dalı `main`den açıldı ve `origin/sk`ye itildi (öteki dört repoda olduğu
gibi). Çalışma `../RN-hijyen` worktree'sinde, dal `sk-hijyen`; `sk`ye
birleştirme Reader'ın. Kaynak: `ANDROID-MIMARI-NOTU.md` §5 B6–B8, §7, §8 A-0.

**Taban (dokunmadan önce ölçüldü, `yarn install --frozen-lockfile` sonrası):**
tsc **7 hata** (hepsi `@env` tipi) · eslint **71 hata / 241 uyarı**, 136
dosya (hepsi `src/**`) · jest **kırık** (`react-native-url-polyfill` ESM,
0 test koştu) · CDN/Binance isabeti **5** · ad taraması **0**.

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | Kök artıkları: 6 üretilmiş döküm silindi (geçmişte duruyor), 1.3 araç/not dosyaları `Arsiv/kok-1.3/`e taşındı (silinmedi; tablo `Arsiv/kok-1.3/README.md`), `.gitignore` döküm/log desenleri | `git status` 6 D · 17 R |
| 2 | `env.d.ts` izlenir (yalnız `@env` adları; eskiden `.gitignore`daydı → temiz klonda tsc 7 hata) · `.env.example` (3 ad + A-2 için `WS_URL` yorumu, değer yok) | `tsc --noEmit` **0** (önce 7) |
| 3 | Jest ayağa kalktı: `jest.config.js` (`transformIgnorePatterns` RN paketleri, `setupFiles`, svg eşlemesi) + `tools/jest/setup.js` (önce paketlerin kendi sahteleri: async-storage, netinfo, safe-area, device-info, gesture-handler, worklets+reanimated, localize, bottom-sheet, google-signin; yoksa dar el sahtesi: Firebase auth/messaging/app/storage oturumsuz, IAP bağlı değil, reklam yüklenmez, webview/video/blur/fast-image boş görünüm). Test dosyasına dokunulmadı. Yan bulgu: render sırasında i18n `missingKey sidebar.sections.inventory.refinement` (EN/TR ikisinde de yok; sahibi `src/**`) | `jest` **1/1 PASS** (önce 0 test, suite kırık) |
| 4 | Android yapı (B6): versionName **2.0.0** / versionCode **49** · release'te R8 + `shrinkResources` açık, keep kuralları `proguard-rules.pro` (kendi kuralını taşıyan 4 kütüphane tekrar yazılmadı; taşımayan köprüler + Unity + giriş noktaları) · release ABI yalnız `arm64-v8a` (debug listesi aynı) · `edgeToEdgeEnabled=true` · Kotlin `MainActivity`/`MainApplication` `com/pcs/cryptohighway/` dizinine taşındı (main + unity; paket bildirimi zaten buydu). Unity Java paketi `com.cryptohighwayrn.unity` **değişmedi**: Unity C# tarafı sınıfı adıyla çağırıyor olabilir, Unity projesi repoda yok → R8'de (2. sürüm) ölçülür · 16 KB hizası denetçisi `scripts/check-elf-alignment.sh` → `tools/elf_hizasi.py` (objdump'sız ELF okuyucu) | gradle: `./gradlew help` betikleri derledi, `:app` yapılandırması **SDK location not found**'da durdu → `assembleDebug`/`bundleRelease` **ölçülemedi** (SDK yok, Reader). Sürüm/imza/R8 davranışı ölçülemedi. ELF denetçisi sentetik ELF ile: 16 KB → 🟢 0, 4 KB → 🔴 1, .so'suz arşiv → ⚪ 2 |
| 5 | Nöbet takımı (§7): `tools/nobetler.sh` tek koşucu + `tools/nobet/` 9 nöbet (`ad_taramasi` · `gizli_deger` · `cdn_yok` · `simulated_yok` · `yol_paritesi` · `i18n_parite` · `tsc` · `eslint` · `jest`). Çıkış: 🟢0 · 🔴1 · ⚪2 ölçülemedi · 🟠3 borç; özet 🔴 varsa 1, yalnız 🟠/⚪ varsa 3 (**"YEŞİL DEĞİL"** yazılır, durdurmaz). Bilinen kırmızılar `tools/nobet/borc.json`da tavanla (aşılırsa 🔴; tavan yalnız düşer). Adlar depoya yazılmaz: `AD_TARAMASI` env / yerel `git config sk.adtaramasi`; yoksa ⚪. `pre-push` kaynağı + `kanca-kur.sh` yazıldı, **kurulmadı** (kancalar tüm RN worktree'lerinde ortak; A-0 `sk`ye birleşmeden kurulursa öteki dallar VAKUM'a düşer). `package.json` scripts: `typecheck` · `nobet` · `release:android` · `elf:check` | Koşu (28 sn): 🟢 ad 0 · gizli 0 · simulated 0 · i18n 706/706 · tsc 0 · jest 1/1 · 🟠 cdn 5/5 (A-2) · eslint 71 hata/241 uyarı (tavan) · ⚪ yol_paritesi (openapi.json yok, S-A1). Mutasyon: ad/gizli/cdn/simulated sahte isabetle dördü de 🔴; ad kaynaksız ⚪; yol_paritesi sahte belgeyle ⚪/🟠/🔴 üçü de |
| 6 | `scripts/release-android.sh` (SDK denetimi → `yarn install --frozen-lockfile` → nöbet → `bundleRelease -PuseUnity=false -PreactNativeArchitectures=arm64-v8a` → imza kurulmadıysa 3 → 16 KB denetimi → sürüm + sha256). Not `--immutable` yazıyordu: o Yarn 2+; repo Yarn 1 → `--frozen-lockfile`. İmza değeri okunmaz/basılmaz · `.github/workflows/ci.yml` (push `sk`/`sk-*`, PR → `sk`; node 24; tek iş: nöbetler; 3 → uyarı, 1 → kırmızı; gizli değer yok, yalnız isteğe bağlı `AD_TARAMASI`) | release betiği bu Mac'te **⚪ çıkış 2** (SDK yok) · `bash -n` temiz · ci.yml js-yaml ile ayrıştı; ilk CI koşusu push'tan sonra aşağıda |
| 7 | İlk CI koşusu `origin/sk-hijyen` @ `8a73295`: **success** (63 sn nöbet) — yerel ile aynı tablo, tek fark `ad_taramasi` ⚪ (`AD_TARAMASI` gizli değişkeni tanımlı değil). Node 20 action uyarısı → `checkout@v5` · `setup-node@v5` | GitHub Actions run `36363102398` |

**A-0 sonucu (kabul ölçütüne göre):** tsc **0** ✓ · jest **1/1** ✓ · `tools/nobetler.sh` koşuyor ✓ (yerel + CI) · ad taraması **0** ✓ · **eslint 0 DEĞİL: 71 hata / 241 uyarı** — hepsi `src/**`, A-0 sahipliği dışında; borç tavanında (`tools/nobet/borc.json`), tavan aşılırsa 🔴 · gradle **ölçülemedi** (SDK yok). `sk`ye birleştirme Reader'ın.

**Açık borçlar (sahipli, tavanlı):** `cdn_yok` 5 → A-2 · `eslint` 71/241 → `src/**` sahipleri · `yol_paritesi` ⚪ → S-A1 `openapi.json` + A-1 · i18n `missingKey sidebar.sections.inventory.refinement` (jest render'ında görüldü; EN/TR ikisinde yok) → `src/**` sahibi.
**Reader/orkestra adımları:** Android SDK + AVD (gradle kanıtı için) · isteğe bağlı GitHub gizli değişkeni `AD_TARAMASI` (CI'da ad taraması ⚪ → 🟢) · A-0 `sk`ye birleşince `tools/nobet/kanca-kur.sh` (pre-push, tüm RN worktree'leri).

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

**REBOOT öncesi (09-28 03:4x):** son commit `1b12027`, commit'siz dosyalar 0, sıradaki adım: yok — A-0 bitti; `sk-hijyen` → `sk` birleştirmesi Reader'da, sonra orkestra `tools/nobet/kanca-kur.sh`.
