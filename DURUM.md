# DURUM — RN (2.0 hattı)

## 2026-10-01 · A-16 MAĞAZA (dal `sk-magaza` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420`, worktree `RN-magaza`)

iOS `View/Main/Purchase/PurchaseScreen` (3.320 satır) ve `SubscriptionStatus` (571) Android'de; iOS `origin/sk` @ 4e6228de, Server `sk` @ 07838f36 **salt okundu** (`git archive` → scratchpad). Sahiplik yalnız `src/sk/ekranlar/magaza/**` + `__tests__/sk-magaza/**`; ortak dosyaya dokunulmadı (DURUM hariç).

| Parça | Ne |
|---|---|
| `MagazaEkrani` | PREMIUM şeridi + ⓘ rehber · VIP kartı (yalnız sunucu açıksa) · ekonomi sözleşmesi · 3 sekme · **sekmeye göre** dipnot + Terms · Privacy |
| `AbonelikSekmesi` | 4 kademe kartı (sunucu `tierLevel`), fiyat **Play'in yinelenen fazından**, deneme satırı yalnız satın alınacak (ilk) teklifin ücretsiz fazında; aktif/sıradaki basamak; hediye şeridi envanterden; karşılaştırma tablosu; LFA düşme oranları; geri yükle → A-4 `restore()` |
| `GoldSekmesi` | Gold kademeleri `/caravan/topups` (miktar sırası, Pouch/Chest/Vault, reforge çıpası, BEST RATE yalnız her fiyat varken) · **GET H2O** (h2o_tier_1..3) · iki para kuralı sayfası |
| `PaketSekmesi` | Genesis (sunucu saatiyle sayaç, Google ürünü katalogdan `key` ile) · Starter (`starter_499`ün Google ürünü) · dinamik raf |
| `AbonelikDurumuEkrani` | aktif (Renews/Expires durumdan) · erken destekçi ömür boyu · abonelik yok kartı → mağaza |
| `rotalar.ts` | A-13 kancası: `purchaseSubscriptions` · `purchaseGold` · `packs` → `SkMagazaVitrin` (sekme) · `subscriptionStatus` → `SkMagazaUyelik`. `component` GETTER, adlar importsuz `adlar.ts`te: ekran kayıttan önce yüklenince döngü hem bileşeni hem adı `undefined` yakalıyordu (A-24 notu; yükleme sırası testi önce 🔴, düzeltmeyle 🟢, getter sökülünce yine 🔴) |
| `dil/` · `sunucu-aynasi/` · `nobet.sh` | dil tablosu iOS'tan **194 anahtar** (anahtar listesi KODDAN okunur) · Server alan aynası · ikisinin `--dogrula` nöbeti |

**Para yolu A-4'ün, salt kullanıldı:** `useIAPController` (TOPUP/PACK) · `useSubscriptionController` · `caravan.service.purchase` · `teslimKarari`. Sekmeler ayrı ağaç → aynı anda **tek** `useIAP` dinleyicisi. Fiyat yalnız Play'den; yoksa düğme kapalı + `offer.fault.storeNotReady`.
**H2O kapısı = sunucunun ödeme kapısı:** şemsiye `SK_BOOTSTRAP_ENABLED` **dünya** değeri (`/sk/bootstrap`; sunucu `skAcikMi` allowlist okumaz) + modül `SK_IAP_H2O_ENABLED` **kullanıcı** değeri (`/config/flags`), TAZE okunur (A-3 önbelleği para kapısında kullanılmaz). Kapalıyken Play ürünü bile istenmez.

| Kanıt | Sonuç |
|---|---|
| `tsc` | **0** |
| jest tam | **384/384** (A-13 tabanı 303 + mağaza **81**: kurallar 20 · dil 5 · servis 7 · sözleşme 25 · ekran 20 · kayıt uçtan uca 4) |
| Sözleşme | uçlar Server rota tablosunda · okunan alanlar ⊆ Server aynası · H2O bayrak adları/kaynağı/410 kodu · paket anahtarları · `kayitDenetimi` temiz · çekmece GOLD/SUBSCRIPTIONS/MEMBERSHIP gerçek `SkNavigator`da mağazaya gider |
| Mağaza nöbeti | `nobet.sh` 🟢 (iOS 4e6228de · Server 07838f36, hem sabit kopya hem kardeş klasörler) · mutasyon: TR değeri 🔴 · ayna alanı 🔴 · kaynak yok ⚪ |
| Mutasyon (ürün) | **11/11 kırmızı**: H2O tek bayrak · fiyatsız abonelik açık · "—" hazır · kapalı H2O Play'e gider · deneme son teklifi anlatır (ilk turda KAÇTI → test güçlendi) · raf kurucuyu çizer · sahte alan sözleşmede · ağ hatası boş liste · dipnot sekmesiz · şablon anahtar · boş kayıt tablosu; hepsi geri alındı · +1: statik `component` → yükleme sırası testi 🔴 |
| `POST /purchases` (mock adapter) | **9/9** — KENDİ DB'm `cryptohighway_sk_magaza_a16_test` (migrate deploy; reset yok) + KENDİ Redis'im 127.0.0.1:6391 (PID'iyle kapatıldı); dev DB / ortak test DB / 6380 dokunulmadı. RN kuralları içe aktarıldı: GOLD liste→gövde→teslim+tekrar · H2O INACTIVE listede yok · bayrak kapalı → istemci kapalı + sunucu 410 → A-4 bırakır · **allowlist-yalnız şemsiye: `/config/flags` "açık" der, sunucu 410 — istemci dünya değerini okuduğu için kapalı** · açık → 250 H2O = 25.000 centi · katalog/PACK · Genesis eşleme · planlar/VIP/sıra alanları. Belge kopyası `src/sk/ekranlar/magaza/kanit/sunucu-kaniti.test.ts.txt` |
| Nöbetler | 🟢 8 · 🔴 0 · 🟠 1 (eslint 69/239 tavanda; mağaza 0) · ⚪ 2 (ad listesi · openapi yok) · ad taraması elle **0** |

**ÖLÇÜLEMEDİ:** Play sandbox (upload key, Reader) · emülatör/kare ve M0 yan yana görsel kabul (AVD yok) · Gradle (dilim başına koşulmaz, birleşimde) · RN'de analitik hattı yok → `store_view`/`purchase_*` taşınmadı (uydurulmadı).

**Bulgular → sahibine (önerimle):**
1. 🔴 **A-4 · kurtarma açılışta koşmuyor (kod okundu):** `react-native-iap` 14.5 `useIAP` bağlantıda `availablePurchases` DOLDURMAZ — yalnız satın alma olayından sonra (`node_modules/react-native-iap/src/hooks/useIAP.ts:347-425`). A-4'ün "bağlantıda kurtarma" etkisi yarım kalmış işlemi uygulama açılışında teslim etmez. Öneri: bağlanınca `getAvailablePurchases()` çağrısı (A-4'ün dosyası).
2. 🔴 **A-4 + Server · tek seferlik paket Play'de tekrar satılıyor (ÖLÇÜLDÜ):** PACK consume edilir → ikinci alım yeni makbuz → sunucu **200 delivered:true** (yeniden verir; Apple'ın "yeniden indirme" kapısı Google'da tetiklenmez). Öneri: Play'de PACK acknowledge (consume değil) + sunucuda GOOGLE için kullanıcı-başı paket sahipliği; katalog `owned` (add-only) → mağaza "Owned" çizebilir. Bugün "Owned" uydurulmuyor.
3. 🟠 A-4: tek seferlik ürünler için geri yükleme işlevi dışarı açık değil → Paketler sekmesinde ölü düğme çizilmedi (iOS'ta var). · `useIAPController` abonelik alımını ITEM diye gönderir (iki kanca aynı anda bağlıysa) → mağaza sekme başına tek kanca bağlar. · `delivered:false` + REFUNDED ayrımı yok (iOS O-4 "geri alındı" tostu) → `caravan.service.purchase` gövdedeki `status`u atıyor. · Hükümler sistem `Alert`i (iOS RDL kartı).
4. **Reader (hukuki metin):** `purchase.legal.autorenew` ve `subs.trial.line` "Cancel in Settings" diyor; Android'de iptal Google Play › Abonelikler. Öneri: Android'e özel EN/TR satır — hukuki metin Reader'ın.
5. A-7: kademe/düşme kimlik renkleri `magaza/renkler.ts`te (kaynak satırlarıyla) → `KIMLIK_RENKLERI` adayı.
6. Görsel farklar (kare yok, ölçülemedi): giriş/sekme ışığı, kart açılış yayları, yıldız fonu, taç/paket teslim törenleri (iOS global sahneleri; RN'de karşılığı yok) → görsel dilim (A-12). Kuşanılan doktrin RN'de yok → nötr RONIN; LFA seri/zirve yerel kaydı yok → yol defterinde yalnız Order sırası.
7. Orkestra: `tools/nobetler.sh`e tek satır `"src/sk/ekranlar/magaza/nobet.sh"` · test DB `cryptohighway_sk_magaza_a16_test` duruyor (silme kararı orkestra/Reader).

**Sıradaki:** orkestra `sk-magaza`yı (A-13 `sk-kayit`i içerir) birleşime alır → Reader: Play sandbox (upload key) → A-11'de emülatör kareleri.

## 2026-10-01 · A-13 rota kayıt kancası (dal `sk-kayit` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-kayit`)

12 ekran dilimi (A-14…A-25) artık ORTAK bir satıra dokunmadan ekran doğurur. Davranış değişmedi: 12 grup dosyası boş doğdu → tablo **27 ekran / 51 boş kök** aynen.

| Parça | Ne yapıyor |
|---|---|
| `src/sk/ekranlar/kayit.ts` (yeni) | Sözleşme tipi `SkGrupRotalari` · 12 grubun listesi `skGruplari()` (satırlar A-13'te yazıldı) · kabuk adları `SK_KABUK_ROTALARI` (SkKok · SkBosKok · 18 CH ekranı) · `kayitDenetimi()` |
| `src/sk/ekranlar/<grup>/rotalar.ts` × 12 (yeni, boş) | sosyal A-14 · ayarlar A-15 · magaza A-16 · defterler A-17 · ilerleme A-18 · sezon A-19 · lonca A-20 · salon A-21 · sefer A-22 · rehber A-23 · paket A-24 · piyasa A-25 |
| `yol.ts` | 78 satırlık tablo artık **taban** (`YOL_TABANI`, dilimler dokunmaz); `yolTablosu()` grupları üstüne bindirir (ilk okumada, tembel) |
| `SkNavigator.tsx` | CH ekranları veri tablosu (`Record<SkChRotasi, …>`, ad listesiyle tsc'de eş) + grup ekranları + boş kök → tek döngü |
| `yol.test.ts` | Sayı TABLODAN: taban 27/51 donuk, birleşik = 27+n / 51−n, toplam 78 · çift kayıt 0 · `yolYurut` ve ⓘ testleri sabit ad yerine tablo üstünden (bir dilim yol açınca bu test kırılmaz) |
| `__tests__/sk-ekranlar/kayit.test.tsx` (yeni) | Uçtan uca: deneme grubu `worldChat`ı açar → gerçek `SkNavigator` → çekmece WORLD CHAT grup ekranına gider; LFK boş kökte kalır |

### Sözleşme (dilimler için, bağlayıcı)

| Kural | Ayrıntı |
|---|---|
| Dosya | `src/sk/ekranlar/<grup>/rotalar.ts` A-13'te **boş doğdu**. Dilim dosyayı YARATMAZ: son adımda `git merge origin/sk-kayit` (A-13 `sk`ye girdiyse `origin/sk`) alır, dosyayı **düzenler** → add/add çakışması yok. |
| Biçim | `import type { SkGrupRotalari } from '../kayit';` · `export const rotalar: SkGrupRotalari = { yollar, ekranlar, devralir? };` |
| `yollar` | `Partial<Record<SkYol, { rota; params?; once? }>>` — grubun sahiplendiği yol → gerçek varış. Tabanda `bos` olan yol açılır. |
| `ekranlar` | `{ ad, component, options? }[]` — her dünya yığınına döngüyle kaydedilir. Ad bütün gruplarda tek, öneri `Sk<Grup><Ekran>` (ör. `SkSalonGames`); kabuk adları alınamaz. Her yolun `rota`sı kayıtlı bir ekran olmalı (kendi ekranın ya da CH adı, ör. `Profile` + params). İç ekranlar (DM, maç detayı) yolsuz da kaydedilebilir. |
| `devralir` | Tabanda zaten GERÇEK varışı olan yolu ezmek için adıyla izin. Bugün tek örnek: salon `fightArena` (LockScreen). Yoksa çift kayıt. |
| Import | Ekran bileşeni statik import edilebilir; gruplar ilk çağrıda okunur → ekran `yolYurut` import etse de döngü açılışta kırılmaz. |
| Dokunulmaz | `yol.ts` · `SkNavigator.tsx` · `kayit.ts` · `yol.test.ts`. Kendi testinde `expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([])` çağrılabilir. |
| Geri alma | Grup dosyası boşa dönerse yol kendiliğinden dürüst boş köke döner (eksiltme yok). |

### Kanıt

| Ne | Sonuç |
|---|---|
| Taban (değişiklikten önce) | tsc **0** · `__tests__/sk-kabuk` **38/38** |
| Bu ağaç | tsc **0** · `sk-kabuk` + `sk-ekranlar` **46/46** (6 dosya; `yol.test` 9 · `kayit.test` 3) · eslint değişen dosyalarda **0** · ad taraması (elle, diff + yeni dosyalar) **0** |
| Mutasyon (9 kırmızı beklenen) | iki grup aynı yol 🔴 · iki grup aynı ekran adı 🔴 · grup ekranı `Activity` adını alır 🔴 · `devralir`sız `fightArena` ezilir 🔴 · kayıtsız rota 🔴 · `yol.ts` bindirmesi kapatılır 🔴 · `SkNavigator` grup ekranlarını kaydetmez 🔴 · CH tablosundan bir satır eksik 🔴 (tsc) · taban satırı değişir 🔴 → **9/9 kırmızı**, hepsi geri alındı |
| Pozitif | tek grup kaydı → yeşil, 28/50 tablodan · salon `fightArena` + `devralir` → yeşil · **12 dilimin 37 yolu birden** (PARITE §3) → tsc 0, **46/46** yeşil, birleşik **63/15**, hiçbir ortak dosya değişmeden |
| Nöbet (`tools/nobetler.sh`, 121 sn) | 🟢 8 · 🔴 **0** · 🟠 1 (eslint 69/239, tavanda; yeni dosyalar 0) · ⚪ 2 (ad listesi · openapi.json yok) · jest tam **303/303** |

**Açık notlar:**
- Dünya içinde açılan (`icindeAcilir`) bir yol gruba yazılınca ray çipi onu artık İTER (boş kök yok → `yolYurut`). Bugünkü RN gerçek ekran davranışıyla aynı; ekranı kabuğun içine gömmek A-12'nin işi.
- `kabuk.test` ARCADE · EVENTS · arenaDuel · COUNCIL · LFK'yı boş kök olarak sınıyor. A-14…A-25'in hiçbiri bunları almıyor (37 yollu simülasyonla ölçüldü). A-26 (arcade/events) · A-30 (council) · A-32 (arena) · A-33 (lfk) gelince o satırlar onların işi → orkestra o dilimlere söyler.
- 37 yollu simülasyonun paralel koşusunda `kabuk.test` + `kayit.test` bir kez konsol çıktısı verdi; tek başına tekrar koşunca görülmedi, içeriği **yakalanamadı**.
- A-21 (salon) oturumu sözleşmeyi soru-cevapla aldı: dosyayı yaratmayacak, `devralir: ['fightArena']` yazacak.

**Sıradaki:** orkestra `sk-kayit`i `sk-birlesim2`ye (ya da `sk`ye) birleştirir → dilimler son adımda onu alıp kendi `rotalar.ts`ini doldurur.

## 2026-10-01 · A-2 devamı · `sk:wallet` dürtüsü (dal `sk-ws-cuzdan` ← `origin/sk-birlesim` @ `1891aba`, worktree `RN-ws-cuzdan`)

Birleşimin 🔴1'i kapandı. Server şeması salt okundu (`sk` @ `6df614c7`): `wssOnline.ts` → `{ type: 'sk:wallet', payload: { reason } }`, **bakiye yok**; sebepler `cuzdan.socket.ts` › `SkCuzdanDurtuSebebi` (8). iOS hiçbir dalda `sk:wallet` işlemiyor (grep 0); emsal aynı kalıptaki `clash:changed` (dürtüde oku, yoklama yok).

| Ne | Kanıt |
|---|---|
| `GELEN_TIPLER` += `sk:wallet` | `mesajSeti.test` 🟢 |
| `cuzdanDurtusu.ts`: dürtüde `['wallet',uid]` (memory-core = P1X) · `['user-item-by-code',uid]` (GOLD/H2O her seviye) · `['user-items',uid]` bayatlatılır → açık sorgular REST'ten yeniden okur; payload'dan sayı okunmaz; uid yoksa no-op. `WebSocketProvider` çağırır, dinleyicilere iletim sürer | `cuzdanDurtusu.test` 8/8: gerçek `QueryClient`le hedef anahtarlar bayat, başka hesap/veri taze, değer yerinde · Server aynası (sebepler birebir, kare yalnız `{reason}`) |
| Mutasyon: tip silindi · sebep silindi · envanter anahtarı silindi · dürtü yutuldu | 4/4 kırmızı, geri alındı |

**Ağaç:** `tsc` **0** · jest **174/174** (25 dosya) · nöbet 🟢 6 · 🟠 1 (eslint 69/239 tavanda; yeni dosyalar 0) · 🔴 1 `sk_kabuk_sozlesme` (A-10 iOS kayması, `sk-kabuk2`nin; dokunulmadı) · ⚪ 2 (ad listesi · openapi.json yok) · ad taraması elle **0**.

**Açık not:** H2O'yu RN bugün okumuyor (`ustBarOzeti` `-`); anahtar ön eki onu da kapsar, okuyan gelince ek iş yok. iOS'ta `sk:wallet` işleyicisi yok → iOS sahibine.

## 2026-09-30 · A-10 devamı — kabuk sözleşmesi iOS `sk` @ `abf0592b`e hizalandı (dal `sk-kabuk2` ← `origin/sk-birlesim` @ `1891aba`, worktree `RN-kabuk2`)

**Bulgu:** iOS `sk` `d14debbc` → `abf0592b` (166 commit), Server ⓘ `craft` değişti → `sk_kabuk_sozlesme` 🔴, üreticiler yeniden koşunca `__tests__/sk-kabuk` 8/27 kırık. Kaynaklar **salt okundu**: iOS `abf0592b` + Server `6df614c7` `git archive` ile scratchpad'e çıkarıldı, üreticiler oradan koştu (onların ağacına yazılmadı).

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | **Üreticiler:** `sozlesme-cikar` Pro piyasa tablosunu (`proPiyasalari`) ve iOS `SK/Ekranlar/SKRayKoku.swift`ten dünya içinde açılan yolları (`icerideAcilanlar`: M3 6 · M4 4 · CH 29) okur; eski hâl Pro pilini beş seçenekli sanıyordu. `dil-cikar` `sk.m3.durum.*` önekini alır. `bilgi-ayna` `--ios/--server` alır ve boş köklerin 14 Server ⓘ grubunu aynalar | sayım **5 dünya · 5 pil · 9 ray · 60 çip · 78 yol** (FORGE → QUANTUM REFORGE birleşti; TME → TRUE MIND; yol 60 + M1-E 2 + M3 9 + M4 7) · dil **226/226** · ⓘ **105 EN sayfa** (13 → 105) · üç `--dogrula` 🟢 hem sabit kaynağa hem `../IOS` (o an `560ddd1a`) |
| 2 | **`yol.ts` 78/78:** 27 gerçek RN ekranı · **51 dürüst boş kök** (`{ bos: gerekçe, bilgi? }`). Eksiltme yasak: iOS'ta olan her yol Android'de bir yere çıkar. M3/M4/M2 yollarının ⓘ'si iOS kökününki (`council.page` · `arena.duel` · `lfa.focus` · `packs.odds`…; BTC FALL iOS'taki gibi ⓘ'siz). `mergeFall` → boş kök (RN `MergeFallScreen` Classic Unity oyunu, SK MERGE FALL ayrı ekran) | `yol.test` 4/4 (sayı 27/51 kilitli · her ⓘ katalogda) |
| 3 | **`SkBosKok`** (iOS `SKM3KokIskeleti` + `SKYuzeyKarti` + `SKYuzeyDurumu`): başlık = çipin/satırın KENDİ anahtarı (`yolAdi`), ⓘ, tek satır `OFFLINE · NOT CONNECTED`. İki yerde: ray çipinden **dünya içinde** (iOS `SKRayKoku`: üst çubuk + pil + ray yerinde, çip seçili, `rayCipi`), çekmeceden **itilen** `SkBosKokEkrani` (geri + başlık; `SkNavigator` her yığına kaydeder). **Legend kökü** iOS `SKLegendKoku` gibi boş kök (`legend.page`) | `kabuk.test` ARCADE/EVENTS/PVP/COUNCIL dünya içinde · LFK itilir + geri |
| 4 | **D7 daraldı:** yalnız `henuzYok` çipler (iOS'ta da kapalı: LESSONS · SIGNAL BOARD…) çizilmez; her `yol` çipi ve çekmece satırı çizilir. SK·AI'nın LIVE FLOW / TOKEN REPORT çipleri artık `kok` (iOS I-d) | `kabuk.test` D7: ARCADE · ACHIEVEMENTS · BTC FALL · TRUE MIND var, TME yok, SIGNAL BOARD yok · çekmece LFK · WORLD CHAT var |
| 5 | **Pro piyasa pili** (iOS M1-E · E-2): pil seçili coin'in piyasaları (BTC · ETH/PAXG · SOL/KEY); tekrar basış coin'i döndürür, piyasa coin'e döner; pil yalnız piyasayı seçer, kök değişmez; piyasa oturum tercihi (kayıt yok), coin `sk_pil_pro`da kalır. ⓘ NEXT ON PRESS = sıradaki coin | `durum.test` 9/9 · `kabuk.test` Pro piyasa |
| 6 | Nöbet `sk_kabuk_sozlesme.py` sayım kilidi 61/60 → **60/78** (iOS guard Y1/Y7/Y7b/Y8 tablolarıyla aynı) · `sozlesme.test` iOS tablolarını birebir taşır (RAYLAR · VARISLAR · SK_FAZLASI · Pro piyasa · SKRayKoku kümesi) | nöbet 🟢 · `sozlesme.test` 12/12 |

**Kanıt (bu ağaç):** `__tests__/sk-kabuk` **38/38** (5 dosya) · jest **176/177** — tek kırık `mesajSeti.test` (`sk:wallet`, birleşimden beri bilinen; sahibi paralel `sk-ws-cuzdan`, dokunulmadı) · `tsc` **0** · eslint kendi dosyalarımda 0 (repo 69/239 tavanda) · nöbet: 🟢 6 · 🔴 1 (jest = `mesajSeti`) · 🟠 1 (eslint borç) · ⚪ 2 · ad taraması (elle) **0**.

**Gradle:** `assembleDebug` **BUILD SUCCESSFUL** (9 dk 8 sn, 968 görev, `app-debug.apk` 218 MB) — SDK `ustareader`ınki (`ANDROID_HOME=/Users/ustareader/Library/Android/sdk`, orkestra 2026-09-30), JDK 17 Homebrew, `-Pandroid.builder.sdkDownload=false`; `local.properties` yazılmadı, daemon `--stop` ile kapatıldı. ⚠ **O SDK'ya iki yazma oldu:** (1) yazılabilirlik yoklaması boş bir `.w` dosyası yarattı, hemen silindi; (2) Gradle'ın SDK okuyucusu var olan `.knownPackages` önbelleğini (16 bayt paket özeti, Mart'tan beri) yeniden yazdı — eski değer geri getirilemez, Android Studio kendisi yeniden üretir. Sonraki koşular için: SDK'yı kendi kullanıcımıza kopyalamak ya da o dizini salt-okunur açmak.
**Emülatör karesi: ÖLÇÜLEMEDİ** — SDK'da `cmdline-tools` (avdmanager) yok, AVD kurulamadı; kurulsa da SK kabuğu Google girişinin arkasında ve kimlik girilmez. 13 kabuk karesi + `gfxinfo` hâlâ ölçülemedi.

**Bilinen farklar → sonraki sahibi:** iOS gerçek CH ekranlarına giden ray çiplerini de dünya içinde açar (`SKRayKoku.ekranlar`: ACTIVITY, WALLET…); RN'de gerçek ekranı olan çipler bugün İTİLİR (ekranı kabuğun içine gömmek A-12'nin `contentInset`/kaydırma kanalı işiyle birlikte) · iOS'ta dolu M3/M4 ekranları (Arcade · Events · Manipulation · Token Launch · LSA · Merge Fall · SK Packs) Android'de boş kök → her biri kendi A-işiyle `bos` → `rota` · Pro piyasa seçimi RN `ProScreen`e akmaz (Pro ekranı kendi coin'ini tutuyor, A-10'dan beri bilinen) · TRUE MIND: RN Activity'de kart yok → boş kök.

**Sıradaki:** `sk-kabuk2` → `sk` birleştirme (Reader/orkestra) · `mesajSeti` yeşili `sk-ws-cuzdan`dan · A-12 CH çiplerini dünya içine alır.

## 2026-10-01 · A-7 tema/token (`sk-tema` ← `origin/sk` @ `1891aba`, worktree `RN-tema`)

SK temasının Android evi `src/sk/tema/**`. `@ch/sk-core` paketi henüz yok (W-A1; web reposunda `packages/` yok, ölçüldü) → token'lar burada, paket gelince **tek satırla** taşınacak biçimde ayrıldı.

| Katman | Dosya | Not |
|---|---|---|
| Çekirdek (RN'siz, paket adayı) | `tokens.ts` · `roller.ts` · `cekirdek.ts` | 9 palet · site token'ları · Pro(=Classic) kaynak dalları · 16 yazı rolü · ölçüler · hareket · rol fonksiyonları. Taşınma: `cekirdek.ts` → `export * from '@ch/sk-core/theme';` |
| RN katmanı | `useTema.tsx` · `stil.ts` · `yonetici.ts` · `platform.ts` · `index.ts` | `useTema()` (etkin tema: yerel zorlama → Classic=Pro → seçim → Default) · `temaStili()` (tema başına bir kez `StyleSheet.create`) · `SkTemaKapsami` (h.54 tipi yerel zorlama) · seçim `sk_tema`/`sk_yazi` (iOS anahtar adları) · Android font eşlemesi |
| Sözleşme | `sozlesme/uret.mjs` → `ios-tema.json` + `classic-palet.json` · `sozlesme/nobet.sh` | iOS `SKTema`/`TemaYonetici`/`RDLYazi`/`RDLOlcu`/`RDLMotion`/`Color.swift` + asset kataloğu + Server `site.shell.ts` salt okunur; `--dogrula` 0/1/2 |
| Kabuk köprüsü | `src/sk/kabuk/tema.ts` → `export * from '../tema'` | A-10'un geçici dosyası; çağıran 14 dosyaya dokunulmadı |

**Kanıt:** tsc **0** · jest **275/276** (taban 165/166 + 110 yeni; tek kırmızı bilinen `mesajSeti`, A-2) · **81/81 rol × tema çifti** (`roller81.test.tsx`: 9 tema × M0 `roles-audit.js`in 9 rolü; iki RN grameri — hazır `useTema().rol` ve `temaStili` ilkelleri — RENDER edilip iOS JSON'undan hesaplanan imzayla eş) · 144 renk hücresi (16 `rdl*` × 9) · 16 yazı rolü · 9×7 ölçü · hareket · Default = `site.shell.ts :root` · Classic RN paleti (76 renk) donduruldu · eslint yeni dosyalarda 0 (nöbet 🟠 69/239, tavanda) · ad taraması 0 · `sozlesme/nobet.sh` 🟢 · **Gradle `assembleDebug` BUILD SUCCESSFUL** (3 dk 47 sn, 926 görev; `ANDROID_HOME=~/sk-data/android-sdk`, JDK 17, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, `--no-daemon`) → `app-debug.apk` 79,6 MB, sha256 `882cf2e77f1891ee…`. ⚠ Debug APK JS'i gömmez (Metro'dan okur): bu kanıt native derlemedir; JS tarafının kanıtı tsc + jest.
**Mutasyon:** 81'lik test → Default soluk 1 bit 🔴2 · Pro kart köşesi 🔴1 · Dōjō etiket ailesi 🔴4 · ⓘ alfa 🔴9 · rozet aralığı 🔴9 · kart opaklığı 🔴1 · sistem fontu 🔴16. Üretici `--dogrula` → iOS'ta Simple kazanç 1 bit / etiket aralığı / panel yayı üçü de 🔴; iOS yoksa ⚪ 2.

**Bulgular (davranış değişikliği, bilerek):**
1. **Panel yayı iOS'tan farklıydı.** A-10 geçici dosyası `{damping 20, stiffness 240}` = ζ 0,65; iOS `.spring(0.34, 0.86)` = ζ 0,86. Artık fizikten çevriliyor (`yay()`: k = (2π/0,34)² ≈ 341,5 · c ≈ 31,8). Çekmece/kapsül/ⓘ daha az yaylanır — iOS'la aynı.
2. **Classic kapsamında SK bileşenleri Pro paletiyle çizilir** (iOS `etkinTema` = `classicTema`). Etkilenen: `Sidebar`daki `SkKabukAnahtari`, `RootNavigator`daki `SkYeniKabukKarti` (önceden Default renkleri). Kare **ölçülemedi** (emülatör karesi A-7 kapsamı dışı; A-10 karnesiyle).
3. Kabuğun `yaziRolu()`su her temada mono veriyordu; artık temanın preseti (Simple/Focus sistem sans, Pro/Dōjō Inter gövde). Default'ta çıktı birebir aynı (test: eski 24 renk + yazı imzası).
4. Inter'e `fontWeight` verilmez: Android `ReactFontManager` ağırlıklı istekte `Inter-Bold_bold.ttf` arar, bulamayınca sistem sans'ına düşer (`platform.ts`).

**Açık notlar:** `rdl()`/`yaziRolu()`/`OLCU` TEPKİSİZ (çağrı anını okur); seçici kapalıyken (yalnız Default) doğru. Tepkili yol `useTema()` — kabuğun göçü A-10 sahibinin işi. · iOS varsayılan teması bugün `.pro` (plan §0.6 açık madde); RN Default açar (`VARSAYILAN_TEMA_IOS` yazılı). · `sk_tema_sozlesme` nöbeti `tools/nobetler.sh`e kayıtlı DEĞİL (sahiplik dışı) → orkestra tek satır ekler: `"src/sk/tema/sozlesme/nobet.sh"`.
**Taban kırmızıları (benden değil, değişmedi):** `sk_kabuk_sozlesme` 🔴 3 fark (iOS kayması, A-10) · `mesajSeti` 🔴 (A-2) · `yol_paritesi` ⚪.

## 2026-09-30 · Dal birleşimi (`sk-birlesim` ← `origin/sk` @ `bdcced8`, worktree `RN-birlesim`)

Altı bitmiş dal `--no-ff` alındı: hijyen `1658802` → rest `486a57c` → ws `ef10a66` → kimlik `52ea5a7` → para `7576a96` → kabuk `0fe04ef`. **Kod çakışması 0**; beşinde yalnız `DURUM.md` çakıştı, iki taraf korundu (her dalın DURUM satırlarından eksik 0; kabuk'un taşıdığı A-0 bölümü HEAD'de birebir vardı, bir kez yazıldı). `sk-kabuk` hijyen + kimlik'i zaten içeriyordu.

| Birleşim etkileşimi | Onarım | Kanıt |
|---|---|---|
| A-2 birleştirene notu: `cdn_yok` tavanı | `borc.json` 5 → **0** (ws birleşim commit'inde) | `cdn_yok` 752 dosya 0 isabet |
| A-1 REST sözleşme nöbeti × A-10 `guvenliGet` (`sk.service.ts`): yol çözülemedi | tarayıcı yerel geçiş sarmalayıcısını tanır `bfc154e` | sözleşme 5/5 · mutasyon: bilinmeyen yol ve değişken yol ikisi de yakalanır |
| A-0 `eslint .` × A-2 gömülü `lightweight-charts` (13 hata / 4.310 uyarı, tek dosya) | `.eslintignore` yalnız o üçüncü taraf dosya; kural gevşemedi · tavan 71/241 → **69/239** `468bd3d` | eslint 🟠 69/239 (tavanda) |

**Birleşik ağaç:** `yarn install --frozen-lockfile` ✓ · `tsc` **0** · jest **165/166** (24 dosya) · nöbet 🟢 5 · 🟠 1 (eslint borç) · 🔴 2 · ⚪ 2 · ad taraması (elle, ağaç + diff + commit) **0**.

🔴 **İki kırmızı, ikisi de birleşimden değil, 09-28'den beri kayma:**
1. `mesajSeti.test` — Server `sk` M2 cüzdanla (`5577df7c`) yeni WS tipi `sk:wallet` gönderiyor; RN istemcisi tanımıyor. Sahip: A-2 (WS tip seti) + cüzdan ekranı sahibi (dürtüde bakiye yenileme). Yeşile boyanmadı.
2. `sk_kabuk_sozlesme` — iOS `sk` `d14debbc` → `7bab2b4e` (134 commit) + Server ⓘ `craft` değişti. Üreticiler koşulunca 8 dosya değişiyor ve `__tests__/sk-kabuk` **8/27 kırılıyor** → `yol.ts` eşlemesi güncellenmeli. Sahip: A-10. Üretim geri alındı, commit'lenmedi.

**Server-birikim'e karşı (`6df614c7`, salt okundu; openapi scratchpad'e üretildi, onların ağacına yazılmadı):** REST sözleşmesi canlı **yeşil** · aralık aynası yeşil · `sk:wallet` aynı kırmızı · `yol_paritesi` (openapi 354 yol / 420 operasyon) 130 istemci yolundan **16'sı belgede yok** — 7'si `bilinen-kirik` (LFA WS, ad-reward POST, admin wallet), kalanı rotası olan ama `@openapi` bloğu olmayan uçlar (`/users/me`, `/app-info/ANDROID`, `/topups`, `/ad-reward/status`, `/pnl/*`, `/items/current`, `/memory-cores/strategy-mode`…) · i18n evi: RN kabuk tablosu 220 anahtarın **219'u** Server'da, **değer farkı 0**; RN'de fazladan `sk.cekmece.onboarding` (iOS'tan), Server'da fazladan 25 `sk.iz.*` (RN önek listesi bilerek almıyor). RN çalışma anında Server i18n'i ya da openapi'yi **okumuyor**; ikisi de derleme/nöbet girdisi.

**Ölçülemedi:** Gradle `assembleDebug` — `SDK location not found` (Android SDK yok, Reader) · emülatör kabuk karesi (SDK/AVD yok) · ad taraması nöbeti ⚪ (kaynak yok; elle yapıldı).

**Açık not (A-10 → A-4):** Ayarlar › Mode anahtarı `src/screens/Profiles/Settings/**`e "A-4 birleşince tek satır" — ürün kodu, bu birleşimde yazılmadı.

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

## 2026-09-28 · A-2 WS + fiyat (`sk-ws`, worktree `RN-ws`)

Kaynak: `ANDROID-MIMARI-NOTU.md` §1.1, §3.3, §5 B2, §8 A-2. Tek kaynak: Server
`src/sockets/wssOnline.ts` (salt okundu, `sk` @ `13a91769`).

| Adım | Ne | Kanıt |
|---|---|---|
| A2-1 | WS çekirdeği `WsIstemcisi` (React'siz) + provider; adres `@env` `WS_URL` (yoksa `API_URL`den); konular `pcs`/`activeMissions` (1.3 `pnl`/`positions` sunucuda yoktu); `sessionReplaced`/4000 → kendiliğinden bağlanma YOK; `reauthRequired` → taze token + `refreshAuth`; 4001 → taze token + tekrar; geri çekilme 1→30 sn, pes etmez; mesaj seti nöbeti (Server'ı okur); fiyat deposu (kare başına tek commit, 15 sn → OFFLINE); `WS_URL` tipi (`ws-env.d.ts`) | jest `src/providers` 31/31 · nöbet mutasyonla kırmızı (sahte tip) |

| A2-2 | Binance sökümü: `src/services/binance/**` + `useBinanceChart` silindi; `useLiveTicker`/`useSymbolStats`/`useListCoin` Server'a (canlı = WS deposu, 24 sa = `/market/tickers`, iOS ile aynı uç); OFFLINE'da sayı yok (`formattedPrice` "OFFLINE", `changePercent` NaN — uydurma %0 yok); iki grafik TEK bileşen `FiyatGrafigi` + TEK yerel sayfa `android/app/src/main/assets/charts/grafik.html`; lightweight-charts **4.0.0** = iOS LightweightChartsIOS 4.0.0'ın gömdüğü dosya bayt bayt (sha256 `105d5352…`), tek yer `SURUM.json`; veri `/market/chart` + canlı uç; mum düğmesi kalır, mumlar gerçek noktalardan; aralıklar sunucunun bildiği küme (1s 1m 1h 1D 7D ALL; iOS `MarketIntervals` aynası); OFFLINE rozeti grafikte; `CoinIcon` yerel PNG (BTC·ETH·SOL, iOS'un aynı CDN setinden); `NetworkBarrier` Binance ping'i kalktı | jest `src` 56/56 · `cdn_yok` 708 dosya **0 isabet** (taban `origin/sk` 5) · aralık aynası (Server+iOS) · varlık sürüm kilidi (iOS `Package.resolved`) · tsc: dal tek başına 9 (hepsi `@env` adı yok, taban 7 + benim 2 `API_URL`), A-0'ın `env.d.ts`i ile **0** · eslint sahiplik dosyaları 0 hata |

**Dar istisnalar (sahiplik dışı, gerekçeli):**
- `src/screens/TerminalScreen/Contents/CryptoContent/types.ts` — tek satır: silinen `BinanceInterval` yerine `PazarAraligi` içe aktarımı (yoksa derlenmez). Kendiliğinden kapanır: A-12 bu dosyayı devralır.
- `@env` tipleri A-0'ın (`sk-hijyen` @ `8a73295` kök `env.d.ts`, `.gitignore`dan çıkardı). Bu dal yalnız `WS_URL`i ekler: `src/providers/WebSocketProvider/ws-env.d.ts` (ad `env.d.ts` değil, çünkü bu dalın `.gitignore`u o adı yutuyor). İki ambient bildirim birleşir; aynı ad iki yerde yok.
- `src/assets/coins/{btc,eth,sol}.png` — yeni dosya (CoinIcon'un yerel görselleri).

**Birleştirene notlar:**
- A-0 `tools/nobet/borc.json` › `cdn_yok.tavan` 5 → **0** (bu dal birleşince aynı commit'te).
- A-0 `.env.example` zaten `# WS_URL=` taşıyor; boşsa adres `API_URL`den türer.
- `__tests__/App.test.tsx` bu dalda koşmaz (A-0'ın `jest.config.js` + `tools/jest/setup.js`i yok; `origin/sk`de de koşmuyordu); A-0 ile birleşince koşar.

**Başkalarına devredilen (sahiplik dışı, ölçüldü):**
- `src/components/Sheet/LeverageWarningBody.tsx:53` "İstatistikler Binance API'den çekilmektedir" artık yanlış (kaynak Server/CoinGecko) → metin sahibi (A-12/i18n).
- `src/constants/coins.ts` `POPULAR_COINS` 9 coin; sunucu yalnız BTC·ETH·SOL yayınlıyor → kalan 6'sı dürüstçe OFFLINE/"-" görünür. Kapsam kararı Server `coin-kapsami.ts`in (uyum metni); liste sahibi A-12.
- `ThemedCoinPrice`/`SymbolStats` OFFLINE'da `fallbackText` ("-"/"...") gösterir; "OFFLINE" sözcüğü için `durum` alanı hazır (A-12).

| A2-3 | Grafik sayfası tarayıcıda koşturuldu (geçici `127.0.0.1` sunucu, Android WebView değil): `LightweightCharts.version()` = 4.0.0 · `window.grafik` kur/tip/veri/guncelle hatasız · çizgi (Terminal eğri alan, Market ızgaralı) ve mum kareleri çizildi · saat TR biçimli · tek ağ isteği yerel kütüphane dosyası · JS hatası 0. İlk koşuda bir kez sağa sıkışık kare görüldü, 4 tekrarda üretilemedi (not düşüldü) | bu oturumun tarayıcı bölmesi |

**A-2 KOD TAMAM (`origin/sk-ws` @ `381078a` + bu satır).** Kabulün cihaz kısmı **ölçülemedi**: bu Mac'te Android SDK/emülatör yok (Reader). SDK + iki AVD gelince koşulacak üç kanıt: (1) iki emülatörde aynı hesap → ikinci giriş sonrası logda `ws.devredildi`, `ws.acik` döngüsü yok; (2) Wi-Fi kes → grafik ve fiyat satırında OFFLINE karesi, geri gelince LIVE; (3) 1 sn token ömrüyle 5 dk soak (`reauthRequired` → `refreshAuth`, bağlantı sayısı sabit).

**İmleç:** A-2 kapandı (cihaz kanıtı SDK'yı bekler). Birleştirme orkestranın/Reader'ın.

**S-A1 bulgusu (orkestra, bağlayıcı) — uyum ölçüldü:** `GET /market/prices` (60 sn TTL, zaman damgasız) bu dalda HİÇ çağrılmıyor (grep 0). Canlı fiyat ve OFFLINE kararı yalnız WS `market:price_update` deposundan (`fiyatDeposu`). `/market/tickers` yalnız 24 sa istatistik için; `ticker.currentPrice` ekranda fiyat olarak gösterilmez, yalnız 24 sa referansı (`currentPrice − priceChange24h`) için kullanılır.

REBOOT öncesi (09-28 03:4x): son commit `6087033` (bu satırla bir sonraki), commit'siz dosya 0, açık sunucu/simülatör yok; sıradaki adım: A-2 kod tamam — cihaz kanıtı Android SDK/AVD'yi bekler, birleştirme orkestranın.

## 2026-09-28 · A-10 SK kabuğu (dal `sk-kabuk` ← `origin/sk-kimlik` @ `ada9d24` + `origin/sk-hijyen` @ `ea3466a`, worktree `RN-kabuk`)

**Taban:** A-3 (kapı + iskelet) üstüne A-0 birleştirildi (`8d983b4`; A-3'ün jest'i A-0'ın
`transformIgnorePatterns`ine bağlıydı). Birleşim `App.test.tsx`i düşürdü: `sk.service`
taban adresi yokken `new URL()` fırlatıyordu → `guvenliGet` (okunamadı = `undefined`).
**Düzeltme (not §4/§8):** `SK_ENABLED` diye bir bayrak YOK; kabuk kapısı iOS'un kalıcı seçimi
`sk_kabuk` (`classic | sk`, A-3 bulgusu). `ANDROID-MIMARI-NOTU.md` §0/§2.2/§4/§8 bu dalla düzeltildi.

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | **Sözleşme iOS'tan JSON'a** (`tools/sk-kabuk/sozlesme-cikar.mjs`, IOS `origin/sk` @ `d14debbc` salt okur): `src/sk/kabuk/sozlesme/skDunya.json` = 5 dünya · 5 pil · 9 ray · **61 çip · 60 `SKYol` vakası** + çekmece (10 SK satırı + 6 bölüm). Dil: `src/sk/kabuk/dil/{en,tr}.json` **220/220** düz `sk.*` anahtar (iOS `.strings`ten; i18next ağacı noktalı yaprakları taşıyamaz → düz tablo + `skT()`; kalıcı ev Server S-A2). ⓘ aynası: `src/sk/bilgi/{icerik,icerik-tr}` = `craft` (Server) + `kabuk` (iOS yerli), 13 EN sayfa, `AYNA.json` sha256 | `sozlesme-cikar --dogrula` 🟢 · `dil-cikar --dogrula` 🟢 · `bilgi-ayna --dogrula` 🟢 · nöbet `tools/nobet/sk_kabuk_sozlesme.py` 🟢 (nöbetler.sh'e eklendi; IOS yoksa ⚪) · jest `sozlesme.test` Y1/Y2/Y3 tablosu iOS nöbetinden birebir |
| 2 | **Kabuk** (`src/sk/kabuk/**`, `src/sk/bilgi/**`, `SkNavigator.tsx`): `SkUstBar` (48 · 44 hedef · şerit kayar · canlılık noktası · GUIDE · $/gold/H2O · seri · sohbet Ranked'te susar · zil rozeti) · `SkRaySatiri` (pil + ⓘ + ayraç + çipler; pil rayı değiştirir ve köke gider) · `SkAltNavigator` (cam kapsül 61/22/22, ×0,84 küçülme, tint dalları, kendi tuşu iki kademe + fren 0,5 + çift dokunuş 0,4 + Pro coin döngüsü, **hiçbir tuş çekmece açmaz**) · `SkCekmece` (300, sürükle-kapat, başlık + bakiye şeridi, kabuk anahtarı sabit, 9 ray + MORE·SK + 6 bölüm) · `SkKabukAnahtari` (tek bileşen) · `SkYeniKabukKarti` (`sk_kabuk_karti`, `RootNavigator`da iki kökün üstünde) · ⓘ: `SkBilgiDugmesi` (16, katalogda yoksa çizilmez) + `SkBilgiSayfasi` (RN `SheetHost` custom, 5 bölüm) · `SkDunyaKoku` (Dōjō → `LFAScreen`, Signals → `TerminalScreen` modül `signal`, Pro → `ProScreen`; kalan 7 pil tarafı `SkBekleyenDunya` = ad + SEALED, sahte ekran yok) · `SkKabuk` (cam chrome + saat şeridi + kayma kanalı) · `durum.ts` (`sk_pil_*` anahtarları iOS'la aynı) · `tema.ts` (**geçici token evi**, A-7'de sk-core'a; Default paleti + rol tablosu + ölçüler iOS'tan birebir) · `yol.ts` (60 vakanın 60'ı: **27 rota, 33 `yok` gerekçeli**) | tsc **0** · eslint kendi dosyalarımda 0 (repo borcu 71/241 tavanda, değişmedi) · jest **50/50** (A-10: 5 dosya 25 test — sözleşme, yol 60/60, durum/fren/çift dokunuş/coin, ⓘ+dil, kabuk ağacı: 5 sekme · D7 · Ranked sohbet · kendi tuşu · Y5 çekmece yalnız ☰) · nöbetler: 🟢 5 · 🟠 2 (cdn A-2 · eslint borç) · ⚪ 2 (ad taraması kaynak yok · yol_paritesi openapi yok) · tasarım tablosu `karne/kabuk/TASARIM-TABLOSU.md` (20 satır iOS ↔ M0 ↔ RN) |
| 3 | **D7 (not §2.1):** `henuzYok` çipler ve RN 1.3'te ekranı olmayan `yol` çipleri/çekmece satırları ÇİZİLMEZ, "yakında"/SEALED rozeti yok; sayım sözleşmede kalır, pil ⓘ'sinin LIVE VALUES'u onu okur (STOPS ON THIS RAIL / ALREADY BUILT). Ekran doğdukça `yol.ts`te `yok` → rota; kabuk kodu değişmez | jest `kabuk.test` D7: `TERMINAL` var · `ARCADE` yok · Pro'da `ACTIVITY` var, `ACHIEVEMENTS` yok · çekmecede `PROFILE` var, `LFK`/`WORLD CHAT` yok |
| 4 | **Classic'e dokunuş (add-only, iki satır):** `Sidebar/index.tsx` tepesine `SkKabukAnahtari` (h.46 "iki çekmecenin tepesi") · `RootNavigator.tsx`e kart. `MainNavigator`/`TerminalNavigator` **0 satır**. A-3'ün `RootNavigator.test`i artık `SkNavigator`ı yer tutucuyla alır (kök veri hook'ları taşıyor; kabuk `kabuk.test`te gerçek) | `git diff --stat` |
| 5 | **Jest altyapısı (A-0 dosyası `tools/jest/setup.js`, ölçülerek):** resmi reanimated sahtesinde `makeMutable` kimlik (sayı döner) → `{ value }`; `react-freeze` (bottom-tabs `freezeOnBlur`) react-test-renderer'da çözülmeyen Suspense'e giriyor — 3 sekme 0,9 sn, **4 sekme > 70 sn / 3 GB** → test ağacında `Freeze` = children | ölçüm bisect ile (tek tek sekmeler geçer, dörtlü dizi taşar; sahteyle 5'li dizi 95 ms) |

**Ölçülemedi (SDK/AVD yok, not §1.3):** 13 kabuk karesi · `gfxinfo` · kapsül küçülmesi ve cam kayması cihazda · BlurView Android'de gerçek bulanıklık · Hermes `toLocaleString` biçimi. Tablo `karne/kabuk/TASARIM-TABLOSU.md` her yüzeyi "ölçülemedi" ile işaretler.

**Bilinen farklar / sonraki sahibi:** sahne alt payı (içerik kapsülün üstünde biter; iOS'ta camın altından geçer) → A-12 `contentInset` · CH kökleri kaydırma kanalına bağlı değil (üst cam sabit, kapsül küçülmez; SK kökleri bağlı) → A-12 · CH `navigate('ModulePro')` SK'de aynı yığına iter, dünya değiştirmez (iOS #42) → A-12 · seri: RN'de `/intel/progress` istemcisi yok → `DAY ONE` (iOS `?? 0` kuralı) → A-8 · Ayarlar › Mode anahtarı `src/screens/Profiles/Settings/**` A-4'ün → A-4 birleşince tek satır (bileşen hazır) · REPLAY TOUR satırı yok (RN'de coachmark yok) · Simple/Focus paletleri `tema.ts`te, seçici kapalı (`acikTemaKapisiYesil=false`, iOS ile aynı) → A-12/M1-E.

**Sıradaki:** `sk-kabuk` → `sk` birleştirme (Reader) · A-7 gelince `tema.ts` → sk-core · A-9 terminal `SkDunyaKoku`ya `terminal/*` kökünü takar · S-A2 gelince `dil-cikar.mjs` kaynağı Server olur.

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

**REBOOT öncesi (09-28 03:4x):** son commit `1b12027`, commit'siz dosyalar 0, sıradaki adım: yok — A-0 bitti; `sk-hijyen` → `sk` birleştirmesi Reader'da, sonra orkestra `tools/nobet/kanca-kur.sh`.
