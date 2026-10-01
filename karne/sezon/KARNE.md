# KARNE — A-19 Sezon + Etkinlik + VIP (dal `sk-sezon`, worktree `RN-sezon`)

**Tarih:** 2026-10-01 · **Taban:** `origin/sk-birlesim2` @ `b3894e1` + A-13 `origin/sk-kayit` @ `989b420` (birleştirildi) · **Model:** Opus 5.5 · High
**Kaynaklar (salt okundu, `git show origin/sk:` ile):** iOS `origin/sk` @ `4e6228de` — `View/Main/HighwayPassView.swift` (1.221) · `LiveEventCalendarView.swift` (360) · `LiveEventDetailView.swift` (649) · `VIP/VIPStatusView.swift` (684) · VM'ler (373 + 164 + 78) · `SeasonService` · `EventsService` · `VipService`. Server `origin/sk` @ `07838f36` — `features/{season,events,vip,purchase,caravan/item}` · `sockets/wssOnline.ts` (`liveEvent:leaderboard`).
**Sahiplik:** yalnız `src/sk/ekranlar/sezon/**` (testler dahil) + bu karne. Ortak dosyaya (`yol.ts`, `SkNavigator.tsx`, `kayit.ts`, `yol.test.ts`, `tools/nobetler.sh`, katalog) yazılmadı.
**Kayıt (A-13 sözleşmesi):** `rotalar.ts` → `highwayPass` · `liveEvents` · `vip` → `SkSezonHighwayPass` · `SkSezonLiveEvents` · `SkSezonVip`; iç ekran `SkSezonLiveEventDetail {code}`. Üçü tabanda `bos` → `devralir` yok. Birleşik tablo **30 ekran / 48 boş kök**.

## Ne geldi

| Yüzey (SKYol) | iOS bölümü → RN | Durum |
|---|---|---|
| **Highway Pass** (`highwayPass`) | başlık (yıldız alanı · eyebrow · önek-tekilleştirilmiş sezon adı · ≤48 sa 1 Hz kapanış sayacı / nötr kalan süre · XP çubuğu: easeOut dolum + tek-atış parıltı, ZERO LAW "APPROACHING TIER 1", EN gruplamalı "390 / 1,000 HXP", MAX) · misafir uyarısı (`rewardEligible === false`) · premium CTA (`premiumPurchasable === true && !premium`, kapanış penceresinde aciliyet metni) · Claim All · geçmiş sezon arşiv şeridi (tekil/çoğul ayrı anahtar) · **otoban** (iki şerit + dikey şerit etiketi, gişe/kavşak/bitiş bayrağı, konum halkası, animasyonsuz başlangıç konumu = oyuncunun kademesi ortada, düğüm: toplanabilir parıltı · alındı mührü · premium kilidi · soluklaştırma 1/.55/.5/.35) · EARN HXP (sunucu `dailyQuota`; bilinmeyen metrik ve karanlık arena satırı düşer; 2× rozeti; kota dolu dipnotu) · sıradaki kilometre taşı · sezon bitiş satırı · boş sezon "vaat" durumu | ✅ |
| Toplama | `POST /season/claim` → duyuru + cüzdan tazele + ev yeniden · sessiz-200 (`alreadyClaimed`) → "Nothing to collect" · ağ hatası → "No answer from the Pass" · `POST /season/claim-all` (boş liste → sebep UYDURULMAZ) · kademe atlaması + premium açılışı duyurusu (ilk görüş sessiz tohum; iOS anahtar adları `highwaySeenTier.<kod>`/`highwaySeenPremium.<kod>`) | ✅ |
| **Live Events** (`liveEvents`) | üç raf DAİMA (LIVE NOW / STARTING SOON / RECENT) + boş rafın tek satırı · tip → rol + ikon · geri sayım tek kalıp anahtarı, bitmişte tarih ("Ended Sep 6") · katılım çipi (ZERO LAW) · durum hapı · convergence → `orders` yolu · koşan yok bloğu: sezon canlıysa Highway Pass, değilse LFA · mühürlü durum | ✅ |
| **Live Event detayı** (iOS argümanlı rota; `SkSezonLiveEventDetail {code}`) | başlık (tip ikonu, "Starts in / Ends in / Settling… / Ended") · son sonuç (ödül aralığından Gold; eşleşme yoksa yalnız sıra) · Enter Event → `POST …/enroll` · sıran/skorun (ZERO LAW, a11y) + skor kaynağı satırı · **paket rafı** · ödül tablosu · sıralama (yenile + WS canlı `liveEvents` konusu; tek-satır "board is open") | ✅ |
| Paket rafı (para) | Play kimliği: etkinlik detayı yalnız `appleProductId` yolluyor → aynı `CaravanItem`ın `googleProductId`si `/caravan/items/current`tan `caravanItemId` eşleşmesiyle (≤10 sayfa); fiyat yalnız Play `displayPrice`, yoksa "BUY"; satın alma A-4 `useIAPController` (misafir kapısı, bekleyen ödeme, sunucu hükmü, consume, kurtarma orada); çözülemeyen paket satın alma BAŞLATMAZ (`iap.productMissing`) | ✅ (gerçek Play sandbox: ölçülemedi) |
| **VIP** (`vip`) | taht (yıldız + hâle: perkler aktifken yanık, off→on tek-atış ısınma; taç; taş kaide; motif kademeli çerçeve + profil avatarı; taşa oyulmuş kademe adı) · CARVED · LIFETIME (ZERO LAW) · 5/5 merdiven (sunucu `tiers`; kazanıldı ✓ / YOU ARE HERE / kilit; ödenekli basamak söyler, ödeneksiz susar; renk basamağın kendisi) · sonraki kademe çubuğu ya da MAX TIER · perk kartı + üyelik kapısı (`purchaseSubscriptions`) · guardrail · "Sealed." · rank-up duyurusu (`vip.lastKnownTier`) | ✅ |

**Metin:** 145 anahtar iOS `Localizable.strings`ten (`dil/cikar.mjs`, `origin/sk`), EN = TR anahtar kümesi; iOS'ta ham İngilizce olanlar (Claim All · REWARDS · LEADERBOARD · LIVE/SOON/ENDED · ZeroLaw kelimeleri · "Sealed.") RN'de de aynı.
**Tema:** her renk/yazı `useTema()`dan; iOS'un temaya bağlı olmayan kimlik sabitleri (`tierPremium` 00BFFF · `brandBlue` 60A5FA · `statusRehber` 8AA0AA) kaynağıyla `parcalar.tsx`te. Serbest puntolu yazının ağırlığı ailenin kesimi (Inter'e `fontWeight` verilmez — A-7 bulgusu).

## Bilinçli farklar (ölçüldü — RN'de karşılığı yok)

| iOS | RN bugün | Sahibi / öneri |
|---|---|---|
| Global kutlama sahnesi (`AchievementCelebrationOverlay`, `PurchaseAscension`) + SFX | ekran içi **duyuru şeridi** (aynı anahtarlar), yalnız haptik | kutlama/ses ana bileşeni gelince duyuru oraya bağlanır |
| Kuşanılan doktrin (`identityAmbienceLine`): RoadLedgerLine · DoctrineAtmosphere · THRONE OF THE … · Reign Ledger · Court Standing | iOS'un "doktrin yoksa çizilmez" dalı | doktrin RN'e gelince |
| Misafir uyarısının **LINK ACCOUNT** düğmesi (`.presentAccountLink`) | uyarı çizilir, düğme **çizilmez** (gidecek yer yok = ölü düğme) | RN hesap bağlama akışı (kimlik dilimi) |
| Premium CTA fiyatı (StoreKit hpremium) | fiyatsız başlık; paket ekranı Android'de yokken mağazaya itilmez, sebep söylenir | A-16 paket kataloğu |
| `ItemIcon` (yerel SVG eşyalar) | genel eşya glifi | RN eşya görsel kataloğu yok |
| `.paywallView` ölçümü · `.gameActionPerformed` nabzı | taşınmadı | RN analitik/nabız katmanı yok |
| `TierFrameView` | motif kademeli halka (`standard/paragon/ancient/primal`) | — |

## Kanıt

| Ölçü | Sonuç |
|---|---|
| `tsc --noEmit` | **0** |
| eslint `src/sk/ekranlar/sezon` | **0 hata · 0 uyarı** (repo 69/239 = taban tavanı, benden ek 0) |
| jest dilim (`src/sk/ekranlar/sezon/__tests__`) | **106/106** — saf 33 · sözleşme 45 · ekran 28 |
| jest tüm ağaç (A-13 birleşik) | **409/409** |
| Sözleşme: Server `origin/sk` alan kümeleri = RN tipleri (17 eş + leaderboard dönüşü, iki yön) | 🟢 |
| Sözleşme: iOS DTO alanları ⊆ RN (18 DTO) | 🟢 |
| Sözleşme: `servis.ts` 8 çağrı ⊆ Server rota tablosu | 🟢 |
| Dil: iOS ile birebir · kullanılan her anahtar EN+TR · her ikon yolu var | 🟢 |
| Kayıt: `kayitDenetimi(skGruplari(), YOL_TABANI)` = [] · yalnız 3 yol, tabanda boş kök · birleşik tablo 3 yolu bu dilimin ekranına açar · takvimin koşan-yok kapısı gerçek Highway Pass ekranına gider | 🟢 |
| Mutasyon: `SezonEvi.doubleYield` silindi | 🔴 2 (Server eşi + iOS eşi), geri alındı (diff 0) |
| Mutasyon: `rotalar.ts` `yollar` boşaltıldı | 🔴 3 (yol listesi · birleşik tablo · takvim kapısı), geri alındı (cmp eş) |
| Nöbetler | 🟢 8 · 🔴 0 · 🟠 1 (eslint taban borcu) · ⚪ 2 (ad listesi · openapi.json — ikisi de taban) |
| Dilim nöbeti `src/sk/ekranlar/sezon/nobet.sh` | 🟢 (kaydı `tools/nobetler.sh`e birleşimde) |
| Ad taraması (elle, dilim + karne) | **0** |
| **Emülatör karesi / iOS yan yana** | **ÖLÇÜLEMEDİ** — SDK'da `cmdline-tools`/AVD yok (ekranlar A-13 kaydıyla navigasyona bağlı) |
| **120 Hz kapısı (fps/hitch)** | **ÖLÇÜLEMEDİ** — cihaz/emülatör yok |
| Gradle | koşulmadı (dilim başına yapılmaz — ANDROID-PARITE §3) |

## Açık işler

1. **A-13 bu dala birleştirildi** (`origin/sk-kayit` @ `989b420`); `sk-kayit` `sk`ye girince bu dal ek iş istemez. Paralel dilimlerle `rotalar.ts` çakışması yok (her grup kendi dosyası).
2. `tools/nobetler.sh`e tek satır: `"src/sk/ekranlar/sezon/nobet.sh"` (sahiplik dışı → orkestra).
3. **Server önerisi:** `events.service.ts › getEventDetail` paket seçimine `googleProductId` eklensin — Android kervan listesinden çözmek zorunda kalmasın (sözleşme testi alanı görünce RN tipine eklenmesini ister).
4. **IAP dinleyici çokluğu:** etkinlik paket rafı ve Kervan aynı anda yığında açıksa iki `useIAP` dinleyicisi aynı alımı sunucuya iki kez yollayabilir (sunucu idempotent; oyuncu iki uyarı görebilir). Tek dinleyici sahibi A-4/A-16 kararı.
