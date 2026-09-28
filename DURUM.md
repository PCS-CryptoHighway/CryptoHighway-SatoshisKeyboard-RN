# DURUM — RN (2.0 hattı)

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
