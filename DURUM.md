# DURUM — RN (2.0 hattı)

## 2026-10-08 · RN-cekmece — çekmece STREAK + DAILY QUESTS satırları (iOS D-a aynası; KARAR 60 a · 65 c) + kabuk sözleşmesi 84 → 89 (dal `sk-rn-cekmece` ← `origin/sk-rn-tahta-sekme` 0be4571, worktree `RN-cekmece`, `node_modules` APFS klonu; Fable 5.1 · High; orkestra `local_848b77bc`, plan `RN-CEKMECE-PLAN-2026-10-08.md`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 49, Blok 42'den sonra ff)

- **Ölçüm:** iOS `sk-k6-birlesim-6` 56e37b73 (D-a 58be9bb5 katlı) çekmecede MORE · SK "STREAK & QUESTS" tek satırını ikiye ayırdı: **STREAK → `streakHub`** · **DAILY QUESTS → `SKYol.dailyQuests`** (Activity › `QuestStripView` çıpası "quests"). RN 0be4571'de tek satır + `streakHub`; `dailyQuests` yolu ve `sk.cekmece.daily.quests` metni yok. Metin üç yerde aynı (Server a78d9a67 `cekmece.json` = iOS `.strings` = beklenen RN): EN STREAK · DAILY QUESTS / TR STREAK · GÜNLÜK GÖREVLER; `streak.quests` anahtarı üçünde de **kalır** (eksiltme yok). RN'in dil aynası iOS'tur (`dil-cikar.mjs`), Server değil.
- **Adım 1 ✓ kırmızı:** `SK_KABUK_IOS_KOK=../IOS-k6-birlesim-6 tools/nobet/sk_kabuk_sozlesme.py` 🔴 2 fark (sözleşme + dil); üretici `sozlesme-cikar.mjs` iOS `SKRayKoku.icerideAcilanlar` birleşimi değişince (K6 `trainKokleri`) bilerek düşüyordu → güncellendi.
- **Adım 2 ✓ kod (`8b28350`):** `skDunya.json` yeniden üretildi (iOS birlesim-6): çekmece STREAK + DAILY QUESTS; `SKYol` **84 → 89** = `dailyQuests` + K6 Train kökleri `trainDersler · trainYollar · trainUstalik · trainIlerleme` (Train · Lessons rayının LESSONS · PATHS · MASTERCLASS · PROGRESS çipleri `henuzYok`tan yola geçti → RN'de artık çizilir, boş köke iter; rayda `henuzYok` çip 0). `icerideAcilanlar.train` üreticide + `sozlesme.ts` `ICERIDE`de. `kabuk/dil/{en,tr}.json` 228 → 229 (`sk.cekmece.daily.quests`). `YOL_TABANI` +5 dürüst boş kök: `dailyQuests` (TRUE MIND deseni — RN Activity'de görev şeridi yok, DENETİM-KUYRUK-UCLU a8 ayrı dilim; Activity'ye çıpasız sapma YOK) + 4 Train. Nöbet sayımı 89. Testler: `sozlesme.test` (SK_FAZLASI 11, 89, kapsanan 78, train kümesi, `dilSlug('DAILY QUESTS')`), `kabuk.test` +3 D-a (iki satır + sıra BOARDS · STREAK · DAILY QUESTS · INVITE & GIFT; EN/TR metin, TR'de "operasyon" 0; DAILY QUESTS → `sk-bos-kok-dailyQuests`, STREAK boş kök değil), `yol.test` 27/62, `bilgiVeDil` 229, `kayit.test`/`paket` 89, `sk-salon` 27/62 → 31/58.
- **Adım 3 ✓ mutasyon 17/17 öldü** (betik scratchpad'de, git temiz): tek satıra geri · DAILY QUESTS → streakHub · sıra · dailyQuests/trainYollar yollar'dan düşer · train içeride boş · EN anahtar silinir · TR GÜNLÜK OPERASYON · TR EN kalır · `streak.quests` silinir (eksiltme) · `YOL_TABANI.dailyQuests` silinir / `rota:'Activity'` / gerekçe adsız · trainIlerleme silinir · ICERIDE train okumaz · üretici eski regex · nöbet 84.
- **Adım 4 ✓ kanıt:** jest tam **2431/2440, kırık 0** (9 atlanan taban) · tsc 0 · eslint değişen dosyalarda 0 · hızlı filo (`SK_KABUK_IOS_KOK` ile) 🔴 0 (⚪ ad_taramasi/yol_paritesi + 🟠 sanal_dolar tabanla aynı) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17) **BUILD SUCCESSFUL 7m 21s** (load 50 → 300), 926 görev, `app-debug.apk` 79,6 MB (sha256 `c92231ab1e332b9a…`) → `clean` · eklenen satırlarda ad ve ev-dizini yol taraması 0.
- **Kare: ölçülemedi** — SK kabuğu yalnız girişli `Main` yığınında (`RootNavigator.tsx:30-39`); Android girişli test hesabı yok (kart Reader 7); AVD `sk_spike_a5` var ama giriş olmadan çekmece açılmaz. **Dört başlık:** (1) animasyon/efekt — çekmece yayı/jesti değişmedi, +1 satır (44 pt); hitch ölçülemedi · (2) ses/haptik — satır dokunuşu aynı `his('light')`; değişmedi · (3) anatomi — satır rolü `satirMetni` + › aynı; MORE · SK 10 → 11 satır; M0 taslağı (`ch-sk-m0.before.html:2146` `MORE_SK`) hâlâ tek "STREAK & QUESTS" diyor → M0 ↔ iOS/RN farkı, karar D-a'nın (yan yana kare ölçülemedi) · (4) akış — STREAK → gerçek `StreakHubEkrani` (A-18), DAILY QUESTS → dürüst boş kök + geri; render testiyle ölçüldü, cihazda oynanmadı.
- **Açık istisnalar (+, kendiliğinden kapanır):** (a) `sk_kabuk_sozlesme.py` yeni dar env **`SK_KABUK_IOS_KOK`** (yalnız bu nöbet; `SK_IOS_KOK` uyanış/rehber aynalarını da çevirip sahte 🔴 veriyor — ölçüldü, 10 fark). Kabuk sözleşmesi iOS birlesim-6'dan; `../IOS` (sk 59799879) ile env'siz 🔴 2 → **iOS birlesim-6 `sk`ye inince env verilmez, satır silinir.** Push ve kanca: `SK_KABUK_IOS_KOK=../IOS-k6-birlesim-6 git push`. (b) `sk.ajan.*` RN'e taşınmadı (orkestra 12:1x): okuyan 0 (RN'de SK·AI paneli yok) → SK·AI RN dilimi `dil-cikar.mjs › ONEKLER`e `sk.ajan.` ekler.
- **Dilim dışı, ölçüldü:** RN Activity'de DAILY QUESTS şeridi yok (a8; iOS `QuestStripView` ↔ Server `/quests/home`) — ayrı dilim; gelince `YOL_TABANI.dailyQuests` → Activity çıpası, `sk-bos-kok-dailyQuests` testi kırmızı olur (bilerek). Train 4 ekranı RN'de yok (M7).

## 2026-10-08 · RN-tahta-sekme — Leaderboard sekmeleri iOS aynası (KARAR 73; DENETİM-LFA-CLAIM-LEADERBOARD §1 B3, §4 D-2) (dal `sk-rn-tahta-sekme` ← `origin/sk-rn-kombo` 88b5409, worktree `RN-tahta-sekme`, `node_modules` APFS klonu; Opus 5.5 · High; orkestra `local_d5fcccbd`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 42, Blok 39'dan sonra)

- **Adım 1 ✓ kırmızı nöbet + test:** `tools/nobet/tahta_sekme.py` (K1 sekme sırası = iOS `LBModule.slug` · K2 `LeaderboardTitle` = iOS kümesi · K3 varsayılan = iOS ilk sekme · K4 Server `OLU_TAHTA_SLUGLARI` RN leaderboard kodunda literal 0 · K5 EN+TR `leaderboard.game.<slug>`, Streak/Mind League iOS rawValue [K] · K6 iOS'ta olmayan sekme adı 0 · K7 `MOUNTHLY` 0; iOS/Server `origin/sk`den okunur, okunamazsa ⚪) `tools/nobetler.sh`e eklendi → tabanda **🔴 23**. Jest `__tests__/tahta-sekme/sekme.test.tsx` **8/8 kırmızı** (ilk istek `wallet`, satır `$0`).
- **Adım 2 ✓ kod:** `LeaderboardTitle` = `'lfa'|'market'|'streak'|'mindleague'` (CH 1.3'ün 6'lısı gitti) · `GAME_OPTIONS` iOS sırası, `DEFAULT_TITLE='lfa'` · `wallet` özel `ALL_TIME` dalı (ekran + seçici) ve `$` biçimi kalktı; dönem seçenekleri her tahtada DAILY·WEEKLY·MONTHLY·ALL_TIME (Server dördünü de kabul eder; streak dönemden bağımsız aynı listeyi döner) · `MOUNTHLY` → `MONTHLY` · satır biçimi `skorMetni` = iOS `LeaderBoardListView.skorMetni`: market `yuzdeSabit` (0 kalır) · mindleague taban 1 (`TrueMind.floor1`) · lfa/streak `kisaSayiMetni` + `SifirYasasi.countFormatted` (0 → NOT YET / HENÜZ DEĞİL; lfa da artık iOS gibi, eski `formatNumberShort` TR'siz idi) · i18n EN+TR `leaderboard.game` = lfa · market · streak "Streak" · mindleague "Mind League" ([K], KARAR 60); hiç seçilemeyen `wallet/mergefall/fightarena/minerift` adları kalktı (iOS'ta yok, render edilmiyordu). Nöbet **🔴 23 → 🟢** · jest tahta-sekme **8/8** · tsc 0 · eslint 62/226 tavanda (değişen dosyalarda 0) · hızlı filo 🔴 0 (⚪ ad_taramasi/yol_paritesi + 🟠 sanal_dolar tabanla aynı, çevre/borç).
- **Adım 3 ✓ mutasyon 23/23 öldü** (her düzeltme tek tek eski hâline; denetçi `tahta_sekme.py` + jest `tahta-sekme`; betik scratchpad'de, git temiz): varsayılan wallet/market · seçenekten streak düştü / wallet eklendi / sıra · tip wallet / minerift · MOUNTHLY · EN/TR Streak·Mind League çevrildi · EN mindleague yok · TR wallet adı geri · market kısa sayı · mindleague ZeroLaw / taban yok · lfa-streak ZeroLaw yok · eski formatNumberShort · TR dilsiz kısa sayı · streak ham skor · satır skorMetni atlar · streak'te dönem kilidi (ilk denemede `useMemo` bağımlılığı eksik eşdeğer mutant → gerçek hâliyle öldü) · sekme değişimi yok · servis ölü slug.
- **Adım 4 ✓ kanıt:** jest tam **2404/2413, kırık 0** (9 atlanan taban) · tsc 0 · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17) **exit 0**, `app-debug.apk` 79,6 MB (sha256 `bbe8017c8404c2adc2e58f38…`) → `clean` · ad ve ev-dizini yol taraması eklenen satırlarda 0.
- **Kare: ölçülemedi** (girişli Android test hesabı yok; Leaderboard girişli kabukta açılır). **Dört başlık:** (1) animasyon/efekt — hareket kodu değişmedi (aynı açılır menü, aynı FlatList); cihazda hitch ölçülemedi · (2) ses/haptik — bu ekranda ses/haptik yok, değişmedi · (3) anatomi — sekme adları iOS rawValue ile: Streak · Mind League iki dilde aynı ([K]); lfa/market RN'de kısa "LFA"/"Market" kaldı (iOS "Laser Focus Again"/"Crypto Market" — bu dilimde istenmedi, rapora); M0 taslağında bu ekranın sekme ayrıntısı yok, yan yana kare ölçülemedi · (4) akış — açılışta lfa isteği, menüde 4 sekme, streak seçimi isteği değiştirir, dönem menüsü her tahtada 4 seçenek: render testiyle ölçüldü. Server `leaderboard.olu_slug` RN satırı: RN artık ölü slug istemez (nöbet K4 + servis mutasyonu); sunucu logunda saha ölçümü ölçülemedi (cihazda oturum yok).
- **Açık (dilim dışı, ölçüldü):** (a) Admin ödül ekranları (`screens/Admin/LeaderboardRewards/ManualDistributionScreen.tsx:32-36` · `RewardConfigFormScreen.tsx:57-61`) hâlâ CH 1.3 listesi (minerift · fightarena · mergefall · market · lfa; streak/mindleague yok) — oyuncu yüzeyi değil · (b) `screens/LeaderboardScreen/types.ts` CH 1.3 `LBModule` enum'u (WALLET dahil) hiçbir yerden içe aktarılmıyor, ölü kod — dokunulmadı.
- **Ek (orkestra 10-08 11:0x, Blok 42'ye katlanır) · Adım 5 ✓ kırmızı:** admin ödül ekranları + ölü enum. **Ölçüm:** Server `leaderboard.reward.service.ts` `fetchLeaderboardRankings` yalnız minerift · fightarena · mergefall · market · lfa sıralaması okur; streak/mindleague `default: return []` → admin bu iki tahtaya ödül tanımlarsa kimseye ödenmez. Karar (KARAR 73 dayanağı: çalışmayan düğme bırakılmaz · sessiz hata): admin listesi = oyuncu sekmeleri ∩ Server ödül switch'i (şimdi lfa · market); Server ekleyince nöbet kırmızı verir. `LeaderboardScreen/types.ts` içe aktaran 0 (ölçüldü). Nöbet K8 (tek kaynak `services/leaderboard/tahtalar.ts`, admin kopya slug 0) · K9 (ödül tahtaları = oyuncu ∩ Server) · K10 (ölü enum yok) → **🔴 16**; jest `tahta-sekme/admin` modül yok → kırmızı.
- **Adım 6 ✓ kod:** `src/services/leaderboard/tahtalar.ts` tek kaynak — `OYUNCU_TAHTALARI` (iOS sırası) · `ODUL_TAHTALARI` (lfa · market) · `ODUL_TAHTA_SECENEKLERI` (admin etiketleri, `Record<LeaderboardTitle>` → yeni sekme etiketsiz derlenmez). `GAME_OPTIONS = OYUNCU_TAHTALARI`; iki admin ekranı `LEADERBOARD_OPTIONS = ODUL_TAHTA_SECENEKLERI` (CH 1.3 minerift · fightarena · mergefall kopyaları kalktı). Düzenleme modunda listede olmayan eski tanım "Select leaderboard" yerine kendi kimliğiyle görünür; yardım örneği "minerift + DAILY" → "lfa + DAILY". `LeaderboardScreen/types.ts` silindi (içe aktaran 0). Nöbet **🔴 16 → 🟢** (not: ödülsüz tahta streak · mindleague = Server dilimi) · jest tahta-sekme **11/11** · tsc 0 · eslint değişen dosyalarda 0.
- **Adım 7 ✓ kanıt:** tam jest ilk koşu 🔴 1 = `ch-dil/chSabitDize` (admin EN etiketleri `services/` altında oyuncu kapsamına girmişti) → etiketler `screens/Admin/LeaderboardRewards/tahtaSecenekleri.ts`e taşındı, `services/leaderboard/tahtalar.ts` yalnız kimlik. Edit-modu etiket yedeği testsizdi (mutasyon yaşadı) → `__tests__/tahta-sekme/adminForm.test.tsx` 2. **Mutasyon 34/34** (Blok 42 ilk 23 yeni yerleşimde + 10 admin: seçici kopya liste · ödüle streak/wallet ekle · market düş · seçenekler boş · etiket boş · admin minerift/streak/kendi listesi · edit yedeği yok; + ölü enum geri → K10). Jest tam **2409/2418, kırık 0** · tsc 0 · eslint 62/226 tavanda · Gradle `assembleDebug --no-daemon` exit 0 (APK sha önceki build ile aynı: debug APK JS paketini gömmez) → `clean`. Kare: admin ekranı da girişli + admin yetkili hesap ister → **ölçülemedi**; oyuncu yüzeyi değişmedi.
- **Server dilimi (rapora):** `leaderboard.reward.service.ts` `fetchLeaderboardRankings`e `streak` + `mindleague` sıralaması → o zaman nöbet K9 kırmızı verir, `ODUL_TAHTALARI`na eklenir.
- **Adım 8 ✓ taban:** `origin/sk-rn-merchant-p1x` 446449f (Blok 39) `--no-ff` alındı → Blok 42, 39'un ucu üstüne ff. Çakışma yalnız `DURUM.md` (iki bölüm, ikisi de kaldı). Birleşim sonrası: hızlı filo 🔴 0 (⚪ 2 · 🟠 1 tabanla aynı) · `tahta_sekme` 🟢 · tsc 0 · eslint 62/226 tavanda · jest tam **2428/2437, kırık 0** · Gradle `assembleDebug --no-daemon` exit 0 → `clean`.

## 2026-10-08 · RN-merchant-p1x — eşya pazarında P1X çifti sanal $ (h.34 · KARAR 52 g·h) (dal `sk-rn-merchant-p1x` ← `origin/sk-rn-kombo` 88b5409, worktree `RN-merchant-p1x`, `node_modules` APFS klonlu; Opus 5.5 · High; orkestra `local_d5fcccbd`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 39, Blok 38'den sonra ff)

- **Ölçüm:** Server `trade.pair.service.ts:175-188,386-399` `quoteAsset:'P1X'` + `quoteItemName:'P1X'`; işlem geçmişi `market.trade.service.ts:131` `?? 'P1X'`; mağaza `GameCurrency` P1X. Fiyat/toplam/hacim P1X defteri (`matching.engine.ts:236` toplamı P1X bakiyesinden düşer; 100 P1X = $1). RN `=== 'USD'` bekliyordu → sanal $ dalı hiç çalışmadı, oyuncu "P1X" adı + ham sayı gördü.
- **Adım 1 ✓ geçit + kırmızı nöbet:** `src/sk/para/yumusakPara.ts` `YUMUSAK_PARA_KODLARI` {P1X, USD} · `yumusakParaMi` (büyük harf) · `birimAdi` · `kotaTutari` · `gonderim` (iOS `P1XSymbol` ikizi); `kurAdi.ts` `kurEtiketi(kod, itemAdi?)` geçitten geçer, yorum düzeldi. `sanal_dolar.py` Y7 (a geçit · b ham mandal · c ham kota adı · d P1X adı; 22+6 öz-örnek, 72/72) → tabanda **🔴 61** (ham mandal 44 · ham kota adı 16 · geçit vakumu 1).
- **Adım 2 ✓ kod (aynı rolün her yeri, 36 dosya):** her `quoteAsset/quoteSymbol/currency === 'USD'` geçide (`yumusakParaMi`): sekme süzgeçleri (TradePairListBody · TerminalPro · MerchantPro servis) · varsayılan çift · Caravan ikon · Merchant Action bakiye kapısı (P1X/P1X, oran) · Display/PriceInfoSheet Gold kıyası. Ham `quoteItemName` gösterimi `kurEtiketi(kod, itemAdi)`: Pair başlıkları · seçici modallar · TradePairItem · MarketItemCard · PayAsset/ReceiveAsset adı · işlem geçmişi + Swap detay (işlem kotayı ADLA taşır, `?? 'P1X'`) · MarketStats(Grid). Tutarlar `p1xMetni`/`p1xKisa`/`kotaTutari` (÷100, seçili dil, `$` bir kez): son fiyat · 24s yüksek/düşük · en iyi alış/satış · hacim (kota cinsinden toplam; Gold çiftinde artık `$` basılmaz) · maliyet · min. alınan · TimeCard · Swap ödenen/alınan/oran · SalesHistory (mağaza `GameCurrency` P1X). Emir defteri/derinlik (`OrderBook(Pro)` · `DepthChartPro` · `DepthSummary(Pro)`) `quoteAsset` alır → `TerminalProScreen/kotaBicim.ts`. MerchantPro sekme çipi ham "USD" basıyordu → `kurEtiketi`. **Limit girdisi:** LimitOrder numpad yumuşak parada sanal $ yazar (ondalık ayraç dilin), store/gövde P1X (`gonderim` ×100; yüzde tuşu tam P1X); LimitForm tetik fiyatı her iki yönde KOTA birimi (SELL'de taban adı basılıyordu) · OrderSummary · ItemDescription. `TradeQuoteAsset` tipi `'P1X' | 'USD' | 'ITEM'`. Nöbet Y7 **61 → 0** (Y2 geçit kümesi muafiyeti gerekçeli, +2 öz-örnek → 74/74). Test `__tests__/merchant-p1x/` gecit 10 + ekran 8 (EN+TR; "P1X" yok; numpad 12,5 → 1250 P1X). tsc 0 · eslint 62/226 tavanda.
- **Adım 3 ✓ mutasyon 56/56 öldü** (nöbet 44 · jest 12; her düzeltme tek tek eski hâline, betik scratchpad'de, git temiz). İlk koşu 51/55: 2 yaşayan (ReceiveAsset cüzdan bakiyesi ÷100 · ItemDescription son fiyat) → ekran testi +1 ve bakiye beklentisi; 2 çapa düzeltildi. Ham `$` geri gelişini nöbet yakalamıyordu → **Y7 (e)** `KOTA_DOSYALARI` (35 eşya pazarı dosyası) `kota_ham_dolar` · `kota_dosyasi_yok` (+8 öz-örnek → 82/82). Test 19/19.
- **Adım 4 ✓ kanıt:** jest tam filo **2414/2424, kırık 1** = `src/sk/ekranlar/ayarlar/__tests__/ekranlar.test.tsx` NOTIFICATIONS (1,2 sn zamanlayıcı; koşu sırasında load 124→489) — tek başına 2 kez 21/21, dosyaya dokunulmadı → yük kaynaklı · tsc 0 · eslint 62/226 tavanda · `sanal_dolar` Y7 0 (🟠 yalnız taban ayna borcu 8/8) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17) **BUILD SUCCESSFUL 3m 59s**, 926 görev, `app-debug.apk` 79,6 MB (sha256 `d4c931337f176303df3063b2…`) → `clean` · ad taraması 0.
- **Kare: ölçülemedi** (girişli Android hesabı yok; eşya pazarı giriş ister). **Dört başlık:** (1) animasyon/efekt — değişen yalnız metin üreten işlevler; LiveTicker flaş/ölçek animasyonu ve FadeIn'ler aynı, hitch ölçülemedi · (2) ses/haptik — değişmedi (numpad dokunuşu aynı Numpad bileşeni) · (3) anatomi — sayılar 100 kat kısaldı (`$1,250.00` → `$12.50`), kota adı "P1X" → VIRTUAL $ / SANAL $ (rol terimi, plan §0.3); Gold çiftinde artık yanlış `$` yok; M0 taslağında CH eşya pazarı ekranı yok → yan yana kare ölçülemedi · (4) oynanış/akış — limit fiyatı oyuncu sanal $ yazar (ondalık tuşu çalışıyor; önce ondalık yazılamıyordu), emir gövdesi P1X; sekme süzgeci (VIRTUAL $) artık P1X çiftlerini gösteriyor (önce boştu), varsayılan çift P1X çifti. EN+TR jest'te sınandı; cihazda elle oynanamadı.
- **iOS karşılığı:** iOS `P1XSymbol` zaten kanonik (bu dilim onun ikizi); iOS'a iş yok.

## 2026-10-08 · RN-kombo — RC2 TR mekanik söz "kombo" (KARAR 69 b·c; 59 d) (dal `sk-rn-kombo` ← `origin/sk-rn-p1x-ch` 8c61db4, worktree `RN-kombo`; Opus 5.5 · High; orkestra `local_11e21831`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 38, Blok 32'den sonra)

- **Ölçüm:** TR tablolarında "combo" taşıyan **63 dize / 8 tablo** — CH `locales/tr.json` 26 (LFA Mini/Classic/Laser ⓘ gövdeleri, item tanımı) · üretilen 7 tablo 37: rehber 21 · ilerleme 9 · defterler 2 · magaza 2 · ayarlar 1 · lonca 1 (`clash.card.combo` COMBO) · salon 1. ⓘ `icerik-tr` 0. Kodda TR "combo" yalnız yorumda (oyuncuya çıkmaz).
- **Uygulama:** üretilen tablolar elle düzenlenmez → `tools/dil-ustune.mjs` `KOMBO_TABLOLARI` + `trKombo` (tablo geneli: combo/Combo/COMBO → kombo/Kombo/KOMBO, ek önündeki kesme kalkar: combo'yu → komboyu; 69 a merdiven unvanı `◇  COMBO  ◇` / `◇  HIGH COMBO  ◇` korunur). Ayarlar ve lonca üreticileri artık `ustuneUygula` çağırır. iOS TR'si uygulayınca tablo **KAPANDI 🔴** verir → listeden silinir (kendiliğinden kapanan açık istisna). CH tr.json elle: aynı dönüşüm + kısaltma açılımları TR anlamıyla — "CPS (saniye başına kombo)" · "CPC (tık başına kombo)" · "baseCPT (dokunuş başına kombo)"; kısaltma iki dilde aynı kalır (KARAR 59). Anahtar adları (`PEAK_COMBO`, `clash.card.combo`, `Combo Ladder`) ve EN değişmedi (69 d). Fark denetimi: 37 üretilen satırın hepsi yalnız combo sözcüğünde değişti.
- **Nöbet** `canli_dil.py` KARAR 69: her TR tablo dizesinde (4829) combo 0, istisna yalnız merdiven unvanı; istisnanın kaynağı `rehber/icerik.ts` iki değeri birebir taşımazsa 🔴. Taban **🔴 63** (ölçülen 63'ün tamamı) → 🟢.
- **Mutasyon** 47/47 öldü, git temiz (yeni 8: CH tr.json · üretilen rehber · lonca COMBO · kesmeli Combo'yu · ⓘ icerik-tr · istisna ◇ silindi · istisna unvanı çevrildi · ◇'siz unvan TR tabloda). `dil-ustune` KAPANDI davranışı elle sınandı (combo'suz TR tablo → 🔴 KAPANDI).
- **Kanıt:** tam filo ilk koşu 🔴 1 = `__tests__/ch-dil/ekranDili.test.tsx:73` eski TR "combo biriktir" bekliyordu → KARAR 69'a çekildi; jest **2396/2405, kırık 0** · tsc 0 · eslint 62/226 tavanda (taban) · üretici nöbetleri (rehber/defterler/ayarlar/lonca/magaza/salon/ilerleme) 🟢. Gradle bu dilimde koşmadı: yalnız JSON + araç; B dilimi (`sk-rn-merchant-p1x`, bu dalın üstü) Gradle'ı koşar.
- **Kare: ölçülemedi** (girişli Android hesabı yok). **Dört başlık:** (1) animasyon — kod değişmedi · (2) ses/haptik — değişmedi · (3) anatomi — "kombo" ile "combo" aynı uzunluk; açılımlar ("tık başına kombo") EN açılımdan kısa ya da eşit; M0'da bu CH ⓘ yok · (4) akış — değişmedi.
- **iOS karşılığı (kodlanmadı, rapora):** iOS TR `Localizable.strings` ~67 "combo" (59799879) — iOS RC2 dilimi; uygulanınca RN `KOMBO_TABLOLARI` tablo tablo KAPANDI verir.

## 2026-10-08 · RN-p1x-ch — CH 1.3 P1X defteri ham sayı `$` diye basılmaz (dal `sk-rn-p1x-ch` ← `origin/sk-rn-okunamaz` 03d31fe, sonra `origin/sk-rn-tr-rol` 3f1e220 merge, worktree `RN-p1x-ch`, `node_modules` APFS klonlu; Opus 5.5 · High; orkestra `local_595b1194`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 32, Blok 34'ten SONRA ff)

**Ölçüm (sunucu birimi):** cüzdan `usdBalance` = `p1xBalance` (`wallet.wire.ts`) · `/active-intel` pozisyon `marginUsd`=`baseEnergy`, `sizeUsd`=`energyP1x`, `pnlUsd`=`craftedP1x` (Server `activeMission.controller.ts:46-48`) · `/intel/positions` aynı (`mission.controller.ts:179-181`) · emir gövdesi `baseEnergy` P1X (Server `kesim.kaynak.ts:101` ÷100) · `equityUpdate` yükü `balanceP1x/pendingCraftP1x/projectedP1x` (`activeMission.worker.ts`) — RN eski `*Usd` adlarını okuyordu → alan yok, "undefined".
- **Adım 1 ✓ kırmızı nöbet + yardımcı:** `sanal_dolar.py` Y6 (CH P1X defteri; `src/screens|components|hook`; 17 yeni öz-örnek, 42/42) → tabanda **🔴 60**. `sanalDolar.ts` `p1xKisa` · `p1xGirdiMetni` · `girdidenP1x` · `girdiSuz`; `services/market/equity.wire.ts` `equityFromWire`. Test `__tests__/p1x-ch/yardimci.test.ts` 8.
- **Adım 2 ✓ kod (aynı rolün her yeri, 28 dosya):** cüzdan bakiyesi SubHeader · ActivityHeader (bakiye + uPNL/projected) · AccountInfo · WalletScreen (3 bakiye) · ProfileScreen (2) · Market yetersiz-bakiye diyaloğu ("You have virtual $X", başlık `kurEtiketi`) · CreateOrder "Balance:" (USD sözcüğü kalktı) · Merchant PayAsset · Admin UserDetail; pozisyon/emir/geçmiş/sinyal kart hook'ları (teminat/boyut `p1xKisa`, PnL `p1xIsaretli`; kayıpta artık `-` işareti var) · `components/TradeCard/*` + Live/StaticPnLBadge · MarketScreen `Trades/*Body` (kullanılmıyor, aynı rol) · UPnlBar + RealizeSheet · PnlAnalysis (`/pnl/analysis` P1X; okunamazsa `—`, `$0.00` değil) · Refinement maliyeti (sunucu `p1xCost`/`costPaid.p1xAmount`, RN `usdCost` okuyordu → boş `$`) · equity akışı `equityFromWire`. **Teminat girdisi** (CreateOrder MarginSection, Market MarginInput): `src/sk/para/p1xGirdi.ts` `useP1xGirdi` — oyuncu sanal $ yazar/okur (decimal-pad, dilin ondalığı), mağaza/kaydırıcı/bakiye karşılaştırması P1X kalır; OrderSummaryRow boyut sanal $, coin adedi ÷100. Nöbet Y6 **60 → 0** (+2 dosya kayda: PnlAnalysis · RefinementStats). Test `__tests__/p1x-ch/ch.test.tsx` 7.
- **Adım 3 ✓ mutasyon 31/31 öldü** (her düzeltme tek tek eski hâline; denetçi: `sanal_dolar.py` Y6 · `p1x-ch` jest; betik scratchpad'de, git status temiz). Refinement eşlemesi için `__tests__/p1x-ch/refinement.test.ts` 2 (o olmadan mutasyon yaşardı).
- **Adım 4 ✓ taban `origin/sk-rn-tr-rol` 3f1e220 (orkestra `local_11e21831`; ch-dil 3e1a119 ⊂) `--no-ff` merge** → Blok 34'ten sonra ff. Çakışma 10 dosya (DURUM + TradeCard ×3 + MarginSection + OrderSummaryRow + Market Action + Trades `*Body` ×3): etiketler ch-dil'in `t()`'si, değerler p1x. ch-dil metinleri ham sayı varsayıyordu → EN/TR 5 anahtar "virtual {{x}}" / "sanal {{x}}" (`createOrder.balance` · `trades.action.insufficientUsdMessage` · `trades.action.harvestMessage` · `trades.harvest.dialog.message/freeHarvest`); hasat kârı da P1X (Server `activeMission.service.ts:354-358` `totalProfitUsd` = `totalCraftedP1x`) → TradesFilter + Market hasat diyaloğu `p1xMetni`. Yer tutucu testi `yardimci.test.ts` +2. canli_dil 🟢 · sanal_dolar Y6 0 · tsc 0 · jest 2394/2403 kırık 0 (merge sonrası, test eklenmeden önce).
- **Adım 5 ✓ kanıt (merge sonrası):** mutasyon **35/35** (+4: hasat kârı ×2 · EN/TR yer tutucu metni) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17, `ANDROID_HOME=~/sk-data/android-sdk`) **BUILD SUCCESSFUL 1m 29s**, 926 görev, `app-debug.apk` 79,6 MB (sha256 `82eb6f8c131abbf4419bb007…`) → `clean` · ad taraması 0 (tek isabet yol adı `Admin/Users/`).
- **Kare: ölçülemedi** — CH ekranları girişli oturumda açılır; Android girişli test hesabı yok (kart Reader 7). **Dört başlık:** (1) animasyon/efekt — hareket kodu değişmedi; cihazda hitch ölçülemedi · (2) ses/haptik — değişmedi; ölçülemedi · (3) anatomi — yalnız sayı biçimi: bakiye/kart değerleri `$` önde kısa biçim (EN `$1.2K` · TR `$1,2 B`), PnL kayıpta `-` işareti, teminat girişi ondalıklı; M0 yan yana kare ölçülemedi · (4) akış — emir gövdesi yine P1X (`baseEnergy`), yalnız giriş sınırında ×100; render testleriyle ölçüldü.
- **Gerekçeli istisnalar (kapı, gösterim değil):** MarginCard / useCreateOrder kaydırıcı ve bakiye karşılaştırması (`getActiveDisplayBalance`) · Merchant Action üst sınırları — nöbette dosya+desen.
- **Açık (bu dilimin dışı, ölçüldü):** (a) Merchant: sunucu `quoteAsset: 'P1X'` + `quoteItemName: 'P1X'` (`trade.pair.service.ts:175-188, 386-401`), RN `'USD'` bekliyor ve eşleme yok → sanal $ dalı (PayAsset/ReceiveAsset/Action/ItemDescription/PriceInfoSheet/TradePairListBody/TradePairItem/LastTransaction TimeCard) hiç çalışmıyor; LastTransaction "123.00 P1X" basıyor (P1X adı oyuncuya görünüyor) · (b) LFA Overload "You earned $X" istemci hesabı, `POST lfa/claim` sunucuda yok (404) · (c) Leaderboard `wallet` sekmesi sunucuda boş liste (render yok) · (d) `src/sk/para/kurAdi.ts` yorumu "quoteAsset 'USD'" diyor, artık yanlış.

## 2026-10-08 · RN-tr-rol — TR rol sözlüğü (CPS · CPC) + oyuncu bakiyesi sanal $ (dal `sk-rn-tr-rol` ← `origin/sk-rn-ch-dil` 3e1a119, worktree `RN-tr-rol`, `node_modules` APFS klonu; Opus 5.5 · High; orkestra `local_11e21831`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 34, Blok 23'ten sonra)

- **Düzeltilen (tr.json, 3 değer):** LFA Classic istatistik kartı `lfa.screen.cps/cpc` "SBT"/"TBT" → **CPS / CPC** (EN ile aynı; aynı dosyanın ⓘ başlığı zaten "COMBO / CPS / CPC" diyordu — kart ile ⓘ iki ad taşıyordu) · `walletScreen.barbell.realBody` "gerçek piyasa koşullarında, gerçek bakiyeyle ama…" → "canlı piyasa koşullarında, **sanal $ bakiyenle** ve…" (EN "live market conditions, with your Virtual $ balance" zaten doğru; değişmedi).
- **Bilerek DEĞİŞMEYEN:** `lfa.screen.combo` TR **"Kombo"** kalır. Orkestra iletisi COMBO istedi; **KARAR 59 (d) + 69 (b)** mekanik sözü (sayaç dahil) her TR yüzeyde **kombo** diye bağlıyor; "COMBO" yalnız merdiven basamağı unvanı (69 a). Karar dersten gelir → değer korundu, rapora yazıldı. Aynı tr.json'da TR "combo" ~30 satır (LFA ⓘ gövdeleri) KARAR 69 (c)'ye göre "kombo" olmalı — RC2 dilimi, bu dalda yapılmadı.
- **Aynı rol taraması:** TR "SBT/TBT" başka 0 (JSON + kod) · iOS `origin/sk` 59799879 ve Server `origin/sk` 2676bc5e'de SBT/TBT 0, CPS/CPC 0 (bu kart ve Barbell açıklaması yalnız RN'de) · "gerçek bakiye/sermaye/fon/dolar" + EN "real balance/capital/funds" oyuncu dizesi başka 0 (iOS/Server'daki isabetler yorum/test/doktrin). "Gerçek piyasa verisi, sanal para" ve "gerçek para hareket etmez" kalıpları doğru (piyasa gerçek, para sanal).
- **Nöbet** `tools/nobet/canli_dil.py` genişledi: (1) EN `CPS`/`CPC` diyen TR eş aynı kısaltmayı taşır (KARAR 59, 4792 EN/TR eş) · (2) TR "SBT/TBT" her oyuncu dizesinde 0 · (3) oyuncu bakiyesi "gerçek" anılmaz (TR büyük İ dahil). Kırmızı taban: tam bu 3 değerde 5 isabet → düzeltme sonrası 🟢.
- **Mutasyon** `canli_dil_mutasyon.py` **39/39 öldü**, git status temiz (yeni 7: SBT · CPC çevrildi · ⓘ başlığı SBT/TBT · JSX SBT · TR gerçek bakiyeyle · EN real balance · TR GERÇEK BAKİYE). Tabanda 3 mutasyonun çapası ölüydü (M7 HUD · M24 iki eşleşme · M30 LFAMini — RN-ch-dil metni i18n'e taşıdı); çapalar güncellendi, üçü de öldü.
- **Kanıt:** tam filo 🟢 25 · 🔴 0 · 🟠 2 (eslint 62/226 tavanda · sanal_dolar P1X — taban) · ⚪ 2 (ad listesi env · openapi — taban) · tsc 0 · jest **2377/2386, kırık 0** (tabanla aynı) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17) **BUILD SUCCESSFUL 3m 59s**, 926 görev, `app-debug.apk` 79,6 MB (sha256 `9e3d9ce46497e4686f31…`), ardından `clean` · push `origin/sk-rn-tr-rol` kanca 🟢 23 · 🔴 0 · 🟠 1 · ⚪ 2 (taban) · ad taraması 0.
- **Kare: ölçülemedi** — LFA Classic ve Cüzdan girişli oturumda açılır; Android test hesabı yok. **Dört başlık:** (1) animasyon/efekt — kod değişmedi, yalnız 3 metin; cihazda hitch ölçülemedi · (2) ses/haptik — değişmedi; ölçülemedi · (3) anatomi — TR "CPS"/"CPC" 3 harf, eski "SBT"/"TBT" ile aynı genişlik sınıfı; Barbell paragrafı 1 sözcük uzadı (kaydırılan metin); M0'da bu CH ekranları yok · (4) akış — değişmedi.

## 2026-10-08 · RN-ch-dil — CH Classic sabit dizeleri i18n'e (dal `sk-rn-ch-dil` ← `origin/sk-rn-abonelik-dil` cc22641, worktree `RN-ch-dil`; Opus 5.5 · High; orkestra `local_b4153ff6`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 23)

- **Adım 1 ✓ kırmızı test:** `__tests__/ch-dil/chSabitDize.test.ts` + tarayıcı `tools/ch-dil/sabitDize.ts` (TypeScript AST; yorum/tip/import/log/`t()` dışı; kanonik terimler — COMBO · CPS · TP / SL · Gold … — iki dilde aynı, sayılmaz; kapsam `src/` − `src/sk` − Admin − log). Öz-örnek ✓. Tabanda **TR 90 / 11 dosya**, **EN 331 / 88 dosya**. Dosya dosya:
  - **TR (11 dosya, 90):** `components/Sheet/FormBody.tsx` 1 · `constants/items.ts` 5 · `hook/usePushNotification.ts` 2 · `screens/LFALaserScreen/index.tsx` 22 · `screens/LFAMiniScreen/index.tsx` 12 · `screens/LFAScreen/index.tsx` 15 · `screens/LastTransactionScreen/components/TimeCard.tsx` 6 · `screens/LfaEquipmentScreen/index.tsx` 5 · `screens/Profiles/WalletScreen/index.tsx` 19 · `screens/Registration/RegFinal/index.tsx` 2 · `services/profile/profile.service.ts` 1
  - **EN (88 dosya, 331):** `components/LFA/MRBox.tsx` 1 · `components/LFA/MRLeaderboard.tsx` 1 · `components/LFAGame/HUD.tsx` 2 · `components/LFAGame/OverloadButton.tsx` 5 · `components/LFAGame/UpgradeModal.tsx` 4 · `components/Sheet/FormBody.tsx` 1 · `components/Sheet/LoadoutBody.tsx` 10 · `components/Sheet/TpSlBody.tsx` 5 · `components/Sheet/TradePairListBody.tsx` 1 · `components/Sheet/UpgradeBody.tsx` 6 · `components/Sidebar/ProfileContainer.tsx` 2 · `components/Sidebar/SectionItem.tsx` 1 · `components/TradeCard/OrderCard.tsx` 4 · `components/TradeCard/PositionCard.tsx` 5 · `components/TradeCard/TradeCard.tsx` 6 · `constants/items.ts` 4 · `navigations/TerminalNavigator.tsx` 1 · `screens/ActivityScreen/components/LfaCard/index.tsx` 4 · `screens/ActivityScreen/index.tsx` 3 · `screens/CreateOrderScreen/components/LeverageSection.tsx` 1 · `screens/CreateOrderScreen/components/MarginSection.tsx` 3 · `screens/CreateOrderScreen/components/OrderSummaryRow.tsx` 3 · `screens/CreateOrderScreen/components/PriceSection.tsx` 3 · `screens/CreateOrderScreen/components/SideToggle.tsx` 2 · `screens/CreateOrderScreen/hooks/useCreateOrder.ts` 7 · `screens/CreateOrderScreen/index.tsx` 3 · `screens/LFALaserScreen/index.tsx` 3 · `screens/LFAMiniScreen/index.tsx` 7 · `screens/LFAScreen/index.tsx` 10 · `screens/LastTransactionScreen/components/TimeCard.tsx` 8 · `screens/Legal/PrivacyPolicyScreen.tsx` 1 · `screens/Legal/TermsOfUseScreen.tsx` 1 · `screens/LfaEquipmentScreen/index.tsx` 8 · `screens/LimitOrderScreen/components/CustomExpiryPicker/index.tsx` 3 · `screens/LimitOrderScreen/components/ExpiryDropdown/index.tsx` 7 · `screens/MarketScreen/Action/index.tsx` 12 · `screens/MarketScreen/CoinSheet/CoinCard.tsx` 2 · `screens/MarketScreen/Trades/BaseTradeCard.tsx` 3 · `screens/MarketScreen/Trades/OrderBody.tsx` 6 · `screens/MarketScreen/Trades/PositionBody.tsx` 8 · `screens/MarketScreen/Trades/TradeBody.tsx` 6 · `screens/MarketScreen/Trades/TradeList.tsx` 5 · `screens/ProPlaceholderScreen.tsx` 2 · `screens/ProScreen/Contents/MerchantProContent/components/TradePairItem.tsx` 1 · `screens/ProScreen/Contents/SignalProContent/components/SignalCardItem.tsx` 2 · `screens/ProScreen/Contents/SignalProContent/components/SignalHistoryItem.tsx` 1 · `screens/ProScreen/Contents/SignalProContent/services/signalProContent.service.ts` 1 · `screens/Profiles/AccountInfoScreen/index.tsx` 1 · `screens/Profiles/ProfileScreen/index.tsx` 1 · `screens/Profiles/SalesHistoryScreen/index.tsx` 3 · `screens/Profiles/WalletScreen/index.tsx` 10 · `screens/TerminalProScreen/components/DepthChartPro.tsx` 1 · `screens/TerminalProScreen/components/DepthSummary.tsx` 9 · `screens/TerminalProScreen/components/DepthSummaryPro.tsx` 8 · `screens/TerminalProScreen/components/LiveTicker.tsx` 1 · `screens/TerminalProScreen/components/MarketStats.tsx` 5 · `screens/TerminalProScreen/components/MarketStatsGrid.tsx` 6 · `screens/TerminalProScreen/components/OrderBook.tsx` 7 · `screens/TerminalProScreen/components/OrderBookPro.tsx` 8 · `screens/TerminalProScreen/components/PairHeader.tsx` 2 · `screens/TerminalProScreen/components/PairHeaderPro.tsx` 3 · `screens/TerminalProScreen/components/PairSelectorModal.tsx` 1 · `screens/TerminalProScreen/components/PairSelectorModalPro.tsx` 5 · `screens/TerminalProScreen/index.tsx` 1 · `screens/TerminalScreen/Contents/CaravanContent/components/CaravanGridCard.tsx` 1 · `screens/TerminalScreen/Contents/CaravanContent/components/CaravanTabBar.tsx` 2 · `screens/TerminalScreen/Contents/CaravanContent/components/MarketListFilterBar.tsx` 2 · `screens/TerminalScreen/Contents/CaravanContent/index.tsx` 1 · `screens/TerminalScreen/Contents/CryptoContent/components/RealizeSheet/index.tsx` 7 · `screens/TerminalScreen/Contents/CryptoContent/components/SymbolStats/index.tsx` 3 · `screens/TerminalScreen/Contents/CryptoContent/components/TradeList/index.tsx` 5 · `screens/TerminalScreen/Contents/CryptoContent/components/UPnlBar/index.tsx` 1 · `screens/TerminalScreen/Contents/CryptoContent/index.tsx` 3 · `screens/TerminalScreen/Contents/MerchantContent/components/Action/index.tsx` 16 · `screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/Display.tsx` 1 · `screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ReceiveAsset.tsx` 1 · `screens/TerminalScreen/Contents/SignalContent/components/CurrentMarket.tsx` 6 · `screens/TerminalScreen/Contents/SignalContent/components/SignalLeaderboardSheet.tsx` 1 · `screens/TerminalScreen/Contents/SignalContent/components/TruePositionsCard.tsx` 3 · `screens/TerminalScreen/components/TradeCards/HistoryCard/index.tsx` 3 · `screens/TerminalScreen/components/TradeCards/OrderCard/index.tsx` 2 · `screens/TerminalScreen/components/TradeCards/PositionCard/index.tsx` 3 · `screens/TerminalScreen/components/TradeCards/SignalCard/index.tsx` 3 · `screens/TerminalScreen/components/TradeCards/shared/CardHeader.tsx` 3 · `services/apiClient.ts` 3 · `services/auth/auth.service.ts` 1 · `services/market/market.service.ts` 1 · `store/moduleStore.ts` 2
  - (Düzeltme: `profile.service.ts:35` `'INVALID_CREDENTİAL'` hata değil — sunucunun TR yerel büyük harfini eşleyen karşılaştırma; tarayıcı artık karşılaştırma işlenenini ve arama tablosu anahtarını saymaz. Servis hata nesnesindeki `message` geliştirici metni: UI `t(appError.key)` gösterir.)
- **Adım 2 (taşıma, dört ayrık grup):** ortak sözler `common.*` 11 anahtar (`3bee211`, iOS CH TR bayt eşit) · **G4 ✓** `b738f2f` — profil/çekmece/push yedeği/hukuk başlıkları/**Satış geçmişi teklif diyaloğu** (durum adları + mesaj satırları dahil)/modül kilit metni (17 anahtar; kilit metni getter → okunduğu an uygulama dilinde; `sk/kabuk/yol.ts` kilit parametresi gezinme anında) · TimeCard mevcut `lastTransaction.*` anahtarlarına bağlandı (TR "Alis/Satis" → tablo "Alış/Satış") · **G1 ✓** `851e299` — LFA Classic/Laser/Mini "Nasıl Oynanır?" + HUD + loadout + upgrade + equipment + item tanımları (114 anahtar `lfa.*`; tabandaki 59 sabit TR dizenin 59'u tr.json'da bayt bayt; ilgili jest 645/645) · **G2 ✓** `8e2dd1a` — işlem kartları, TP/SL sayfası, emir girişi, limit süresi, hasat, realize, cüzdan (87 anahtar; TR TP/SL **Kâr Al · Zarar Durdur** KARAR 58; adet `3X` → `3x` KARAR 62; kapanış sebebi artık ham enum değil; Barbell paragrafları TR bayt bayt) · **G3 ✓** `89db6fd` — Pro derinlik/emir defteri/çift seçici, Caravan, Merchant emir girişi, Signal kartları (71 anahtar; anahtarı olmayan `t('…','varsayılan')` boş durumları EN+TR oldu; tarih ön ayarı seçimi gün sayısıyla — eski hâlde TR'de "Tümü" hiç seçili görünmüyordu) · **son süpürme** `04d25c6` — CRIT yazısı, sinyal seviye yedeği, kilit ekranı varsayılanları (3 anahtar).
- **Adım 3 ✓ mutasyon:** anahtarı sabit dizeye geri çevirme **16/16 öldü** (ilk koşu 14/16: durum etiketi değişkeni ve `lockMessage` getter'ı yaşadı → tarayıcı genişledi, öz-örnek ikisini de kilitler; genişleyen tarayıcı 8 yeni yer buldu, taşındı). Toplam yeni anahtar **303** (EN = TR); tabandaki eski TR değerlerinden değişen **1** (`tradeCards.spotHold` "SPOT Tutma" → "SPOT Hold": rozet üçlüsü HOLD · BULL · BEAR kanonik, aynı rol aynı söz). Tabandaki 90 sabit TR dizenin 85'i tr.json'da bayt bayt; 5'i: ASCII "Alis/Satis/Dolum Orani" → mevcut doğru harfli anahtar · 2'si görünmeyen eşleme (RegFinal arama tablosu, `INVALID_CREDENTİAL`).
- **Filonun yakaladıkları (düzeltildi):** `canli_dil` kur adı USD 4 (eski şablon dizeler tarayıcıdan saklıyordu: "Insufficient USD", "Balance: … USD" → **VIRTUAL $ / SANAL $**, TR "Bakiye: sanal $X" KARAR 52 g) · eslint: `FormBody` ve `useHistoryCard` gölgeleme + gereksiz bağımlılık → düzeltildi; hata tavanı **64 → 62** (`borc.json`, aynı commit).
- **Kanıt:** tarayıcı **TR 0 · EN 0** (taban 90 · 331; genişleyen kurallarla ek 8) · mutasyon **17/17** (16 tarayıcı + 1 render) · render testi `ekranDili.test.tsx` (LFA Mini · Pro yer tutucu; EN Türkçe harf 0, TR aynen) · tam filo **🟢 25 · 🔴 0** · 🟠 2 (eslint 62/226 tavanda · sanal_dolar P1X 8 — taban) · ⚪ 2 (ad listesi env · openapi — taban) · tsc 0 · jest **2356/2365, kırık 0** (taban 2324 + 32) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17, `ANDROID_HOME=~/sk-data/android-sdk`) **BUILD SUCCESSFUL 3m 37s**, 926 görev, `app-debug.apk` 79,6 MB (sha256 `dc186eba64cec8dd6d1e…`), ardından `clean` · ad taraması 0.
- **Kare: ölçülemedi** — değişen ekranlar (LFA, cüzdan, işlem, Pro, satış geçmişi) girişli oturumda açılır; Android test hesabı yok (AVD `sk_spike_a5` var, açılmadı). **Dört başlık:** (1) animasyon/efekt — hareket kodu değişmedi (yalnız metin kaynağı); cihazda hitch ölçülemedi · (2) ses/haptik — değişmedi; ölçülemedi · (3) anatomi — yalnız metin; EN paragraflar TR'den kısa ya da eşit, uzun EN etiket riski: "Estimated Liq. Price", "Tap to choose a trading pair" (eski EN aynen, değişmedi); TR'de yeni satır taşması ölçülemedi; M0'da bu CH ekranları yok · (4) akış — dallar aynı; iki davranış düzeldi: Pro sinyal tarih filtresi TR'de "Tümü" artık seçili başlar · işlem geçmişi kapanış sebebi ham enum (`STOP_LOSS`) yerine ad.
- **Kardeş dal birleşimi:** `origin/sk-rn-okunamaz` 03d31fe (Blok 21, aynı taban cc22641) bu dala `--no-ff` alındı — Blok 21'den sonra bu dal ff kalsın diye. Çakışma 2: `DURUM.md` (iki blok da kalır) · `useCreateOrder.ts` Gold yetersiz diyaloğu (anahtarlı metin + okunamaz `have` → `{{current}}` "—"). Kardeşin getirdiği 3 eslint hatası (`ilerleme/__tests__/ekranlar.test.tsx:221` kullanılmayan `_a/_b/_c`) düzeltildi. **Birleşim sonrası tam filo:** 🟢 26 (okunamaz_sifir dahil) · 🔴 0 · 🟠 2 (eslint 62/226 tavanda · sanal_dolar P1X 8) · ⚪ 2 · tsc 0 · jest **2377/2386, kırık 0** · tarayıcı 0.
- **Açık (bu dilimin dışı, rapora):** tr.json'da önceden duran `lfa.screen.cps/cpc/combo` TR "SBT/TBT/Kombo" — kanonik terim kuralıyla çelişiyor (bu dilim eski TR değerine dokunmadı) · `walletScreen.barbell.realBody` TR kaynağı "gerçek bakiyeyle" diyor (sanal $ ile çelişir; TR bayt bayt korundu, EN "your Virtual $ balance") · tarayıcı kapsamı dışında kalan: Admin ekranları (oyuncuya görünmez) ve `src/sk` (kendi nöbetleri).


## 2026-10-08 · RN-okunamaz — "okunamazsa 0" rolü: okunamayan değer `—`, gerçek 0 ayrı (dal `sk-rn-okunamaz` ← `origin/sk-rn-ustbar-seri` c4a3a5c, push sonrası `origin/sk-rn-abonelik-dil` cc22641 üstüne rebase, worktree `RN-okunamaz`, `node_modules` APFS klonlu; orkestra `local_b4153ff6`)

**10-08 09:0x (Opus 5.5 · High, orkestra `local_b4153ff6`):** kod başladı. Adım 1 — kırmızı testler: `__tests__/okunamaz/ch.test.tsx` 11 (7 🔴 · 4 kontrol 🟢) · `ilerleme/__tests__` +5 / 1 kurala çekildi (6 🔴). Aynı rol taraması tablodan geniş: `SubHeader:64,67` · `ActivityHeader:118,121` · `ProfileScreen:63,202,231` · `WalletScreen:50` · `AccountInfo:31` · `MarketScreen/Action:117-118` · `useCreateOrder:145` · StreakHub zincir/efor `:262-264` (iOS 546-548) — sonraki adımda.

**Adım 2 — kod (tablodaki yerler):** yardımcı `src/sk/sifir/yokluk.ts` (`kalemMiktari` null→0 · undefined→bilinmiyor; `listeMiktari` okunmadı/sonraki sayfa→bilinmiyor; `bilinenMetin` → `—`). StreakHub kahraman `—` + ses CONNECTING, alt satır/faz/yarın okunmadan çizilmez; zincir/efor/istatistik `—`; merdiven kilitli + OYNA "başlat" (eylem etiketi, gerekçeli). Başarımlar `ilerleme: number | undefined`, sayaç/çipler bir rozet bilinmiyorsa `—`. CaravanHeader gold/usd `—` + `p1xMetni` (1000 P1X → $10.00). TradesFilter required/available `—`. Pay/Receive `—` + eksik sayfada `fetchNextPage`. jest ilerleme+okunamaz 93/93 · tsc 0.

**Adım 3 — aynı rol süpürmesi (tablo dışı 8 yer):** SubHeader usd/gold · ActivityHeader usd/gold · AccountInfo `$` · WalletScreen üç bakiye · ProfileScreen walletBalance/usd/gold · Market yetersiz-bakiye diyaloğu · CreateOrder Gold diyaloğu (You have/Missing) + MarginSection "Balance: X USD" (`walletBalanceMetni`). Yardımcıya `cuzdanBakiyesi` (cüzdan yok → bilinmiyor). Yeni nöbet `tools/nobet/okunamaz_sifir.py` (filoda): `?.quantity|availableQuantity|usdBalance ?? 0` · `getActiveDisplayBalance(` · `ilerleme?.x ?? 0` 🔴; gerekçeli KAPI istisnaları dosya+desen ile (Merchant Action üst sınırları, MarginCard, CreateOrder kaydırıcı, utils/balance). 🟢 986 dosya · tüketici 11 · kapı 10. jest tam süit 2353/2362 kırık 0 · tsc 0.

**Adım 4 — mutasyon 35/35 öldü** (her yer eski `?? 0` / `getActiveDisplayBalance` / `0 ${birim}` hâline tek tek geri; denetçi: ilerleme jest · okunamaz jest · `okunamaz_sifir.py`). İlk koşu 33/35: Receive SELL kalem-karşılığı testsizdi → test eklendi; Profile "okunmadı → `0 VIRTUAL $`" statik desene uymuyordu → nöbete `birimli_sifir` kalıbı. İkinci koşu 2/2.

**Adım 5 — kanıt:** Gradle `assembleDebug --no-daemon` ✓ (app-debug.apk, rebase öncesi; rebase'de yalnız DURUM çakıştı, kod dosyaları ayrık) · ilk push `810dab5..25f0317` kanca 🟢 23 · 🔴 0 · 🟠 1 (sanal_dolar P1X 8/8 tavan borcu, tabanla aynı) · ⚪ 2 (ad listesi · openapi.json ortamda yok, tabanla aynı). Rebase `origin/sk-rn-abonelik-dil` cc22641 üstüne (Blok 18'den sonra koşsun diye): tsc 0 · jest 2371/2380 kırık 0.
**Deneyim kabulü (dört başlık):** (1) animasyon/efekt — **ölçülemedi** (girişli Android hesabı/emülatör oturumu yok); kod: kahraman nabzı yalnız bilinen seri değişince (dokunulmadı) · (2) ses/haptik — **ölçülemedi** cihazda; erişilebilirlik sesi testte ölçüldü: bilinmeyen değer "CONNECTING…"/"BAĞLANIYOR…" · (3) anatomi — **ölçülemedi** (kare yok; M0 yan yana yok); yer korunur: `—` aynı yuvada, rozet yuvası boş · (4) oynanış/akış — render testleriyle: okunmadan DAY ONE/NOT YET/0 GOLD/$0.00 basılmıyor, okununca gerçek değer; Merchant eksik sayfayı kendisi çeker.
**Gerekçeli istisnalar (kapı, gösterim değil):** Merchant `Action/index.tsx` miktar/alış üst sınırları · `MarketScreen/Action/MarginCard.tsx` · `useCreateOrder` `walletBalanceStr` kaydırıcı · `utils/balance.ts` (yardımcı) — nöbette satır/desen bazlı. StreakHub merdiveni bilinmeyende kilitli, OYNA "zinciri başlat" (eylem etiketi).
**Açık (bu dilimin dışı, not):** CH 1.3 ekranları cüzdan `usdBalance`ı (P1X defteri) hâlâ ham sayı `$` diye basıyor — WalletScreen · ProfileScreen · AccountInfo · SubHeader/ActivityHeader `formatNumberShort` · Merchant USD bakiyesi (CaravanHeader düzeltildi); `sanal_dolar` nöbeti bunları görmüyor. Ayrı dilim önerisi.

**Neden kod yok:** orkestra koşulu "bağlam %25'in altındaysa yap"; oturum (RN-ustbar-seri + IOS-ustbar-h2o) %25'te ölçüldü (`get_usage`) → ayrım yazıldı, dur. Sıradaki oturum buradan başlar: kırmızı test → kod → mutasyon → filo + jest + Gradle `--no-daemon` → push → Blok 21 (ff; Blok 17'den SONRA).
**Kural (iOS `gold_bakiye_bicimi_guard` · ZeroLaw para yüzeyi sınırı):** "sunucu cevap verdi, satır yok" = 0 (Server `/users/:id/items` `quantity > 0` süzer) · "cevap gelmedi" / "satır yüklenmemiş sayfada olabilir" = bilinmiyor → `SifirYasasi.unknownTight` "—" (`src/sk/sifir`). `useUserItem` ayrımı zaten taşır: `data === null` = cevap, satır yok · `data === undefined` = okunmadı.

| Yer | Ne zaman `?? 0` düşer | Hüküm | Önerilen düzeltme |
|---|---|---|---|
| `sk/ekranlar/ilerleme/StreakHubEkrani.tsx:87` kahraman `seri` | `ilerleme` undefined (ilk okuma öncesi / hata; mağaza "sessiz hata" eldekini korur, ilk okumada yok) | **okunamadı** → bugün "DAY ONE" + "Start" basıyor; okununca "12"ye sıçrıyor (iOS K10 üst çubuk hatasının aynısı) | `ilerleme` yokken kahraman `—` + ses `sk.m3.durum.soruluyor`; rozet yuvası boş; mevcut test "okunamadı: kahraman DAY ONE" bu kurala çekilir |
| `StreakHubEkrani.tsx:395-396` en uzun · oyun · rekora | aynı | **okunamadı** → "UNMARKED / NOT YET" (sıfır sözleri) | `ilerleme` yokken üç karo `—`, ses yok |
| `ilerleme/basarimlar.ts:87` (`longestStreak ?? 0`, ayrıca 88-89 zincir/aps) | `ilerleme` undefined | **okunamadı** → seri/combat rozetleri 0/3 ve ses "Not started" | rozet `ilerleme?: number`; undefined'da halka çizilmez, ses "—"; kilit hâli kalır (taban zaten kurulmuyor) |
| `ilerleme/basarimlar.ts:81` GOLD | liste okundu, GOLD satırı yok | **yok = 0** (Server `quantity>0` süzer) — doğru; ama `BasarimlarEkrani:88` liste OKUNMADIYSA da `[]` verir → okunamadı'da 0 | `kalemSorgu.data === undefined` iken gold/kalem rozetleri ilerlemesiz (yukarıdaki gibi) |
| CH `CaravanHeader.tsx:27` `goldItem?.quantity ?? 0` | `goldItem` undefined (okunmadı) | **okunamadı** → "0 GOLD"; `null` → gerçek 0 | `goldItem === undefined ? '—' : (goldItem?.quantity ?? 0)`; aynı satırda `usdBalance` okunamazsa `'0.00'` (aynı rol, düzelt) + birim hatası: P1X ham `toFixed(2)` → `$` değil (RN-6 kuralı `p1xMetni`; ayrı not) |
| CH `TradesFilter/index.tsx:133` `availableGold` | `goldItem` undefined | **okunamadı** → INSUFFICIENT_GOLD diyaloğu "available 0" der | undefined'da `available: '—'` |
| CH Merchant `PayAsset.tsx:68,80` · `ReceiveAsset.tsx:70,92` | liste okunmadı (`userItemsData` undefined) ya da kalem sonraki sayfada (`hasNextPage`) | **okunamadı** (liste tam okunmuş + satır yok = 0) | `useUserItems()`ten `hasNextPage` al; okunmadı/eksik sayfa → `—` |
| CH Merchant `Action/index.tsx:95` `inventoryQty` | aynı | **kapı, gösterim değil** — `setMaxQuantity` üst sınırı; bilinmeyen envanterle satış sınırı 0 güvenli (sunucu yine doğrular) | değiştirme (gerekçeli istisna) |

**iOS karşılıkları (kodlanmadı, liste):** `View/Main/Streak/StreakHubView.swift:265-266, 679-680, 925-926, 1037-1038` (`currentStreak ?? 0` → okunmadıyken DAY ONE) · `:546-548` (`currentChainCount/longestChainCount/bestPeakAps ?? 0`) · `:671-672` (`longestStreak/totalExecutions ?? 0`). Emsal nöbet: `tools/numbers/yokluk_sifir_degil_mutasyon.py` (iOS'ta bu rolün nöbeti var; StreakHub'ı kapsıyor mu ölçülmedi).

## 2026-10-08 · RN-abonelik-dil — abonelik süre adları uygulamanın dilinde + çarpan `×` kalktı (KARAR 62 b·c) (dal `sk-rn-abonelik-dil` ← `origin/sk-rn-tr-bicim` 8af5934, push sonrası `origin/sk-rn-ustbar-seri` c4a3a5c üstüne rebase, worktree `RN-abonelik-dil`; Opus 5.5 · High; orkestra `local_b4153ff6`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 18)

- **Adım 1 ✓ kırmızı test** `cdc6c8e`: `__tests__/abonelik-dil/abonelik.test.tsx` (12; EN/TR render) + `carpanGlifi.test.ts` (5; bütün dil tabloları + `src` ts/tsx yorumsuz; öz-örnek 17). Tabanda: tablolarda **33** çarpan ihlali, kodda **15** (+ abonelik EN'de "AYLIK").
- **Adım 2 ✓ (a) abonelik** `5d22408`: CH 1.3 `SubscriptionBody` bütünüyle sabit Türkçeydi → `iap.subs.sheet.*` (22 anahtar, TR metin aynen, EN eklendi); süre rozeti kendi dilinde büyür; bitiş tarihi uygulama dilinde, TR "{{date}} tarihine kadar geçerli" (yer tutucuya ek yok). **Aynı rol:** `LeverageWarningBody` "30 gün boyunca gösterme" → `leverageWarning.*` (6). Tablo taraması: ters dilde kalmış süre adı başka yok (TR'deki "Daily Streak" KARAR 60 b; `whatRemains` iOS bilinen kaydı).
- **Adım 3 ✓ (b) çarpan** `eff5b2b`: iOS'tan üretilen 7 tablo (uyanış · mağaza · sezon · salon · ilerleme · defterler · rehber) `tools/dil-ustune.mjs` ile iOS `sk-k6-birlesim-4` dizelerine BAYT EŞİT (21 anahtar; mağaza/sezon/salon üreticileri artık üstüne yazmayı uygular). Kod: Arcade `kat` = `carpanMetni` (iOS `SKArcadeBicim.kat`) · Manip işlem sayısı · LFA Mugetsu · Lazer yardım metni · adet `x3` → `3x` (ItemCard · Envanter · Trade ×2 · Satış geçmişi · Caravan kartı · Vitrin; iOS `ShowcaseManagement`). `sayi_bicim` Arcade izni kapandı.
- **Kanıt:** mutasyon **20/20** öldü (scratchpad betiği; git status temiz) · tam filo **🟢 25 · 🔴 0** · 🟠 2 (eslint 64/226 · sanal_dolar P1X 8 — taban) · ⚪ 1 (openapi — taban) · tsc 0 · jest **2324/2333, kırık 0** (taban 2307 + 17) · Gradle `assembleDebug --no-daemon` **BUILD SUCCESSFUL 3m 27s**, 926 görev, `app-debug.apk` 79,6 MB (sha256 `68caa2ac0eebb7179dc5…`), ardından `clean` · ad taraması 0.
- **Kare:** **ölçülemedi** — abonelik ve kaldıraç uyarısı girişli oturumda açılır; Android test hesabı yok. **Dört başlık:** (1) animasyon/efekt — hareket kodu değişmedi; cihazda hitch ölçülemedi · (2) ses/haptik — değişmedi; ölçülemedi · (3) anatomi — yalnız metin; EN satırlar TR'den kısa ya da eşit, "Valid until" tek satır (render testiyle); M0'da bu CH ekranı yok · (4) akış — satın al/yönet dalları aynı, yalnız metin.
- **Açık istisnalar (+, kendiliğinden kapanır):** `tools/dil-ustune.mjs` KARAR 62 **21 satır** — iOS `sk-k6-birlesim-4` `sk`ye birleşince (Blok 16) ref okuyan üreticiler "KAPANDI" 🔴 verir → satırları sil + üreticileri koş. `carpanGlifi` ⓘ ayna istisnası (`src/sk/{bilgi,terminal/bilgi}/icerik*`, Server `sk-k6-ek`te düzeltildi) — Server birleşip `bilgi-ayna.mjs` koşunca test kırmızı → istisnayı sil.
- **Açık (bu dilimin dışı):** CH 1.3'te sabit Türkçe metin taşıyan **33 dosya** (LFA · LFALaser · LFAMini · Wallet · LfaEquipment · MRBox · Caravan TopUp …) EN oyuncuya Türkçe görünüyor; `SalesHistoryScreen` diyaloğu sabit İngilizce.

## 2026-10-08 · RN-ustbar-seri — üst çubuk seri + H2O sunucudan (dal `sk-rn-ustbar-seri` ← `origin/sk-rn-tr-bicim` 8af5934, worktree `RN-ustbar-seri`; Opus 5.5 · High; orkestra `local_b4153ff6`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 17, Blok 15'ten sonra)

**Sorun ("her şey gerçek" ihlali):** `useUstBarOzeti` `seri: 0` ve `h2o: '-'` sabit dönüyordu → oyuncunun gerçek serisi ve H2O bakiyesi hiç çizilmiyordu; seri > 0'da RN "Day 12", iOS "🔥 12" (M1-E §9 D7).
- **Ölçüm:** iOS `SKUstBar.swift` seri ← `signalVM.signalProgress` = `GET /intel/progress` (`DurustSeri.gosterilecek(currentStreak, lastActiveDate)`), okunamazsa `seri: nil` (yalnız alev, ses `sk.m3.durum.soruluyor`); iOS H2O hâlâ `nil` (D7 "kaynak gelene dek çizilmez"). Server: `mission.route.ts:138` `/intel/progress` · `sk.kimlikli.route.ts:148` `GET /sk/wallet` `balances.h2oCenti` (M2; G4 başlangıç kiti H2O 40) → **H2O'nun kaynağı artık var**. RN'de hazır çözücüler kullanıldı: `ilerleme/tipler.seriIlerlemesiCoz` · `ilerleme/kurallar.DurustSeri` · `paket/sozlesme.cuzdanCoz`.
- **Kod:** `ustBarOzeti.ts` iki `useQuery` (`/intel/progress` · `/sk/wallet`, uid'li anahtar, 30 sn, beş çubuk BİR istek); `seriDegeri` · `h2oMetni` (iOS `SKPaketParasi.metin` H2O kuralı: centi, tam ise kesirsiz, değilse 2 hane; ayraç dilden). Okunamayan seri `null`, H2O `-`; yenileme hatası son gerçek değeri silmez (iOS sessiz hata). `useUstBarTazele` seri + SK cüzdanı da tazeler. `SkUstBar.tsx`: seri > 0 → alev + sayı ("Day" düşer, D7) · 0 → DAY ONE · `null` → yalnız alev, ses "CONNECTING…"/"BAĞLANIYOR…".
- **Test (önce kırmızı):** `__tests__/sk-kabuk/ustBarSeri.test.tsx` 22 (kırmızı koşu: 21'in 18'i düştü) + `kabuk.test.tsx` +2 (🔥 12 · null). **Mutasyon 10/10 öldü** (sabit `seri: 0` → 5 kırmızı · sabit `h2o: '-'` → 4 kırmızı · DurustSeri atlama · null→0 · uid kapısı · H2O hane · hata fırlatmama (ilk koşuda YAŞADI → "yenileme hatası son değeri silmez" testi eklendi) · "Day" geri · ses null · DAY ONE kapısı).
- **Aynı rol taraması:** RN'de üst çubuk dışında **sabit yazılmış** oyuncu sayısı (seri/h2o/gold/rozet) **0**. `?? 0` geri düşüşleri (okunamadı → 0) ayrı rol, bu dilimde dokunulmadı: `StreakHubEkrani.tsx:87` (iOS ile aynı) · `basarimlar.ts:81,87` · CH Classic `CaravanHeader.tsx:27` · `TradesFilter/index.tsx:133` · Merchant `PayAsset/ReceiveAsset/Action` `availableQuantity ?? 0`.
- **Kanıt:** tam filo **🟢 25 · 🔴 0** (ad taraması `AD_TARAMASI` ile 🟢; worktree'de git config yok → filoda ⚪) · 🟠 2 (eslint 64/226 · sanal_dolar P1X 8 — taban, artmadı) · ⚪ 1 (openapi — taban) · tsc 0 · dokunulan 4 dosyada eslint 0 · jest **2331/2340, kırık 0** (taban 2307 + 24) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17, `ANDROID_HOME=~/sk-data/android-sdk`, yük 36–56) **BUILD SUCCESSFUL 3m 26s** · `app-debug.apk` 79,6 MB sha256 `4610f87b4f5fdd4f19e3c6ab…` → `clean` ✓.
- **Kare:** **ölçülemedi.** Emülatör kapalı (AVD `sk_spike_a5` var), Android girişli test hesabı yok (kart Reader 7); girişsiz uid yok → iki uç hiç çağrılmaz, çubukta yalnız alev çizilir.
- **Dört başlık:** (1) animasyon/efekt — yeni hareket yok; iki yeni sorgu beş çubukta tek istek, cihazda hitch **ölçülemedi** · (2) ses/haptik — haptik değişmedi; a11y sesi seri > 0 "12 day streak" (test), `null` "CONNECTING…"/"BAĞLANIYOR…" (iOS ile aynı anahtar); cihazda ölçülemedi · (3) anatomi — seri > 0'da "Day" sözcüğü düştü (iOS D7 "🔥 12"; şerit kısaldı); H2O çipi yerinde, artık sunucu değeri (iOS çipi hâlâ gizli → iOS ayrı iş); M0 yan yana kare ölçülemedi · (4) oynanış/akış — seri dokunuşu Streak Hub'a (değişmedi); tekrar basış seri + H2O'yu da tazeler.
- **Açık (bu dilimin dışı):** iOS üst çubuk H2O hâlâ `h2o: nil` (`SKUstBar.swift:119`) — Server `/sk/wallet` `balances.h2oCenti` artık kaynak; iOS paritesi ayrı dilim · `sk.bar.day` anahtarı artık çizilmiyor (silinmedi; eksiltme yok).

## 2026-10-08 · RN-tr-bicim — TR yüzde + büyük harf + seri sesi paritesi (dal `sk-rn-tr-bicim` ← `origin/sk-r-durum` 91a9465, worktree `RN-tr-bicim`; Opus 5.5 · High; orkestra `local_c0a2c8fd`) · **`sk`ye BİRLEŞMEDİ** (Reader betiği Blok 15, Blok 14'ten sonra)

- **Adım 1 ✓ nöbet önce:** `tools/nobet/tr_bicim.py` (nobetler.sh'e kayıtlı; 35 öz-örnek) — tabanda **🔴 116 yer** (yapışık yüzde · Android `textTransform` cihaz yereli · ham seri sesi). Kod sonraki adımlarda.
- **Adım 2 ✓ (a) yüzde:** `sayi.ts` + `yuzdeEki` (tek `%` yapıştırıcı) + `yuzdeSabit` (eski `toFixed + '%'`); `oranMetni` eksiyi `%`den önce yazar (`-%5`). **SK 12 yer** (Launch 5 · mağaza düşme tablosu 6 · grafik ayarı 4 · lonca fark · paket bps · ilerleme/proving yerel kopyası) + **CH 45 yer** (PnL rozeti/kartları, Pnl24h/7d, CoinCard, TerminalPro 6, Pro sinyal, marj kaydırıcı, limit emir tuşu, Wallet Barbell rozeti, Refinement, Leaderboard market, Merchant fiyat etkisi). Admin sinyal ekranları metni baştan sona İngilizce → sayı `'en'`. Eski yanlışı sabitleyen 2 test kurala çekildi (paket TR `4,5%`→`%4,5`; lonca EN `%10 behind`→`10% behind`). EN çıktısı aynı, bir fark: CH `+%1.23` (EN'de de TR biçimi basıyordu) → EN `+1.23%`. tsc 0 · yeni test `__tests__/tr-bicim/yuzde.test.tsx` 4 · sayi 113.
- **Adım 3 ✓ (b) büyük harf:** kök ölçüldü — Android `textTransform: 'uppercase'` = `uppercase(Locale.getDefault())` (`ReactAndroid/.../TextTransform.kt:31`): **cihaz** yereli. TR telefonda EN metin "DAİLY", EN telefonda TR metin "SEVIYE". Çözüm tek yerde: `src/sk/harf/harf.ts` (`buyukHarf(metin, 'dil'|'kod')`, `metinDili` = web `textLang`: TR'de TR girdisi EN ile aynı/eksik katalog satırı İngilizcedir; 17 katalog — CH i18next + 16 SK tablosu; Türkçe i→İ elle, Hermes Intl'e bırakılmaz) + `src/sk/harf/Metin.tsx` (`Text`: düzleşmiş stil `uppercase` ise JS'te büyütür, yerel dönüşümü `none` yapar; iç içe yazı bağlamla miras; `harfDili` = web `lang`). **63 dosya** `Text`i buradan alır (SK 39 + CH 24: LFA, TerminalPro, Market Action, Sidebar, Caravan, MR kutuları, Admin sinyal). Çeviri sonucu büyütme 3 yer: Daily tören satırı (`durum.ts:83` `toLocaleUpperCase('tr-TR')`), rehber `buyuk` (elle i→İ, İngilizce kalan "Laser Focus Again"e de İ basıyordu), abonelik süre adı. Test ağacı artık oyuncunun gördüğü büyük harfi taşır → 18 test beklentisi büyük harfe çekildi (11 süit; içerik aynı). Yeni test `src/sk/harf/__tests__/harf.test.tsx` 13.
- **Adım 4 ✓ (c) seri sesi:** üst çubuk seri düğmesi `accessibilityLabel` ham `${seri}` / "DAY ONE" idi → iOS `ZeroLaw.daysVoice` (SKUstBar.swift:346; RN'de `ilerleme/kurallar.ts` aynası, dize iOS'tan üretilmiş `ilerleme/dil`): EN "No day streak yet, day one" · TR "Henüz günlük Streak yok, ilk gün". Aynı rol taraması: Streak Hub zaten `daysVoice` · Grafik ayarı enerji noktaları ham rakam okur ama iOS'ta etiketi yok (izin 1, gerekçeli). Test `kabuk.test.tsx` +1. Nöbet **🟢** (116 → 0).
- **Adım 5 ✓ kanıt:** mutasyon `tools/nobet/tr_bicim_mutasyon.py` **22/22 öldü** (ilk koşuda M2 yaşadı: nöbet `suffix ?? '%'` biçimini görmüyordu → desen genişletildi, öz-örnek 42) · git status temiz · tam filo **🟢 25 · 🔴 0** · 🟠 2 (eslint 64/226 · sanal_dolar P1X 8 — taban, artmadı) · ⚪ 1 (openapi — taban) · ad taraması (2 sözcük) 🟢 · tsc 0 · jest **2307/2316, kırık 0** (taban 2286 + 21; `iap/tekDinleyici` tam koşuda bir kez düştü, tek başına 6/6 — yük, taban dosyası) · `react-native bundle --platform android --dev false` çıkış 0 (7,15 MB) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17, yük 30–80) **BUILD SUCCESSFUL 3m 31s** · `app-debug.apk` 79,6 MB sha256 `bc7f4b1485cab0edcd67…` → `clean` ✓.
- **Kare:** **ölçülemedi.** Dokunulan yüzeyler girişli (CH terminal/PnL/Pro/LFA/Market, SK kabuğu); Android test hesabı yok. Giriş öncesi varsayılan yüzey (Onboarding · Welcome · SignIn · Registration) import grafiği ölçüldü: **286 dosya, bu dilimin dosyası 0** → EN/TR karesinde fark olamaz. Bu dilimin dosyasını çizen tek giriş öncesi yüzey uyanış eşiği; `YAYINDA = false`, yalnız dev probe ile açılır. Metin render testleri çizilmiş ağaçtan okur.
- **Dört başlık:** (1) animasyon/efekt — yeni hareket yok; `Text` her çizimde stili bir kez düzleştirir (RN `Text` de düzleştirir), cihazda hitch **ölçülemedi** · (2) ses/haptik — değişmedi, ölçülemedi · (3) anatomi — yerleşim aynı; yalnız `%` yeri, ayraç ve harf. TR `%1,23` EN `1.23%` ile aynı uzunlukta; büyük harf zaten çiziliyordu (yalnız İ/I doğru); M0 yan yana **ölçülemedi** · (4) oynanış/akış — limit emir yüzde tuşu TR `+%5` aynı sayıyı okur (test); diğer akış değişmedi.
- **Açık (bu dilimin dışı):** iOS `OrderHubView.swift:1163` `"%\(gapPct)"` EN'de de `%12` (iOS yüzde dilimi; web ölçümü 67 satır) · RN üst çubuk `seri` sabit 0 (`ustBarOzeti.ts:69` — gerçek seri hiç çizilmiyor; iOS `depo.ozet.seri`) · RN üst çubuk seri > 0'da "Day 12", iOS "🔥 12" (M1-E E-2 "Day" düşer) · CH `SubscriptionBody` süre adları EN'de de Türkçe ("aylık") · mağaza TR `purchase.starter.item2` "3× Boost Scroll" (KARAR 62 ×; iOS aynası, iOS dize) · TR'de metni katalogda olmayan İngilizce veri adı (sunucu eşya adı) büyük harfte TR kuralıyla büyür = iOS `.dil` ile aynı; gerekirse `harfDili="en"`.

## 2026-10-08 · R-durum — ZERO LAW durum sözleri TR'de Türkçe (dal `sk-r-durum` ← `origin/sk-rn-birlesim-2` f0419e9, worktree `RN-r-durum`; Opus 5.5 · High; orkestra `local_c0a2c8fd`) · **`sk`ye BİRLEŞMEDİ** (RN 3. dalgaya)

**Sorun:** TR modunda NOT YET · UNMARKED · UNSEALED · UNMEASURED · DAY ONE ve "TO n" İngilizce kalıyordu. iOS `ZeroLaw.swift` dil-rol'den (10-07, KARAR 58 b · 61 a) beri iki dilli (`dil("NOT YET", "HENÜZ DEĞİL")`); RN'de **9 tek dilli kopya** vardı (nöbet taraması tabanda 21 satır).
**Çözüm (üretici, elle metin yok):** `src/sk/sifir/` tek kaynak — `ayna.json` iOS `origin/sk` 59799879 `ZeroLaw.swift`ten `uret.mjs` ile üretilir (`--dogrula`; tek dilli eski biçim kabul edilmez) · `sifir.ts` getter'lı (`seciliParaDili()` = iOS `paraDili`; dil değişince yeni söz).
| Yüzey (aynı rol) | Önce | Sonra (TR) |
|---|---|---|
| ilerleme `ZeroLaw` (Streak Hub · Daily · Achievements · Rewards) | 6 söz + `TO n` EN | İLK GÜN · HENÜZ DEĞİL · MÜHÜRSÜZ · İŞARETSİZ · ÖLÇÜLMEDİ · BİLİNMİYOR · HEDEF n |
| ayarlar `SIFIR`/`sira` (STATS · grafik Hz) | 3 söz EN | tek kaynak |
| lonca `SifirYasasi` + `kisiBasiMetni` (Orders) | NOT YET · UNSEALED EN | "HENÜZ DEĞİL / member" (iOS'ta da "/ member" sabit EN) |
| sezon `ZERO_LAW`/`zeroSira` (Etkinlik · VIP · Highway Pass) | EN | tek kaynak |
| defterler kanıt `SIFIR_YASASI` | NOT YET + `TO n` EN | HENÜZ DEĞİL · HEDEF n |
| mağaza VIP ömür satırı | NOT YET EN | tek kaynak |
| üst çubuk (seri 0) | DAY ONE EN | İLK GÜN |
| salon `SIFIR` | iki dilli elle kopya + `TO n` EN | tek kaynak · HEDEF n |
**Nöbet (kalıcı):** `tools/nobet/sifir_yasasi.py` (nobetler.sh'ye kayıtlı) — ayna ↔ iOS + ürün kodunda durum sözü literal (EN ve TR) ya da `` `TO ${…}` `` 🔴 + tüketici tabanı 8. Taban f0419e9: 21 ihlal → 0.
**Test:** `src/sk/sifir/__tests__/sifir.test.ts` 16 (her tüketici EN+TR, getter canlılığı) · TR render: Streak Hub (İLK GÜN/HENÜZ DEĞİL/ÖLÇÜLMEDİ/İŞARETSİZ, EN söz 0) · Daily "HENÜZ DEĞİL / 12" · üst çubuk İLK GÜN.
**Mutasyon:** `tools/nobet/sifir_mutasyon.py` **16/16 öldü**, git status temiz.
**Kanıt:** tam filo **🟢 23 · 🔴 0** · 🟠 2 (eslint 64/226 · sanal_dolar — taban) · ⚪ 2 (ad listesi · openapi — taban) · tsc 0 · jest **2286/2295, kırık 0** (taban 2267 + 19) · `react-native bundle --platform android --dev false` çıkış 0 (7,14 MB) · Gradle `assembleDebug --no-daemon` (`-PuseUnity=false -PreactNativeArchitectures=arm64-v8a`, JDK 17, yük 25) çıkış **0** ~3 dk · `app-debug.apk` 79,6 MB sha256 `9df3b0c419d19d3589e6…` → `clean` ✓ · ad taraması (fark) 0.
**Kare:** **ölçülemedi** — SK kabuğu yalnız girişli oturumda açılır (`RootNavigator.tsx:127` `isAuthenticated`); Android test hesabı yok (kart madde 7). AVD `sk_spike_a5` kapalıydı, açılmadı (giriş duvarı her dokunulan yüzeyi kapatır). Metin render testinde çizilmiş ağaçtan okunur.
**Dört başlık:** (1) animasyon/efekt — yeni hareket yok; cihazda ölçülemedi · (2) ses/haptik — değişmedi; ölçülemedi · (3) anatomi — yalnız söz değişti; TR sözler daha uzun ("HENÜZ DEĞİL" 11 ↔ "NOT YET" 7; "İŞARETSİZ" 9 ↔ 8): `isWord` punto düşürme aynı, taşma cihazda **ölçülemedi**; M0 yan yana kare ölçülemedi · (4) oynanış/akış — değişmedi; yalnız durum sözü ekranın dilinde.
**Açık (bu dilimin dışı, not):** iOS `OrderHubView` "/ member" ve RN lonca "ahead/behind" cümleleri iOS'ta da sabit EN (dil-rol taraması gerekir) · üst çubuk a11y etiketi iOS `ZeroLaw.daysVoice` kullanır, RN ham sayı/söz (parite farkı, eski).

## 2026-10-08 · RN 2. dalga birleşimi (dal `sk-rn-birlesim-2` ← `origin/sk-u3-ekonomi` 004c773; worktree `RN-birlesim-2`; orkestra `local_640730ca`) · **`sk`ye push YOK** (Reader betiği Blok 10)

Sıra: `sk-dil-ustune` c4e5d79 → `sk-streak-chain` 7d80b02 → `sk-k6b` f6517c7. Çakışmalar: DURUM (üçünde de, iki taraf korundu) · `salon/sozlesme/uret.mjs` (dalganın `durumSozu`su iki iOS şeklini ve iki dili okur → k6b'nin `zeroLawEn`inin üst kümesi; ayna bayt aynı) · `tools/dil-ustune.mjs` (dalganın kapanış notu + iki EN Sefer satırı; açık 5 Sefer satırı). Üretilen tablolar elle seçilmedi: 17 üretici `--dogrula` iOS 59799879 · Server 2676bc5e'ye karşı **17/17 🟢**.
**Kanıt:** tam filo **🟢 22 · 🔴 0** · 🟠 2 (eslint 64/226 · sanal_dolar P1X 8) · ⚪ 2 (ad listesi · openapi — taban) · tsc 0 · jest **2267/2276, kırık 0** (9 `uctanUca.yerel`) · mutasyon sayı **37/37** · canlı dil **32/32** · sanal $ **28/28** · `react-native bundle --platform android` çıkış 0 (7,14 MB) · Gradle `assembleDebug --no-daemon` **BUILD SUCCESSFUL 2m 41s** (APK 79,6 MB, sha256 `0cae4a7a70b85a523c8b…`) → `clean` ✓ · ad taraması (fark + commit kimliği/mesajı) 0 · `git status` temiz. Pre-push kancası `RN-birlesim-2/tools/nobet/pre-push`e yeniden kuruldu.

## 2026-10-08 · U3 — Ultimate Gold bonusu + rozet pasifi (KARAR 66 · 67 · 68) · dal `sk-u3-ekonomi` ← `origin/sk-canli-dil` e67cead, worktree `RN-u3` (Opus 5.5 · High; orkestra `local_cc9393fc` → `local_77ae6c7e`) · commit `abb8d64` `8cf01bd` `f5920be` + DURUM · **`sk`ye BİRLEŞMEDİ** · birleşme sırası: Server `sk-u1u5-ekonomi` d7a47374 → bu dal

Dayanak: `KARAR-NOTU-ULTIMATE-LFA-2026-10-07.md` §4 U3 · `KARAR-NOTU-ROZET-PASIF-2026-10-07.md` §4 U3 · `KARAR-NOTU-ULTIMATE-GOLD-ORAN-2026-10-08.md` §4 · Server `sk-u1u5-ekonomi` d7a47374 (`goldEarned`, `goldBonusTavan`, `passiveLevel`, `passiveState`, `PASSIVE_NOT_OWNED`, şablon `lfa_badge_passive_dormant`) · Server `DURUM.md` 2026-10-08 "Deneyim kabulü" D1–D11. Dil anahtarları iOS U2 (`sk-u2-ekonomi`, `local_059b664a`) ile aynı adlar; TR seviye "Seviye {{level}}" (iOS `tr_etiket_kopyasi_guard`).

**Ölçülen bulgu (KARAR 66'nın RN ikizi):** `LFAStore.claim` combo'yu **istemcide** `usdMultiplier` ile çarpıp yolluyordu (Ultimate lvl 10 → ×70). Çağrı bugün 404 (`POST /lfa/claim` `bilinen-kirik.json`'da, LFA WS'te) ama kural kodda yaşıyordu → kaldırıldı, ham combo.

| D | RN karşılığı | Durum |
|---|---|---|
| D1 `goldEarned` · D11 `goldBonusTavan` | RN'de LFA WS istemcisi yok (`lfa:state_update` tüketicisi 0, claim REST 404) → Ultimate sonucu ekranı yok | **yüzey yok (ölçüldü)**; anahtar eklenmedi (ölü dize olmasın) |
| D2 "Virtual $ / USD Multiplier", "×N USD", "70×" | `items.ts` stat adı + açıklama · LFAScreen stat satırı + bilgi kartı · LFAMini bilgi kartı · LFA Badge (eski "×70 USD Multiplier") · Activity rozet yuvası (eski "70×") · `item_stats/item_status.usd_multiplier` | → "Gold Bonus" · "+70% · up to 1,000 Gold a day" / "+%70 · günde en çok 1.000 Gold" · yuva "+70% Gold" / "+%70 Gold" |
| D5 seçici yalnız sahip olunan | RN'de seçici **yoktu** → LFA Badge'e eklendi: `GET /v3/badges/1` `availablePassives` (sunucu süzer) · `POST /v3/badges/1/passive`; uyuyan seçim listede kalır (silinmez) | ✓ |
| D6 "{eşya} · Lv N · ACTIVE/ASLEEP" | LFA Badge + seçicide seçili satır; Activity yuvası dar biçim | ✓ EN/TR |
| D7 uyku toast'ı + zil | toast ilk DORMANT görüşte bir kez (`AsyncStorage` işareti, uyanınca silinir); zil/push sunucudan, bildirim merkezi sunucu metnini aynen çizer | ✓ |
| D8 `PASSIVE_NOT_OWNED` | `error.ts` eşlemesi → "You don't own this item." / "Bu eşya sende yok." (seçici hatası) | ✓ |
| D9 rozet kuralı | kilitli rozet alt yazısı "Equip any 3 LFA items … own level" (eski TR "3 setten oluşan itemleri…") | ✓ |
| D10 `subs.ultimate.scope` | RN mağaza dili iOS'tan **aynalanır** (`magaza/dil/cikar.mjs`, iOS'ta olmayan anahtar 🔴) → iOS U2 dalı `sk`ye inince ayna tazelenir | **iOS'u bekler** |

**Nöbet:** `sanal_dolar.py` + **Y5** (bütün `src/`, 1.137 dosya): kod `usdMultiplier` ile çarpmaz · oyuncu metni Ultimate statına "Multiplier/Çarpanı/…×" demez · `lfa.gold.bonusLine` tavanı yazar. Taban e67cead dosyalarına koşuldu: 7/8 eski yüzey yakalanır (AccountInfo'nun `${multiplier}×` biçimini render testi yakalar — M22). Dedektör öz-sınaması 25/25. **Jest mutasyonu** `sanal_dolar_mutasyon.py` M20–M28 (U3): **28/28 öldü** (M20 istemci çarpanı · M21 tavan metni · M22 yuva "70×" · M23 uyuyan Gold satırı · M24 toast her görüşte · M25 uyuyan seçim düşer · M26 hata eşlemesi · M27 sahipsiz seçici · M28 uykuda seviye). M16 çapası `a57e017`'de kaymıştı (taban borcu, sessiz "ÇAPA YOK") → yeni biçimleyiciye taşındı, artık ölüyor; ÇAPA YOK satırı artık yazılır.
**Test:** `src/sk/lfa/__tests__` 27 (çekirdek 18 + render 9, EN+TR; gerçek i18next + dil tabloları).
**Kanıt:** tam filo **🟢 22 · 🔴 0 · 🟠 2 · ⚪ 1** (taban 21/0/2/2; ad taraması `AD_TARAMASI` ile 🟢; 🟠 sanal_dolar ayna 8/8 + eslint 64/226 tavanda, artmadı; ⚪ yol_paritesi openapi yok) · jest **2137/2146, kırık 0** (taban 2110 + 27) · tsc 0 · ad taraması 0.
**Kare:** **ölçülemedi** — yük 208 (Gradle eşiği 200), API 3000 kapalı, U1+U5 `sk`ye birleşmedi (dev DB göçü yok) → ekran gerçek rozet verisi çizemez. AVD `sk_spike_a5` + SDK `~/sk-data/android-sdk` mevcut. Render testi metni çizilmiş ağaçtan okur.
**Dört başlık:** animasyon/efekt — yeni hareket yok; toast mevcut `notice` sheet'i (4 sn), cihazda ölçülemedi · ses/haptik — yok/değişmedi, cihazda ölçülemedi · anatomi — M0'da LFA Badge ekranı yok (Classic kabuğu, koddaki hâliyle); rozet hero'ya iki satır (pasif + Gold) + seçici bölümü eklendi; Activity yuvası "70×" (3) → "+70% Gold" (9) / "ASLEEP" (6) / "Seviye 10" (9): `numberOfLines=1 adjustsFontSizeToFit`, taşma cihazda ölçülemedi · oynanış — claim artık ham combo yollar (istemci ×70 yok); oyuncu pasifini yalnız sahip olduğu eşyadan seçer, uyuyan pasifi görür.
**Açık:** D10 iOS aynası · Server `lfa/badge/badge.blueprint.ts:41` açıklaması hâlâ eski ("3 core … Paragon 1000") — RN okumaz, Server dilimine not.

## 2026-10-08 · Sefer streak ↔ chain (dal `sk-streak-chain` ← `origin/sk-dil-ustune` c4e5d79 (ilk taban `origin/sk` e67cead; e67cead kancada 6 taban kırmızısıyla reddedildi, `--no-verify` yasak → dil-ustune üstüne taşındı; birleşme sırası: önce `sk-dil-ustune`), worktree `RN-streak-chain`; denetim `DENETIM-KUYRUK-UCLU-2026-10-08.md` (b), orkestra "olur") · **`sk`ye BİRLEŞMEDİ**
- **Değişen:** EN `sefer.slot.1.opens` "Open on your first day of the chain." → **"Open on the first day of your streak."** · `sefer.road.opens` "Opens on day %d of the chain." → **"…of your streak."** Kaynak sayaç `currentStreak` (Server `sefer.icerik.ts` SLOT_1 + yollar `kanal: 'STREAK'`); "chain" CH'de LFA zincir sayacı (SLOT_3, kalibrasyon). Server `sk-streak-chain` 63654e05 · iOS `sk-streak-chain` 55e5338e aynı metni taşır.
- **Yöntem:** tablolar iOS `origin/sk`ten üretilir; iOS dalı henüz `sk`de değil → `tools/dil-ustune.mjs` sefer bloğuna 2 EN satırı (kendiliğinden kapanır). Aynı blokta iOS'un zaten uyguladığı 3 TR satırı (`hunt.slot.streak.opens` · `sefer.road.opens` · `sefer.slot.1.opens`) silindi — `sk-dil-ustune`deki silmeyle birebir; `git merge-tree` bu dal ↔ `origin/sk-dil-ustune` **çakışmasız**.
- **Kapanış kanıtı:** `cikar.mjs --dogrula --ios-repo ../IOS-streak-chain --ref sk-streak-chain` → sefer bloğunun 5 satırının 5'i **KAPANDI** (2 EN + `sk-dil-ustune`nin açık 3 TR satırı: `sefer.a11y.returned` · `hunt.slot.streak` · `sefer.breakdown.streak`). iOS `sk-streak-chain` `sk`ye girince sefer bloğu boşalır.
- **Test:** `sefer/__tests__/sozlesme.test.ts` EN yedek karşılaştırması aynı üstüne yazmayı iOS yedeğine uygular (fark yalnız bilinen satır) · `ekran.test.tsx` yeni cümle.
- **Kanıt:** `cikar.mjs --dogrula` 🟢 (iOS origin/sk 59799879) · jest `sozlesme` 11/11 · `ekran` 18/18 (`--runInBand`; 7 süitlik paralel koşuda 19 test 5 sn zaman aşımı — load 755, tek başına yeşil) · servis/cekirdek/durum/rotalar/uctanUca 5/5 süit yeşil · mutasyon: EN üstüne yazma satırı silinince `--dogrula` 🔴. **Filo nöbeti:** 🟢 16 · 🔴 5 · 🟠 2 · ⚪ 2 — **sefer 🟢** (dil iOS'la birebir, zamanlayıcı 0, literal renk 0) · tsc 0. 5 kırmızının hiçbiri bu dalın dosyası değil: rehber · defterler · ayarlar · lonca üreticileri + jest 3 (ayarlar dil · uyanış ayna · ilerleme A-18) — hepsi iOS/Server `origin/sk`in RN tabanı e67cead'nin ilerisine geçmesinden (dil-ustune KAPANDI satırları, `sk-dil-ustune` kapatır). Diff'teki dosyalar: `sefer/dil/en.json` · `sefer/__tests__/{sozlesme,ekran}` · `tools/dil-ustune.mjs` (sefer bloğu) · DURUM.
- **Push için taban tazeleme (üretici çıktısı, elle düzenleme yok):** `ayarlar/dil/tr.json` (2 anahtar: `settings.notif.dailyReturn.sub` · `settings.notif.topic.marketplace`) + `lonca/dil/{en,tr}.json` (`orders.win.header`) iOS `origin/sk` 59799879'a eşitlendi — `sk-dil-ustune` c4e5d79'da da açık kalmış iki kırmızı (sk_ayarlar · sk_lonca_sozlesme). `--dogrula` 2/2 🟢 · jest lonca+ayarlar 14/14 süit, 226/226.
- **Açık istisnalar (+):** `tools/dil-ustune.mjs` sefer +2 EN satırı (iOS `sk-streak-chain` birleşince 🔴 KAPANDI → sil).
## 2026-10-08 · Dil-üstüne istisnaları kapandı — iOS 59799879 (dal `sk-dil-ustune` ← `origin/sk` e67cead, worktree `RN-dil-ustune`; Opus 5.5 · High; orkestra `local_77ae6c7e`) · **`sk`ye BİRLEŞMEDİ** (Reader)

iOS kaynağı **`IOS-dil-rol` @ 59799879 (= iOS `origin/sk`)**. Kardeş `../IOS` çalışma ağacı **edf9a926'da, `origin/sk`nin gerisinde** (ölçüldü) → çalışma ağacından okuyan üretici/nöbetlere `SK_IOS_KOK` eklendi (mağaza nöbetiyle aynı ad; varsayılan yine `../IOS`): `rehber/dil/uret.mjs` · `tools/sk-kabuk/{dil-cikar,sozlesme-cikar,bilgi-ayna}.mjs` · `tools/sk-uyanis/ayna.mjs` · `sk_kabuk_sozlesme.py` · `sk_uyanis_ayna.py`. git-ref okuyanlar (sefer · ilerleme · defterler) zaten `origin/sk` = 59799879 okur.

| Üretici | `--dogrula` (59799879) | Sonuç |
|---|---|---|
| rehber | 2 KAPANDI (`onboarding.s1.position` = eski `AYNA_USTUNE`, `streak.tut.streak.1`) | silindi |
| ilerleme | 6 KAPANDI (`streak.tut.streak.1` · `page.dailyChallenge` · `chrome.dailyChallenge` · `daily.claim.title` · `daily.claim.body.first` · `road.ceremony.sealed`) | silindi |
| defterler | 4 KAPANDI (`dayLedger.calendar.missed` · `dayLedger.day.closed` · `dayLedger.row.kalici.enUzunSeri` · `whatRemains.a11y.counter.LONGEST_WATCH`) | silindi |
| sefer | 3 KAPANDI (`hunt.slot.streak.opens` · `sefer.road.opens` · `sefer.slot.1.opens`) · **3 AÇIK** | açıklar kalır: iOS TR hâlâ `sefer.a11y.returned` "Kademe, seri…", `hunt.slot.streak` "SERİ HEDEFİ", `sefer.breakdown.streak` "SERİ" |
| kabuk | 2 KAPANDI (`sk.cip.daily.challenge` · `sk.cekmece.daily.challenge`) | silindi |
| uyanis | 1 KAPANDI (`uyanis.arcade.seri`) | silindi |

**Çapa kayboldu: 0.** Toplam 18 parça silindi (17 anahtar satırı; `streak.tut.streak.1` iki üreticide) · kalan 3 (Sefer, KARAR 64 TR).

**Yeniden üretim farkı (iOS 3acfa635/edf9a926 → 59799879; elle metin yok):**
| Tablo | EN | TR |
|---|---|---|
| ilerleme | + `ach.cer.header` "◇  ACHIEVEMENT UNLOCKED  ◇", `ach.tagline.*` 6 (270 → 277 anahtar) · `daily.op.playLfa` "Or play today's LFA challenge" → "Or play today's Daily Operation in LFA" | + "◇  BAŞARIM AÇILDI  ◇", 6 tagline · `daily.op.playLfa` → "Ya da bugünün Günlük Operasyonunu LFA'da oyna" · `streak.hero.sub.days` "günlük streak" → "günlük Streak" |
| defterler | — | `whatRemains.empty` "NOT YET — …" → "HENÜZ DEĞİL — …" |
| rehber | — | `lfa.tut.mech.multi.d` "streak" → "Streak" (×2) |
| kabuk | — | `sk.bolum.train.lessons` "TRAIN · LESSONS" → "TRAIN · DERSLER" · `sk.cekmece/cip/pil.lessons` "LESSONS" → "DERSLER" · `sk.cekmece/cip.paths` "YOLLAR" → "PATİKALAR" |
| ⓘ kabuk (TR) | — | Train rayı "LESSONS" → "DERSLER" (2 madde) |
| sefer · uyanis | metin farkı yok (yalnız kaynak sha / ref) | — |

**Kanıt:** üreticiler `--dogrula` 6/6 🟢 (`SK_IOS_KOK=../IOS-dil-rol`) · jest ilgili 301/301 · tam filo (`SK_IOS_KOK=../IOS-dil-rol`) **🟢 21 · 🔴 1 · 🟠 2 · ⚪ 1** — 🔴 = jest `__tests__/sk-salon/sozlesme.test.ts` "ayna.json bugünkü kaynakla aynı": salon üreticisi iOS 59799879 kaynağını ayrıştıramıyor (`notYet, unmarked`); **taban e67cead'de de aynı kırık (ölçüldü, RN-u3)**, bu dal salon'a dokunmaz → ayrı iş (salon aynası iOS 59799879'a) · 🟠 sanal_dolar ayna 8/8 + eslint 64/226 tavanda · ⚪ yol_paritesi · ad taraması 0. Kare gerekmez (metin üretimi). Dar hücre: TR "DERSLER" (7) = "LESSONS" (7); "PATİKALAR" (9) > "YOLLAR" (6) — çip/pil taşması cihazda ölçülemedi.
**Kanca bulgusu (push'u durduran):** kurulu pre-push (`RN/.git/hooks/pre-push` → `RN-canli-dil/tools/nobet/pre-push`) git'in dışa aktardığı `GIT_DIR` ile koşar; nöbetlerin `git -C ../IOS|../Server show origin/sk:…` okuması RN deposuna düşer → sahte 🔴 (`sk_sosyal_sozlesme` + `GET /refinement/proving` "Server'da … yok"). Ölçüldü: aynı nöbet kanca dışında 🟢; `GIT_DIR=… git -C ../Server cat-file` "not in origin/sk". Düzeltme bu dalda `tools/nobet/pre-push` (`unset GIT_DIR …`); simülasyon (`GIT_DIR` set) 🔴 0. **Kurulu kanca başka worktree'nin dosyasına bağlı → yeniden kurulana dek her RN push'u bu sahte 🔴'ya takılır.**
**Kanca yeniden kuruldu (orkestra `local_539d1a6b` onayı):** `RN/.git/hooks/pre-push` → `RN-dil-ustune/tools/nobet/pre-push` (`readlink` + `test -x` ölçüldü); push ceec210 kancadan 🔴 0 ile geçti. ⚠ **Bu worktree silinmeden önce RN kancası başka bir `sk` worktree'sine `tools/nobet/kanca-kur.sh` ile yeniden kurulur** (yoksa kanca boşa bağlanır ve push'lar kancasız ya da hatalı kalır).
**Salon aynası iOS 59799879'a (taban kırığı kapandı):** iOS `ZeroLaw.swift` sözlüğü iki dilli oldu (`static var notYet: String { dil("NOT YET", "HENÜZ DEĞİL") }`, KARAR 58 b · 61 a) → `salon/sozlesme/uret.mjs` iki biçimi okur (`durumSozu`; eski `static let` = TR aynı), `ayna.json` `ios.sifir.{notYet,unmarked}` = `{en, tr}`. RN `SIFIR` artık ekranın dilinde: EN **NOT YET / UNMARKED** · TR **HENÜZ DEĞİL / İŞARETSİZ** (Vitrin `x0` yerine, Dojo Kapısı rekor yoksa). "[K] çevrilmez" notu iOS'taki gibi kalktı. `salon/dil/uret.mjs` + test `SK_IOS_KOK` okur. Test EN+TR; TR sözü eskiye dönerse 1 kırık (mutasyon ölçüldü). Dar hücre: "İŞARETSİZ" (9) > "UNMARKED" (8), "HENÜZ DEĞİL" (11) > "NOT YET" (7) — `tekSatir`; taşma cihazda ölçülemedi.
**Kanıt (salon sonrası):** tam filo (`SK_IOS_KOK=../IOS-dil-rol`) **🟢 22 · 🔴 0 · 🟠 2 · ⚪ 1** — jest **2110/2119, kırık 0** (salon taban kırığı kapandı) · eslint ilk koşuda uyarı 228 > 226 (`salon/dil.ts` parametre gölgesi 2) → ad değişti, eslint nöbeti yeniden **64/226 tavanda** (yalnız eslint + salon jest 47/47 yeniden koşuldu) · 🟠 sanal_dolar ayna 8/8 · ⚪ yol_paritesi · ad taraması 0.
**Not (Reader/birleşim):** `../IOS` çalışma ağacı `origin/sk`ye ff edilmeden varsayılan nöbet (env'siz) rehber · kabuk · uyanış'ta 🔴 der — ayrışma gerçek: ağaç eski. ff birleşim betiğinin adımı.

## 2026-10-08 · R-K6b — kalan en-US sayı modülleri TR biçime (dal `sk-k6b` ← `origin/sk-k6-sayi` a6f97a9 + `origin/sk` e67cead, worktree `RN-k6b`; Opus 5.5 · High; orkestra `local_77ae6c7e`) · **`sk`ye BİRLEŞMEDİ** (birleşme Reader/orkestra)

Dayanak: Reader 10-07 "ilerle bütün bekleyen çipleri paralel" + 10-08 "durma artık ilerle". Kural: `SANAL-DOLAR-ISTEMCI-KURALI.md` SAYI BİÇİMİ · KARAR 52 (a, d, i) · KARAR 62 (c, f). Rakam kesin ikili değerden (`toFixed`), Intl yalnız ayraç.

**Tam liste (önce `grep`: `toLocaleString('en-US'` · `NumberFormat('en-US'` · `toFixed(` · elle `\B(?=(\d{3})+…)` · önde `×`; `src/sk`, testler hariç):**

| Modül · yer | Önce (TR oyuncuda) | Sonra TR (EN aynı kaldı) |
|---|---|---|
| `sayi.ts` (çekirdek) | `sayiDizesiMetni` yoktu (v3 `dize` satırları RN'de sınanmıyordu) | + `sayiDizesiMetni` (Server aynası) · `tamSayiMetni` (iOS `TrueScale.exact`) · `kisaSayiMetni` (iOS `formatToShortNumber`; TR harf sanal $ `kisa` ile aynı: ` B · Mn · Mr · Tn`) |
| lonca `bicim.kisaSayi` | Order Hub puanı `1.5K` | `1,5 B`; kodda sabit EN cümleler (iOS'ta da EN) EN sayıyla — bir cümlede iki biçim yok |
| sezon `kesin` · `kisaSayi` | `390 / 1,000 HXP` · `+2,500 Gold` · `1.2K` | `390 / 1.000 HXP` · `+2.500 Gold` · `1,2 B`; "ENTERED · N pts" EN sabit → EN |
| mağaza `miktarBicimi` · `paketIcerikSatiri` · `kisaSayi` | `25,000 GOLD` · `5,000 Gold + 3x …` | `25.000 GOLD` · `5.000 Gold + 3x …` · VIP `747,3 Mr` |
| ayarlar `kisaSayi` · `kisaSayiMetin` · `tumZamanSkoru` | `1.9M` · `2.5K` | `1,9 Mn` · `2,5 B` |
| ilerleme `oranMetni` (drop) · `carpanMetni` (Daily) | `0.0999%` · `×0.5` | `%0,0999` · `0,5x` (EN `0.5x`; KARAR 62 c) |
| defterler `kesinPara` · Proving `oranYazisi` · drift · Kayıt Salonu gücü | `2,400.00` · `%26.125` (EN'de de önde %!) · `0.02%` · `×20` | `2.400,00` · `%26,125` (EN artık `26.125%`, aynı ekranın cümlesi "25%" diyordu) · `%0,02` · `20x` |
| salon `tamSayi` · `komboAfisi` | `1,000 Gold` · `ZANSHIN ×5` | `1.000 Gold` · `ZANSHIN 5x` |
| sefer `tamSayi` · `carpan` | `250,000` · `×1.70` | `250.000` · `1,70x` |
| terminal `marjMetni` (`oranTeminati`) + çip etiketi | alan `10.00`, çip `10%` | alan `10,00` (girdi: binlik yok, K7; `girdiSayisi` geri okur), çip `%10` |
| kabuk üst bar Gold | `toLocaleString('en-US')` → `12,500` | `12.500` |
| uyanış Strike kombosu | `Combo ×3` | `Combo 3x` |
| paket `keysMetni`/Gold/H2O | dilli ama kendi regex + Intl | tek `grupla` + `sayiMetni` (çıktı aynı) |

**Bilerek dokunulmayan (ölçüldü):** Arcade katı `×` (kod + iOS aynası `uyanis.arcade.kat` birlikte; R-K6 kararı, I-K6-7) · cihaz ölçeği `@2.625x` (teknik etiket) · paket seri `No. 1.234` (iOS da grupluyor, zaten dilli) · `terminal/bicim` `sabitOndalik`/`kisaSayi` (çağıranı 0) · `ilerleme.tamTutar` (çağıranı 0) · kanon `toFixed(8)` (imza) · SVG/rgba `toFixed`.

**Nöbet (yeni):** `tools/nobet/sayi_bicim.py` (`nobetler.sh`e girdi) — `src/sk` 311 dosya: dilsiz en-US biçimleyici · elle gruplama regex'i · önde `×` · U+2212 · ekranda `toFixed`; izin dosya×desen başına sayı + gerekçe, yalnız azalır; dedektör her koşuda 15/15 kendi mutasyonu. **Mutasyon** `sayi_mutasyon.py` **37/37 öldü** (R-K6 14 + R-K6b 23; ilk koşuda M20 HXP çubuğu YAŞADI → TR render testi eklenmemişti, eklendi, öldü; M35–M37 testsiz kod satırları statik nöbetle öldü). Render testleri EN+TR: lonca Order Hub, sezon HXP + VIP, mağaza Gold, ayarlar kariyer, ilerleme Daily, defterler Proving, salon vitrin onayı, sefer kırılım, terminal çip + alan.

**Yol üstünde bulunan ve kapatılan (dal dışı kırıklar):**
1. **Pre-push kancası worktree'de `GIT_DIR` sızdırıyordu** → `git -C ../Server|../IOS` okumaları RN deposuna gidiyor, sahte 🔴 (sosyal, defterler) ve sahte ⚪ (sefer, sezon, paket). `nobetler.sh` kökü bulduktan sonra git değişkenlerini temizler (`f88e3cc`; aynı ağaç GIT_DIR'li: önce 🔴 3, sonra 0).
2. **`../IOS` çalışma kopyası 10-08 sabahı 34 commit ileri alındı (origin/sk 59799879)** → diski okuyan üreticiler her RN dalında kırmızı. Ayna tazelendi; `dil-ustune` 21 satırın 18'i KAPANDI → silindi (açık kalan: 3 Sefer satırı). Metin farkları iOS'tan: TR LESSONS → DERSLER, YOLLAR → PATİKALAR, ayarlar 2 satır, ilerleme +7 başarım anahtarı, lonca +1 anahtar, What Remains boş satırı HENÜZ DEĞİL.
3. **iOS `ZeroLaw` iki dilli oldu** (68eeeffd) → salon sözleşme üreticisi ayrıştıramıyordu (canlı sözleşme testi her dalda 🔴). Üretici EN değeri iki şekilden de okur; ayna bayt aynı. ⚠ RN ZeroLaw sözcükleri (NOT YET, UNMARKED …) TR'de hâlâ EN — **parite açığı**, ayrı dilim.
4. `sayi.ts`e editör 4 görünmez U+00A0 yazmıştı (RN-6'daki tuzak) → açık `\u00A0` kaçışı.

**Kanıt (ağaç `d8940c2`):** tam filo `bash tools/nobetler.sh` → **🟢 22 · 🔴 0** · 🟠 2 (eslint 64/226 tavanda · `sanal_dolar` P1X 8 — taban) · ⚪ 2 (`ad_taramasi` liste yok · `yol_paritesi` openapi yok — taban) · tsc **0** · jest **2240/2249, kırık 0** (9 atlanan `uctanUca.yerel`, taban) · `sayi_bicim` 🟢 · mutasyon 37/37 · ad taraması (dal farkı + commit kimliği/mesajı) **0**. Pre-push her push'ta koştu, `--no-verify` YOK.
**Derleme (ağaç `0229547`, JS-only değişiklik):** Gradle `assembleDebug` **BUILD SUCCESSFUL in 3m** · 926 görev · `app-debug.apk` 79,6 MB sha256 `557990002e3e0f1a9a0b…` (`ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon`; `--stop` YOK; yük 192 → 155) → `gradlew clean` ✓ · `react-native bundle --platform android --dev false` çıkış **0**, 7,13 MB (ilk deneme `node_modules` symlink'i yüzünden çözümleyemedi → gerçek APFS klonu).
**Sayı dökümü:** `karne/k6b/sayilar-en-tr.txt` — 23 yüzey, aynı girdi EN/TR, ekranın çağırdığı gerçek fonksiyonlardan; `dokum.test.ts` kaymada kırmızı.
**Kare: ÖLÇÜLEMEDİ.** AVD `sk_spike_a5` var, ama değişen yüzeylerin hepsi oturum ister (Order Hub, sezon, mağaza, ayarlar istatistik, Daily, Proving, vitrin, Sefer, terminal); test hesabı + bayrak yazımı Reader'da (ORKESTRA-DURUM madde 7). Yerine sayı dökümü (yukarı) ve render testleri. M0: terminal MARGIN çipleri `karne/k6b/m0-terminal-margin.png` (M0 parçası stilsiz çizilir; içerik EN `10% 25% 50% MAX`) · sezon M0 metni EN `1,240 / 2,000 HXP` ve `Monthly stipend: +200 Gold` (`M0/m0/ch-sk-m0.html` highwaypass/vip ekranı; başsız tarayıcıda gezinme işlevi dışarı açık değil → kırpım alınamadı).
**Dört başlık:** animasyon/efekt · ses/haptik: kod satırı yok (yalnız metin değeri), cihazda ölçülemedi · anatomi: TR'de harf sayısı ±1 (`1.5K` → `1,5 B` +1 · `×1.70` → `1,70x` aynı · `10%` → `%10` aynı); dar hücre riski kısa sayı + boşluklu harf (`1,5 B`) — cihazda ölçülemedi · oynanış: teminat alanı TR'de virgüllü dolar, `girdiSayisi` iki ayracı da okur (test). M0 rol terimi aynı.

**Açık (önerimle):** (a) RN ZeroLaw TR sözcükleri (iOS 68eeeffd paritesi) — ayrı RN dilimi · (b) Arcade `×` iOS `uyanis.arcade.kat` dizesiyle I-K6-7'de · (c) kancanın symlink'i `RN-canli-dil`deki kopyayı gösteriyor; o worktree silinirse kanca kırılır → birleşimden sonra `kanca-kur.sh` ana `RN`den yeniden koşulmalı.


## 2026-10-07 · Kur adı süpürmesi (h.34) — oyun parası ekranda virtual $ (aynı dal, commit `2fac4b7`; orkestra `local_cc9393fc` önerimi kabul etti)

**Rol ayrımı (ölçüldü):** CH 1.3'te "USD" oyun cüzdanının parası (`usdBalance`) ve eşya pazarının kotasyonu (`quoteAsset 'USD'`) — ikisi de sanal $ rolü; gerçek kripto fiyatı bu yüzeylerde yok. **Kalan (kod/sözleşme):** her `=== 'USD'` karşılaştırması, `useTopUps('USD')`, filtre değerleri, `Intl` `currency: 'USD'` biçimi (ekrana `$` basar). **Değişen (ekran):** tek yardımcı `src/sk/para/kurAdi.ts` (`kurEtiketi` · `sanalKurEtiketi` · `sanalKurCumle`, dil `i18next`) — Kervan sekmesi · CurrencyCard (SubHeader, Activity, Margin) · marj/emir girişi · Create Order marj · Pro terminal + çift listesi filtre çipleri ve kotasyon adı · çift başlığı/seçici · LiveTicker · eşya pazar kartı · fiyat sayfası · son işlemler (TimeCard biçimi için kod `quoteName` ayrı tutuldu) · al/sat varlık adı · profil bakiyesi + işlem satırı · satış geçmişi · LFA / Mini / Laser TR metinleri + çarpan · Overload uyarısı · Refinement maliyeti · yetersiz bakiye + hasat diyalogları · SK terminal marj eki · JSON (Kervan sekmesi, ödüllü reklam alt yazısı, fiyat hatası, çarpan etiketi; TR "USD Carpani" → **Sanal $ Çarpanı**). Hiç kullanılmayan iki `'5000 USD'` varsayılan prop → boş (uydurma veri kalmasın). 32 ts/tsx dosyası.
**Nöbet:** `canli_dil.py` + "kur adı USD 0" (tam `'USD'` sabiti kod, serbest — görüntü prop'una verilmedikçe; admin + `console.*` dışarıda). Mutasyon **32/32** (6 yeni: JSX metni, şablon, JSON, TR metin, `ek="USD"`, sekme). Yardımcı EN/TR testli.
**Kanıt:** tam filo **🟢 22 · 🔴 0** · 🟠 2 (eslint 64/226 tavanda — artmadı) · ⚪ 1 · jest **2110/2119, kırık 0** · tsc 0 · ad taraması 0. **Kare ölçülemedi** (AVD yok, RN iOS projesi yok). Dört başlık: animasyon/efekt · ses/haptik değişmedi (yalnız metin değeri), cihazda ölçülemedi · anatomi: "USD" (3) → "VIRTUAL $" (9) / "SANAL $" (7) — dar hücrelerde (Kervan sekmesi, kur hücresi, marj eki) taşma **cihazda ölçülemedi**, risk orada; M0 rol terimi aynı (VIRTUAL $) · oynanış değişmedi.
**Admin ekranları** (`src/screens/Admin/*`) "USD" taşır — oyuncuya değil, dokunulmadı.

## 2026-10-07 · Server tur 8 aynası — sanal $ asla satılmaz (aynı dal; orkestra `local_cc9393fc`; Server `sk-canli-dil` @ d8554633; Reader 10-07 "Şartlar §2'yi düzelt")

| Yer | Önce | Sonra |
|---|---|---|
| Şartlar §2 (EN/TR) | "USD … acquire them via in-app purchases" / "satın alma yoluyla edinebilirler" (yanlış: hiçbir ücretli ürün sanal $ vermez — Server ölçtü) | Server §3 maddesi **birebir**: sanal $ asla satılmaz; yalnız ücretsiz: hesap bağlamada bir kerelik başlangıç tutarı, oynama ödülleri, sunulduğu yerde ödüllü reklam; Gold satın alınabilir. Kur adı "USD" → **virtual $ / sanal $** (h.34) |
| Şartlar §3 A · §5 B (RWT) | "USD", (Gold/USD) | Virtual $ (virtual dollars) / sanal $ (sanal dolar) · (Gold/virtual $) / (Gold/sanal $) |
| Yetersiz bakiye uyarısı `errors.backend.insufficientFundsUsd` (Merchant işlem hatası, `error.ts` INSUFFICIENT_USD) | "Please buy more USD." / "Lütfen daha fazla USD alın." | ücretsiz kaynaklara yönlendirir: hesap bağla · Daily Streak · Daily Operation · LFA · ödüllü reklam (sunulduğu yerde) |
| `caravan.topup.usdLabel` | "USD Packages" / "USD Paketleri" | "Virtual $ · free sources" / "Sanal $ · ücretsiz kaynaklar" — ⚠ **ölçüldü: hiçbir kod okumuyor** (ölü dize; yanlış iddia yine de kalmasın) |
| Feragat yedeği + ⓘ wallet | Server tur 4 metni ("earned only in play") | Server tur 8'den yeniden aynalandı (bayt bayt) |

**Ölçülen, dokunulmadı:** Classic Kervan "USD" sekmesi (`CaravanTabBar.tsx:20` sabit etiket) `useTopUps('USD')` ister; Server tohumunda USD paketi yok (GOLD + H2O) → sekme boş liste + "Watch Ad" gösterir. Yanlış iddia değil, kur adı "USD" (h.34'e göre virtual $ olmalı) — Classic kabuk kodu, ayrı dilim. `caravan.ad.subtitle` "Earn USD by watching…" doğru iddia, ad aynı not.
**Nöbet:** `canli_dil.py` + "sanal $ satılmaz" (Server madde 5 ikizi): satın alınabilir/edinilebilir (zamirli biçim dahil) · "buy more / daha fazla … alın" · "USD Packages / Paketleri" · "earned only in play / yalnızca oynayarak kazanılır" 0; "cannot be bought / SATIN ALINAMAZ" serbest. Mutasyon **26/26** (6 yeni; zamirli M21 ilk koşuda yaşadı → desen genişledi). Render testi: Şartlar §2 EN/TR yeni madde + yetersiz bakiye metni.
**Kanıt:** tam filo **🟢 22 · 🔴 0** · 🟠 2 · ⚪ 1 (taban) · jest **2108/2117, kırık 0** · tsc 0 · ad taraması 0. **Kare:** Şartlar + yetersiz bakiye ekranı EN/TR **ölçülemedi** (Android AVD yok, RN iOS projesi yok); render testi metni çizilmiş ağaçtan okur. Dört başlık: animasyon/efekt · ses/haptik değişmedi (kod satırı yok), cihazda ölçülemedi · anatomi: Şartlar §2 paragrafı ~2 satır uzadı (liste kaydırılır), uyarı metni ~2 satır uzadı (sheet çok satırlı; taşma cihazda ölçülemedi); M0'da bu iki ekranın içeriği yok · oynanış: yetersiz bakiyede oyuncu artık satın almaya değil ücretsiz kaynaklara yönlenir.

## 2026-10-07 · Server tur 5 listesi (456b698c) ile karşılaştırma — commit `ea0d140` (aynı dal)

Orkestra Server tur 5'in RN listesini iletti; satır satır ölçüldü:
| Liste maddesi | Durum |
|---|---|
| defterler tr :8/19/37/253 · ilerleme :135 · sefer :48 + slot/road · Hunt | `0cf55d5`'te yapılmıştı ✓ |
| ⓘ council :24 + KARAR 60 ⓘ (bar · council · inventory) | `3ab216e` (Server aynası) ✓ · tur 5'e yeniden aynalandı: **fark 0** |
| uyanış `uyanis.arcade.seri` | `0cf55d5` ✓ (aynası tur 5'e karşı 🟢) |
| `page.dailyChallenge` · `daily.claim.title` · `streak.tut.streak.1` | `0cf55d5` ✓ · `daily.op.*` zaten DAILY OPERATION / GÜNLÜK OPERASYON / DAILY OP / GÜNLÜK OP (ölçüldü, değişiklik yok) |
| görev şeridi anahtarları (EN DAILY QUESTS) | RN'de bu anahtarlar **yok** (ölçüldü: `activity.quest.dailyOps` · `pulse.source.questBoard` · `quest.dailyOpsCleared` 0) |
| `durum.ts:233` tören satırı | **YENİ:** sabit EN "◇  DAILY OPERATION COMPLETE  ◇" TR oyuncuya da EN gidiyordu → `gunlukTorenUstu` = `daily.claim.title` dile duyarlı büyük harf; EN bayt bayt aynı (iOS `DailyChallengeViewModel.swift:137-138` ile), TR **◇  GÜNLÜK OPERASYON TAMAM  ◇**. "FIRST DAILY CLAIM" kararın dışında, EN kalır. Test EN+TR; sabite dönünce 1 kırık. ⚠ iOS hâlâ sabit EN (iOS dilimine) |
| ⓘ `ch` + ajan aynası | RN'de **yok**: `bilgi-ayna.mjs` grupları `ch` ve ajanı içermez, RN ajan istemcisi yok (ölçüldü) — aynalanacak şey yok |

Kanıt: tam filo **🟢 22 · 🔴 0** · 🟠 2 · ⚪ 1 (taban) · jest **2106/2115, kırık 0** · tsc 0 · eslint (değişen dosyalar) 0 · ad taraması 0. Deneyim: tören satırı metni değişti; animasyon/ses/haptik kodu aynı, cihazda ölçülemedi (RN hedefi yok); TR satır 3 harf kısa.

## 2026-10-07 · RN rol dilimi 3 — KARAR 60 · 64 · 65 (aynı dal `sk-canli-dil`, commit `0cf55d5`; orkestra; kaynak `KARAR-NOTU-ROL-3-2026-10-07.md` §5 RN kısmı)

| KARAR | RN'de değişen (TR, aksi yazmadıkça) |
|---|---|
| 64 · CH 1.3 "seri" = Streak | Gün Defteri: "Serin birden…" → **Streak'in birden…**, "en uzun seri" ×2 → **en uzun Streak** · What Remains a11y "seri kırılsa da" → **Streak** · THE ROAD töreni "Seri kırılsa bile" → **Streak** · Hunt slotu SERİ HEDEFİ → **STREAK HEDEFİ**, "%d günlük seride" → **Streak'te** · Sefer kırılım SERİ → **STREAK**, a11y "Kademe, seri…" → **Streak** · Signal tablosu `signal.leaderboard.streak` Seri → **Streak** |
| 64 (c) · F-1 Sefer | **Ölçüldü:** pencere `currentStreak` okur (Server `features/sefer/sefer.service.ts` `seriGun: ilerleme?.currentStreak`, `sefer.icerik.ts` `kanalKaniti … → currentStreak`) → TR **Streak'in ilk / %d. gününde açılır**. ⚠ EN hâlâ "…of the chain" diyor (EN kararın dışında; iOS/Server dilimine not) |
| 65 · Daily Operation | EN `page.dailyChallenge` + `chrome.dailyChallenge` Daily Challenge → **Daily Operation**; `daily.claim.body.first` + `streak.tut.streak.1` (ilerleme + rehber) "daily challenge" → **Daily Operation** · TR aynı anahtarlar Günlük Görev / Günlük Meydan Okuma / günlük meydan / günlük görev → **Günlük Operasyon**; toast `daily.claim.title` → **Günlük Operasyon Tamam** · kabuk çipi DAILY CHALLENGE / GÜNLÜK MEYDAN → **DAILY OP / GÜNLÜK OP**, çekmece → **DAILY OPERATION / GÜNLÜK OPERASYON** (sözleşme `ad` "DAILY CHALLENGE" iOS kimliği, kod adı — kalır; ekran dil tablosundan çizer) |
| 65 · QuestStrip | RN'de quest şeridi (`activity.quest.dailyOps`, `pulse.source.questBoard`, `quest.dailyOpsCleared`) **yok** (ölçüldü) — değişiklik yok |
| 60 · D3 | ⓘ "Günlük Seri" satırları zaten `3ab216e` ile (Server aynası) kalktı · uyanış Arcade satırı "Günlük Seri başladı" → **Daily Streak başladı** |

**Yöntem — iOS'tan önce, kendiliğinden kapanan:** satırların hepsi (Signal tablosu hariç) iOS'tan ÜRETİLEN tablolarda; iOS kararları henüz uygulamadı. `tools/dil-ustune.mjs` altı üreticinin (rehber · ilerleme · defterler · sefer · uyanış · kabuk) iOS tablosuna dar `[eski, yeni]` parçaları uygular. iOS yeni metni taşıyınca `--dogrula` 🔴 **KAPANDI — sil**; iOS metni başka yöne değişirse 🔴 **çapa kayboldu** (ikisi iOS kopyasında kanıtlandı). Önceki rehber `AYNA_USTUNE` buraya taşındı (tek istisna tablosu).

**Nöbet:** `canli_dil.py` + EN/TR eş kuralları (4.435 eş): TR "Günlük Seri" 0 · EN "streak" diyen TR eş "seri" demez (Arcade "Round streaks" ayrı rol, Server gibi) · EN "Daily Challenge / Daily Ops" 0 · EN "Daily Op(eration)" ↔ TR "Günlük Op…" · TR "Günlük Operasyonlar / … Tamamlandı" 0. Mutasyon **20/20** (yeni 8 rol maddesi dahil). Render testi +1 madde (çip/çekmece etiketi, sayfa başlığı, toast, defter, Sefer — EN+TR).

**Kanıt:** üreticiler `--dogrula` 6/6 🟢 · tam filo **🟢 22 · 🔴 0** · 🟠 2 · ⚪ 1 (taban) · tsc 0 · jest **2104/2113, kırık 0** · `src` kod (.ts/.tsx) değişikliği 0 · ad taraması 0.
**Deneyim:** yalnız metin; animasyon/efekt · ses/haptik değişmedi (kod satırı yok), cihazda **ölçülemedi** (RN hedefi yok) · anatomi: çip "DAILY OP" 15 → 8 harf (kısaldı), çekmece "DAILY OPERATION" +0; M0 taslakta aynı ad DAILY OP / DAILY OPERATION geçiyor (2× "DAILY CHALLENGE" M0'nun eski çipi) · oynanış etkisi yok.

**Açık istisnalar (+):** `tools/dil-ustune.mjs` 20 satır — iOS KARAR 60/64/65 ve slogan dilimini uygulayınca tek tek kapanır. → **KAPANDI 10-08, iOS 59799879: 17 satır silindi; kalan 3 (Sefer TR `sefer.a11y.returned` · `hunt.slot.streak` · `sefer.breakdown.streak`, iOS hâlâ "seri/SERİ") — üstteki 2026-10-08 kaydı.**

## 2026-10-07 · RN canlı dil süpürmesi (dal `sk-canli-dil` ← `origin/sk` @ `d4d849d`, worktree `RN-canli-dil`; Opus 5.5 · High; orkestra dilimi) · **`sk`ye BİRLEŞMEDİ** · **birleşme sırası: önce Server `sk-canli-dil`**

Dayanak: Reader 2026-10-06 aynen *"Live Data - Virtual $ yazacaktı, bayat fiyat ne dostum simülasyondan daha iğrenç bir kelime"* + plan §0.3 satır 31 "Canlı dil" + Reader 10-07 "ilerle … paralel". Server referansı `origin/sk-canli-dil` **c0b28586** (kanonik biçimler oradan). Kardeşler: `../IOS` = `origin/sk` · `../Server` = `origin/sk` **935f55a2**. `node_modules` = `RN-dalga8`den APFS klonu (`package.json`/`yarn.lock` aynı).

**Tarama (önce):** `src/` + `App.tsx` + `android/` + `app.json`, oyuncu dizesi. Orkestranın `src/hook/*` başlangıç listesindeki isabetlerin **hepsi `staleTime`** (react-query kod adı, oyuncuya gitmez) — değişiklik yok. Gerçek isabetler:

| Yüzey | Önce | Sonra | Commit |
|---|---|---|---|
| Kullanım Şartları + Gizlilik (EN/TR, `locales/*.json`) | 7+7 yer "simulation / simulated / SİMÜLASYONU / simüle / simülasyon" | Server'ın aynı turdaki sözü: "on live market data with virtual money (Live Data · Virtual $)" / "canlı piyasa verisiyle ve sanal parayla (Canlı veri · Sanal $)", "IN-GAME EXCHANGE" / "OYUN İÇİ BORSA", "game data" / "oyun verileri", "run the game" / "oyunu çalıştırmak". **Madde, hak, yükümlülük, veri kategorisi eklenmedi/çıkmadı.** Son Güncelleme 07.10.2026 | `db21ca8` |
| Activity kartı (`activity.cryptoMarketCard.description`) | "Live data · virtual $" / "Canlı veri · sanal $" | çip rolü kanonik: **Live Data · Virtual $** / **Canlı veri · Sanal $** | `db21ca8` |
| İlk açılış uyarısı YEDEĞİ (`disclaimer.ayna.json`) | priceTag **Simulated / Simüle**, footer "Simulated prices…" / "…simüledir", OFFLINE maddesinde inkâr cümlesi, TR başlık "Canlı Veri" | `ayna.mjs` Server `sk-canli-dil`den **bayt bayt**: priceTag Live Data · Virtual $ / Canlı veri · Sanal $, footer "Live prices, virtual money…" / "Canlı fiyatlar, sanal para…" | `29dc220` |
| ⓘ aynası (`src/sk/bilgi`) | landing başlığı "Live data · Virtual $"; TR arcade/bar/council/inventory/wallet "Günlük Seri / seri" | `bilgi-ayna.mjs` Server `sk-canli-dil`den: **Live Data · Virtual $**; TR **Daily Streak** (KARAR 60) | `3ab216e` |
| Onboarding 1. sayfa konum satırı (`rehber/dil`) | "Real prices. Virtual money. Real discipline." / "Gerçek fiyatlar. Sanal para. Gerçek disiplin." | kanonik slogan **Live Data · Virtual Money · Real Discipline** / **Canlı Veri · Sanal Para · Gerçek Disiplin** (Server landing `position` ile aynı rol) | `ad28a2b` |
| SIM rozeti · "· sim" eki | RN'de **0** (ölçüldü) | — | — |

**Karar (KARAR 16 — Strategic Marketing, tam yol; Server tur 4 ile aynı üç pasaj, bu oturumda diskten açıldı):**
1. `/Users/Shared/Masters/strategic-marketing/Live-Captions&Screens/Strategic Marketing/Live Call Recordings /Student Q&A/COPY DOMINATION CALLS/Replay COPY DOMINATION CALL # 11 - Home Page Design/02-ALTYAZI.md` [2850–2880 sn] — ad ne olduğunu söylemezse okuru şaşırtır → başlık ve cümle ne olduğunu söyler ("IN-GAME EXCHANGE", "live market data with virtual money").
2. `/Users/Shared/Masters/strategic-marketing/Live-Captions&Screens/Strategic Marketing/5 - Advanced Persuasion/Writing for Influence/Create "Effects" In the Mind Of Your Reader/LIVE BEGINNER CALLS #7 - HOW THEY THINK ABOUT THEIR PROBLEMS/02-ALTYAZI-ASR-SES.vtt` [00:44:09–00:44:20] — okurun dili → oyuncunun ekranda gördüğü söz (Live Data · Virtual $ / Canlı veri · Sanal $) Şartlar'da da aynı; slogan tek biçim.
3. `/Users/Shared/Masters/strategic-marketing/Live-Captions&Screens/Strategic Marketing/5 - Advanced Persuasion/Writing for Influence/The Winner's Writing Process/Get clarity FIRST/02-ALTYAZI.md` satır 16 — açıklık; amaç (gerçek para yok, hak yok) kelimesi kelimesine korunur, yalnız ad değişir.

**Nöbet (yeni):** `tools/nobet/canli_dil.py` (Server `tests/sk/canli-dil.test.ts` ikizi; `nobetler.sh`e girdi) — her JSON dizesi + her TS/TSX dize sabiti ve JSX metni (yorum ve kod adı hariç: `staleTime`, `BAYATLIK_MS` oyuncu dizesi değil); yasak: simulated/simulation/simülasyon/simüle/SİMÜL/demo/stale/bayat/replayed price/SIM rozeti/· sim eki; çip yalnız dört kanonik biçim; slogan parçası → kanonik slogan birebir. **İstisnalar (dar):** testler · `src/services/__contract__/` (sunucu sözleşme defteri) · ⓘ `urun`/`kararRef` (inşaatçı notu; tipte yok, ekrana düşmez — Server'la aynı). Eski `simulated_yok.py` kalır (eksiltme yok; yenisi onu kapsar). Kör tarama korkuluğu: < 5.000 dize okunursa 🔴.

**Kanıt:**
- `canli_dil` 🟢 **47.485 oyuncu dizesi**, isabet 0 · mutasyon `tools/nobet/canli_dil_mutasyon.py` **12/12 öldü** (EN/TR Şartlar, TR büyük İ, yedek priceTag + TR "bayat", TSX SIM, JSX STALE, ⓘ "replayed price", çip harfi, eski slogan, "· sim", demo), git status temiz.
- Render kanıtı `__tests__/canli-dil/yuzeyler.test.tsx` **8/8** (Şartlar + Gizlilik tüm bölümler, ilk açılış uyarısı yedekten, Onboarding konum satırı; EN + TR); TR Şartlar başlığı eski söze dönünce **1 kırık** (mutasyon).
- Tam filo `SK_AYNA_SERVER=../Server-canli-dil AD_TARAMASI=… bash tools/nobetler.sh` → **🟢 22 · 🔴 0** · 🟠 2 (eslint 64/226 · `sanal_dolar` P1X 8 — taban) · ⚪ 1 (`yol_paritesi` openapi.json yok — taban). tsc **0** · jest **2094/2103 geçti, kırık 0** (+ yeni 8).
- `rehber/dil/uret.mjs` üstüne yazmasının kapanışı: iOS kopyasında konum satırı kanonik yapılınca `--dogrula` 🔴 "kapandı — sil" (kanıtlandı, kopya scratchpad'de).
- Ad taraması: dal farkı + commit kimliği/mesajı **0**.

**Deneyim kabulü (değişen yüzey × dört başlık):** RN'i çalıştıracak hedef yok — `ios/` 09-21'de silindi, Android AVD yok → **RN karesi ölçülemedi**; yerine render testi metni çizilmiş ağaçtan okur. M0 aynı ekran kareleri: `karne/canli-dil/m0-uyari.png` (M0 başlık "Live Data · Virtual $" = RN) · `karne/canli-dil/m0-logo-slogan.png` (M0 slogan "LIVE DATA · VIRTUAL MONEY · REAL DISCIPLINE" = RN konum satırı).

| Yüzey | Animasyon/efekt | Ses/haptik | Anatomi + M0 | Oynanış |
|---|---|---|---|---|
| Şartlar / Gizlilik | değişmedi (statik liste) | yok, değişmedi | bölüm sayısı 10/7 aynı, başlık uzunluğu ±3 harf; M0'da bu ekranın içeriği yok (yalnız bağlantı) | yok — yasal okuma |
| İlk açılış uyarısı (yedek) | değişmedi (kod dokunulmadı) | değişmedi | başlık M0 ile birebir; gövde Server'ın 2.0 metni | kabul akışı aynı (render testi `sk-yasal-kabul`) |
| ⓘ sayfaları (6 grup) | değişmedi | değişmedi | yalnız metin; sayfa sayısı 146 aynı | yok |
| Onboarding 1. sayfa | değişmedi | değişmedi | satır uzunluğu 44 → 43 harf (taşma riski yok); M0 slogan satırıyla aynı söz | yok |
| Activity kart açıklaması | değişmedi | değişmedi | yalnız harf büyüklüğü | yok |
Ses/haptik/animasyon cihazda **ölçülemedi** (hedef yok); kod tarafında bu dalda hiçbir bileşen, stil, ses ya da zamanlama satırı değişmedi (`git diff origin/sk --stat`: yalnız JSON, araç, test).

**Açık istisnalar (kendiliğinden kapanır):**
| İstisna | Neden | Kapanış |
|---|---|---|
| ~~`SK_AYNA_SERVER` ile eşitlenmiş iki ayna~~ | — | **KAPANDI 10-08, Server sk 2676bc5e:** varsayılan `../Server` ile `sk_uyanis_ayna` + `sk_kabuk_sozlesme` 🟢 (ölçüldü) |
| ~~`AYNA_USTUNE['onboarding.s1.position']`~~ (sonra `tools/dil-ustune.mjs` rehber) | — | **KAPANDI 10-08, iOS 59799879** (iOS kanonik slogan) — satır silindi |

**Ölçülen, dokunulmadı (madde içeriği — Reader / ayrı karar):** RN Şartlar §2 "USD … can be acquired via in-app purchases" ↔ feragat "Virtual $ is never sold" çelişiyor; bu bir **madde içeriği** farkı (söz değil) → madde değişikliği hukuki metin, Reader'da. iOS `onboarding.s1.position` eski slogan → iOS dilimi.

## 2026-10-03 · RN-8 — aynalar iOS d1ebb994 (TF 2009 birleşimi) + Server 935f55a2 (Train-2 + TR onayı 4)'ya (dal `sk-dalga8` ← `origin/sk-dalga7` @ `7ff3ba9`, worktree `RN-dalga8`; Opus 5.5 · High; orkestra dilimi, yalnız ayna — elle metin yok) · **`sk`ye BİRLEŞMEDİ** (orkestra)

Taban ölçümü (`--hizli`): 🔴 1 `sk_kabuk_sozlesme` → `dil-cikar.mjs` "tr.json iOS ile uyuşmuyor"; üretici taraması: `dil-cikar` + `bilgi-ayna` 🔴, öteki 18 🟢. Kardeşler: `../IOS` = `origin/sk` **d1ebb994** · `../Server` = `origin/sk` **935f55a2** (ölçüm boyunca sabit). `node_modules` = `RN-dalga7`den APFS klonu (`package.json`/`yarn.lock` aynı).

| İş | Yapılan |
|---|---|
| Kabuk dili | `dil-cikar.mjs` → +2 anahtar EN+TR (iOS K1 `sk.m3.durum.soruluyor` · `sk.m3.durum.acik`), 226 → **228**. RN boş kökü bu iki hâli henüz ÇİZMİYOR (iOS `SKM3KokYoklamasi` RN'de yok) — parite açığı, aşağıda |
| ⓘ aynası | `bilgi-ayna.mjs` → Server TR onayı 4: `trBekleyen` packs · wallet → **boş**; `icerik-tr/{packs,wallet}` aynaya girdi, `craft` TR tazelendi. Sayfa 146 (EN) değişmedi. `SkBilgiKatalog.ts`e iki TR `import`u geri bağlandı (manifestin her dosyası yüklü olmak zorunda) |
| Terminal aynası | kaynak sabiti 7a022985/f772947a → **d1ebb994/935f55a2**; içerik farkı 0 (yalnız başlık satırı + `AYNA.json` ref/sha) |
| REST anlık görüntüsü | `rotalar-uret.js ../Server` → 507 rota (değişmedi), taban satırı 935f55a2 |
| Testler | `bilgiVeDil.test.ts`: onay kapısı artık manifestin `trBekleyen`ini okur (sabit liste değil) + packs/wallet TR açılır; dil sayısı 228. Mutasyon 2/2 öldü (packs TR `import`u silinince 4 test 🔴 · `trBekleyen`e packs eklenince 1 test 🔴) |
| Ölçüldü, ayna yok | Server'ın değişen Train içeriği (`content/sk/train`, `i18n/{en,tr}/train.json`, `train.icerik`) — RN bunların hiçbirini aynalamıyor (`git grep` 0) |

**Kanıt:**
- `bash tools/nobetler.sh < /dev/null` → **🟢 20 · 🔴 0** · 🟠 2 (eslint 64/226 tavanda · `sanal_dolar` ayna P1X 8, tavan 8) · ⚪ 2 (`ad_taramasi` · `yol_paritesi`) — tabanla aynı.
- tsc **0** · jest **2094/2103 geçti, kırık 0**, ⚪ 0, atlanan 9 (taban).
- Bütün üreticiler `--dogrula` **20/20 🟢**.
- Ad taraması: dal farkı + commit kimliği/mesajı **0**.

**Açık (önerimle):** RN `src/sk/kabuk/SkBosKok.tsx` › `SkBosKokKarti` hâlâ `durum = 'offline'` varsayılanını taşıyor ve uca sormuyor — iOS K1'in söktüğü hatanın aynısı (ölçüldü: tip `'offline' | 'bos' | 'kapali'`, `.soruluyor`/`.acik` yok). Android hattı uyandığında iOS `SKM3KokYoklamasi` + `sk_kok_durum_guard` birebir taşınmalı (ürün kodu, "ilerle" kapısı).

## 2026-10-03 · RN-7 — aynalar iOS 7a022985 + Server f772947a'ya; iOS-9 / Server-4 istemci karşılıkları (dal `sk-dalga7` ← `origin/sk-dalga6` @ `2b0502c`, worktree `RN-dalga7`; Opus 5.5 · High; orkestra dilimi, iki alt ajan: paket · ayarlar)

Taban ölçümü (kardeşler ilerlemişti): nöbet 🔴 7 (bilgi-ayna · `sk_kabuk_sozlesme` · `sk_sefer` · `sk_rehber_dil` · `sk_ayarlar` · paket dil · lonca) + jest 10 kırık. Kardeşler: `../IOS` = `origin/sk` **7a022985** · `../Server` = `origin/sk` **f772947a** (ikisi de temiz, ölçüm boyunca sabit).

| # | İş | Yapılan | Commit |
|---|---|---|---|
| 1 | Kabuk sözleşmesi (iOS **I4-K2** a8bb2aa0) | `sozlesme-cikar.mjs` `kabuk2Sayfalari` + `SKPil.acikVarsayilan`ı okur: **84 yol** (+skEnvanter · skBoards · skUyarilar · skAkis · skJeton · skSinyalTahtasi), SIGNAL BOARD/ALERTS/LIVE FLOW/TOKEN REPORT çipleri kendi yollarına, çekmece BOARDS → skBoards, Train varsayılanı **DŌJŌ**. Altı yol RN'de dürüst boş kök (ⓘ iOS iskeletininki); Keyboard › Workshop kökü SK INVENTORY iskeleti (iOS `SKEnvanterKoku`) | `c9ac0ed` `a34dcb9` |
| 2 | ⓘ aynası | +inventory/boards/notify grupları (146 EN sayfa). **TR onay kapısı** = iOS `ayna.py tr_onayli`: Server `index.json` bekleyen (packs · wallet) TR aynaya girmez → TR oyuncu EN okur; kabuk `pill.mid` TR'si `bekleyen` blokta | `c9ac0ed` |
| 3 | Ekran aynaları | ilerleme · lonca · rehber · sefer tazelendi (iOS-8/9: P1X sonekleri şablondan çıktı, TR gruplama, `sefer.rate.perHour`, `rewards.*`). Şablonu `%@` olan 6 çağıran `p1xMetni(…, dil)`: sefer dönüş/yatır/saatlik oran (TR `/sa`), günlük görev CTA + alındı + tören. Ödüller etiketleri tablodan | `a57e017` |
| 4 | **RN ayna borcu 26** | **26 → 8** (22 iOS dil aynası kapandı). Kalan 8: iOS'un hâlâ taşıdığı `sk.birim.p1x` (kabuk + ekran × EN/TR = 4; RN kodunda 0 kullanım) + hukuki metin `disclaimer.ayna.json` currencySymbol/currencyName (4, Reader) | `a57e017` |
| 5 | Sezon (Server KARAR 53 d) | `premiumRewardEligible` + `tiers[].linkRequired` okunur; `linkRequired` düğümünde "Topla" yok (Claim All · READY TO CLAIM dahil), dokununca KARAR 36 Apple/Google sheet'i; bağlanınca ev yeniden okunur, toplama TEKRARLANMAZ. **iOS'ta bu yok** (parite açığı, iOS'a iş) | `1ef4910` |
| 6 | Terminal (iOS 8cb4367c) | ayna iOS 7a022985 / Server f772947a'ya sabitlendi: `CloseReason` += `legend-lost`, yeni dil satırları. 409 OWN_KEYBOARD_REQUIRED · 403 ACCOUNT_LINK_REQUIRED · 409 MATCH_MODE kendi satırı; kapanış sebebi tek tablo (`KAPANIS_SEBEBI`), test Server `TerminalKapanisSebebi`ni okur | `8afa3d7` |
| 7 | Aktarım kilidi + coin E8 (iOS 6088f81c) | `IUserItem` coinSymbol/quantityE8/availableQuantityE8 + `sk.transferable`; oyuncu mağazasına eşya sunan envanter sheet'i SK klavye/Master/kozmetiği sunmaz (`satilabilirMi`); 409 `SK_ITEM_NOT_TRANSFERABLE` artık "miktar fazla" DEĞİL, Server cümlesi (EN/TR = `aktarim.rules.ts`). RN Classic'te `/gifts` · `/barters` çağrısı yok (ölçüldü). **RN'de SK COINS gövdesi yok** (iOS `SKCoinsGovdesi`; RN "No coin markets yet") → iOS'un ELDE satırının RN'de yeri yok | `caf119d` |
| 8 | REST anlık görüntüsü | 477 → **507** (+30 add-only, düşen 0) | `a7f2915` |
| 9 | Paket — KARAR 55 R1–R3 (alt ajan, gözden geçirildi) | ayna `SKPaket.strings`i de okur (59 anahtar); para listesi katalogdan (KEYS sütunu yalnız katalog fiyatlarsa); `/sk/wallet` keyUnits + `keysEarnable`; yetmeyen bakiyede OPEN basılmadan kapalı + tek satır; PACK_CURRENCY_CLOSED · INSUFFICIENT_KEYS · GIFT_PACK_USED · GIFT_PACK_COSMETIC_ONLY kendi satırı; hediye Cosmetic paketi. Server hata gövdesi `details` yazmıyor → PACK_CURRENCY_CLOSED TR'si istemci kopyası (iOS ile aynı) | `9a80992` |
| 10 | Ayarlar — iOS 97acf88a IOS-SIGNAL (alt ajan, gözden geçirildi) | `bildirimKonuKaydi` (iOS `BildirimKonuKaydi` birebir): POST = sunucu listesi ± yalnız değişen konu; kilit = taze GET; GET düşerse hata satırı + Retry, kontroller kapalı; POST düşerse yeniden okuma; "Saved" yalnız kabulde. **Eski RN ölçümü:** girişte SIGNAL silinmiyordu ama liste yeniden diziliyor, aç-kapa POST atıyor, düşen POST kilidi açık bırakıyordu (yeni 22 ekran testinin 9'u eski kodda kırmızı) | `c24673f` |
| + | Sayı testleri | salon 27/57 → 31/53, kayıt 84; paket `void` → eslint tavanı | `973a44b` |

**Kanıt (ağaç `973a44b`):**
- `bash tools/nobetler.sh` → **🟢 20 · 🔴 0** · 🟠 2 (eslint 64/226 tavanda · `sanal_dolar` ayna P1X 8, tavan 8) · ⚪ 2 (`ad_taramasi` ad listesi bu makinede yok · `yol_paritesi` openapi.json yok — ikisi taban).
- tsc **0** · jest **2094/2103 geçti, kırık 0**, ⚪ 0, atlanan 9 (`uctanUca.yerel`, taban).
- Bütün üreticiler `--dogrula` 🟢 (21 üretici + `rotalar-uret.js`).
- **Mutasyon:** ana oturum 14/14 öldü (M10 ilk koşuda yaşadı → `icindeAcilir` testi eklendi) · paket ajanı 4/4 · ayarlar ajanı 13/13 (M5b ilk koşuda yaşadı → test eklendi).
- **Gradle** `assembleDebug` **BUILD SUCCESSFUL in 1m 34s** · 926 görev · `app-debug.apk` 79,6 MB sha256 `c235ee43fc59adfd723b…` (ağaç `a34dcb9`; sonraki commit'ler yalnız JS) · `ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon`; `--stop` YOK; yük 10–15 → `gradlew clean` ✓. JS: `react-native bundle --platform android --dev false` (ağaç `973a44b`) çıkış **0**, 7,11 MB.
- Ad taraması: dal farkı + commit kimliği/mesajı **0**.
- **Emülatör karesi ÖLÇÜLEMEDİ** (AVD yok). KEYS sütunu / hediye paketi / linkRequired düğümü / Retry satırı yalnız jest çizim testinde görüldü.

**Açık (bu dalın değil, önerimle):**
1. **I4-K2'nin RN'de yapılmayan yarısı:** PULSE çekmece rozetleri · `SKCipKapisi` (7 sunucu kapılı çip sönük + CLOSED) · alt gezgin dünya rozeti · Signal pozisyon dokunuşu Terminal köküne · SIGNAL BOARD/LIVE FLOW/TOKEN REPORT'un iOS'taki panelli sayfaları (RN'de boş kök). Ayrı RN kabuk dilimi.
2. **SK COINS gövdesi RN'de yok** (iOS `SKCoinsGovdesi` + Kasa + ELDE satırı) — eski parite açığı, ayrı dilim.
3. **Sezon `linkRequired` iOS'ta yok** — iOS'a iş (RN önde; parite).
4. `NotificationTopic`e SIGNAL eklenemedi: Classic `src/components/Sheet/NotificationBody.tsx:88` `Record<NotificationTopic,string>`; aynı dosyada `timezone || 'UTC'` ve yalnız `languageCode` locale (1.3 Classic, koddaki hâliyle).
5. Ayna borcu 8: `sk.birim.p1x` iOS'ta kalkınca 4 düşer; hukuki 4 Reader.
6. Kaldıraç `1.0x`/`1,0x` kararı açık, dokunulmadı.

**İmleç:** `sk-dalga7` itildi (`origin/sk-dalga7`). `sk`ye push YOK. `origin/sk` 92082f3 dalın içinde → ff mümkün (RN-5 + RN-6 + RN-7 birlikte). Sıradaki: orkestra `sk`ye birleştirir; Reader: AVD.

## 2026-10-03 · RN-6 — sanal $ tek kural (KARAR 52 R1–R2) + RN'in kendi P1X dizeleri (dal `sk-dalga6` ← `origin/sk-dalga5` @ `0a4292c`, worktree `RN-dalga6`; Opus 5.5 · High)

Orkestra dilimi (Reader 10-02 "durmadan ilerle"). Kural tek kaynak: proje kökü `SANAL-DOLAR-ISTEMCI-KURALI.md`. Vektörler Server `origin/sk-sanal-dolar` 07a913da.

**Alt adımlar (kesinti kuralı):**
1. ✅ Tek biçimleyici `src/sk/para/sanalDolar.ts` (`metin` · `isaretli` · `kisa` · `p1xMetni` · `p1xIsaretli`, `dil` zorunlu) + test: ortak vektör aynası (Server dosyasıyla bayt bayt; `../Server` yoksa ⚪) + Node Intl'e karşı 20.000 girdi × 2 dil × 3 biçim BİREBİR (jest 54/54).

2. ✅ Üç kopya bire indi: `sk/terminal` (`dolar`·`isaretli`·`kisa`) · `sk/piyasa` (`dolar`·`isaretliDolar`) · `sk/uyanis/cekirdek` (`dolar`·`isaretliDolar`) para işlevleri silindi; 62 tutar çağrısı `metin/isaretli/kisa(…, dil)`e geçti (terminal 22 · piyasa 24 · uyanış 16 — dosya başına sayıldı), 5 fiyat yeri `fiyatIkiHane`ye. Üç dosyanın gruplama regex kopyası da `grupla`ya bağlandı. Fiyat (canlı fiyat, giriş, likidasyon: `fiyatIkiHane` · `fiyat` · `fiyatMetni` · `dolarFiyat`) ve yüzde KARAR 52 (i) ikinci dilim — en-US kaldı. Davranış değişikliği (kural gereği): piyasa/uyanış eksi `−`→`-`, işaretli sıfır `$0.00`→`+$0.00`; TR'de ayraçlar `$10.000,00`. tsc 0 · jest **1972 geçti / 0 kırık** (9 atlanan = `uctanUca.yerel`, taban).

3. ✅ Ölçülen iki para hatası (iOS ile parite): (A) üst bar bakiyesi ham P1X'i `$`sız basıyordu ($10.000 → `1,000,000`) → `ustBarOzeti.paraMetni` = `p1xMetni(usdBalance, dil)` (iOS `SKSanalDolar.metin(p1xBalance / 100)`); (B) emir paneli %10/%25/%50/MAX teminatı P1X bakiyesinden ÷100'süz dolduruyordu (100 KAT; iOS `SKEmirPaneli.bakiyeUsd` ÷100) → saf `makine.oranTeminati`. Test: `kural.test` oran teminatı 8 · `kok.test` Ç8 gerçek çip basışı (`10000` P1X → `10.00` / MAX `100.00`) + Ç9 TR'de `$250,00`, canlı fiyat en-US · `__tests__/sk-kabuk/ustBarPara.test.ts` 12.

4. ✅ RN'in KODDA kurduğu P1X dizeleri sanal $ oldu (÷100, rol kuralı R1–R3; iOS'ta aynı literaller iOS-8'de): Ödüller `1,500 P1X`→`$15.00` (alan `totalPotentialRewardUsd` Server'da P1X: görev `rewardUsd` toplamı) · Streak `+NK P1X`→`p1xIsaretli(k×1000)` (`+$10.00`) · Hunt mesafe (dize, 2^53+1 kesin) · Sefer `P1X/h` ×3 → `$…/h` · Sefer para çipi · Mağaza para kartı başlığı `P1X`→`$` (R2, şerit `$ · EARNED IN PLAY` ile aynı) · HighwayPass varsayılan metni ayna ile aynı (`Virtual $`) · `SkYuzey` ölü `p1x` birimi silindi (0 çağıran). Hunt "mağaza değil" testi amacına daraltıldı: mesafe satırı dışında `$` yok, satırda alım/fiyat sözcüğü yok. **Yeni nöbet** `tools/nobet/sanal_dolar.py` (Y1 tek biçimleyici · Y2 kodda P1X 0 · Y3 ayna borcu 26 tavanlı · Y4 vektör aynası Server ile bayt bayt; mutasyon 13/13) → 🟠 (borç: 22 iOS dil aynası + 4 hukuki metin).

5. ✅ Kanıt turu (ağaç `208bd81` + U+00A0 kaçış düzeltmesi):
   - tsc **0** · jest **1987/1996 geçti, kırık 0** (9 atlanan = `uctanUca.yerel`, taban; taban 1916 + 71 yeni) · eslint değişen dizinlerde **0** yeni, toplam **64/226 tavanda** (taban).
   - Nöbet `tools/nobetler.sh`: **🟢 20 · 🔴 0 · 🟠 2 · ⚪ 2** — 🟠 eslint (taban) + 🟠 YENİ `sanal_dolar` (ayna borcu 26, tavanlı) · ⚪ `ad_taramasi` (ad listesi bu makinede tanımlı değil, taban) · ⚪ `yol_paritesi` (openapi.json yok, taban). Ad taraması elle (eklenen satırlar + commit kimliği) **0**.
   - **Mutasyon 19/19 öldü** (`tools/nobet/sanal_dolar_mutasyon.py`): TR ayraç · yarım kuruş · −0 · işaretli sıfır · kısa −∞ · kademe atlama · TR U+00A0 · min2 gruplama · P1X ÷100 · 1000 altı floor · seçili dil · teminat ÷100 · üst bar ham P1X · Streak ×1000 · Ödüller ÷100 · Sefer oranı · Hunt dizesi · pozisyon boyutu dili · U+2212. Nöbet dedektörü ayrıca 13/13 kendi mutasyonu.
   - ⚠ Bulunan ve düzeltilen: `sanalDolar.ts` ve testi kaçış `\u00A0` yerine GÖRÜNMEZ U+00A0 karakteri taşıyordu (yazım aracı çevirdi; işlev aynıydı, M7 çapası bu yüzden ilk koşuda eşleşmedi) → açık kaçışa çevrildi, M7 öldü.
   - Gradle `assembleDebug` **BUILD SUCCESSFUL in 3m 25s** · 926 görev · `app-debug.apk` 79,6 MB, sha256 `030731f1ca97974b6ff4…` (`ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon`; `--stop` YOK; yük 32–82) → `gradlew clean` ✓. Debug APK JS gömmez → `react-native bundle --platform android --dev false` çıkış **0**, 7,09 MB.
   - **Emülatör karesi ÖLÇÜLEMEDİ** (AVD yok; Reader adımı). TR'de üst bar `$10.000,00` ve emir paneli %10 basışı yalnız jest çizim testinde görüldü, cihazda görülmedi.

**Ölçüm (kod yok) — F-3 · F-4:**

| Ölçüm | Sonuç |
|---|---|
| F-3 · CH yüzeylerinde `toLocaleString` (`src/sk` dışı) | **67** çağrı: **29** argümansız = CİHAZ yereli (27 sayı, 2 tarih) · 37 `'en-US'` sabit · 1 `i18n.language` (tarih). `$` önekli cihaz-yerel 3 yer (`OrderBook.tsx:71,77` · `PairSelectorModal.tsx:93`) — TR cihazda `$81.100` çıkar, EN uygulamada bile. En yoğun: TerminalPro (OrderBook ×4, OrderBookPro ×4, MarketStats ×3) · LastTransaction/SwapDetail tutar + `quoteName` (quote P1X olabilir — ölçülmedi). |
| F-3 · SK yüzeyleri | `ustBarOzeti` gold `toLocaleString('en-US')` (Gold = KARAR 52 (i) ikinci dilim) · `paket/sozlesme` + `SkPaketSonucu` + `sosyal/cekirdek` uygulama dilinde ✓. |
| F-3 · CH Classic bakiye | `WalletScreen:217,223` `$` + `formatNumberShort(usdBalance)` — `usdBalance` P1X'tir, ÷100 yok ($10.000 → `$1M`). Classic "koddaki hâliyle" yaşar; karar orkestranın. |
| F-4 · Android ondalık tuşu | RN `ReactEditText` `QwertyKeyListener` kullanır (rakam süzgeci yok) → klavye ne gönderirse JS alır; TR Gboard'un `decimal-pad`de `,` gönderip göndermediği **ölçülemedi** (AVD yok). |
| F-4 · ayrıştırıcılar (TR `12,5` girilirse) | SK terminal (`girdiSayisi`) **12.5 ✓** · SK piyasa (`manipModeli:97`) **12.5 ✓** (ama `1.234,5` → NaN, ilk virgül) · CH `MarketScreen/Action/OrderInput.tsx:18` `/[^0-9.]/` → **`125` ✗ (10 kat)** · CH `TpSlBody.tsx:62` `parseFloat` → **12 ✗ (kırpar)** · CH Margin/OpenMerchant `number-pad` (ondalık yok, tasarım) · admin formları kapsam dışı. |

**İmleç:** dal hazır → kancalı push `origin/sk-dalga6`. RN `sk`ye push YOK (orkestra birleştirir).

## 2026-10-02 · RN-5 dalgası — Android Server-3'e uydu (dal `sk-dalga5` ← `origin/sk` @ `92082f3`, worktree `RN-dalga5`; Opus 5.5 · High)

Orkestra dilimi (Reader 10-02 "durmadan ilerle"). Kardeşler: **Server `sk` @ 3eab805d** (Server-3: Play paket + KARAR 36 + S2-b'/S2-k/S5-a'/S5-c'/S6; Rewards sanal $) · **iOS `sk` @ 8b18c89e**. `node_modules` = `RN-dalga4`ten APFS klonu (`yarn.lock`/`package.json` aynı).

| # | İş | Yapılan | Commit |
|---|---|---|---|
| 1 | `sk-play-para` (83b6fb8) birleşimi | `--no-ff`; tek çakışma DURUM → iki bölüm de kaldı (PLAY-PARA bölümü aşağıda) | `acada33` |
| 2a | A-16 `PaketSekmesi` "Owned" | Kataloğun kullanıcıya özel `owned`ı (Server `sk-play-paket`) → Starter + raf paketi iOS `starterOwned`/`packOwned` gibi kalıcı **✓ OWNED** (cyan, basılamaz, fiyat yok); Genesis kartında iOS'ta da yok. `ALREADY_OWNED` gelirse katalog yeniden okunur. Yeni anahtar `purchase.cta.owned` dil tablosuna **iOS'tan** (195 anahtar). Mağaza aynası Server 3eab805d'den yeniden üretildi; üretici yanıt-eki `owned`ı da okur (`select`te yok) | `eb49b4e` |
| 2b | `settlementAt` | `OrderStandings.settlementAt?: string \| null`; `ALANLAR.orders.standings` += `settlementAt`, `TIP_LISTE_BAGI` artık `Omit`siz; "Server göndermez" testi **tersine** (Server gönderir); `null` → aciliyet kartı yok (yeni test). Lonca `server-sekil.json` + dil Server 3eab805d / iOS 8b18c89e'den | `eb49b4e` |
| 3 | KARAR 36 bağlama sheet'i | YENİ `src/sk/hesap/SkHesapBaglaSheet`: yalnız **Apple** (bayrak `SK_APPLE_OAUTH_ENABLED` + Android) ve **Google**; **e-posta seçeneği YOK**; tek bağlama yolu uyanışın `servisler.cuzdanBagla`sı (Firebase bağlama → `POST /sk/wallet/link`), hata "bağlandı" demez. `cuzdanBagla` başarıdan sonra **`/sk/wallet`ı yeniden okur** (okunamazsa bağlama cevabı kalır). Neden satırı Server'ın tek cümlesi (`hesap/dil.json`, EN/TR = Server `i18n/{en,tr}/paket.json › hata.hesap`; test ölçer). **RN'de KARAR 36 kapısına düşen tek uç `POST /sk/packs/open`** (görev claim · seri claim · forge · trial replay RN'de çağrılmıyor — ölçüldü): 409 `ACCOUNT_REQUIRED` → sheet; bağlanınca bakiye + paket listesi yeniden okunur, açılış kendiliğinden TEKRARLANMAZ (para). Paket sözleşmesi Server-3'e: gövdede isteğe bağlı `gift`, DTO'larda `gift`, bakiyede `keyUnits` (okunmuyor; iOS da okumuyor), `ACCOUNT_REQUIRED` artık `sk-ilerleme/hesap.ts`ten | `79f32e3` |
| 4 | Server-3 hata kodları | Ölçüm (RN'in çağırdığı uçlar): **KEYBOARD_CHANGED** (`POST /sk/terminal/positions`, S2-b') RN'de "ulaşılamadı" okunuyordu → yeni `klavyeDegisti` + EN/TR satır (`terminal/dil/yerli.json`, Server cümlesinden). Zaten tanınan: `TRIAL_IN_RANKED` · `MARGIN_TOO_SMALL` (terminal) · `ALREADY_OWNED` (PLAY-PARA `teslimKarari`). **Çağrılmayan uçlar (RN'de yok):** `GIFT_PACK_*` (RN hediye açmaz) · `COPY_BLOCKED`/`NOTHING_TO_COPY` (`/board/:id/copy`) · `DUEL_LIVE` (arena) | `3949d98` |
| + | Kardeş kayması (dal kaynaklı değil) | iOS 8b18c89e "P1X → Virtual $" + Server ⓘ (packs += "Gift pack", KEYS ücret/iade satırları) altı aynayı kırmıştı → üreticiler koştu, elle metin yok: kabuk ⓘ (135 EN sayfa) · sefer · sezon · rehber · defterler · ilerleme; terminal aynası 8b18c89e/3eab805d'ye sabitlendi (`perps.rules.ts` gövdesi aynı, köken satırı). İki test kaynağa uydu: sayfa 134 → 135, Streak Hub bekleyen satırı "Virtual $" | `f4f3820` |
| 5 | Saat dilimi (orkestra kapsam eki) | `Europe/Istanbul` uydurması yalnız `RN/` **`main`**deki 1.3 kodunda (`usePushNotification.ts:36`); `sk`de PUSH-ONARIM zaten sökmüştü. Kalan sapma `saatDilimi()`ydı: `UTC`/`GMT`'yi `Etc/`ye çeviriyor, boş değeri ayırmıyordu. Artık **HAM** `RNLocalize.getTimeZone()` (trim) gider; boş/okunamaz → `undefined`, alan **gönderilmez** (cihaz kaydı + tercih yazımı; `TercihYazimi.timezone?`). Server-4 `sk-cihaz` (4811d5b6) `GMT+03:00` · `+03:00` · `UTC` · IANA'yı normalleştirir, okunamayanı 400'ler. Testler: cihaz kaydı 5 ham değer (`UTC` · `GMT+03:00` · `+03:00` · `Europe/Istanbul` · `America/Port-au-Prince`) aynen gider; ayarlar sözleşmesi kardeş Server'da normalleştirici varsa onu, yoksa Server-3 regex'ini ölçer. Mutasyon 2/2 🔴 (Etc/ dönüşümü geri gelir · boşta `Europe/Istanbul` uydurulur). **⚠ Server-4 `sk`ye inene dek** ham `UTC`/ofset Server-3'te 400 alır (önce `UTC` → `Etc/UTC` kurtarılıyordu; ofsetler zaten 400'dü) | `9584091` |
| + | Server `sk` f7b4404f'ye ilerledi (TR inceleme onayı) | ⓘ aynası yeniden üretildi (8 TR dosyası) | `f573e47` |

**Mutasyon 13/13 🔴** (11 + saat dilimi 2) (her biri geri alındı): mağaza — Starter `sahip={false}` · `if (sahip)` sökülür · `alreadyOwned` tazelemesi sökülür · lonca `settlementAt` listeden düşer (tsc + sözleşme testi) · KARAR 36 — 409→sheet sökülür · bağlanınca paket listesi okunmaz · Apple bayraksız · `/sk/wallet` yeniden okunmaz · TR cümle kayar · `baglandi` çağrılmaz · hata bağlandı sayılır (2 test).

**Ölçüm (son ağaç `f573e47`; kardeşler iOS 8b18c89e · Server f7b4404f):** tsc **0** · jest `Tests: 9 skipped, 1916 passed, 1925 total` → `🟢 jest: kırık 0 · ⚪ ölçülemedi 0` (atlanan 9 = A-9 `uctanUca.yerel`, tabanla aynı) · nöbet `tools/nobetler.sh` **🟢 20 · 🔴 0** · 🟠 1 eslint **64/226** (tavanda, aşılmadı) · ⚪ 2 (`ad_taramasi` — ad listesi bu makinede tanımlı değil; `yol_paritesi` — openapi.json yok, taban kalemi). Ad taraması elle (eklenen satırlar + commit kimliği) **0**. **Gradle** `assembleDebug` **BUILD SUCCESSFUL in 19m 37s** (yük ~220–250) · 926 görev · `app-debug.apk` 79,6 MB, sha256 `6e5f54f3ce825648f832…` (`ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon`; `--stop` YOK; `local.properties` yazılmadı) → `gradlew clean` ✓. Debug APK JS gömmez: native kanıt; JS kanıtı tsc + jest. pre-push kancası ortak kurulu değil (A-0 kararı) → `tools/nobet/pre-push` push'tan önce elle koşuldu.

**ÖLÇÜLEMEDİ:** emülatör kare + M0 yan yana (AVD yok, Reader) · Play sandbox (Owned'ın canlı satın almayla görünmesi) · Apple/Google gerçek bağlama (Firebase canlı; testler sahte istemciyle).

**Açık (bu dalın değil, önerimle):**
1. **RN'in KENDİ kurduğu "P1X" oyuncu dizeleri (~10 yer: `OdullerEkrani` `… P1X`, `StreakHubEkrani` `+NK P1X`, …)** iOS'la aynı (iOS `RewardService.formattedReward` de "70 P1X"); Server notu iOS K1–K4'ü bekliyor. Öneri: iOS sanal $ çipi `sk`ye inince aynı rol kuralıyla (iOS `SKSanalDolar.metin` biçimi) tek süpürme.
2. **KEYS ile paket açma + hediye Cosmetic paketi (S2-k)** iki istemcide de yok (iOS da okumuyor) → parite açığı; sözleşmede `okunmayan` olarak işaretli, yeni alan testi haber verir.
3. Server-4 `sk-cihaz` birleşimi bekleniyor (madde 5).
4. `RN/` `main`deki 1.3 `usePushNotification` `Europe/Istanbul` uydurması 1.3 hattında duruyor (koruma kuralı: 1.3 yazılmaz) — `sk` etkilenmez.

**İmleç:** `sk-dalga5` itildi (`origin/sk-dalga5`). Sıradaki: orkestra `sk`ye birleştirir (taban `origin/sk` 92082f3 içeride, ff mümkün); Reader: AVD + Play sandbox.

## 2026-10-02 · RN ayna tazeleme — üretilmiş aynalar yeni kardeş tabanlarına (dal `sk-ayna-tazele` ← `origin/sk` @ `104c411`, + `sk-ci-kardes` 791d637; worktree `RN-ayna-tazele`)

Orkestra çipi. Kardeşler birleşim ölçümünden sonra ilerledi: **iOS 4e6228de → 61f9f620 → 92cf0053** (oturum içinde ana `IOS/` bir commit daha ileri gitti; o commit yalnız `ContentPacks/kazanim-dolabi`, hiçbir RN üreticisi okumuyor — ilerleme çıktısı iki SHA'da da bayt bayt aynı ölçüldü) · **Server 07838f36 → 24b2d3c7**. Her kırık kök kaynağından ölçüldü, üretici koşuldu, elle metin üretilen dosyaya girmedi.

| # | Kırık | Kök (kardeş commit) | Yapılan | Commit |
|---|---|---|---|---|
| 1 | A-15 ayarlar dil — iOS'ta "olmayan" 4 şifre anahtarı | iOS `fb2f77e5` (C4 cümle-anahtar → nokta-anahtar): `Current/New/Confirm New Password` → `settings.password.{current,new,confirm}`, `Change Your Password` → `settings.password.title`, `OK` → `common.ok` (UpdatePasswordView). **Silinmedi, taşındı**, EN/TR değerler aynı | `SifreGuncelle.tsx` yeni adlara bağlandı (görünen metin değişmedi) · `uret.mjs` anahtar listesi · tablo 155 anahtar | `c7c2dea` |
| 2 | A-15 ayarlar sözleşmesi — iOS bildirim konuları | aynı commit: `topicRow(title: "System")` → `AppLocale.t("settings.notif.topic.system")` (5 konu) | `EKRAN_KONULARI.baslik` nokta-anahtar · sözleşme testi `AppLocale.t("…")` okur · `dil.test` şablon listesi | `c7c2dea` |
| 3 | A-18 ilerleme `cikar.mjs --dogrula` | aynı commit: `AchievementCelebrationOverlay` "CONTINUE" → `ach.celebration.continue` | üretici koştu: 264 → 265 anahtar, 7 rozet aynı | `45ad5e0` |
| 4 | A-23 rehber `uret.mjs` | aynı commit: TutorialHubView (`Laser Focus Again` → `lfa.name`, `Tier System` → `tier.tut.title`) · LFATutorialView (`How to Play`, `LFA Hub/Equipment/Laser`, `Ultimate/Omegatsu/Onegetsu`, hurts.i3.d) · Onboarding 8 nokta → `onboarding.point.*` | `icerik.ts` 19 satır yeni anahtarlara · 314 → 316 anahtar. **Görünen fark yalnız TR'de ve iOS'la aynı:** "Tier System" → "Tier Sistemi", "LFA Equipment" → "LFA Teçhizatı" (iOS artık yerelleştiriyor) | `2d55d57` |
| 5 | kabuk bilgi-ayna AYNA.json | Server `c78f4f6d` (tek marka sözlüğü: ⓘ sayfalarında şirket adı yok) + `e1973eef` (Arcade yalnız ilan edilen coinler) | `bilgi-ayna.mjs` koştu: 17 sayfa dosyası + AYNA.json, 134 EN sayfa (sayım aynı) | `4c4ef15` |
| + | Terminal aynası (nöbetsiz, SHA'ya **sabitli**: iOS 4e6228de · Server 07838f36) | Server aynı iki commit: terminal/perps ⓘ'sinde "Jupiter Perps" → genel ifade | pin iOS 92cf0053 · Server 24b2d3c7; 4 ⓘ dosyası + AYNA.json; `perps.rules.ts` gövdesi aynı (yalnız köken satırı) | `8bb8d9e` |
| + | REST anlık görüntüsü (Server 07838f36) | Server `sk-sunum` rotaları | `rotalar-uret.js`: 474 → **477** (+3 `/sk/sunum/*`, −0, çözülemeyen 0) | `ea32d98` |
| + | `origin/sk-ci-kardes` 791d637 sk'ye indi | — | `git merge` çakışmasız (ayarlar testlerindeki değişiklikler iki taraftan birleşti) | `12dcae1` |

Öteki 16 üretici `--dogrula` 🟢 (değişiklik yok, damgalarına dokunulmadı).

**Ölçüm:** tsc **0** · jest `Tests: 9 skipped, 1865 passed, 1874 total` (`Test Suites: 1 skipped, 111 passed`) → `🟢 jest: kırık 0 · ⚪ ölçülemedi 0` (atlanan 9 = A-9 `uctanUca.yerel`, yerel sunucu URL'si ister; tabanla aynı) · nöbet `tools/nobetler.sh` 🟢 **21** · 🔴 **0** · 🟠 1 eslint **64/226** (tavanda, aşılmadı) · ⚪ 1 `yol_paritesi` (openapi.json yok, taban kalemi) — kardeş varken jest ⚪ 0 · `sk_kabuk_sozlesme` · `sk_rehber_dil` · `sk_ayarlar` 🟢 · 16 öteki üretici `--dogrula` 🟢 · ad taraması nöbeti 🟢 0 + eklenen satırlarda 0 · Gradle koşulmadı (native ağaç değişmedi). Yük ölçümde ~110–140.

**Mutasyon:** 9/9 🔴, her biri geri alındı (ağaç temiz): kabuk ⓘ sayfa satırı → `sk_kabuk_sozlesme` · ayarlar dil değeri → `sk_ayarlar` · ayarlar konu başlığı eski cümle-anahtara → `sk_ayarlar` (sözleşme testi) · `uret.mjs` listesinden `settings.password.title` düştü → `sk_ayarlar` · rehber dil değeri → `sk_rehber_dil` · rehber `icerik.ts` hub Tier düz dizeye → `icerik.test` · ilerleme `ach.celebration.continue` değeri → ilerleme `dil.test` (`cikar.mjs --dogrula`) · terminal ⓘ satırı → `ayna.mjs --dogrula` (nöbeti yok) · REST anlık görüntüden `GET /notifications/preferences` düştü → `rest-sozlesme` + ayarlar sözleşmesi.

**Açık (bu dalın değil, raporlandı):** (a) RN `TorenKatmani`nda iOS `AchievementCelebrationOverlay`ın CONTINUE/CTA düğmesi yok (dokununca kapanıyor) — eski parite açığı, bu tazelemeyle doğmadı · (b) RN `MuhurKarti` iOS `holoFrame(label: "SEALED")` çerçeve etiketini çizmiyor — eski açık · (c) terminal aynası SHA'ya sabitli olduğu için Server içerik kayması hiçbir nöbette görünmüyordu (bu tur elle bulundu); `src/sk/terminal/araclar/ayna.mjs` için nöbet yok (birleşimde "istenmedi").

**İmleç:** `sk-ayna-tazele` itildi (`origin/sk-ayna-tazele`). Sıradaki: orkestra `sk`ye birleştirir (ff mümkün: taban `origin/sk` 791d637 içeride).
## 2026-10-02 · Bildirim kancası ONARILDI ve BAĞLANDI (dal `sk-push-onarim` ← `origin/sk-bildirim-kanca` @ `d8427f9` + `origin/sk` @ `791d637`, worktree `RN-push-onarim`)

Orkestra KARARI (DERSLER KARAR 29(d) "iki tarafta farklı şema kırılır, tek kural" + KARAR 10): kanca iOS'un yaptığını yapar. iOS kaynağı salt okundu (`IOS` @ `92cf0053`): `NotificationsDevicesViewModel` (`requestPermissionAndRegister` · `registerCurrentDevice`) · `SKKokKatmani.SKDisclaimerHost` · `StreakGuardPrePrompt` · `NotificationsSettingsView` · `AppLocale.pushLocale`; Server `origin/sk` @ `24b2d3c7` (`device.schema` · `utils/time`).

| KARAR | Ne yapıldı | Nerede |
|---|---|---|
| (1) yalnız izin ZATEN varsa kayıt | `pushCihaziniKaydet()`: `izinDurumu()` (A-15, OKUR) `izinli` değilse **0 istek**; izinliyse FCM token → `/notifications/devices/register` | `src/hook/usePushNotification.ts` |
| (2) tercih HİÇ yazılmaz | `updateNotificationPreferences` / `ALL_TOPICS` kancadan çıktı; ana anahtar + konular yalnız Ayarlar'dan (A-15), MARKETING yalnız rızayla | aynı |
| (3) açılışta izin sorulmaz | `PermissionsAndroid.request` kancada yok. **iOS ölçümü:** iOS iki anda sorar — (a) Ayarlar primer'ı (ana anahtar dokunuşu) · (b) SK kökünde disclaimer kabulünden sonra `requestPermissionAndRegister(onNotDetermined:)` → **GUARD THE STREAK** ön-kartı (tek atış, `CelebrationExclusion.quietForAutoPresent` sessizliği bekler, 90 sn) → "KORU" → sistem diyaloğu. (a)'nın Android karşılığı A-15'te vardı; izin gelince cihaz kaydı YOKTU → `primerOnay` artık `izinli`de `pushCihaziniKaydet()` çağırır (iOS `askForPermission` → `registerCurrentDevice`). (b) RN'de YOK — yapılmadı, aşağıda | `BildirimAyarlari.tsx` |
| (4) gerçek değerler | saat dilimi `saatDilimi()` (A-15 ile TEK kural: `UTC`/`GMT` → `Etc/…`; okunamazsa alan GÖNDERİLMEZ) · sürüm `DeviceInfo.getVersion()` (yoksa gönderilmez) · dil = UYGULAMA dili `ayarYereli()` → `tr-TR`/`en-US` (iOS Y-08; ikisi de Server `localeSchema`da) | `saatDilimi` `BildirimAyarlari.tsx` → `ayarlar/dil.ts` (`ayarYereli`in yanına) taşındı |
| Bağlama | `RootNavigator` (A-3/A-10 kök katmanı): oturum açık + `uid` varken `<PushKaydi key={uid}>` → oturum başına BİR kayıt; kabuk değişimi yeniden kaydetmez (navigator dışında); FCM token yenilenince yeniden. Her açılışta kayıt bilinçli: Server upsert `lastSeenAt`i tazeler, başka cihaz girişinde kapanan token'ı yeniden açar (iOS da her kök görünüşünde kaydeder; 1.3'ün AsyncStorage tekilleştirmesi bunu engelliyordu) | `src/navigations/RootNavigator.tsx` |

Foreground `onMessage` gövdesi (sorgu tazeleme + DynamicIsland) aynen kaldı; namespaced `getMessaging().onMessage` → modüler `onMessage(getMessaging(), …)`. Kullanılmayan `useNavigation` söküldü (kök katmanda ekran dışı).

⚠ **Bir test beklentisi değişti, gerekçeli:** ölçüm `UTC` için `timezone: 'UTC'` bekliyordu; ham `UTC` Server `timezoneSchema`ya takılır (A-15 `sozlesme.test` bunu Server kaynağından ölçüyor: `dilim.test('UTC') === false`) → kayıt 400 düşerdi. Tek kural gereği beklenti `Etc/UTC` + Server regex'i. "Uydurulmaz" iddiası korunuyor (Europe/Istanbul mutasyonu kırmızı).

**Ölçüm:**
- `__tests__/bildirim-kanca/usePushNotification.test.tsx` **13/13** — 6 `test.failing` kalktı, hepsi yeşil · 2 koruma yeşil · +5 (tz okunamazsa alan yok · sürüm gerçek · tercih ucu 0 · izin yok → 0 istek · token yenileme).
- `__tests__/bildirim-kanca/baglama.test.tsx` **5/5** — gerçek `RootNavigator`: oturum açık + izin → **1** register, tercih **0**, diyalog **0** · kabuk classic→sk → hâlâ **1** · izin yok → **0** istek · oturum yok → **0** · hesap değişimi → **2**.
- A-15 `ekranlar.test` primer: izin gelmeden kayıt 0, "Ask Android now" → izin → kayıt **1**; "Not now" → 0.
- **Mutasyon 14/14 🔴** (onarılmış koda her kusur geri kondu, üç test dosyası koşuldu, yükleme hatası 0, her biri `git checkout` ile geri alındı, `git diff` boş): d8427f9'un 7'si — kayıt silindi · oturum bekçisi silindi · `ALL_TOPICS` tercih yazımı (MARKETING) · OS izni ana anahtarı ezer · açılışta `izinIste` · tz `Europe/Istanbul` uydurması · dil = cihaz `languageTag` — + **bağlama sökülür** + izin bekçisi silindi · primer izin alınca kaydetmez · sürüm sabit `1.0.0` · okunamayan tz yine gönderilir · token yenilemede kayıt yok · kabuk değişimi yeniden kaydeder. Betik oturum karalamasında (`mutasyon.py`), depoya girmedi.
- tsc **0** · eslint değişen dosyalarda yeni sorun **0** (`RootNavigator` `appInfo` kullanılmıyor — tabandan, satır bizim değil).
- jest dal: `Tests: 3 failed, 9 skipped, 1880 passed, 1892 total` · taban (`origin/sk` 791d637, ayrı worktree): `Tests: 4 failed, 9 skipped, 1861 passed, 1874 total`. Dalın 3 kırığı tabanda AYNEN var (A-15 `dil` iOS'ta olmayan 4 şifre anahtarı · A-15 `sozlesme` iOS bildirim konuları · A-18 `ilerleme` `cikar.mjs --dogrula`) — RN ayna tazeleme çipinin işi. Tabanın 4.'sü A-15 `ekranlar` ilk testi **5 sn zaman aşımı** (iki tam jest + mutasyon aynı anda koşarken yük); dalda geçti. **Dal kaynaklı kırmızı 0.**
- **Android:** `./gradlew assembleDebug --no-daemon` (`ANDROID_HOME=~/sk-data/android-sdk`, JDK 17) → `BUILD SUCCESSFUL in 23m 24s` · 968 görev · `app-debug.apk` 218 MB. `assembleDebug` JS paketlemez → ayrıca `react-native bundle --platform android --dev false` → çıkış 0, 7,06 MB (yeni `src/hook` → `src/sk` importları çözüldü). Sonra `./gradlew clean --no-daemon` → `android/app/build` yok, ağaç temiz. `--stop` kullanılmadı.
- **Cihazda push teslimi ÖLÇÜLEMEDİ:** 120 Hz AVD ve telefon Reader'da; burada oturum açmak için test hesabı açmak yasak. Kanıt jest + build ile sınırlı; gerçek FCM token'ın Server'a düştüğü ve push'un geldiği **görülmedi**.
- Ad taraması (eklenen satırlar + commit mesajları) **0**.

**Açık — (b) GUARD THE STREAK ön-kartı RN'de yok.** iOS'un kök anı: disclaimer kabul edilmiş + sistem izni hiç sorulmamış → sessizlik bulununca tek-atış kart → "KORU" → diyalog. RN'de kart, sessizlik kapısı (`CelebrationExclusion` karşılığı) ve kök tetik yok. Yapılmadı, çünkü: kart ilk açılışta A-10 kabuk kartı ve A-8 uyanışıyla çakışır (iOS bunu sessizlik kapısıyla çözüyor), Android'de iki ret = `never_ask_again` (kanal kalıcı kapanır) ve arayüz işi cihaz karesi ister — giriş yapılamayan bu oturumda kare alınamaz. Bugün Android oyuncusu izni yalnız Ayarlar primer'ından verebilir (eksiltme değil: 1.3 RN'de primer hiç yoktu, açılışta çıplak istek vardı). Ayrı çip önerildi (rapor).

**Bulgular → sahibine (değişmedi, ölçümden taşınır):** Classic `NotificationBody` MARKETING'i rıza kaydı olmadan yazar · RN'de çıkışta cihaz iptali yok (iOS `cikistaCihazIptalEtBestEffort`) · RN `NotificationTopic` `SIGNAL`i taşımıyor · **yeni:** Server `device.schema` `locale` + `timezone`u ZORUNLU tutuyor — okunamayan saat dilimiyle kayıt 400 düşer (iOS `TimeZone.current.identifier` `GMT` dönerse iOS da düşer; Android'de `GMT+03:00` gibi özel kimlik de aynı). Server tarafında alanın isteğe bağlı olması ya da `Etc/` normalizasyonu Server sahibinin kararı.

## 2026-10-02 · Bildirim kancası ölçümü — ürün kodu YOK, onay bekliyor (dal `sk-bildirim-kanca` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-bildirim-kanca`)

A-15'in bulgusu (`src/hook/usePushNotification.ts`, A-4/1.3 alanı) ölçüldü; kancaya **dokunulmadı**. Kaynaklar salt okundu: Server `origin/sk` @ `24b2d3c7` (`preference.*` · `device.*` · `utils/time.ts`), iOS `origin/sk` @ `92cf0053` (`StartView` · `NotificationsDevicesViewModel` · `ConsentService`).

| # | Bulgu | Kanıt |
|---|---|---|
| 1 | **Kanca hiçbir yerde bağlı değil.** Tek çağıranı (`TerminalScreen`) `fb49ccb`de (2026-03-05) silindi; o commit `eski/main` (1.3 canlı), `origin/sk` ve bu tabanın atası. Android FCM token'ını Server'a kaydeden **başka yol yok** (`registerDevice` çağıranı 0, `sk-ayarlar` dahil) → Android oyuncusu bugün **uzak push almıyor**; aşağıdaki kusurlar **gizli**, kanca bağlandığı an canlanır. Üretimdeki Android cihaz satırı sayısı **ölçülemedi** (üretim DB okunmaz). | `git grep 'usePushNotification('` = yalnız tanım · `git log -S` |
| 2 | Senkron `allowedTopics: ALL_TOPICS` yazar → **MARKETING oyuncu seçmeden açılır**, **SIGNAL düşer** (RN `NotificationTopic` SIGNAL'i tanımıyor). Server POST tam upsert (`update: parsed`) → oyuncunun konu seçimi ezilir; SIGNAL kampanyası `hasSome` süzgecinden düşer (iOS'un SIGNAL bulgusunun ikizi). | test ✕ `["SYSTEM","MARKETPLACE","TRADE","MARKETING","SOCIAL"]` |
| 3 | Senkron `pushEnabled = OS izni` yazar → oyuncunun uygulama içi **ana anahtarını ezer** (Ayarlar'da kapatmış + OS izni açık → yeniden açılır). Bu yüzden "tercihi okuyup yalnız `pushEnabled`i değiştir" seçeneği de yanlış: ana anahtar oyuncunundur, OS izninin aynası değil. iOS tercihi yalnız Ayarlar ekranından yazar. | test ✕ `Expected false · Received true` |
| 4 | Açılışta primer'sız `POST_NOTIFICATIONS` isteği (aşağıda ayrı not). | test ✕ `1: "android.permission.POST_NOTIFICATIONS"` |
| 5 | Uydurma değerler: saat dilimi `/` taşımıyorsa `Europe/Istanbul` (Server `preference.service` yorumu: uydurulmuş TR/İstanbul bildirim saatini bozar) · `appVersion: '1.0.0'` sabit · locale cihazın `languageTag`i → `zh-Hans-CN`, `es-419` Server `localeSchema`ya takılır → **400, cihaz kaydı düşer** (iOS Y-08: push dili = uygulama dili, tr-TR/en-US). | test ✕ `Europe/Istanbul` · `zh-Hans-CN` regex dışı |

**Test** `__tests__/bildirim-kanca/usePushNotification.test.tsx` (8): 2 bugün-doğru `test` + 6 istenen sözleşme `test.failing` (bugünkü kod çiğniyor; onarımda `.failing` düşer). Her `.failing`in **doğru sebeple** kırmızı olduğu düz `test` koşusuyla okundu (mesajlar tabloda). ⚠ İlk koşuda kurulum sahtesinin `messaging` nesnesi `onMessage` taşımadığından efekt patlıyor, `.failing`ler YANLIŞ sebeple "geçiyordu" — test içinde düzeltildi, `tools/jest/setup.js`e dokunulmadı.
**Mutasyon 7/7** (hook'a uygulandı, her biri `git checkout` ile geri alındı, `git diff` boş): kayıt silindi → kayıt testi ✕ · oturum bekçisi silindi → oturum testi ✕ · MARKETING süzüldü → o `.failing` döndü · tercih yazımı silindi → 3 `.failing` döndü · istek→okuma → primer `.failing` döndü (+ ana anahtar, tip uyumsuzluğu yan etkisi) · tz uydurması silindi · locale sabitlendi → ilgili `.failing` döndü.
**Ağaç:** tsc **0** · jest **303/303** (29 dosya; taban 295 + 8) · eslint yeni dosya **0** · nöbet 🟢 7 · 🟠 1 (eslint 69/239 tavanda) · 🔴 1 `sk_kabuk_sozlesme` (tabandan: `bilgi-ayna` AYNA.json ↔ `../IOS` kayması, A-10'un; bu dal yalnız test ekledi) · ⚪ 2 · ad taraması elle **0**.

**Ayrı not — izin primer'ı (iOS PK-surec-12).** Kanca `initNotificationSetup`ta API ≥ 33'te `PermissionsAndroid.request(POST_NOTIFICATIONS)`ı **açılışta, açıklamasız** çağırır. iOS dersi: sistem diyaloğu yalnız primer'ın onay tuşundan açılır; "hiç sorulmadı" ile "reddedildi" ayrı durumdur. Android'de iki ret = `never_ask_again`, tek dönüş sistem Ayarları — açılışta harcanan istek primer'ın hakkını yer. Doğru desen A-15'te hazır: `src/sk/ekranlar/ayarlar/bildirimIzni.ts` (`origin/sk-ayarlar`): `izinDurumu()` asla diyalog açmaz, `izinIste()` yalnız primer'dan. Onarımda kanca yalnız OKUR (`check`/`izinDurumu()`); izin yoksa hiçbir şey yapmaz (iOS `registerDeviceIfNotificationsAlreadyGranted`: "izin yok ya da henüz sorulmadı → sormuyoruz").

**Öneri (sahip onayı bekliyor):** kanca iOS desenine iner — senkron yalnız `/notifications/devices/register` (izin + token varsa), tercih yazmaz, açılışta istemez; tz/appVersion/locale gerçek; kayıt fonksiyonu dışa açılır (A-15 primer'ı izin alınca çağırsın). `ALL_TOPICS`e dokunulmaz (Classic sheet onu listeler; silmek eksiltme). Kancayı **bağlamak** ayrı karar (kök sahibi): bağlanmadıkça onarım çalışma anında hiçbir şeyi değiştirmez; bağlanınca Android ilk kez push alır.

**Bulgular → sahibine:**
- **A-15 (`sk-ayarlar`):** primer izni aldırınca cihaz kaydı yok (izin var, token Server'da yok) → onarılan kancanın kayıt fonksiyonu primer'ın `izinli` dönüşünden çağrılmalı (iOS `registerCurrentDevice`).
- **Classic (`src/components/Sheet/NotificationBody.tsx`):** MARKETING anahtarı yalnız `allowedTopics`e yazar, rıza kaydı (`/notifications/consent`) yok → iOS `MarketingConsentViewModel`in kapattığı "anahtar yalan söyler" kusuru (Server kanıtsız gönderimi zaten durduruyor: oyuncu açar, hiç almaz). SIGNAL'i sunucudan okuyup geri yazdığı için korur.
- **Çıkış:** RN'de çıkışta cihaz iptali yok (iOS `cikistaCihazIptalEtBestEffort`).
- **Tip:** RN `NotificationTopic` Server enum'undaki `SIGNAL`i taşımıyor.

## 2026-10-01 · RN CI — kardeş repo testleri dürüst ⚪ (dal `sk-ci-kardes` ← `origin/sk-birlesim3` = `origin/sk` @ `104c411`, worktree `RN-ci-kardes`)

Orkestra çipi. Sorun: CI'da yanında `../Server`, `../IOS` yok → A-2'nin 14 kardeş testi (`araliklarAynasi` 4 · `cuzdanDurtusu` 3 · `mesajSeti` 6 · `grafikVarligi` 1) her dalda 🔴, gerçek kırmızıyı gizliyordu. Ek bulgu (aynı tür): 12 dosyada **85** test kardeş yokken sessizce `it.skip` oluyor, jest nöbeti bunları hiç saymıyordu (CI'da sessiz 🟢 payı).

| Ne | Dosya |
|---|---|
| Tek kaynak: önek `⚪ ÖLÇÜLEMEDİ`, kardeş arama (`SK_SERVER_DIR`/`SK_IOS_DIR` → `../Server`/`../IOS`), sayım, yanlış-atlama | `tools/jest/olculemedi.js` |
| Test kapısı: `kardes` · `olcumlu`/`olcumluBlok` (klasör yoksa ⚪; klasör var dosya yok = 🔴) · `kosullu`/`kosulluBlok` (testin kendi koşulu aynen, düşerse ⚪ adıyla) · dosya başına tek konsol satırı `ÖLÇÜLEMEDİ: ../Server yok …` | `tools/jest/kardesDepo.ts` |
| Jest raporcusu: özetin altına `⚪ ölçülemedi N (../Server yok a · ../IOS yok b)` | `tools/jest/olculemediRaporcusu.js` · `jest.config.js` |
| Nöbet hükmü: 🔴 kırık / 0 test / çıkış ≠ 0 / **kardeşi VAR iken ⚪** · ⚪ N > 0 · 🟢; jest'in `Tests:` satırı + kırık test adları basılır | `tools/nobet/jest_hukum.js` · `jest_nobet.sh` |
| 14'lü küme kapıya bağlandı | 4 test dosyası |
| 85 sessiz atlama sayaca bağlandı (yalnız `(x ? it : it.skip)` ifadesi; koşullar aynen) | sefer · sezon · ayarlar ×2 · ilerleme ×2 · paket ×3 · salon · sosyal · `rest-sozlesme` |
| Düzeneğin nöbeti (geçici klasörle; CI'da da koşar) + bu makinedeki gerçek kardeşler atlanmaz | `tools/jest/__tests__/kardesDepo.test.ts` 14/14 |

**Ölçüm (yerel, kardeş var):** tsc **0** · eslint **64/226** (tavanda; değişen dosyalarda 0, düzeneğin iki kasıtlı `skip` satırı gerekçeli `eslint-disable-next-line`) · jest `Tests: 3 failed, 9 skipped, 1862 passed, 1874 total` → `🔴 jest: … ⚪ ölçülemedi 0 … atlandı (başka sebep) 9` — **14 kardeş testi + 85 KOŞTU** (atlanan yalnız A-9 `uctanUca.yerel` 9, yerel sunucu URL'si ister). 3 kırık **taban kayması, bu dalın değil**: değişmemiş `104c411`te (RN-birlesim3) aynı 3 kırık + `sk_kabuk_sozlesme` (`bilgi-ayna` AYNA.json) + `sk_rehber_dil` + `sk_ayarlar` 🔴; sebep kardeşlerin `origin/sk`si birleşim ölçümünden sonra ilerledi (IOS 4e6228de → **61f9f620**, Server 07838f36 → **24b2d3c7**). Kırıklar: ayarlar `dil` (iOS'ta artık olmayan 4 şifre anahtarı) · ayarlar `sozlesme` iOS bildirim konuları · ilerleme `cikar.mjs --dogrula`. Kardeş varken kırmızı kırmızıdır — beklenen davranış.
**Benzetim (CI, `git ls-files` kopyası, yanında `../Server`/`../IOS` yok, `SK_*`/`AD_TARAMASI` boş):** `Tests: 108 skipped, 1766 passed, 1874 total` → `⚪ jest: 1766/1874 geçti · kırık 0 · ⚪ ölçülemedi 99 (../Server yok 61 · ../IOS yok 41) · atlandı (başka sebep) 9` (kardeş sayıları toplamı aşar: salon 2 + aralık 1 test iki kardeşi ister) · tsc 0 · nöbet 🟢 6 · **🔴 0** · 🟠 1 · ⚪ 16 → çıkış 3 (CI uyarı, durmaz). Taban benzetimi aynı yöntemle: 14 failed · 94 skipped.
**Mutasyon (6/6 🔴, artık yok):** `olcumlu` hep-atla · `kosullu` hep-atla · sayım sıfır · yanlış-atlama denetimi yok · ⚪ yeşil sayılır · klasör varken `var=false`. Kaymasız 4 dosyada son mutasyon: `kırık 0` iken `⚪ yanlış: ../Server VAR ama 12 test … · ../IOS VAR ama 3 test …` → **🔴**; temiz hâl `🟢 jest: 22/22`.
Ad taraması (eklenen satırlar + commit kimliği/mesajı) **0**. Commit `8c4acf2`.
**CI** (run `36923310709`, `547d36c`): ✅ **success** — `Tests: 108 skipped, 1766 passed, 1874 total` · `⚪ jest: 1766/1874 geçti · kırık 0 · ⚪ ölçülemedi 99 (../Server yok 61 · ../IOS yok 41) · atlandı (başka sebep) 9` · tsc 0 · `🟢 6 · 🔴 0 · 🟠 1 borç · ⚪ 16` (benzetimle birebir; taban run `36815635578` 🔴 kırık 14).

**Açık:** taban kayması (yukarıdaki 3 jest + 3 dilim nöbeti) dilim sahiplerinin — üreticiler yeniden koşulup sözleşme/dil güncellenir (ürün içeriği; bu çipin işi değil).

## 2026-10-01 · PLAY-PARA · Play para yolu onarımı (dal `sk-play-para` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-play-para`; Opus 5.5 · High; Server eşi `sk-play-paket`) · **`sk`ye BİRLEŞMEDİ — orkestra**

**Ölçüm (önce, kod okundu):** (1) `react-native-iap` 14.5 `useIAP` bağlantıda `availablePurchases` DOLDURMAZ (`node_modules/react-native-iap/src/hooks/useIAP.ts:347-425`: yalnız satın alma olayından sonra `getAvailablePurchasesInternal`) ⇒ A-4'ün "bağlantıda kurtarma" effect'i açılışta hiç koşmuyor. (2) Her `useIAP` örneği kendi `purchaseUpdatedListener`ını kurar; bu dalda iki örnek var (Kervan `useIAPController` + `SubscriptionBody` `useSubscriptionController`), A-16/A-19 dallarıyla dört olur ⇒ aynı alım her örnekte ayrı işlenir: `isleniyor`/`bitti` kümeleri ÖRNEK başına, uyarı örnek başına; abonelik alımı `useIAPController`a da düşer ve rota bulunmazsa ürün dizesiyle `ITEM` diye `/purchases`a gider. (3) PACK Play'de CONSUME ediliyor (`tuketilebilirMi` PACK → true) ⇒ ikinci alım mümkün (Server yarısı `sk-play-paket`te ölçüldü: ikinci makbuz `delivered:true`). (4) `caravan.service.purchase` gövdeden yalnız `delivered`ı okuyor; `status` (REFUNDED/CANCELED) atılıyor ⇒ "geri alındı" ile "zaten senindi" aynı uyarı.

**Plan (her adım commit + bu satır):**
- R1 · `teslimKarari`: 200 cevabı `status` + `outcome` taşır; yeni akıbetler `reversed` (REFUNDED/CANCELED → bitir, tören yok, "iade edildi") ve `alreadyOwned` (`outcome:'ALREADY_OWNED'` → BIRAK: sunucu bu ödemeyi onaylamadı, Play 3 günde iade eder); PACK artık `isConsumable:false` (acknowledge).
- R2 · `caravan.service.purchase` → `{delivered, status?, outcome?}` (add-only).
- R3 · **tek dinleyici:** `src/hook/iap/odemeMerkezi.ts` — uygulama genelinde TEK `purchaseUpdatedListener`/`purchaseErrorListener`; alım ürününe göre TEK işleyiciye gider (abonelik planı → abonelik yolu, gerisi → tek seferlik yol); `purchaseToken` kümesi modül düzeyinde; uyarı bir kez. `useIAPController` ve `useSubscriptionController` dış API'si DEĞİŞMEZ (A-16/A-19 salt kullanıyor) — yalnız `useIAP`a `onPurchaseSuccess/onPurchaseError` vermezler, merkeze kayıt olurlar.
- R4 · **açılış kurtarma:** bağlantı kurulunca merkez `getAvailablePurchases()` çağırır; Play'de **onaylanmamış** (`isAcknowledgedAndroid !== true`) tek seferlik alımlar aynı idempotent yoldan teslim edilir; oturum başına bir kez (başarısızsa sonraki bağlantı yeniden dener). Abonelik sessiz taraması da oturum başına bir kez (örnek başına değil).
- R5 · EN/TR `iap.reversed.*` · `iap.alreadyOwnedRefund.*` (ekleyici).
- R6 · kanıt: `tsc` 0 · jest (yeni: teslimKarari dalları · tek dinleyici: 3 kanca bağlı, 1 olay → 1 POST + 1 finish + 1 uyarı; abonelik olayı `/purchases`a gitmez · açılış kurtarma: bağlanınca `getAvailablePurchases` + onaylanmamış teslim, onaylanmış atlanır) · mutasyonlar · nöbet · Gradle `assembleDebug` (yük < 300) + `gradlew clean`.

**Uygulandı — `b853e79`** (R1–R5 tek commit; plan `a4fd43c`):

| Parça | Ne |
|---|---|
| `src/hook/iap/odemeMerkezi.ts` (yeni) | Uygulama genelinde TEK `purchaseUpdatedListener` + `purchaseErrorListener` (bir kez kurulur, uygulama boyunca kalır) · alım TEK işleyiciye: abonelik planı (kayıtlı planlar ya da rota `SUBS`) → abonelik kancası, gerisi → tek seferlik hat · `purchaseToken` kümeleri modül düzeyinde · uyarı bir kez, akıbet bütün kayıtlara yayılır · sunucu çağrısı: satın almayı başlatan kayıt › ürünü bilen kayıt › ilk kayıt › `caravan.service.purchase` · `baglandi()`: `getAvailablePurchases()` → Play'de **onaylanmamış** tek seferlik alımlar (`isAcknowledgedAndroid !== true`, abonelik değil) teslim; kullanıcı başına bir kez, düşerse sonraki bağlantı yeniden · abonelik sessiz taraması oturum başına bir kez |
| `useIAPController` · `useSubscriptionController` | Dış API (props + dönüş) AYNEN; `useIAP()`a dinleyici VERMEZLER, merkeze kayıt olurlar (A-16 mağaza sekmeleri, A-19 paket rafı birleşince otomatik tek dinleyici) · abonelik alımı rotasını `SUBS` yazar |
| `useOdemeKurtarma` + `App.tsx` (+3 satır) | Kök kanca: oturum açılınca (misafir dahil — parası alınmış ürün daima teslim edilir) `initConnection` + `baglandi()` ⇒ yarım alım mağaza açılmadan, açılışta teslim (iOS `IAPManager` ikizi) |
| `teslimKarari` | 200 gövdesi `status` + `outcome` taşır · `reversed` (REFUNDED/CANCELED → bitir, tören yok, "iade edildi") · `alreadyOwned` (`outcome:'ALREADY_OWNED'` → BIRAK, Play 3 günde iade eder) · PACK `isConsumable:false` (acknowledge) |
| `caravan.service.purchase` | `{delivered, status?, outcome?}` (add-only) |
| Dil | EN/TR `iap.reversed.*` (iOS `purchase.reversed.*` ile aynı cümle) · `iap.alreadyOwnedRefund.*` — parite 748/748 |

| Kanıt | Sonuç |
|---|---|
| Kırmızı önce (taban `a4fd43c`, ayrı worktree, düzeltilmiş sahteyle) | yeni test **5/5 kırmızı**: aynı alım **2** sunucu çağrısı · abonelik alımı `/purchases` yoluna 1 çağrı · bağlantıda `getAvailablePurchases` **0** çağrı · ALREADY_OWNED'da bitirme |
| `tsc` | **0** |
| jest | **307/307** (taban 295 + 12: tek dinleyici/kurtarma 6 · teslimKarari 6 net) |
| `__tests__/iap/tekDinleyici.test.tsx` | 3 kanca bağlı (2 tek seferlik + 1 abonelik): 1 olay → **1** POST · **1** finish · **1** uyarı · `purchaseUpdatedListener` **1** kez · abonelik olayı tek seferlik yola **0** · aynı olay iki kez → 1 POST · kurtarma: onaylanmamış teslim, onaylanmış atlanır, iki kancada tarama **1** · PACK `isConsumable:false` · ALREADY_OWNED bitirilmez · kök kanca: oturum yokken bağlantı 0, oturum açılınca 1 bağlantı + 1 tarama + teslim + 1 uyarı |
| Mutasyon | **9/9 kırmızı**: global tekillik · dinleyici tekilliği · abonelik yönlendirmesi · onaylanmış da kurtarılır · kurtarma kullanıcı başına bir kez · PACK consume · ALREADY_OWNED bitirilir · kancalar yine `useIAP`a dinleyici verir · REFUNDED ayrımı; hepsi geri alındı (`git status` temiz) |
| Nöbet | 🟢 7 · 🔴 1 · 🟠 1 · ⚪ 2 — 🔴 `sk_kabuk_sozlesme` (bilgi-ayna: kardeş `../IOS` 61f9f620'e ilerledi) **tabanda da kırmızı** (dal kaynaklı değil) · 🟠 eslint 69/239 taban tavanı (değişen dosyalarda 0 hata) · ⚪ ad listesi · openapi · ad taraması elle **0** |

**Taban ilerledi → `origin/sk` 104c411 birleştirildi (`ccf8b62`; orkestra 10-02 00:0x isteği).** Çakışma yalnız `DURUM.md` (iki taraf kaldı). Birleşik ağaçta merkeze bağlanan kancalar: Kervan · `SubscriptionBody` · mağaza `GoldSekmesi` · `PaketSekmesi` · `AbonelikSekmesi` · sezon `PaketRafi` — hepsinin dış API'si aynı kaldı, hiçbiri değişmedi.

| Kanıt (birleşik ağaç) | Dal `ccf8b62` | Saf `origin/sk` 104c411 (ayrı worktree) |
|---|---|---|
| `tsc` | **0** | — |
| jest | 1860 geçti · 3 kırık · 9 atlandı / 1872 | 1848 geçti · **aynı 3 kırık** · 9 atlandı / 1860 |
| 3 kırık | ayarlar `sozlesme` + `dil` · ilerleme `dil` — iOS ayna testleri, kardeş `../IOS` 61f9f620'e karşı | aynı |
| Nöbet | 🟢 16 · 🔴 4 · 🟠 1 · ⚪ 2 | **aynı küme** (fark yalnız eslint dosya sayısı 1147→1150 = yeni 3 dosya) |
| 🔴 4 (dal kaynaklı DEĞİL) | `sk_kabuk_sozlesme` (bilgi-ayna) · `sk_rehber_dil` · `sk_ayarlar` (iOS'ta olmayan 4 parola anahtarı) · `jest_nobet` (yukarıdaki 3) | aynı |
| ⇒ dal kaynaklı kırmızı | **0** | |
| Gradle `assembleDebug` (`ccf8b62` ağacı; yük 58 iken) | **BUILD SUCCESSFUL in 4m** · 926 görev · `app-debug.apk` 79,6 MB, sha256 `816ef42fbbad313dd326…` · `ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon` · `local.properties` yazılmadı · ardından `gradlew clean` ✓ (`android/app/build` yok). Debug APK JS gömmez: native kanıt; JS kanıtı tsc + jest. | |

**ÖLÇÜLEMEDİ:** Play sandbox (gerçek alım, ikinci alımın Play'de açılmaması, 3 günlük iade) — upload key + internal track Reader'da · emülatör karesi (AVD yok) · gerçek cihazda "Owned"/"zaten sende" metninin görünümü.

**Açık (sahibine, önerimle):** (1) A-16 mağaza `PaketSekmesi`: Server `owned` (sk-play-paket) birleşince "Owned" çizilebilir — `sunucu-aynasi/uret.mjs`i yeniden üret, `owned`ı oku (uydurma yok). (2) A-16 bulgu 3'teki "tek seferlik ürün geri yükleme dışa açık değil": açılış kurtarması onaylanmamış alımı artık kendiliğinden teslim ediyor; Paketler sekmesinde elle "Restore" düğmesi hâlâ yok (Play'de acknowledge edilmiş paket zaten sunucudadır). (3) RN `sk` tabanında 4 iOS-ayna nöbeti kırmızı (ayarlar 4 parola anahtarı · ilerleme dil · rehber dil · kabuk bilgi-ayna; iOS 61f9f620) — dilim sahiplerinin işi, bu dal dokunmadı.


## 2026-10-01 · RN-2 birleşim (dal `sk-birlesim3` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-birlesim3`) — 🟢 jest/nöbet kırmızısız, İTİLDİ (onarım turu: orkestra kararları 10-01)

Orkestra ajanı. 16 dal `--no-ff` alındı (sıra aşağıda); ürün kodu yazılmadı — yalnız merge, birleşim etkileşimi onarımı (A-8 ↔ A-10 merge commit'i `69ce426` içinde + 3 `fix(merge)` commit'i; her biri dalın kendi DURUM tarifiyle), üç orkestra düzeltmesi. `node_modules` = `RN-birlesim2`den APFS klonu (`yarn.lock` aynı; hiçbir dal `package.json`/`yarn.lock`/`android/`a dokunmadı).

| # | Dal | Çakışma → çözüm |
|---|---|---|
| 1 | `sk-uyanis` 814193a (A-8) | A-8 ↔ A-10 (A-8 DURUM'undaki liste): `yol.ts` A-10 tablosu + A-8'in tek satırı (`onboarding` → `SkUyanis`) · `SkNavigator` / `nobetler.sh` / `SkBilgiKatalog` iki taraf · `bilgi-ayna.mjs`: `arcade` iki listede → sayfa toplamı iki kez sayılıyordu; A-8 listesinden (ayıklanmış) **bir kez** okunur, ayna yeniden üretildi **134 EN sayfa**, `--dogrula` 🟢 (Server 07838f36 · IOS 4e6228de) · sayaç testleri 27/51 → 28/50, 105 → 134 · DURUM iki taraf |
| 2 | `sk-ekranlar` e2c8552 (A-12) | DURUM · `nobetler.sh` iki taraf. **Etkileşim:** A-12 `TEMA_EVI.AKTIF_TEMA` okuyordu, A-7 köprüsünde yok → tsc 🔴. A-12'nin kendi tarifi (tema evi tek import satırı → `../tema`) + `VARSAYILAN_TEMA` (aynı değer `'default'`) `7af458f` |
| 3 | `sk-terminal` 5239e1a (A-9) | DURUM · `SkDunyaKoku` (legend satırı + terminal satırı, bağımsız dallar) iki taraf. **Etkileşim:** `src/sk/terminal/tema.ts` aynı `AKTIF_TEMA` → A-9'un ayırdığı tek import satırı `../tema` · A-10'un yeni çip testi `sk-bekleyen-terminal-fun` bekliyordu → A-9'un kuralıyla `sk-terminal-fun` `73ed1ec` |
| 4 | `sk-kayit` 989b420 (A-13) | `SkNavigator`: A-13 veri tablosu + döngü, A-8'in `SkUyanis` satırı `yiginEkranlari`ye (boş kökten sonra) · `yol.test`: A-13'ün tablodan sayan testleri + A-8 taban farkı (donuk taban 27/51 → **28/50**, bindirme örneği 29/49). **Etkileşim:** `kayit.test` gerçek `SkNavigator` çiziyor, Fun kökü artık WS isteyen A-9 terminali → `kabuk.test`teki A-9 yer tutucusu `3083628` |
| 5–16 | sosyal d9e8586 · ayarlar 143853d · magaza f22a278 · defterler 78577be · ilerleme 06767d1 · sezon 13eeec0 · lonca 7378a6d · salon 4e1e963 · sefer 2b1ab78 · rehber bcd889b · paket e47b17c · piyasa 3674214 | yalnız DURUM (sosyal'de o da yok); `rotalar.ts` add/add YOK (12 dilim de `sk-kayit`i içeriyordu) |

**Orkestra düzeltmeleri:** (a) `tools/nobetler.sh` += 10 dilim nöbeti, yolların hepsi var `56296d6` (A-9/A-12/A-18/A-21 DURUM'larında başka satır istenmiyor; `hex_yok` · `sk_uyanis_ayna` merge ile geldi; `src/sk/terminal/araclar/ayna.mjs` · `ilerleme/kaynak/cikar.mjs` · `salon/sozlesme/uret.mjs` `--dogrula` taşıyor ama nöbet dosyası yok, istenmedi) · (b) `component` getter: 9 grupta **32** satır (lonca · magaza · paket zaten getter) `1597b19`; yükleme sırası testleri (magaza · paket) 🟢, rota testleri getter'dan önce/sonra aynı sonuç · (c) REST anlık görüntüsü Server `sk` @ **07838f36** (= `origin/sk`): 363 → 474, **+111 / −0, çözülemeyen 0** `b1ff8f3`; `rest-sozlesme` 5/5.

**İlk ölçüm (onarımdan önce, `80f900f`):** tsc **0** · jest `Tests: 24 failed, 9 skipped, 1635 passed, 1668 total` (`Test Suites: 25 failed, 1 skipped, 84 passed`; 10 suite çalışmadan düştü → nöbet "kırık 34") · nöbet 🟢 19 · 🔴 2 (jest · `sk_ayarlar`, ikisi aynı kırmızılar) · 🟠 1 eslint **64/226 = yeni tavan** (A-12 düşürdü; taban 69/239'dan az) · ⚪ 1 `yol_paritesi` (openapi.json yok) · `sk_kabuk_sozlesme` 🟢 · ad taraması (nöbet + eklenen satırlar + commit kimliği/mesajları) **0** · Gradle `assembleDebug` **BUILD SUCCESSFUL in 1m 32s** (926 görev · `app-debug.apk` 79,6 MB, sha256 `76df5e3a47976…`; `ANDROID_HOME=~/sk-data/android-sdk`, JDK 17 Homebrew, `-PuseUnity=false -PreactNativeArchitectures=arm64-v8a -Pandroid.builder.sdkDownload=false --no-daemon`, `local.properties` yazılmadı; ardından `gradlew clean` ✓). Debug APK JS gömmez: native kanıt; JS kanıtı tsc + jest.

**O anki kırmızıların hepsi birleşim etkileşimiydi; tabandan kırmızı yok** (`mesajSeti` A-2'de kapanmıştı; A-2 canlı Server testleri yerelde koştu, yeşil):

| Kök | Kırık | Nerede | Önerilen onarım (sahibi) |
|---|---|---|---|
| **A. `onboarding` çift kayıt** — A-8 tabanda `onboarding` → `SkUyanis`; A-23 grubu aynı yolu `SkRehberOnboarding`e (iOS Onboarding) açıyor, `devralir` yok | 10 test | `kayitDenetimi` çağıran 9 süit (yol · kayit · sosyal · ayarlar · magaza · sezon · sefer · paket · piyasa) + rehber "iki yol tabanda boş kök" | **ÜRÜN KARARI** (aşağıda) |
| **B. A-9 terminal kökü WS ister** — gerçek `SkNavigator` çizen dilim testlerinde `SkTerminalKoku` yer tutucusu yok | 9 test | `ayarlar/__tests__/cekmece` 4 · `sk-magaza/kayit-uctan-uca` 3 · `sk-rehber/kabuk` 2 | `kabuk.test`teki tek `jest.mock('…/sk/terminal/SkTerminalKoku', …)` satırı (mekanik) |
| **C. `apiClient` sahtesinde `ApiClient` sınıfı yok** — `kayit.ts` 12 grubu yükler → magaza `GoldSekmesi` → `services/caravan/caravan.service.ts` modül açılışında `new ApiClient(...)` | 10 süit çalışmadan düşer | defterler dolap · sicil · kanit · kayit · ilerleme ekranlar · lonca clash · orders · rotalar · salon sozlesme · sefer uctanUca | her sahteye `ApiClient: jest.fn()` (ya da `caravan.service` sahtesi) — mekanik, 10 test dosyası |
| **D. "bugün dürüst boş kök" iddiaları** — kardeş dilim yolu açtı | 5 test | sezon ekranlar 3 (premium kapısı → `purchaseSubscriptions` artık A-16 · convergence → `orders` artık A-20) · paket ekran 1 ("Store bundles ›" → `packs` artık A-16 `SkMagazaVitrin {sekme: packs}`) · rehber ekranlar 1 (LFA hub → `streakHub` artık A-18) | beklenen davranış dilim sahibinin (A-13 notu: "o satırlar onların işi → orkestra o dilimlere söyler") |

**A için seçenekler (ilk raporda):** iOS'ta çekmece ONBOARDING 1.3 turuna gider; A-8 bu yolu uyanışa yalnız "Android'de o tur yok" diye bağlamıştı (A-8 › Yazılı sapmalar). A-23 o turu (iOS `Onboarding`) getirdi. Seçenekler: (1) tabanda `onboarding` yeniden `bos` → çekmece A-23 Onboarding'e (iOS paritesi; uyanış `SkUyanis` yığında kayıtlı kalır, girişi dev probe; sayaçlar 27/51'e döner, rehber testleri olduğu gibi yeşil) · (2) rehber `devralir: ['onboarding']` (aynı sonuç, taban A-8'de kalır; rehber "tabanda boş kök" testi güncellenir) · (3) A-8 kalır, rehber yolu bırakır (A-23 Onboarding çekmeceden erişilmez → eksiltme). Birleşim ajanı karar vermedi; karar aşağıda.

**Ölçülemedi:** emülatör karesi / M0 yan yana (SDK'da `cmdline-tools`/AVD yok; kabuk Google girişinin arkasında) · `gfxinfo` / 120 Hz.

**Not (A-13 sahibine):** `SkUyanis` yığın adı `SK_KABUK_ROTALARI`da değil → bir grup aynı adı alırsa `kayitDenetimi` görmez (bugün alan yok). `sk-sosyal` merge commit'i çakışmasız geçtiği için `Co-Authored-By` satırı taşımıyor.

### Onarım turu (orkestra kararları 10-01)

**KARAR (A) — orkestra 10-01, iOS paritesi:** tabanda `onboarding` yeniden gerekçeli `bos`; çekmece ONBOARDING → A-23 `SkRehberOnboarding` (iOS çekmecesinde ONBOARDING 1.3 turuna gider, uyanış çekmecede değil — iOS'ta da `yayinda=false`, yalnız DEBUG probe). Uyanış `SkUyanis` her dünya yığınında kayıtlı kalır; Android girişi iOS `-skBeat` gibi **dev probe**: dev menüsü "uyanış probe" vuruş seçince kabuk kurulurken süreç başına bir kez iter (`esik/probe.ts` › `uyanisProbuKabukta`, `SkNavigator` › `DunyaKoku`; yalnız `__DEV__`, release değişmedi). Önceden yalnız çekmece açıyordu, karar sonrası girişsiz kalmasın diye bu bağ yazıldı. Taban sayımı yine 27/51 `e216c5f`.

Değişen testler (her biri tek satır):
- `__tests__/sk-uyanis/probe.test.tsx` (yeni) — çekmece ONBOARDING → `SkRehberOnboarding`, taban `bos` · probe vuruşu seçiliyse `SkUyanis` itilir, seçilen vuruştan başlar, bir kez; mutasyon (itme yok · bir-kez kilidi yok) ikisi de 🔴 (A)
- `__tests__/sk-kabuk/yol.test.ts` — taban 28/50 → 27/51, birleşik 27+n/51−n, bindirme 28/50 (A)
- `src/sk/ekranlar/ayarlar/__tests__/cekmece.test.tsx` — A-9 terminal kökü yer tutucusu (B)
- `__tests__/sk-magaza/kayit-uctan-uca.test.tsx` — aynı (B)
- `__tests__/sk-rehber/kabuk.test.tsx` — aynı (B)
- `__tests__/sk-defterler/kayit.test.tsx` — aynı (B; C açılınca görüldü) + `ApiClient: jest.fn()` (C)
- `src/sk/ekranlar/sefer/__tests__/uctanUca.test.tsx` — aynı (B; C açılınca görüldü) + `ApiClient: jest.fn()` (C)
- `src/sk/ekranlar/lonca/__tests__/{orders,clash,rotalar}.test` · `src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx` · `__tests__/sk-salon/sozlesme.test.ts` · `__tests__/sk-defterler/{sicil,kanit,dolap}.test.tsx` — `apiClient` sahtesine `ApiClient: jest.fn()`, yalnız sınıf yüklenir, davranış yok (C; C toplam 10 dosya)
- `src/sk/ekranlar/sezon/__tests__/ekranlar.test.tsx` — premium kapısı → `SkMagazaVitrin {sekme: packs}`, "hazır değil" duyurusu yok · convergence → `SkOrderHub` · VIP üyelik → `SkMagazaVitrin {sekme: subscriptions}` (D)
- `src/sk/paket/__tests__/ekran.test.tsx` — "Store bundles ›" → `SkMagazaVitrin {sekme: packs}`, tek çağrı (D)
- `__tests__/sk-rehber/ekranlar.test.tsx` — LFA hub → `SkIlerlemeStreakHub` (D)
- `src/sk/ekranlar/ilerleme/__tests__/ekranlar.test.tsx` — ödüller sezon kapısı → `SkSezonHighwayPass` (D; bu dosyada C de var)
- `__tests__/sk-defterler/dolap.test.tsx` — kavşak → `SkSezonHighwayPass`, mühür → `SkOrderHub`, 3 çağrı (D; bu dosyada C de var)
Commit'ler: A `e216c5f` · B `af4c0a5` · C (+ iki B yer tutucusu) `28a552f` · D `577472f`.
Not: sezon'un "mağaza hazır değil" duyuru dalı artık yalnız `packs` grubu boşken çalışır; birleşik ağaçta bu dalı süren test yok.

**Son ölçüm (bu ağaç):** tsc **0** · jest `Tests: 9 skipped, 1851 passed, 1860 total` (`Test Suites: 1 skipped, 110 passed, 110 of 111 total`; iki ayrı koşu + nöbetin koşusu aynı) · ⚠ bir koşu (07:29) jest bitmeden **SIGSEGV (çıkış 139)**: V8 çöp toplayıcısında (`MarkCompactCollector` › `StackFrameIterator`, `~/Library/Logs/DiagnosticReports/node-2026-10-01-072933.ips`; node v24.14.0), test kırmızısı değil; aynı imza 09-25 ve 09-29'da da var · nöbet 🟢 **21** · 🔴 **0** · 🟠 1 eslint **64/226** (tavanda, değişmedi) · ⚪ 1 `yol_paritesi` (openapi.json yok) — çıkış 3 "YEŞİL DEĞİL (borç/ölçülemedi)", tabandaki iki kalem · `sk_kabuk_sozlesme` · `sk_ayarlar` 🟢 · ad taraması (nöbet + `b3894e1..HEAD` eklenen satırlar + commit kimliği/mesajları) **0** · Gradle bu turda koşulmadı (yalnız test + yol tablosu + `__DEV__` probe bağı; önceki `BUILD SUCCESSFUL` native ağaç aynı).

**CI** (run `36815635578`, `dc1098b`): 🔴 jest 1752/1860 · kırık 14 — **tabanla aynı**: `sk-birlesim2` b3894e1'in CI'ı da kırık 14 (`36805813652`). Yerel CI benzetimi (`git archive` + yanında `../Server`/`../IOS` yok) iki ağaçta da 14; küme farkı **0**: hepsi A-2'nin kardeş repo okuyan testleri (`araliklarAynasi` 4 · `cuzdanDurtusu` 3 · `mesajSeti` 6 · `grafikVarligi` 1), yerelde yeşil. Dilim nöbetleri CI'da ⚪ (kaynak repo yok), ad taraması ⚪ (`AD_TARAMASI` gizli değişkeni yok).

**İmleç:** `sk-birlesim3` itildi (`origin/sk-birlesim3`, SHA rapor/orkestra kartında). Sıradaki: Reader RN-1 (`sk-birlesim2` b3894e1) `sk`ye girince `sk` ← `sk-birlesim3` ff. Açık: emülatör karesi (AVD) · A-13 notu (`SkUyanis` adı `SK_KABUK_ROTALARI`da değil).

## 2026-10-01 · A-14 Sosyal — World Chat · Messages · DM (dal `sk-sosyal` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-sosyal`)

`worldChat` · `dmInbox` (+ argümanlı `directMessage`) Android'de gerçek ekran. Kaynak iOS `origin/sk` @ `4e6228de` `View/Main/Chat/**` + üç VM + iki servis; Server `origin/sk` @ `07838f36` `features/chat` + `wssOnline.ts` — ikisi de `git show` ile salt okundu. Sahiplik yalnız `src/sk/ekranlar/sosyal/**` · `__tests__/sk-sosyal/**` · `karne/sosyal/**`; `yol.ts`, `SkNavigator`, WS sağlayıcısı dokunulmadı.

| Ne | Dosya | Kanıt |
|---|---|---|
| Çekirdek (React'siz): zarf çözücüler, mükerrer, engellenenin satırları, DM anahtarı sunucudan + tam parça eşleme, gönderim defteri, cümleler, gelen kutusu kuralları | `cekirdek.ts` | `cekirdek.test` 17/17 |
| REST: `GET /chat/threads` · `POST /chat/read` · `POST /chat/blocks` · `POST /chat/reports` (literal yol; atış düşerse "olmadı") | `servis.ts` | repo REST nöbeti + `sozlesme.test` (AST taraması → Server rota tablosu) |
| WS: tek kanca iki hedef (dünya / `dmPeers`), her bağlanışta abonelik + geçmiş, çıkışta unsubscribe | `useSohbet.ts` | `ekranlar.test` 18/18 |
| Ekranlar + paylaşılan parçalar (A-9 FUN CHAT paneli aynı parçaları kullanır): moderasyon notu, mesaj satırı, yazma şeridi, rapor/engelle sayfası, dört parçalı boş durum | `DunyaSohbetiEkrani` · `DmGelenKutusuEkrani` · `DirektMesajEkrani` · `parcalar.tsx` | `ekranlar.test` |
| Gelen kutusu deposu (tek kopya; kabuk rozeti ileride `toplamOkunmamis` okur) | `gelenKutusu.ts` | `ekranlar.test` |
| Kayıt — A-13 kancası (`origin/sk-kayit` @ `989b420` birleştirildi): `rotalar: SkGrupRotalari`, ekranlar `SkSosyalWorldChat` · `SkSosyalDmInbox` · `SkSosyalDirectMessage` | `rotalar.ts` · `rotaAdlari.ts` | `rotalar.test` 5/5 (`kayitDenetimi` boş · iki yol gerçek ekrana gider) · `yol.test` tablodan **29 ekran / 49 boş kök** |
| Dil + sözleşme üreticisi: iOS Localizable (45 anahtar EN/TR) · iOS asset renkleri (`colorPrimary2` F7A600 · `colorError` FF3B30) · iOS kod tablosu · Server REST/WS/alanlar/19 hata kodu/`MAX_UZUNLUK` | `sozlesme/uret.js` → `dil/*.json` · `sozlesme/{ios-sosyal,server-sohbet}.json` · `sozlesme/nobet.sh` | `sozlesme.test` 15/15 (CANLI iOS + CANLI Server dahil) · nöbet 🟢 0 / dil bozulunca 🔴 1 / kaynaksız ⚪ 2 |

**Play UGC (App Store 1.2 eşi):** filtre sunucuda; RAPORLA + ENGELLE her mesajda dokununca, DM'de de; kural ekranda yazılı. Test: iki uç da çağrılıyor, iki tuş da çiziliyor.
**Mutasyon 14/14 🔴:** mükerrer koruması · engelde satır düşürme · defter kapısı · DM anahtar denetimi (ilk koşuda yeşil kaldı → `dm:o|baska` testi eklendi) · iOS `contains` eşlemesi · geçmiş isteği · ENGELLE tuşu · OFFLINE yerine boş liste · kendi mesaj onayı · hata kodu eşlemesi · moderasyon notu · rapor yolu · DM ham anahtar aboneliği · nöbette TR değeri. Hepsi geri alındı.

**Ağaç (A-13 birleşimi sonrası):** `tsc` **0** · jest **358/358** (33 dosya; sosyal 55) · eslint yeni dosyalarda **0** (repo 69/239 tavanda, değişmedi) · `tools/nobetler.sh` 🟢 8 · 🔴 0 · 🟠 1 (eslint borç) · ⚪ 2 (ad taraması kaynaksız · `yol_paritesi` openapi yok) · ad taraması elle **0**.
**Emülatör karesi: ÖLÇÜLEMEDİ** (AVD yok; SK kabuğu girişin arkasında, kimlik girilmez). Kod düzeyi eşlik: `karne/sosyal/TASARIM-TABLOSU.md` (20 satır). Klavye: `KeyboardAvoidingView padding` (edge-to-edge'de `adjustResize` çalışmaz) — cihazda **ölçülemedi**.

**iOS'tan bilerek farklı (karne F1–F8, iOS sahibine bulgu):** kendi mesajın onayda görünür (iOS'ta görünmüyor) · yeniden bağlanınca yeniden abone (iOS kopmadan sonra canlı mesaj almıyor) · DM taslağı onayda silinir · gelen kutusu okunamazsa OFFLINE, "henüz sohbet yok" değil · `chat:sendResult` yalnız gönderen yüzeye · DM kanalı tam parça eşleme · taslak sınırı UTF-16 (sunucu birimi) · tek REST ret dili.

**Açık (sahibiyle):**
- **A-13 bağlandı** (orkestra mesajı, sözleşme `kayit.ts`): `sk-kayit` bu dala birleşti; `worldChat` · `dmInbox` artık gerçek ekran. `sk-kayit` `sk-birlesim2`ye ayrıca girerse çakışma yalnız `DURUM.md`.
- **Push derin bağlantısı:** Server DM bildirimi `data.path = 'dm-inbox'` yolluyor; RN `usePushNotification.ts` yalnız `sales`i tanıyor → bildirime dokununca gelen kutusu açılmaz (sahip: push hook, `src/hook/**`).
- **Arkadaştan DM'e giriş:** iOS `Friends` satırından `pushDirectMessage`; RN `Profiles/Friends`te yok (sahip A-12/A-4; ekran `SOSYAL_ROTA.direktMesaj` + `{peerId, peerUsername}` ile hazır).
- **Üst çubuk DM rozeti:** `ustBarOzeti` DM sayısını okumuyor; okumak isterse `useGelenKutusu` tek kaynak (sahip A-10). Gelen kutusu canlı dinleyicisi bugün yalnız ekran açıkken bağlı (WS sağlayıcısı sahiplik dışı).
- **M0 ↔ iOS:** M0 `chat` sheet'i WORLD · PARTY · MESSAGES · CLASH rayı çiziyor; iOS ayrı ekranlar (party sohbetinin iOS ekranı yok) → iOS sahibinin.
- Nöbet kaydı: `tools/nobetler.sh`e tek satır `"src/sk/ekranlar/sosyal/sozlesme/nobet.sh"` (sahiplik dışı; orkestra).

## 2026-10-01 · A-15 ayarlar + istatistik (dal `sk-ayarlar` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-ayarlar`)

ANDROID-PARITE §1.3 #40–43 — dört boş kökün ekranı yazıldı: `src/sk/ekranlar/ayarlar/**` (NOTIFICATIONS · GRAPHICS · PASSWORD · STATS). Kaynaklar salt okundu: iOS `origin/sk` @ `4e6228de` (`Components/Settings/*`, `UserStats`, `EffectsSettings`, `PasswordPolicy`, `ZeroLaw`, `ConsentService`…), Server `sk` @ `07838f36`. Tema yalnız `useTema()`/`temaStili`; dil iOS `Localizable.strings`ten üretilir (`dil/uret.mjs`, 159 anahtar × 2). Kayıt: A-13 (`origin/sk-kayit` @ `989b420`) bu dala birleştirildi, `src/sk/ekranlar/ayarlar/rotalar.ts` A-13 sözleşmesiyle dolduruldu (`SkAyarlarBildirim` · `SkAyarlarGrafik` · `SkAyarlarSifre` · `SkAyarlarIstatistik`; `devralir` yok — dördü tabanda boş kökü). `yol.ts` · `SkNavigator.tsx` · `kayit.ts` · `yol.test.ts`e dokunulmadı; `kayitDenetimi` **0** ihlal; tablo 27/51 → **31/47**. Uçtan uca: gerçek `SkNavigator` → çekmece satırı → bu dilimin ekranı (boş kök değil) → geri, dört satırın dördü 🟢.

**Kanıt (A-13 birleşimi sonrası):** tsc **0** · eslint dilim **0** · jest dilim **75/75**, repo **378/378** · sözleşme: 6 REST ucu commit'li rota tablosunda + canlı Server kaynağında, Server enum/şema/regex/sarmal ve iOS ön ayar/konu/başlık/madalya değerleri kaynaktan ölçüldü · mutasyon **15/15** yakalandı · `tools/nobetler.sh` 🟢 8 · 🔴 0 · 🟠 1 (eslint tavanda, taban) · ⚪ 2 · ad taraması elle **0** · emülatör karesi **ölçülemedi** (AVD yok). Ayrıntı `karne/ayarlar/KARNE.md`.

**Bilerek farklı (dürüstlük):**
1. **Yerel hatırlatmalar** (22 sa streak · Daily Return) iOS'ta `UNUserNotificationCenter` zamanlayıcısı; RN'de yerel zamanlayıcı kütüphanesi yok → iki satır yerinde, **kilitli + NOT AVAILABLE** (iOS'ta var olan `sk.caravan.official.eksik`, yeni metin doğmadı). `/daily-return/*` bu yüzden çağrılmıyor.
2. **Grafik paneli:** değerlerin Android evi `efekt.ts` (iOS anahtarları `fx.*`); bugün **hiçbir RN katmanı bu ayarları okumuyor** (ölçüldü) → her kontrol kilitli + NOT AVAILABLE; bir katman `efektTuketicisiKaydet(kanal)` derse kendiliğinden açılır. Yenileme tavanı RN'den okunamaz → UNMEASURED.
3. Bildirim: "Saved" kayıt **başarılı olunca** (iOS isteği atarken) · çıkış yedeği yalnız yüklenmiş + değişmiş tercih (iOS okuma düşmüşken varsayılan kapalıları yazabiliyor) · tercih okunamazsa ana anahtar kilitli · ekranda olmayan **SIGNAL korunur** · primer/ayar cümlesindeki "iOS" → "Android" (3 anahtar, `dil/android.json`, test "iOS" demediğini kilitler).
4. Şifre: iOS da Server'a gitmez (Firebase yeniden doğrulama + `updatePassword`; sıfırlama `sendPasswordResetEmail`) → PARİTE #42'nin `/auth/*` sütunu klasör gürültüsü. Uyarılar kart (iOS `rdl_alert_guard`).

**Bulgular → sahibine:**
- **iOS (UserStats):** Server `/statistics/:uid/:title` gövdeyi **çıplak** döndürüyor (`res.json(result)`), iOS `StatisticsResponse { data }` bekliyor → iOS'ta bu ekran her açılışta çözme hatası vermeli (ölçülmedi, kaynak okundu). RN `apiClient` iki biçimi de açar.
- **iOS (bildirim):** kayıt `allowedTopics`ten SIGNAL'i düşürüyor; Server kampanya süzgeci `hasSome` → o kullanıcılar SIGNAL kampanyalarından düşer. · Hareket satırı `markCustom()` çağırıyor (yorum "preset'e dahil değil" diyor) — RN davranışı iOS'la aynı tuttu.
- **RN 1.3 (`hook/usePushNotification.ts`, A-4/1.3):** izin değişince `allowedTopics: ALL_TOPICS` (MARKETING dahil) yazıyor — iOS'un kapattığı "41 kullanıcıda seçilmemiş MARKETING" kusurunun Android ikizi; ayrıca oyuncunun konu seçimini ezer. Sahiplik dışı, dokunulmadı.
- **Orkestra:** `src/sk/ekranlar/ayarlar/nobet.sh` `tools/nobetler.sh`e kayıtlı değil (tek satır).
- **A-10 (çekmece):** iki satır aynı `testID`yi taşıyor: `sk-cekmece-NOTIFICATIONS` (SK fazlası = bildirim kutusu `notifications`; Ayarlar bölümü = `notificationsSettings`). Görünen ad iOS'la aynı; testID tekil değil (benim testim sonuncusunu seçiyor).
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
## 2026-10-01 · A-17 Defterler (dal `sk-defterler` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420`, worktree `RN-defterler`)

Altı boş kök gerçek ekrana açıldı; hepsi A-13 kancasıyla (`src/sk/ekranlar/defterler/rotalar.ts`, ortak dosyaya dokunulmadı). Kaynak iOS `origin/sk` @ `4e6228de` + Server `origin/sk` @ `07838f36`, ikisi de salt okundu (`git show`/`git archive` → scratchpad).

| SKYol | Ekran (rota) | iOS kaynağı | Server uçları |
|---|---|---|---|
| `honestPart` | THE PROVING (`SkDefterlerProving`) | `ProvingLedgerView` + `ProvingDususKopru` + `ReckoningCore` | `GET /refinement/proving` · `GET /active-intel?query=status==CLOSED&limit=50` |
| `dayLedger` | DAY LEDGER + içinde WHAT REMAINS (`SkDefterlerGunDefteri`) | `DayLedgerView/Reading/Kaynak` + `WhatRemains*` | `GET /season/home` · `GET /daily-challenge/status` · `GET /intel/progress` · `GET /ledger` · `POST /ledger/claim` |
| `recordHall` | RECORD HALL (`SkDefterlerKayitSalonu`) | `RecordHallView/Reading/Kaynak` | `GET /active-intel?…CLOSED&mode==MARKET&limit=20` · `GET /intel/progress` |
| `kazanimDolabi` | LOCKER (`SkDefterlerDolap`) | `KazanimDolabiView` + `Cekirdegi` | `GET /intel/progress` · `GET /season/home` · `GET /orders/standings` |
| `kazanimSicili` | PROOF SHELF (`SkDefterlerSicil`) | `KazanimSiciliView` + `Sicil/*` + `KazanimIzi` | `GET /users/:id/items` (sayfalı, ≤50 sayfa) |
| `kanitKozmetikleri` | PROOF SKINS (`SkDefterlerKanit`) | `KanitKozmetikleriView` + `Kanit/*` | `GET /users/:id/items` · `GET /statistics/:id/lfa` |

**Ortak katman** `src/sk/ekranlar/defterler/ortak/`: `DefterEkrani` (itilen ekran: geri + çekmece satırının adı) · `DefterKarti` (= `.cardStyle()`) · `YuzeyKarti` · `Varis` (kademe; azaltılmış harekette 0, `AccessibilityInfo` canlı) · `defterDeposu` (iOS VM `.shared` + 60 sn `okuIfStale`) · `oku()` zarfı (veri / HTTP hatası / fırlayan istek / biçimsiz yanıt dördü ayrı) · `kesinPara`/`kesinMiktar` (iOS `TrueScale`: dize üstünde, floor, `number` yok) · `dt/dtf` (iOS `String(format:)` konumlu belirteçler). Renk/ölçü yalnız `useTema()`.
**Dil:** `dil/{en,tr}.json` iOS'tan ÜRETİLİR (`sozlesme/dil-cikar.mjs`): 7 tablo (`Proving` `DayLedger` `RecordHall` `Locker` `Kanit` `Sicil` `WhatRemains`) + `Localizable`dan adıyla 8 anahtar (`sozlesme/localizable-anahtarlari.json`) = **280/280**, TR eksik 0.

| Kanıt | Sonuç |
|---|---|
| tsc | **0** |
| jest tam | **585/585** (37 dosya); `__tests__/sk-defterler` **282/282** (8 dosya), act uyarısı 0 |
| Uçtan uca kayıt (`kayit.test`) | gerçek `SkNavigator`: 6 yol `yolYurut` → ekran · 5 çekmece satırı → ekran → geri · `kayitDenetimi` [] |
| REST sözleşmesi | genel `rest-sozlesme` 5/5 (canlı Server dâhil) · `sozlesme.test` çağrı kümesi donuk (10 uç), kaynaktaki her literal anahtar tabloda, EN/TR belirteç eşliği |
| Nöbet `src/sk/ekranlar/defterler/sozlesme/nobet.sh` | 🟢 dil iOS ile birebir · 🟢 alan aynası **14 uç · 124 alan · 5 kademe** Server'da |
| Mutasyon | Proving 5/5 · nöbet 2/2 · kayıt+sözleşme 6/6 kırmızı → hepsi geri alındı |
| `tools/nobetler.sh` | 🟢 8 · 🟠 eslint 69/239 (tavanda; yeni dosyalar 0) · ⚪ 2 (ad listesi yerelde yok → elle tarama **0** · openapi.json yok) |

**iOS'tan bilinçli sapmalar (hepsi aynı kural: "boş" ile "okuyamadım" aynı şekle sahip olamaz):** iOS okunamayan kaynakta varsayılana düşer (Locker: bütün nöbet karoları KİLİTLİ · Record Hall: "0 OF 7" · Day Ledger: "boş" · Sicil/Kanit: boş raf). RN o kaynağın hata cümlesini basar, sayı uydurmaz. · Seri (`/intel/progress`) iOS'ta kabuğun üst çubuğundan gelir; RN SK kabuğunda okuyan yok → üç ekran kendisi okur (60 sn kapı). · Locker'da satın alınan karo `metin` renginde: tema `kervanAltini`yı taşımıyor (asla `brandGold`). · Sicil eşya görseli sunucunun `imageUrl`i (iOS yerel paket); Primal çerçeve statik (dönen gradyan yok). · Proof Skins tahtası LFA bağlamında açılamıyor (RN `Leaderboard` parametre almıyor).
**Ölçülemedi:** emülatör karesi ve M0 yan yana (SDK'da AVD yok) · 120 Hz / `gfxinfo` · Hermes'te `Intl.DateTimeFormat` ve uzun kesirli ISO saniyesi · TalkBack gerçek cihazda · canlı sunucu yanıtı (biçimler Server kaynağından).

**Açık notlar → sahipleri:**
- `GET /intel/progress` SALT OKUMA DEĞİL: kırılma bildirimini tek atışta tüketir (`brokenNoticeSeenAt`, `mission.progress.service.ts`). RN'de bildirimi çizen yüzey yok (Classic Signal ekranı da bugün okuyup göstermiyor). Ev: kabuğun üst çubuğu (`ustBarOzeti`, iOS `SKUstBar`) → A-10/A-12; o gelince üç defter oradan okur.
- `sk_defterler_sozlesme` nöbeti `tools/nobetler.sh`e kayıtlı DEĞİL (sahiplik dışı) → orkestra tek satır: `"src/sk/ekranlar/defterler/sozlesme/nobet.sh"`.
- Tema `kervanAltini` (iOS `Color.swift:136`, `FACC15`) → A-7 `KIMLIK_RENKLERI` + üretici listesi.
- iOS bulgusu (kod okumasıyla, cihazda koşulmadı): Server `statistics.controller.ts` `res.json(result)` zarfsız; iOS `StatisticsResponse { data }` bekler → iOS PROOF SKINS mühür rafı muhtemelen hep "DID NOT ANSWER". RN `apiClient` iki biçimi de açtığı için RN'de okunur.
- `ANDROID-PARITE.md` §1.3: #52 Sicil `/showcase` OKUMAZ (yalnız `/users/:id/items`) · #53 Proof Skins "yerel" değil (`/users/:id/items` + `/statistics/:id/lfa`).

**Sıradaki:** orkestra `sk-defterler`i birleşime alır (A-13 içeride; `DURUM.md` dışında çakışma beklenmez) · A-11'de 6 kare + M0 yan yana.

## 2026-10-01 · A-18 İlerleme — Streak Hub · Daily Challenge · Achievements · Rewards (dal `sk-ilerleme` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-ilerleme`)

Dört iOS ekranı (`origin/sk` @ `4e6228de`, salt okundu) SK kabuğu için `src/sk/ekranlar/ilerleme/**`e geldi. Kayıt A-13 kancasıyla: `origin/sk-kayit` @ `989b420` birleştirildi, yalnız `ilerleme/rotalar.ts` dolduruldu (`yol.ts` · `SkNavigator.tsx` · `kayit.ts` · `yol.test.ts` dokunulmadı). Dört yol tabanda boş kök → `devralir` yok; `kayitDenetimi` temiz; tablo artık **31 ekran / 47 boş kök**. Tema yalnız `useTema()`.

| Ne | Nerede | Kanıt |
|---|---|---|
| **Streak Hub** — LFA mod kartı + seçici · başlık + ⓘ eğitim sayfası (8 bölüm) · kahraman (DurustSeri, ZERO LAW, sıfırda rozet yok, yumuşak nabız) · THE ROAD kırılma kartı (düğmesiz) · gün sınırı (kadanslı geri sayım) · zincir/efor · drop merdiveni (taban oranlar TAM) · 7 rozet merdiveni · istatistik (TO RECORD kırıkta longest+1) · nasıl işler · oyna | `StreakHubEkrani.tsx` · `LfaModSecici.tsx` · `StreakEgitimSayfasi.tsx` | `ekranlar.test` 5 vaka |
| **Daily Challenge** — kahraman · modifier (çarpan ÇARPAN, ×1 rozet yok, hedef 0 satır yok, ham id yok) · ilerleme + CLAIM (hata düğmenin dibinde) · sayaç (SYNCING, kadans) · haftalık ray (yalnız `upcoming`) · kurallar · teklif varsa Pro'ya git + LFA bağlantısı, yoksa oyna · hata kartı + yeniden dene | `GunlukGorevEkrani.tsx` | 5 vaka |
| **Achievements** — 22 rozet (longestStreak · longestChainCount · APS AŞAĞI · cüzdan · envanterin TAMAMI) · kategori çipleri · %75+ yakın halkası · ilk-geçiş töreni (hesap kapsamlı işaret, sessiz taban) · **THE TALLY** şeridi (sessiz/döküm/bekleyen/çekim/dolap) | `BasarimlarEkrani.tsx` · `TallySeridi.tsx` · `basarimlar.ts` · `tally.ts` | 3 vaka + `veri.test` |
| **Rewards** — aktif kampanyalar (tutar kısaltılmaz) · boş durum kapısı SEASON'a göre (Highway Pass / LFA) | `OdullerEkrani.tsx` | 4 vaka |
| Ortak — dayanıklı çözümleyiciler · servis (9 uç, yollar literal) · paylaşılan durum (iOS VM'leri) · tören kuyruğu (3,5 sn · taş 5 sn; odaktaki ekranda) · glifler (kod, varlık değil) · HoloFrame · Starfield (iOS tohumu) | `tipler.ts` · `servis.ts` · `durum.ts` · `ortak.tsx` · `ikon.tsx` · `kurallar.ts` · `dil.ts` | `kurallar.test` · `veri.test` |
| Metin + rozet sanatı **iOS'un kendisi** — `Localizable.strings` + `Tally.strings`ten 264 anahtar (EN/TR); 7 `StreakBadgeT{n}` SVG'sinin içine gömülü 160×160 PNG baytları | `kaynak/cikar.mjs` → `dil/` · `varlik/` · `kaynak/kaynak.json` | `cikar.mjs --dogrula` 🟢 · `dil.test` 7/7 |
| Kayıt — A-13 biçimi `{ yollar, ekranlar }`; dört yol bugün boş kök, A-13 birleşince tek import | `rotalar.ts` | `ekranlar.test` 3 vaka (`kayitDenetimi` dahil) |

**Kanıt (bu ağaç, `add5174`):** `tsc` **0** · jest **378/378** (dilim 5 dosya **75**; dilim + `sk-ekranlar` + `sk-kabuk` 121/121) · eslint dilimde **0** (repo 🟠 69/239 tavanda, artmadı) · nöbet 🟢 8 · 🔴 0 · 🟠 1 · ⚪ 2 (ad listesi yok → elle tarama dal diff + mesajlar + ağaç **0**; openapi.json yok) · `cikar.mjs --dogrula` 🟢 (iOS `origin/sk` @ `4e6228de`).
**Sözleşme:** dilimin çağırdığı 9 uç kaynaktan (A-1 AST tarayıcısı) okunur, küme kilitli; 9'u da `server-rotalar.json` + **canlı** Server tablosunda; çözümleyicilerin okuduğu 72 alan Server `origin/sk` @ `07838f36` kaynağında (`git show`, çalışma ağacı okunmadı).
**Mutasyon 12/12 🔴:** APS yukarı yuvarlama · kırık eşiği 3 gün · bilinmeyende vaat · oran 2 basamak · Tally `at` zorunlu · kahraman ham sayaç · tören en düşük basamak · hatada boş durum iddiası · uç yolu bozuk · ×1 rozet · TR anahtarı silindi · kısmi veriyle taban — hepsi geri alındı.
**Kare: ÖLÇÜLEMEDİ** (emülatör/AVD yok — A-10/A-11 notu; kareler A-11'de toplu). M0 eşi de bu yüzden yan yana konmadı.

**Bulgular (sahibine):**
1. 🔴 **iOS · THE TALLY hiç dolmuyor olabilir** — iOS `TallyOlayi.at: String` ZORUNLU; Server `tally.service.ts › TallyOlayi` `{ family, subject, strokes }` gönderir, `at` YOK. Olayı olan her oyuncuda iOS `Decodable` düşer → şerit "THE COUNT DID NOT ANSWER". Kaynaktan ölçüldü (`sozlesme.test` bunu kilitler); iOS simülatöründe ölçülmedi. RN alanı isteğe bağlı okur. Sahip: iOS (I-?) ya da Server (alanı ekle).
2. 🟠 **iOS · Rewards okunamadı ≠ boş** — iOS hata anında da "No Active Rewards" boş durumunu + hata satırını birlikte çizer. RN'de hata varken boş durum iddiası çizilmez (bilinçli fark). Sahip: iOS.
3. 🟠 **iOS · başarım tabanı kısmi veriyle** — iOS `hasData` = ilerleme VEYA envanter; ilerleme gelmeden envanter varsa taban kısmi mühürlenir, sonra eski rozetler "yeni" kutlanabilir. RN tabanı ilerleme + envanterin TAMAMI + cüzdan hazırken kurar. Sahip: iOS.

**Android farkları (eksik değil, sahibi başka; kodda yazılı):** coachmark turu (TutorialCoordinator) RN'de yok → A-23 · global tören host'u yok → tören bu dilimin ekranlarında (THE ROAD ack'i YALNIZ gösterilince gider) · FIRST MARKS (RecordsLedger) → A-17 · kuşanılan doktrin (Ryu Etkisi, `identityAmbienceLine`) RN'de yok → iOS'un "kuşanma yok" dalı çizilir · "Take Today's Position" Pro dünyasını teklifin coin'iyle açar, ön-kurulu LongShort sayfası `ProScreen`de yok → A-12 · LFA Rank bağlamı (`.lfa`) RN `Leaderboard`a geçmiyor → A-12 · ses (SFX) yok, yalnız haptik → A-5 · `gameActionPerformed` yerine odakta okuma + çek-yenile · iOS'un HESAP kapsamlı cihaz işaretleri (`HesapKapsami`) RN'de uid önekiyle (`hk.<uid>.…`).
**Varlık:** 7 rozet PNG'si (128 KB) pakete girdi — yeni sanat değil, iOS SVG'lerinin içindeki görüntünün baytları; `--dogrula` her koşuda karşılaştırır.

**Sıradaki:** `sk-ilerleme` → `sk-birlesim2`/`sk` birleşimi (orkestra; DURUM.md çakışması beklenir, iki taraf korunur) · kareler A-11 · bulgu 1 iOS/Server sahibine.
## 2026-10-01 · A-19 Sezon + Etkinlik + VIP (dal `sk-sezon` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420`, worktree `RN-sezon`)

**İmleç:** A-19 kod + test + karne + kayıt tamam (A-13 bu dala birleştirildi; `rotalar.ts` dolduruldu). Dört ekran `src/sk/ekranlar/sezon/**`: Highway Pass · Live Events takvimi · Live Event detayı · VIP — iOS `origin/sk` @ `4e6228de` (`HighwayPassView` · `LiveEventCalendarView` · `LiveEventDetailView` · `VIPStatusView` + VM'ler) ve Server `origin/sk` @ `07838f36` (`/season/*` · `/events/*` · `/vip/status` · `/purchases` · WS `liveEvent:leaderboard`) **salt okunarak**. Ayrıntı, iOS'tan bilinçli farklar ve açık işler: `karne/sezon/KARNE.md`.

| Ne | Kanıt |
|---|---|
| Katı çözümleyici (`tipler.ts`; zorunlu alan yoksa veri uydurulmaz) · servis 8 çağrı · 30 sn bayatlık depoları · toplama/sessiz-200/ağ hatası dalları · ilk-görüş-sessiz kutlama kararları | `saf.test` 33/33 · `ekranlar.test` 28/28 |
| Sözleşme: Server alan kümeleri = RN tipleri (iki yön, 18 eş) · iOS 18 DTO ⊆ RN · yollar ⊆ Server rota tablosu · dil iOS ile birebir (145 anahtar) · kullanılan anahtar/ikon var · `rotalar.ts` yalnız 3 yol | `sozlesme.test` 45/45 · mutasyon (`doubleYield` silindi) 🔴2 → geri alındı |
| Etkinlik paketi: Play kimliği `/caravan/items/current`tan (`caravanItemId`), satın alma A-4 `useIAPController` (salt kullanıldı); çözülemezse ödeme başlamaz | `ekranlar.test` paket rafı |
| Yazı: serbest ağırlık ailenin kesimiyle (Inter'e `fontWeight` yok — A-7 bulgusu) | `ekranlar.test` SezonYazi 2/2 |
| Kayıt (A-13): `highwayPass` · `liveEvents` · `vip` → `SkSezonHighwayPass` · `SkSezonLiveEvents` · `SkSezonVip` + iç ekran `SkSezonLiveEventDetail`; birleşik tablo **30/48** | `kayitDenetimi` = [] · `yol.test` + `kayit.test` yeşil · mutasyon (`yollar` boş) 🔴3 → geri alındı |

**Ağaç:** `tsc` **0** · jest **409/409** (taban A-13 303 + dilim 106) · eslint dilimde 0/0 (repo 69/239 = taban tavanı) · nöbet 🟢 8 · 🔴 0 · 🟠 1 (eslint taban borcu) · ⚪ 2 (ad listesi · openapi.json) · dilim nöbeti `src/sk/ekranlar/sezon/nobet.sh` 🟢 · ad taraması (elle) **0** · Gradle koşulmadı (dilim başına yapılmaz).
**Emülatör karesi + 120 Hz: ÖLÇÜLEMEDİ** (AVD yok).

**Açık:** (1) `sk-kayit` `sk`ye girince bu dal ek iş istemez · (2) `tools/nobetler.sh`e `"src/sk/ekranlar/sezon/nobet.sh"` (orkestra) · (3) Server önerisi: `getEventDetail` paketlerine `googleProductId` · (4) iki `useIAP` dinleyicisi (paket rafı + Kervan) aynı alımı iki kez yollayabilir → tek dinleyici sahibi A-4/A-16 · (5) RN'de hesap bağlama akışı yok → misafir uyarısının LINK ACCOUNT düğmesi çizilmedi · (6) kutlama sahnesi/SFX, kuşanılan doktrin, eşya görselleri, paywall ölçümü RN'de yok → iOS'un "yoksa çizilmez" dalı / ekran içi duyuru.
## 2026-10-01 · A-20 Lonca + Clash (dal `sk-lonca` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-lonca`)

`orders` (Pro › ORDERS) ve `clash` (Pro › CLASH) + argümanlı `clashMatch` Android'de gerçek ekran. Kaynaklar **salt okundu**: iOS `origin/sk` @ `4e6228de` (`OrderHubView` 1.649 · `Clash/{ClashLobby,ClashMatch}View` · `ClashViewModel` · `ClashService` · `OrdersService`/`OrdersViewModel` · `SaluteStore`) ve Server `origin/sk` @ `07838f36` (`features/clash/*` · `features/orders/*` · `sockets/wssOnline.ts`) `git archive` → scratchpad. Sahiplik yalnız `src/sk/ekranlar/lonca/**`; ortak dosyaya (yol.ts · SkNavigator · yol.test · mesajSeti) dokunulmadı.

| Ne | Kanıt |
|---|---|
| **Servis** `servis/{clash,orders,istek,tipler}.ts`: 13 uç = iOS'un çağırdığı küme (iOS'ta olmayan `POST /clashes` · `/:id/accept` yazılmadı). Hata = sunucunun `message`/`code`u (iOS `APIError` gibi) | `sozlesme.test` REST kümesi birebir + her uç `server-rotalar.json`da · global REST nöbeti dilimi kendiliğinden tarar |
| **Clash** lobi (kuyruk · açık maçlar · sıralama) + maç tahtası (3 alan · el · teslim · yükselt · çekil · sonuç). Kural istemcide yok; yalnız niyet (`{moves}`) gider. `clash:changed` A-2 sağlayıcısından (`useWebSocket().subscribeMessages`), dürtü yalnız sorgu bayatlatır; `matched` → maça geçer. **Yoklama yok** (react-query'nin 3 dk varsayılanı bu sorgularda kapalı); kuyruktayken 10 sn yedek | `clash.test` 19/19 |
| **Order Hub**: hero (iOS tohumuyla birebir yıldız alanı) · THE RETURN (yerel anlık görüntü, iOS anahtar adları) · Crest salonu (ember tek atış) · aciliyet (yalnız gerçek kapanış + ≤%15 yarış) · Convergence + yükümlülük satırı · katkın · Vanguard (+komşu) · canlı akış + SALUTE (sayı sunucudan, kota sebebi) · katılma vaadi (→ LFA) · mühürlü hâl · zafer töreni (haftada bir, `orderWinCelebrated`) | `orders.test` 18/18 · `hesap.test` 24/24 (ZeroLaw · kısa sayı · ledger · yıldız tohumu bağımsız Python'la çapraz) |
| **Sözleşme** `sozlesme/cikar.mjs` (iOS + Server → `dil/{en,tr}.json` 108 anahtar · `renkler.json` kimlik/asset sabitleri · `server-sekil.json` 26 alan listesi) + `nobet.sh` | nöbet 🟢 hem `origin/sk` arşivine hem `../IOS`·`../Server` (`sk`) çalışma kopyasına · tip↔liste bağı derleme anında (`TIP_LISTE_BAGI`) · `sozlesme.test` 34/34 |
| **Tema** `useTema()`/`temaStili()`; iOS'ta da temasız olan renkler (doktrin aksanı, `colorPrimary2`, `colorError`, `zeminBosluk`/`deepNavy`) iOS'tan üretilen JSON'dan | — |
| **Kayıt** A-13 kancası (`origin/sk-kayit` @ `989b420` birleştirildi): `rotalar.ts` = `SkGrupRotalari` (`SkOrderHub` · `SkClashLobi` · `SkClashMaci`), `component` getter (döngüsel import, A-24 ölçümü) | `rotalar.test` 4/4: `kayitDenetimi` boş · `orders`/`clash` tabanda boş kök, birleşik tabloda bu grubun rotası · ekranlar `SkNavigator` yığınında gerçekten kayıtlı · ekran modülü kayıttan önce yüklenince de `component` tanımlı |
| **Mutasyon** 18 kod mutasyonu (yoklama · `?? 0` · "0s·±0" · çekilme=stake · SEALED=OPEN · dürtü · matched · nüfus ≥1 · iyimser +1 · kendi anına düğme · kota yutma · zafer her açılışta · hero sayısı · yarış eşiği · yuvarlama · tohum · tip alanı · iOS dışı uç) + 2 JSON mutasyonu + 2 kayıt mutasyonu (statik `component` · başka yolu `devralir`sız ezme) | **22/22 kırmızı**, geri alındı |

**Ağaç (A-13 `989b420` birleştirildikten sonra):** `tsc` **0** · jest **402/402** (bu dilim 99, 5 dosya; birleşimden önce 393/393) · nöbet 🟢 8 · 🔴 0 · 🟠 1 (eslint 69/239, tavanda — dilimin dosyaları **0**; ilk koşuda 43 inline-stil/bitwise uyarısı tavanı aşmıştı, StyleSheet'e taşındı) · ⚪ 2 (ad listesi · openapi.json yok) · `sk_lonca_sozlesme` 🟢 · ad taraması (elle, ağaç + diff + commit mesajları) **0**. Mutasyon stil düzeltmesinden sonra yeniden koşuldu: 18/18 yine kırmızı.

**Bulgular → iOS sahibine (kod okumasıyla ölçüldü, Android sunucuya uydu):**
1. **iOS "YOUR MATCHES" hiç görünmez:** `ClashService.list` `GET /clashes`i `[ClashView]` diye çözer; Server `listClashes` yalnız `{id,status,turn,raises,playerAId,playerBId}` döner → çözme düşer, `sessizHata` yutar. Android listeyi sunucu şeklinden çizer, "YOUR MOVE"u maç görünümünden okur.
2. **Kapanış aciliyeti kartı iOS'ta hep karanlık:** iOS `settlementAt` okur, Server `OrderStandings` göndermez. Android de aynı (alan gelirse açılır); testi ayrışmayı haber verir. Karar: Server alanı ekler mi, iOS kartı mı söker — Server/iOS sahibi.
3. **iOS ZeroLaw kırığı:** `ClashMatchView.satir` gücü `?? 0` yazar (aynı dosyanın kart rozeti bunu yasaklıyor). Android "—".
4. **iOS kuyruk yedeği** yalnız "kuyruğa gir"de kurulur; ekran kuyruktayken yeniden açılırsa eşleşme tetiklenmez. Android yedeği sunucunun `inQueue`suna bağlar.
5. iOS lobi hatası herhangi bir başarılı okumayla silinir (yarış); Android kendi kaynağıyla.

**Açık (ölçülemedi / eksik):**
- **Kare ölçülemedi** — emülatör yok (A-11'de toplu); iOS karesi `karne/probe/{orderhub,clash}.png` var, Android karşılığı yok.
- **Ses yok:** RN'de ses katmanı yok → eşleşme `win` sesi ve hero doktrin leitmotif'i Android'de yalnız haptik (A-5 ses kararı).
- Zafer töreni iOS'ta global başarı katmanında ve hub dışından da tetiklenir; RN'de o katman yok → hub içinde.
- Giyilen kimlik ambiyansı (`identityAmbienceLine`) RN'de yok → iOS'un `worn == nil` dalı çizilir.
- `cardStyle` dövülmüş bizote gradyanı ve aksan parıltı gölgesi düz çizgi/gölgesiz (görsel fark, kare gelince bakılır).
- `tools/nobetler.sh`e `src/sk/ekranlar/lonca/sozlesme/nobet.sh` satırı orkestranın (RN-2 birleşiminde; sahiplik dışı).
- `node_modules` yük nedeniyle `RN-birlesim2`den symlink (aynı commit, aynı lockfile; git'e girmez).
## 2026-10-01 · A-21 oyun salonu + kimlik (dal `sk-salon` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420`, worktree `RN-salon`)

iOS `origin/sk` @ `4e6228de` (salt okundu: `GamesHubView` · `FightArena/{DojoGate,FightBout,FightStance,FightCeremonyGate,StanceChamber}` · `DojoHomeView` + `WornStateRail` · `IdentityLadderRail` · `IdentityAppearanceSlot` · `RitualSigil` · `IdentityTitleNameplate` · `ShowcaseManagement` + VM/servisler) ve Server `origin/sk` @ `07838f36` (`fightarena/*` · `showcase/*` · `cosmetic-purchase.service` · `tme` · `feature-flag.service`) → `src/sk/ekranlar/salon/**`. Kayıt A-13 kancasıyla (`rotalar.ts` yer tutucusu dolduruldu); ortak dosyaya dokunulmadı.

| Yol | Önce (RN) | Şimdi | Ekran |
|---|---|---|---|
| `games` | boş kök | `SkSalonOyunlar` | GAME MODULES: DŌJŌ (sunucu `available`) · CLASH (`CLASH_ENABLED`) · MERGEFALL dövülüyor / **BTC FALL** (`SK_BTC_FALL_ENABLED`, iOS I5-e'deki gibi aynı yerde) · MINERIFT (`PHOTON_ENABLED`, kapalıysa dövülüyor) · M4: **LSA · LASER** (`SK_LFK_ENABLED`) · **MERGE FALL** (`SK_MERGE_FALL_ENABLED`) · **ARENA** (`SK_ARENA_ENABLED` → `arenaDuel`). Bayrak kapalı kart çizilmez; açık kart `yolYurut` — Android'de ekranı yoksa dürüst boş köke (LIVE çipi yalnız gerçek ekran varken) |
| `fightArena` | `LockScreen` (1.3 kilitli modül) | `SkSalonDojoKapisi` (`devralir`) | Dōjō kapısı: duruş şeridi · günlük slotlar · kata merdiveni (kilit sunucudan) · ödül tablosu (kuşaklar sunucunun anahtarlarından; `?? 0` yok) · bout tam ekran `Modal`. Classic kabukta LockScreen aynen |
| — (kapının içi) | yok | `DovusSahnesi` | Bout: kare saati UI iş parçacığında (`useFrameCallback`), şerit/nefes/atılım/eğilme/yargı sönüşü `useAnimatedStyle`; girdi touch-down (gesture-handler, çoklu dokunuş) + erişilebilirlik dokunuşu; yerel hakem sunucu `kata.sim` pencereleri; bant süre sonunda `/run/finish`; tören MERDİVEN YASASI (`torenTusu`) · SIGNAL LOST + yeniden gönder |
| `dojoHome` | boş kök | `SkSalonDojoEvi` | Dōjō odası: nötr oda (B0 normu) / kuşanmış oda (doktrin · 5 parça yayı · n/5 · envanter köprüsü) · kuşanma rayı (rütbe: kilitli/açık/kanıtlı/usta, ustalık zinciri) · üç hat + merdiven basamakları · TRUE MIND mührü (`/tme/home`; kapalı/0 ise doğmaz, günde bir tören) |
| `stanceChamber` | boş kök | `SkSalonDurusOdasi` | 4 duruş; kilit sahiplikten (satın alma yolu yok); kuşanma `fightArenaStance` (iOS anahtar adı) |
| `showcaseManagement` | boş kök | `SkSalonVitrin` | Tavan yalnız `/users/me/cosmetics`ten; seçim tavanda kilitlenir ve sebebini yazar; gövde `{ itemIds }`; slot alımı onay freni (ne değişir · bedel · sonra kalan) + bakiye/eksik + makbuz |

**Sayı:** taban 27/51 → salon bindirilince **31/47** (fightArena zaten ekrandı). `kayitDenetimi(skGruplari(), YOL_TABANI)` = **[]**.
**Metin:** 97 anahtar × EN/TR iOS `Localizable.strings`ten üretildi (`salon/dil/uret.mjs`, `git show origin/sk:…`, iOS ağacına yazılmaz); kaynakta olup iOS'ta olmayan anahtar 🔴.
**Sözleşme aynası:** `salon/sozlesme/uret.mjs` → `ayna.json` (Server: yargı pencereleri 150/60, bant kuyruğu 2000, `FIGHTARENA_ENABLED`, 7 bayrağın kayıtta varlığı, 6 yanıt arayüzünün alanları, istek gövdeleri `kataId`/`runId,tape`/`itemIds`, makbuz alanları, vitrin tabanı 3 · iOS: kimlik kodları/unvan/doktrin/renk, duruş metinleri, eşikler 3/25, AsyncStorage anahtar adları, ZERO LAW glifleri, nötr renkler).

**Kanıt (bu ağaç):** `tsc` **0** · eslint salon + testler **0** (repo 🟠 69/239 tavanda, değişmedi) · jest **350/350** (salon **47**: mantık 21 · sözleşme 12 [canlı Server + iOS dahil] · ekranlar 14; iki ardışık koşu yeşil) · REST sözleşme nöbeti: salonun **9/9** çağrısı Server rotasına eşleşti (snapshot + canlı) · nöbet: 🟢 8 (gizli · cdn · simulated · i18n · kabuk · tema · tsc · jest) · 🟠 1 eslint borç · ⚪ 1 `yol_paritesi` (openapi yok) · ad taraması `AD_TARAMASI` ortam değişkeniyle **0** (depoya ad yazılmadı; nöbet listesiz koşuda ⚪).
**Mutasyon (12/12 kırmızı, geri alındı):** pencere 150→151 · yenilgi kapı açar · kuşak tablosu sıfır uydurur · vitrin gövdesi `items` · ARENA bayraksız · slot onaysız · tavan sabit 3 · unvan kayması · devralmasız fightArena · geri sayımda bant · tükenmiş parça sayılır · okunamadı sessiz.

**Ölçülemedi:** emülatör karesi (SDK'da AVD yok; kabuk Google girişinin arkasında) · bout 120 Hz perf (`gfxinfo`, gerçek cihaz yok) · Gradle bu dilimde koşulmadı (ANDROID-PARITE §3: yalnız birleşimde, tek oturum) · RadialGradient zemin ışığının görünüşü.
**Bilinçli farklar (iOS → Android):** `DoctrineAtmosphere`/`FocusChamberEnvironment` canlı zeminleri yerine statik aksan ışığı · kimlik parçalarının piksel sanatı (iOS `ItemIcon(itemCode)`) Android'de yok → sunucu `imageUrl`, yoksa silüet · `TierFrameView` çerçevesi yok · SFX ve analytics olayları (`fightarena_*`, `worn_state_pick`) yok · mühür töreni çentik çentik değil tek solma · vitrin "SHOWCASE SET" iOS'taki küresel pop değil satır içi · iOS ev okunamayınca sessiz iskelette kalır, Android OFFLINE yazar (dürüstlük kuralı) · eşyalar tek sayfa (100) değil imleç bitene dek okunur (kimlik sayımı eksik sayfayla yanlış olurdu).
**Yan bulgu (sahibi Classic `src/screens/ActivityScreen`, dokunulmadı):** `services/showcase.service.ts` `POST /showcase` gövdesini `{ items }` gönderiyor; Server şeması `{ itemIds }` + `.strict()` → **400**. Ayrıca yanıtı dizi sanıyor (Server `{ badge, items }` döner). A-12'ye.
**Sıradaki:** orkestra `sk-salon`u birleşime alır (A-13 `sk-kayit` önce) · kareler A-11'de toplu · iOS GamesHub'a M4 kartları gelince (I5-a/d/e) kart sırası/adı iOS'la yeniden hizalanır.
## 2026-10-01 · A-22 Sefer + Hunt (dal `sk-sefer` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420`, worktree `RN-sefer`)

Pro › SEFER ve Pro › HUNT Android'de artık **gerçek ekran** (boş kök değil). Kaynaklar salt okundu (`git show`): iOS `origin/sk` @ `4e6228de` `Components/{Sefer,Hunt}` + VM + Service + çekirdekler · Server `origin/sk` @ `07838f36` `features/{sefer,hunt}`. Sahiplik yalnız `src/sk/ekranlar/sefer/**`; ortak dosyaya yazılmadı (kayıt A-13 kancasıyla).

| Parça | Ne |
|---|---|
| `servis.ts` | 6 uç: `GET /sefer/durum` · `POST /sefer/{gonder,topla}` · `GET /hunt/durum` · `POST /hunt/bildir` · `DELETE /hunt/:slot`; hata üç tür (ağ · sunucu · çözüm) |
| `tipler.ts` | iOS `Decodable` gibi **kapalı düşen** çözücü (eksik/yanlış alan → hata, sıfırla doldurma yok); tel `saat` → `saatSayisi` |
| `cekirdek.ts` | iOS `SeferCekirdegi` + `AvDefteriCekirdegi` + görünüm kuralları: kırılım doğrulama, `×1.70` çarpan metni, mutlak dönüş saati, `EARNED_` kapısı, Hunt slot satırları / hak hâli / ilk boş slot, eşik aynası 316 · 25 |
| `durum.ts` | iOS VM'lerinin zustand karşılığı: 60 sn penceresi · çift dokunuş kapısı · iyimser yazım yok · her yazımdan sonra sunucudan okuma · `tekrar` toplamada tören yok |
| `SeferEkrani` · `HuntEkrani` · `bilesen` | iOS blok sırası birebir; tema **yalnız `useTema()`**; altın yalnız PROVEN mührü + ulaşılmış basamak |
| `dil/` | iOS `Sefer.strings` + `Hunt.strings` → EN/TR 98 anahtar (`cikar.mjs`, `--dogrula`) |
| `rotalar.ts` | A-13 sözleşmesi: `sefer` → `SkSefer`, `hunt` → `SkHunt` (itilen) |
| `nobet.sh` | `sk_sefer`: dil birebir · Server/iOS okunur · zamanlayıcı 0 · `brandGold` yalnız mühürde · literal renk 0 · satış ucu 0 |

**Kanıt:** tsc **0** · dilim jest **67/67** (7 dosya: çekirdek 16 · tel 6 · depo 10 · ekran 18 · sözleşme 11 · kayıt 4 · uçtan uca 2) · tam jest **370/370** · nöbet 🟢 8 · 🔴 0 · 🟠 1 (eslint 69/239 tavanda; dilim dosyaları 0) · ⚪ 2 (ad listesi · openapi.json) · `sk_sefer` 🟢 · ad taraması (elle) **0**.
**Sözleşme (canlı kaynak):** controller'ın okuduğu gövde alanları = RN'nin gönderdiği · Server arayüz alanları = örnek girdi, çözücünün istediği her alan Server'da var · katalog değerleri · kırılım formülü · `kazanilmisMi` · `STREAK_LEVEL_2`/`REWARD_TABLE` · iOS `let` adları + `CodingKeys` · EN yedekleri = `en.json` · `rest-sozlesme` 6 çağrıyı tabloda buldu.
**Uçtan uca:** gerçek `SkNavigator` → Pro → SEFER/HUNT çipi → dilim ekranı → geri.
**Mutasyon 16/16 kırmızı** (hepsi geri alındı): bölen 10⁶→100 · kapalı slotta rozet · tel adı · gövde adı · `tekrar` töreni · hesap değişimi · iOS `%0` · yönerge her slotta · altın para çipinde (test + nöbet) · dil kayması · zamanlayıcı · literal renk · eşik 316→315 · eksik alanı sıfırla doldurma · grup kaydı boşaltma.
**Kare: ÖLÇÜLEMEDİ** — SDK'da `cmdline-tools`/AVD yok, SK kabuğu Google girişinin arkasında. M0'da `sefer` sayfası var; Android karesi olmadan yan yana kıyas yapılamadı → A-11. Gradle dilim başına koşulmadı (PARITE §3).

**iOS'tan bilinçli farklar:**
1. **Kırılım SERİ/SIRALAMA:** iOS `SeferView` `"%\(k.seriYuz / 10_000)"` yazıyor; çarpan yüz tabanlı (≤ 300) → iOS ekranı her zaman **`%0`** basıyor. RN iOS çekirdeğinin `SeferCarpanMetni.carpan` (`×1.70`) ve `SeferKirilimDogrulama.tutarliMi` kuralını uygular (çekirdek yazıyor, görünüm bağlamamış). → **iOS sahibine bulgu.**
2. **Dönüş saati:** iOS görünümü yalnız saat; çekirdek `SeferDonusSaati.etiket` başka günde tarih ekler (12 sa pencere ertesi güne taşar) → RN çekirdeği uygular.
3. Hesap değişince 60 sn penceresi beklenmez (iOS tekil VM bekliyor).
4. Ses (`SFXManager .select`) yok — RN SK'de ses katmanı yok (A-5); haptik var. Kart bizotesi (iOS `cardStyle` gradyan çizgisi) yok — A-7 `t.rol.kart`.
5. Ret sebebi: iOS 422'yi `errors.http.unknown`a, RN `toAppError` `errors.auth.unknown`a düşürür; iki platformda da sunucunun cümlesi ("Not back yet") tablo konuştuğu için görünmez. `SEFER_*`/`HUNT_*` kodlarının tablo karşılığı yok → Server + iOS + RN ortak bulgu.

**Açık notlar:** iOS'ta `SeferViewModel.gonder`i çağıran yüzey **yok** (grep 0) → RN'de servis + depo hazır, ekran çağırmaz (parite). · Hunt `bildir` iOS'ta Inventory + `BuyItemSheet`ten çağrılır → `useHuntDurumu().bildir()` hazır; çağırmak A-12 (Inventory) / A-16 (mağaza) sahibinin. · `sonDonen` (tören tetiği) iOS'ta da okuyan yok. · `nobet.sh` `tools/nobetler.sh`e kayıtlı DEĞİL (sahiplik dışı) → orkestra tek satır: `"src/sk/ekranlar/sefer/nobet.sh"`. · Rota adları `SkSefer`/`SkHunt` (A-13'ün `Sk<Grup><Ekran>` önerisi zorunlu değil; `kayitDenetimi` temiz). · `node_modules` aynı commit'teki `RN-birlesim2`den APFS klonu (lock aynı).

**KAPANDI (orkestra 2026-10-01):** `origin/sk-sefer` @ `def6ed2` alındı. Birleşim sırası `sk-kayit` → dilimler → **RN-2 birleşim dalı** (RN-1 `sk-birlesim2` @ `b3894e1` Reader onayında, ona eklenmez). `tools/nobetler.sh` satırını (`src/sk/ekranlar/sefer/nobet.sh`) RN-2 birleşiminde orkestra ekler. Ad `SkSefer`/`SkHunt` kabul edildi. iOS `SeferView` `%0` bulgusu orkestra kartına işlendi.
**Sıradaki (bu dilimin değil):** RN-2 birleşimi (orkestra) · A-11'de emülatör karesi + M0 `sefer` kıyası.
## 2026-10-01 · A-23 Rehber (dal `sk-rehber` ← `origin/sk-birlesim2` @ `b3894e1` + `origin/sk-kayit` @ `989b420` birleşimi, worktree `RN-rehber`)

İki boş kök gerçek ekran oldu: **tutorials** (Train › Lessons · Pro › TUTORIALS) → `SkRehberHub` · **onboarding** (çekmece ONBOARDING) → `SkRehberOnboarding`. Kayıt A-13 kancasıyla (`src/sk/ekranlar/rehber/rotalar.ts`, A-13'ün doğurduğu dosya dolduruldu) → tablo **27/51 → 29/49**. Ortak dosyaya yazılmadı. Kaynak iOS `sk` @ `4e6228de` (salt okundu, `git archive` → scratchpad).

| Parça | iOS kaynağı | RN (`src/sk/ekranlar/rehber/`) |
|---|---|---|
| Rehber merkezi + LFA mod kartı | `TutorialHubView` · `LFAPairSelectCard` (`LFAModeStickyHeader`/`SelectSheet`/`Router`) | `RehberHub.tsx` · `LfaModBasligi.tsx` (6 mod → `yolYurut`) |
| Beş rehber (sayfa = `Modal`) | `LFATutorialView` (Game/) · `StreakTutorialSheet` (Streak/) · `ForgeTutorialView` · `TierSystemTutorialView` · `SubscriptionTutorialView` | `LfaRehberi.tsx` (4 sayfa karosu, 0,3 sn sonra yol · Combo Merdiveni 10 basamak · 9 bölüm) · `SeriRehberi` · `ForgeRehberi` · `KademeRehberi` · `AbonelikRehberi` |
| Onboarding | `Onboarding` (5 sayfa, Yemin töreni) | `Onboarding.tsx` + `huni.ts` |
| İçerik + dil | yerel içerik · `Localizable.strings` | `icerik.ts` (bildirimsel tablo) · `dil/uret.mjs` → `dil/{en,tr}.json` **314 anahtar** + `dil/ios-ekranlar.json` (8 ekranın anahtar kümesi iOS dosyalarından ÇIKARILDI) · `dil/nobet.sh` |
| Ortak | `Color.swift` · SF Symbols | `renk.ts` (temalı 6 + sabit kanon) · `ikon.tsx` (54 ikon: 49 yol + 5 delikli metin; yeni varlık yok) · `bilesenler.tsx` (tema `useTema()`) |

**Kanıt:** tsc **0** · jest **337/337** (taban sk-kayit 303 + 34 yeni: içerik 7 · dil 3 · huni 12 · ekranlar 10 · kabuk 2) · `sk_rehber_dil` 🟢 (iOS `../IOS` = `sk` @ `4e6228de`; kaynak yoksa ⚪ 2 denendi) · nöbet 🟢 8 · 🔴 0 · 🟠 1 (eslint **69/239 değişmedi**; yeni dosyalarda 0 — 113 satır içi stil `StyleSheet`e taşındı) · ⚪ 2 (ad listesi · openapi.json) · ad taraması elle (diff + commit) **0**.
Ölçülenler: 8 ekranın anahtar kümesi iOS'la birebir · Hub 5 rehberi açar/kapatır, Tier'de ölü "Forge'u aç" yok (iOS `onOpenForge: nil`) · LFA modları: core/laser/equipment/rank gerçek rota, hub → dürüst boş kök (streakHub), information gezinmez · karo 299 ms'de gitmez, 300'de gider · antrenman yalnız kapatır · Onboarding sayfa başına bir `onboarding_page_view`, Atla `skip`, son sayfa `finish` + geri · dokuz temanın hepsinde çizim, zemin = temanın `derinlik`i · TR metin + `.bolum` yerele duyarlı büyük harf (İ) · gerçek `SkNavigator`: Lessons › TUTORIALS ve çekmece ONBOARDING boş kök yerine ekrana.
**Mutasyon 18/18 kırmızı** (hepsi geri alındı): en.json değeri · iOS Hub'a yeni anahtar (nöbet) · Forge satırı silindi · combo eşiği 100→101 · ikon silindi · Authorization başlığı · 429 düşürüldü · userId alanı · Hub Tier'e forge düğmesi · karo gecikmesi 0 · Information kendine gider · sayfa dedupe tek anahtar · Atla `finish` sayar · atmosfer sabit renk · TR İ büyütmesi · zirvesiz basamak işaretli · kayıt boşaltıldı (×2 test).
**Gradle:** koşulmadı (PARİTE §3: dilim başına derleme yok, yalnız birleşimde). **Emülatör karesi: ÖLÇÜLEMEDİ** (AVD yok) → M0 taslağıyla kare karşılaştırması da ölçülemedi.

**Bulgular (raporlanan, düzeltilen):**
1. **Huni ucu `/analytics/events` DEĞİL, `/logs/error`.** PARİTE §1.3 #70 betik ölçümü yanlış: iOS Onboarding `FunnelTelemetry` çağırır, o hat `/logs/error`a gider (public, token yok). RN'de huni hattı yoktu → `huni.ts` yalnız bu iki olayı iOS sözleşmesiyle taşır: Authorization YOK, `X-Install-Id` VAR, zarf `ui-log.schema.ts` `.strict()` alanlarıyla, kuyruk AsyncStorage (tavan 60), 4xx düşer / 5xx·429·ağ·adres-yok kalır, kurulum kimliği `chw.installId` (iOS adı; genel Android huni hattı doğunca devir kimlik bölmez).
2. **iOS kapsamı PARİTE'nin saydığından büyük:** "Tutorials 1.002" Hub'ın açtığı LFA (500) ve Streak (248) rehberlerini ve LFA mod kartını (338) içermiyordu; eksiltme yasağı gereği hepsi taşındı (iOS ≈ 2.290 satır).

**Bilinen farklar (sahipli):** RN'de kimlik kuşanma hattı yok → atmosfer her zaman iOS'un kuşanmasız hâli (`derinlik`), Hub başlığı kimlik kapsülü çizilmez → kimlik hattı sahibi · RN LFA'sında `lfaPeakCombo` yazarı yok → Combo Merdiveni işaretsiz (iOS peak 0 hâli; `zirveKombo` prop'u hazır) → A-12 · LFA Rank → RN `Leaderboard` LFA bağlamını taşımıyor (`Leaderboard: undefined`) → A-12 · iOS SFX (`step`/`login`/`select`) RN'de yok → yalnız haptik eşi · Hub iOS'ta dünya İÇİNDE açılır, RN'de itilir (A-13 notu) → A-12 · ikonlar SF Symbol değil, elle SVG (aynı anlam) · logo RN'deki 250 px `cryptohighway.png` (iOS 512 px, aynı çizim; yeni varlık eklenmez) · iOS sayfa tutamağı (drag indicator) çizilmez; Streak sayfası iOS gibi kapat tuşsuz, Android geri hareketi kapatır · huni zarfında iOS `mem_free`/`mem_used` yok.
**Orkestraya (sahiplik dışı, tek satır):** `tools/nobetler.sh` › `NOBETLER`e `"src/sk/ekranlar/rehber/dil/nobet.sh"` · PARİTE §1.3 #70 Server ucu → `/logs/error`.
## 2026-10-01 · A-24 SK Packs (`sk-paket` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-paket`)

iOS `origin/sk` @ `4e6228de` `SK/Paket/**` (6 dosya, 1.306 satır) ve Server `sk` @ `07838f36` `/sk/packs*` salt okundu (`git archive` → scratchpad). Sahiplik `src/sk/paket/**`.

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | Çekirdek: `sozlesme.ts` (uçlar · çalışma anı çözücüleri · birim · oran biçimi · hata sınıflaması) · `servis.ts` (zustand, enjekte istemci, idempotent `openingId`) · dil aynası `araclar/ayna.mjs` → `dil/{en,tr}.json` (iOS 50 anahtar) | jest `src/sk/paket` 41/41 · tsc 0 · `ayna.mjs --dogrula` 🟢 |
| 2 | Ekran: `SkPaketlerKoku` (dünya içine gömülebilir: `{dunya, altPay}`) + `SkPaketlerEkrani` (itilen) · `SkPaketKarti` · `SkOranTablosu` · `SkSandik` (550 ms tek atış) · `SkPaketSonucu` · `ortak.tsx` (`useTema()` rol yazısı, nadirlik rengi, ikon, his, depo bağlamı) · `rotalar.ts` (öneri biçimi; adım 4'te A-13'ün grup dosyasına taşındı, silindi) | jest `src/sk/paket` 62/62 · mutasyon 8/8 🔴 (onay atlama · ağ hatasında kimlik düşmesi · sarsıntısız sonuç · süresiz geri alım · oran toplamı uyarısı · 404 sınıfı · çift dokunuş · bakiye tazeleme) · tsc 0 · eslint 0 |
| 3 | Sözleşme + nöbet: `serverSozlesmesi.test.ts` (canlı Server rota tablosu — merkezi `rotalar-uret.js` salt kullanılır — 4/4 uç · `SK_PACKS_ENABLED` kapısı + `PHASE_FLAG_SEED` `enabled:false` · Server DTO alanları = okunan ∪ okunmayan · istek gövdesi + kimlik deseni · hata kodları; iOS `origin/sk` uçlar · hata eşlemesi · DTO alanları) · `oranNobeti.test.ts` (iOS `sk_paket_oran_guard` O1–O3, O2 sayıları Server `packs.rules.ts`ten) · `dil.test.ts` · `nobet.sh` (`ayna --dogrula`) | sözleşme 8/8 · oran 5/5 · dil 6/6 · guard mutasyonu 8/8 🔴 · tam ağaç tsc 0 · jest 376/376 · nöbet 🟢 8 · 🟠 1 (eslint 69/239 tavanda; `src/sk/paket` 0) · ⚪ 2 (ad listesi · openapi.json — tabanla aynı) |
| 4 | **A-13 kaydı:** `origin/sk-kayit` @ `989b420` birleştirildi (`410eef8`; yalnız `DURUM.md` çakıştı, iki bölüm korundu) · `src/sk/ekranlar/paket/rotalar.ts` dolduruldu: `skPacks` → `SkPaketPacks` (`SkPaketlerEkrani`, `slide_from_right`) · `yol.ts`/`SkNavigator`/`kayit.ts`/`yol.test` dokunulmadı | `rotalar.test.tsx` 5/5: `kayitDenetimi` temiz · taban `skPacks` hâlâ boş kök (ⓘ `packs.odds`), birleşik tablo gerçek ekran · **uçtan uca gerçek `SkNavigator`: Keyboard › Workshop › PACKS → paket ekranı (boş kök değil), OFFLINE satırı, geri** · mutasyon 3/3 🔴 (grup boşa döner · statik bileşen · kabuk adı) · tam ağaç tsc 0 · jest **385/385** · nöbet 🟢 8 · 🟠 1 · ⚪ 2 |

**Kanıt (bu ağaç):** tsc **0** · jest **385/385** (36 dosya; A-13 sonrası taban 303 + `src/sk/paket` 82) · mutasyon **19/19 🔴** (8 davranış + 8 nöbet + 3 kayıt; her biri gerçek test başarısızlığıyla) · eslint `src/sk/paket` + `src/sk/ekranlar/paket` **0** (repo 69/239 tavanda) · nöbet 🟢 8 · 🟠 1 · ⚪ 2 · `src/sk/paket/nobet.sh` 🟢 · ad taraması (elle: diff + yeni dosyalar + commit mesajları) **0** · Gradle koşulmadı (ANDROID-PARITE §3: dilim başına yok, birleşimde tek oturum).

**Davranış (iOS ile aynı):** oranlar yalnız `weightBps`ten, toplam ≠ 10 000 ise kırmızı satır · OPEN harcamaz, `Alert` fiyat + zincir ücreti + bakiye söyler, `paketAc` yalnız "Aç" gövdesinde · `openingId` paket+para başına, ağ hatasında KALIR (ikinci ücret yok), kesin cevapta düşer · sandık 550 ms tek atış, sonuç sarsıntı bitince ya da cevap gelince (hangisi sonra), beklerken "Waiting for the server…" · KEEP / SELL BACK 85% (süre sunucunun `buybackUntil`i; çift dokunuş tek istek; 409 → tek satır) · makbuz ve iade makbuzu · defter 6 satır, boş hâl dört parça + ⓘ kapısı · bayrak kapalı (404) → "Packs are not open on this server yet." · açılış/geri alım sonrası `['wallet'|'user-item-by-code'|'user-items', uid]` bayatlatılır.

**Açık notlar → sahibi:**
- **A-13 sözleşmesine bulgu (bütün dilimler için):** "ekran bileşeni statik import edilebilir" yükleme SIRASINA bağlı. Uygulamada sıra kabuk → `yol.ts` → `kayit.ts` → grup → ekran olduğu için doğru; ama ekran modülü kayıttan ÖNCE yüklenirse (dilim testi, ileride derin bağlantı) döngü `component: undefined` yakalar — `rotalar.test` 'yükleme sırasından bağımsız' testi statik değerle 🔴 (ölçüldü). Çözüm grup dosyasında `get component() { return Ekran; }` (okunduğu an çözülür). Öteki dilimlere aynı not.
- **Test notu:** gerçek `useUserItem` + `QueryClient` kuran test react-query'nin 5 dk'lık çöp sayacı yüzünden jest'i çıkarmıyor (test 1,3 sn'de geçip süreç asılı kaldı, ölçüldü). `gcTime: Infinity` + `afterEach(qc.clear)` ile 10 sn'de çıkıyor.
- **Orkestra (tek satır, sahiplik dışı):** `tools/nobetler.sh` `NOBETLER`e `"src/sk/paket/nobet.sh"`.
- **Merkezi REST nöbeti:** `src/services/__contract__/server-rotalar.json` Server `sk` @ `13a91769`; `/sk/packs*` yok. Bu yüzden servis `apiClient.request` kullanır (A-9 emsali) ve dört uç `serverSozlesmesi.test`te canlı Server'a karşı ölçülür. Snapshot `sk` @ `07838f36`ten yeniden üretilince çağrılar `apiClient.get('/sk/packs')` biçimine dönebilir → merkezi nöbet de görür.

**Bilinen farklar (iOS → Android), bilerek:**
1. Sandık SESİ (`crate` · `rarity`), PARÇACIK (`SKParcacikKatmani`) ve sonuç kartının `torenVurusu` yok → A-5 (ses + Skia kararı). Dokunuş var (medium; epic/relic heavy).
2. Uygulama içi efekt ayarı (`EffectsSettings.motionOn/celebrationsOn`) RN'de yok → yalnız sistem "hareketi azalt" (`useReducedMotion`) okunur; grafik ayarları ekranı A-15.
3. ⓘ `inventory.serial` RN kataloğunda yok → `SkBilgiDugmesi` kuralıyla çizilmez (katalog A-10/bilgi sahibinin).
4. PACKS çipi artık ekranı İTER (RN'de gerçek ekranlı çiplerin bugünkü davranışı, A-13 açık notu); iOS dünya içinde açar. Gömme A-12; gömülebilir kök hazır (`SkPaketlerKoku { dunya, altPay }`).
5. "Store bundles ›" kabuğun `packs` yoluna gider → bugün dürüst boş kök; A-16 doldurur.
6. Sayı biçimi uygulamanın dilinde (`tr` → `1.200 gold`); iOS `.formatted` cihaz yerelini kullanır.
7. iOS DEBUG probu `-sk_paket onay` (kare kapısı) taşınmadı — emülatör karesi zaten ölçülemiyor.

**Ölçülemedi:** emülatör karesi + M0 taslağıyla yan yana (SDK'da `cmdline-tools`/AVD yok) · `gfxinfo` / 120 Hz kapısı (sarsıntı reanimated `withSequence`, UI thread; döngü yok — ölçüm değil) · yerel Server'da gerçek aç/geri sat (Firebase test jetonu yok; `SK_PACKS_ENABLED` kapalı doğar).
## 2026-10-01 · A-25 Piyasa — Manipulation + Token Launch (dal `sk-piyasa` ← `origin/sk-birlesim2` @ `b3894e1`, worktree `RN-piyasa`)

iOS `SKManipulationEkrani` (Fun › MANIPULATION) + `SKTokenLaunchEkrani` (çekmece › TOKEN LAUNCH) Android'de, yalnız `src/sk/piyasa/**`. Kaynaklar **salt okundu** (iOS `origin/sk` @ `4e6228de`, Server `origin/sk` @ `07838f36`; `git archive` → scratchpad). **KARAR 29:** istemci hiçbir piyasa aktörü üretmez — balina = sunucunun son 30 dk gerçek büyük işlemi, defter = gerçek limit emirleri (boşsa `EMPTY BOOK · NO OPEN LIMIT ORDERS`), holders = sunucunun saydığı gerçek elde tutan, şerit adsız; bağlantı yoksa `OFFLINE · NOT CONNECTED`, bayrak kapalıysa `NOT OPEN ON THIS SERVER`.

| Ne | Kanıt |
|---|---|
| `servis.ts` 16 uç (`/sk/launch/*` 5 · `/sk/manip/*` 11) + bağlantı kapısı + 409/404 sözlüğü · `manipModeli`/`launchModeli` (zustand, ekran başına depo; seçim yarışı, tek eylem kapısı, 5 sn yedek okuma ≤ 4 Hz) | `modeller.test` 35 · `servis.test` 9 · `nabiz.test` 4 · `bicim.test` 32 |
| **Sözleşme:** `sozlesme/uret.mjs` Server rota → handler → servis dönüş tipi + Prisma enum + zod body, iOS uç kümesi ve `sk.m3.piyasa.*` (135 EN/TR) → `server.json` + `dil/*.json`; `sekil.js` iki tarafı aynı kuralla okur | `sozlesme.test` 29: RN tipleri = Server şekli (16/16) · iOS ile aynı 16 uç · paylaşılan tarayıcı aynı 16 yolu görür · istek gövdesi = zod · koddaki her anahtar tabloda ve varsayılan = EN |
| Ekranlar (`useTema()` rolleri): alarm şeridi · enstrüman şeridi · piyasa kartı · bilet · pozisyonlar · defter + limit emir · şerit · board / akış · detay (bonding curve gerçek şeritten geriye yürünür) · form · senin tokenlerin | `ekran.test` 14 (EMPTY BOOK · QUIET BOOK · OFFLINE · kapalı · holders birebir · balina bandı yalnız gerçek balinada · rug iki adım · EXPIRED kapı sebebi) |
| Mum grafiği: A-2'nin yerel sayfası (`GRAFIK_SAYFASI`, `window.grafik`) **salt kullanıldı**; `FiyatGrafigi` bileşeni veriyi kendisi çektiği (`/market/chart`, sembol) için lansman mumlarını alamaz | boş mum → `NO CANDLES YET` (test) |
| Sahte kalabalık nöbeti `sozlesme/kalabalik.js` + `sozlesme/nobet.sh` (rastgelelik · üretici adları · holders aritmetiği · sentetik satır) | `kalabalik.test` 13 · **iz 0** (19 ürün dosyası) · davranış: boş sunucuya 20 tik → üretilmiş satır 0 · `nobet.sh` 🟢 (kalabalık + `--dogrula` Server `07838f36` · IOS `4e6228de`) |
| Mutasyon (6/6 kırmızı, geri alındı) | `holders` adı · enum küçük harf · istek alanı (`limit`) · holders +1 · üretilmiş balina (`Math.random`) · EMPTY BOOK satırı silindi |
| **A-13 kaydı:** `origin/sk-kayit` @ `989b420` birleştirildi; `src/sk/ekranlar/piyasa/rotalar.ts` (A-13'ün boş doğurduğu dosya) dolduruldu: `manipulation` → `SkPiyasaManipulation`, `tokenLaunch` → `SkPiyasaTokenLaunch` (itilen). Tek başına `src/sk/piyasa/rotalar.ts` kaldırıldı. `yol.ts` · `SkNavigator` · `kayit.ts` · `yol.test` **dokunulmadı** | `rotalar.test` 4: `kayitDenetimi` **[]** · birleşik tabloda iki yol gerçek ekran, taban ⓘ (`manip.page`/`launch.page`) yerinde · `yolYurut('tokenLaunch')` → `SkPiyasaTokenLaunch` · `sk-kabuk` + `sk-ekranlar` testleri yeşil |

**Ağaç (A-13 birleşimi sonrası):** `tsc` **0** · jest **442/443** (37 dosya; piyasa 140/140) · eslint `src/sk/piyasa` + grup dosyası **0** (repo 69/239 tavanda) · nöbet `--hizli` 🟢 6 · 🔴 0 · ⚪ 2 (ad listesi · openapi yok) · ad taraması elle **0**.
⚠ **Düzeltme:** ilk itişte (`b78bbfe`) yazdığım "nöbet 🟢 6" dosyalar henüz izlenmezken ölçülmüştü; `simulated_yok` yalnız izlenen dosyaları tarar ve iki yorumdaki sunucu sabit adı (`DEMO.…`) 🔴 yakıyordu. `40daa5f`te giderildi; yukarıdaki satır izlenen ağaçta yeniden ölçüldü.
🔴 **Tek kırmızı `rest-sozlesme.test` (snapshot)** — benden değil ama benim çağrılarım yakıyor: `server-rotalar.json` Server `13a91769`den (M3 öncesi); `/sk/launch`, `/sk/manip` orada yok. Canlı Server'a (`../Server` @ `07838f36`) karşı aynı testin 4. adımı **yeşil**. Ölçüldü: snapshot'ı `07838f36`den yeniden üretmek **+111 rota, −0, çözülemeyen 0** (16'sı piyasa) — ortak dosya, sahipliğim dışında, dokunulmadı. A-14…A-24 dilimleri aynı yere çarpacak.
**Ölçülemedi:** emülatör karesi (SDK'da `cmdline-tools`/AVD yok; SK kabuğu Google girişinin arkasında) · M0 taslağıyla kare karşılaştırması · `gfxinfo` · Gradle (dilim başına koşulmaz, birleşimde).

**Bulgular → sahiplerine:**
1. **iOS durum harfi:** `/sk/manip/instruments` `status` Prisma enum'u (**BÜYÜK**: `ACTIVE/GRADUATED/RUGGED/EXPIRED`), lansman kartının `status`ı küçük (`TokenStatus`). iOS `SKManipBileti` `status == "expired"` diye bakıyor → EXPIRED enstrümanda bilet kapısı açık kalıyor; `SKTokenDurumRozeti` her enstrümanda "ON THE CURVE" yazıyor. RN doğru eşler (`durumKucuk`). → iOS sahibi.
2. **A-2 grafik sayfası:** fiyat çizgisi API'si yok → iOS'un grafikteki GİRİŞ/LİKİDASYON çizgileri RN'de grafikte değil, pozisyon kartında satır (ENTRY · LIQUIDATION). `window.grafik.cizgiler()` eklemek A-2 sahibinin işi.
3. **Parçacık + ses** (pump köz · dump buhar · balina clang · lansman whoosh/damga): RN'de Skia/ses katmanı yok (A-5) → bugün yalnız his (`his()`) + görsel hâl (alev/çatlak/balina bandı).

**Orkestraya (ortak dosya, tek satırlar):** (a) `tools/nobetler.sh` NOBETLER += `"src/sk/piyasa/sozlesme/nobet.sh"` · (b) `node src/services/__contract__/rotalar-uret.js ../Server` (Server `sk` @ `07838f36`) → `rest-sozlesme` yeşil, bütün A-dilimleri için bir kez · (c) ~~A-13 kaydı~~ **yapıldı** (`40daa5f`; A-13 sözleşmesi orkestra mesajıyla geldi).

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
## 2026-10-01 · A-8 Uyanış (`sk-uyanis` ← `origin/sk` @ `1891aba`, worktree `RN-uyanis`) — BİTTİ, birleşme bekliyor

iOS `SK/Uyanis/**` · `SK/Esik` · `SK/KaynakIzi` · `SK/Klavye` · `GuestEntryView` · `DisclaimerModal` portu. Kapsam: eşik (logo + renk/yazı seçici · yasal uyarı · Guest 17+ SET OUT) → 13 vuruş → strike → leaderboard → cüzdan sheet'i → kimlik → arcade → "Open the terminal" + kaynak izi.

| # | Alt adım | Commit | Kanıt |
|---|---|---|---|
| 1 | Çekirdek: 13 vuruş · kapı · tek-uyku zamanlayıcı · akış durum makinesi · servis istemcisi · efekt soyutlaması · klavye düzeni/malzeme/kare hesabı (worklet) · ayna aracı | `266ed8e` | jest 42/42 |
| 2 | UI: KeyboardArt (SVG + Reanimated) · eşik · yasal katman · misafir · 13 sahne · cüzdan sheet'i · arcade · gold · kaynak izi · ⓘ kataloğuna 5 Server grubu · `yol.ts` tek satır + ekran kaydı | `33a7753` | tsc 0 · jest 66/66 (uyanış) |
| 3 | Nöbet `sk_uyanis_ayna` (mutasyon: yasal metinde 1 harf → 🔴) · eslint temiz · SVG alev · `cuzdanTazele` | `305b4eb` | nöbet 🟢 · mutasyon 🔴→🟢 |
| 4 | Aynalanan ⓘ'de inşaatçı alanları ayıklandı (`kararRef` "demo" → `simulated_yok`) | `028a03d` | simulated_yok 🟢 |

**Kanıt (son ağaç):** tsc **0** · jest **231/232** (tek kırmızı bilinen `mesajSeti` `sk:wallet`, sahibi A-2) · uyanış+kabuk testleri **93/93** · vuruş zamanlaması iOS `onboarding-beats` ile **±1 kare** (intro→prompt 4000 · waking→awake 900 · awake→teklif 1000+n·42+900 · sonuç→tablo 1800 · tablo→bağlantı 5200 · kimlik 8000; ⓘ açık kalınan süre eklenir) · Gradle `assembleDebug` **BUILD SUCCESSFUL** 3 dk 37 sn (SDK `~/sk-data/android-sdk`, JDK 17, arm64; APK sha256 `08a3f2f6…c91379`; çıktı silindi — eslint'e girmesin) · Metro release paketi **0 hata** (5,6 MB) · nöbet 🟢 7 (ad · gizli · cdn · simulated · i18n · **sk_uyanis_ayna** · tsc) · 🟠 eslint **69/239 = tavan** (katkı 0) · 🔴 2 bilinen (`mesajSeti`, `sk_kabuk_sozlesme` iOS kayması — A-10) · ⚪ yol_paritesi (openapi yok) · ad taraması **0**.

**Ölçülemedi:** Android kareleri (worktree'de `.env` yok — kural; SDK'da `cmdline-tools`/AVD yok, tek AVD A-5'in) → `karne/uyanis/KARNE.md` iOS kareleriyle yan yana tablo + ölçme sırası · cihaz p99/120 Hz (cihaz yok) · ses (RN'de çalan kütüphane yok: sessiz adaptör çağrıları SAYAR, oyuncu duymaz — A-5 kararı `src/sk/fx/fx.ts` tek dosyada).

**Yazılı sapmalar (iOS'tan):** çekmece ONBOARDING Android'de uyanışı açar (iOS'ta 1.3 turu; Android'de o tur girişliyken yok) · doğal kapı iOS gibi `YAYINDA=false` (giriş: çekmece + dev probe) · parçacık parıltısı (shadow) çizilmez · Primal/PAL nefesi sürücüsüz (uyanış yalnız Standard/Paragon) · tarih seçici yerine gün/ay/yıl adımlayıcı · Apple bağlama `SK_APPLE_OAUTH_ENABLED` arkasında (A-3 kuralı) · kaynak izi balonu ⓘ sayfasında akış içinde açılır · yazı seçicide yalnız pakette olan aile (Auto · Mono; Inter yok).

**Başka oturumlara dokunuş (birleştiren için):** `src/sk/bilgi/{SkBilgiKatalog.ts,SkBilgiSayfasi.tsx,AYNA.json}` (+10 ⓘ dosyası, SOURCE TRACE bölümü, `kapat`/`kimlik` prop'u) · `tools/sk-kabuk/bilgi-ayna.mjs` (5 grup + ayıklama) · `src/sk/kabuk/yol.ts` (1 satır) · `src/navigations/{SkNavigator,AuthNavigator,types}.ts(x)` · `__tests__/sk-kabuk/{yol,bilgiVeDil}.test.ts` (27→28 yol, 13→52 sayfa) · `tools/nobetler.sh` (+1 nöbet).

**Açık (sahipli):** `mesajSeti` `sk:wallet` → A-2 (tüketici tek çağrı: `servisler.cuzdanTazele()`) · craft/kabuk ⓘ + skDunya + dil kayması → A-10 · yasal metnin abonelik maddesi "App Store / Apple Account" diyor; Android'de mağaza adı yanlış — hukuki metin Server'da, değişiklik Reader'ın · Server `SK_ONBOARDING/WALLET/ARCADE_ENABLED` için Android test hesabı `allowUserIds` (not §4).
## 2026-10-01 · A-12 · 64 CH ekranı yeni dil (dal `sk-ekranlar` ← `origin/sk` @ `1891aba`, worktree `RN-ekranlar`)

iOS M1-E'nin (E-1 tema kapısı + E-2 Pro / Item Terminal / Activity) Android karşılığı. Yönetici Opus 5.5 · High; mekanik göç 8 Sonnet ajanı, dosya grupları ayrık, her grup ayrı commit ve ayrı doğrulama.

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | **Renk rolleri** `src/sk/ekran/tema.ts`: ekran renk yazmaz, `r('<rol>', K.<classic>[, α])` ister. Classic kabukta ikinci argüman bayt bayt döner (§9 D8 "Android Classic = bugünkü RN kabuğu aynen"); SK'de rol seçili paletten okunur (iOS `rdl*`, 23 rol; derinlik h.49 D4: koyu temada zemin→metin %6, açıkta zemin). `ekranStili()` her stil tablosunu çözüm anahtarı başına bir kez kurar (≤ 4). **Tema evi tek import satırı:** `import * as TEMA_EVI from '../kabuk/tema'` → A-7 gelince `../tema` | jest `tema.test` (201 Classic anahtarı × 23 rol bayt bayt; aynı rol = aynı görünüm; α yalnız SK; tablo anahtar başına 1 kez) |
| 2 | **Classic paleti** `src/sk/ekran/klasik.ts` `K` = `COLORS` (76) + ekranlara elle yazılmış 125 renk (yaklaşık eşleme yok) | göç sonrası küme denetimi: 293 dosyada yeni Classic değeri **0** (12 dosyadaki fark yerel palet / `C = theme.colors` takma adı / `+ 'CC'` birleştirmesi — tek tek doğrulandı) |
| 3 | **İki katman bileşenleri** `src/sk/ekran/SkYuzey.tsx`: `SkYuzeyKarti` (nesir yuvası YOK) · `SkRozet` (tek geometri 18 px) · `SkCanliRozeti` · `SkSanalDolarRozeti` · `SkParaCipi` (değer yoksa çizilmez) · `SkYuzeyEtiketi/Degeri/Durumu` · `SkAksiyonTusu` (basış = aksiyon). Dil `src/sk/ekran/dil/{en,tr}.json` iOS anahtarlarıyla birebir | jest `yuzey.test` 9/9 |
| 4 | **Token göçü** `src/screens/**` (servisler hariç), 8 grup: Activity+LFA 171 · giriş akışı 263 · Admin-B 325 · Pro 196 · Admin-A 279 · Terminal 395 · Profiles 263 · Market/emir 285 → hepsi 0 | nöbet `hex_yok` **2232 → 0** 🟢 (tavan 0; adlı renk de sayılır, mutasyon 18/18, kör dedektör 🔴) |
| 5 | **SK Pro** (`SkProGovde`, ProScreen SK dalı): MARKET OPS · BLOCKCHAIN (20 px) · piyasa pili kabuktan (BTC / ETH·PAXG / SOL·KEY; `proPiyasa` sk-kabuk2 birleşince okunur) · REINFORCE/Long · ATTACK/Short · ACTION/Realize All · KEY OFFLINE + tek satır, Long/Short yok, besleme istenmez · beslemesiz Long/Short sönük · LIVE + VIRTUAL $ · grafik filigranı · Barbell kapısı tek satır + ⓘ. Classic Pro = matris aynen | `ekranlar.test` Pro 5/5 |
| 6 | **SK Item Terminal** (TerminalScreen SK dalı): modül filtresi çizilmez · COINS (dürüst boş + OFFLINE) · OFFERS = Item modülü · "Official store ›" → CARAVAN · OFFICIAL · `signal` → yalnız Signal içeriği · `crypto` → Pro gövdesi | `ekranlar.test` 4/4 (+ Classic filtre yerinde) |
| 7 | **SK Activity**: Market/Signal kartları `SkYuzeyKarti`ye (başlık + ⓘ `ch.activity.market` + VIRTUAL $, tek satır "Pro Trading · Blockchain", etiket + değer); LFA kartı açıklaması → ⓘ `ch.activity.lfa`; "Market'i/Signal'i aç" SK'de dünya değiştirir (iOS #42, `skDunyayaGec`) | `ekranlar.test` Activity 3/3 |
| 8 | **Canlı dil**: "Real-time Simulation" / "simulation data" → "Live data · virtual $ — gameplay only" / "live market data" (EN+TR; hukuki metinlere dokunulmadı) | i18n parite 744/744 |
| 9 | **A-1 devirleri**: Admin › kullanıcı detayı `/users/:id/wallet` (sunucuda yok) → `/users/:id/memory-core` + `fromMemoryCore`; bilinen-kırık kaydı aynı commit'te silindi (6 → 5). Bekleyen emirde boş fonksiyona bağlı "Add TP/SL" ve pazar kartı TP/SL tuşu çizilmez (sunucu desteklemiyor, D7) | `rest-sozlesme` 5/5 |
| 10 | **eslint nöbeti kör noktası**: `assembleDebug` sonrası `eslint .` üretilen `android/app/build` altında 4.323 sorun sayıyordu → `.eslintignore` derleme çıktısı (kural gevşemedi) | eslint **64 hata / 226 uyarı** (taban 69/239; tavan düştü) |

**Kanıt (bu ağaç):** `tsc` **0** · jest ****399/400**** (tek kırık `mesajSeti` — `sk:wallet`, birleşimden beri bilinen; sahibi `sk-ws-cuzdan`) · nöbet: `hex_yok` 🟢 · `sk_kabuk_sozlesme` 🔴 (tabanda da kırmızı; sahibi `sk-kabuk2`, birleşince kapanır) · `yol_paritesi` ⚪ (openapi.json yok) · ad taraması **0** · Gradle `assembleDebug` ****BUILD SUCCESSFUL** (16 dk 2 sn, 968 görev, `app-debug.apk` 218 MB)** (SDK kopyası `~/sk-data/android-sdk`, JDK 17 Homebrew, `--no-daemon`, `-PuseUnity=false`; `local.properties` yazılmadı).

**Ölçülemedi:** ekran kareleri (giriş arkası, kimlik girilmez; tek AVD A-5'in; `cmdline-tools` yok) — ekran ↔ iOS kare eşlemesi `karne/m1e/EKRAN-TABLOSU.md` · açık tema (Simple/Focus) kontrast kapısı (seçici kapalı, iOS ile aynı) · `gfxinfo`/perf.

**Yapılmadı (gerekçeli, sahipli):**
- CH köklerini kabuğun kaydırma kanalına bağlamak + alt pay (`contentInset`) — kabuk gövdesi çubuk boyu kadar üst pay alıyor; CH kökünü kanala bağlamak kare olmadan doğrulanamayan bir yerleşim değişikliği. Kare oturumu ile A-10 (`sk-kabuk2`) birlikte.
- `src/components/**` (682 isabet, 86 dosya) ve `src/navigations/**` (95 isabet, 23 dosya) aynı desenle — A-12 kapsamı `src/screens/**`; SK'de itilen ekranların `GlobalHeader`ı ve paylaşılan sheet'ler bugün Classic renginde.
- iOS'taki TRUE MIND kartı RN Activity'de yok (boş kök, sk-kabuk2) · CARAVAN · OFFICIAL için iOS'un `GET /caravan/official` ucu RN servislerinde yok (A-1/A-4); RN resmi vitrini bugünkü Caravan içeriğini gösterir · `ch.*` ⓘ sayfaları RN aynasında yok (A-10 `bilgi-ayna`); kimlikler iOS'la aynı, ayna gelince kendiliğinden çizilir.

**Bulgular (başka oturumlara):** A-10: `SkYazi` tek satır asgari ölçeği 0,70 · iOS `SKMetinSozlesmesi.asgariOlcek` 0,76 · A-2/A-4: `LeverageWarningBody` "Binance API" metni ve `SubscriptionBody` gömülü Türkçe `src/components`te (A-12 kapsamı dışında kaldı).
## 2026-10-01 · A-9 CryptoTerminal yerleşim B (dal `sk-terminal` ← `origin/sk` @ `1891aba`, worktree `RN-terminal`)

Kaynaklar (salt okundu, sabit commit): Server `07838f36` `sk-terminal` modülü · iOS `origin/sk` @ `4e6228de` `SK/Terminal/**`. Yazma alanı `src/sk/terminal/**` + `SkDunyaKoku.tsx`te tek satır.

| # | Alt adım | Kanıt |
|---|---|---|
| 1 | **Çekirdek (ekransız):** ayna aracı `src/sk/terminal/araclar/ayna.mjs` (iOS 127 `sk.terminal.*`/`sk.rozet.*`/`sk.zaman.*` dizesi EN+TR · Server ⓘ `terminal`/`perps`/`token` 19 sayfa · Server `perps.rules.ts` gövdesi bayt bayt + Server vektör dosyası; `AYNA.json` sha256) · sözleşme `sozlesme.ts` (DTO'lar çalışma anında denetlenir; CH_13 satırı null alanlarıyla tipte) · hata tablosu `hata.ts` (iOS'unkiler + `MATCH_OVER` · `MATCH_BUSY` · `MATCH_MARKET` · `MATCH_NOT_FOUND` · `RANKED_*` · `MARGIN_TOO_SMALL`) · emir ve pozisyon durum makineleri `makine.ts` (saf) · servis deposu `servis.ts` (zustand, enjekte istemci) · besleme `besleme.ts` (5 s / 8 s, iOS `SKTerminalTazelik`) · imza zinciri `kural/{sha512,ed25519,kanon}.ts` (saf TS, bağımlılık yok — A-4 emsali) | `ayna.mjs --dogrula` 🟢 11 dosya · tsc **0** · eslint `src/sk/terminal` **0** · jest `src/sk/terminal` **96/96** (imza 26: RFC 8032 vektör 1–3 + Node `crypto.sign` 12 üçlü + kanon + 6 alan bozma; makine 15: E1–E7 · P1–P8; servis 17: S1–S10; kural 38: Server vektörleri 8/8 · hata 24 kod · biçim · besleme · dil EN=TR · manifest) |
| 2 | **Ekran (yerleşim B):** `SkTerminalKoku` (MARKETS → başlık → grafik → NEW POSITION → OPEN POSITIONS → SIGNED TRADE RECORD → EQUIPPED KEYBOARD → LIVE FLOW; kök fiyat/emir okumaz, `tepeye`/`tekrarBasis` kanalları, soket bağlanınca kapalı servis yeniden yüklenir) · `SkPazarListesi` + `SkGrafikBasligi` (LIVE/CONNECTING/OFFLINE, son görülen · N s, FK6JTC1W) · `grafik/` (A-2'nin yerel lightweight-charts 4.0.0 dosyası `baseUrl` ile; 1 dk mum, ≤ 4 Hz, ENTRY/LIQ/TP/SL/TRAIL çizgileri) · `SkEmirPaneli` (basış = aksiyon, kotasyon 400 ms + 5 s, %10/25/50/MAX cüzdandan, Ranked Network fee/H2O) · `SkPozisyonPaneli` (250 ms görüntü işareti kural kopyasıyla, likidasyon uyarısı bir kez, tetik düzenleme, CLOSE, KARAR 10 karnesi, CH_13 satırı) · `SkIslemGecmisi` (ay maliyeti sunucudan, yerel Ed25519 Verify, imzasız "unsigned") · `SkKlavyeYuvasi` (ad · kaldıraç · GOLD batarya; sanat geçidi `klavyeSanati.tsx`) · `SkAkisPaneli` (60 s, dürüst boş hâl) · ⓘ: kabuk kataloğundaki kimlik kabuğun düğmesiyle, terminal sayfaları aynı gövdeyle · **kabuk bağlantısı:** `SkDunyaKoku.tsx` +1 import +1 satır (Terminal'in boş kökü `yol.ts`te değil burada: `dunya==='terminal'` → `SkBekleyenDunya`) · A-10 testi `kabuk.test.tsx`: terminal kökü yer tutucu, "SEALED" beklentisi gerçek köke çevrildi (3 satır) | tsc **0** · eslint terminal **0 hata 0 uyarı** · jest terminal + kabuk **130/130** (kök çizim testi Ç1–Ç7: sıra · Ranked farkı · OFFLINE sönük + neden · LIVE pnl + basış tek ateş · karne → satır · Verify ✓ · kapalı servis) · tüm takım 268/269 (tek kırmızı `mesajSeti` `sk:wallet` — 09-30'dan beri, A-2 sahibi) |
| 3 | **Uçtan uca, canlı fiyat, yerel sunucu** (`src/sk/terminal/__tests__/uctanUca.yerel.test.ts`; `SK_E2E_URL` yoksa ATLANIR). Ortam: kendi worktree `Server-a9` (detached `07838f36`, `node_modules` APFS klonu `Server-yaris`ten + `prisma generate`) · kendi boş DB `cryptohighway_sk_a9_test` (`createdb` + `migrate deploy`) · Redis `127.0.0.1:6380/6` (başta `dbsize` 0) · port 3019 · `FIREBASE_AUTH_MOCK=true` · `BINANCE_WS_ENABLED=true` · imza anahtarı scratchpad'de üretilen GEÇİCİ test çifti (`SK_TRADE_SIGNING_KEY_FILE`) · `.env.test` içeriği okunmadı (dotenv yükledi, DB/Redis süreç ortamında ezildi) · dev DB'ye ve 3000'e dokunulmadı. Sürülen katman uygulamanınki: `terminalDeposuKur` + makineler + çözücüler + hata tablosu + Ed25519 | **Koşu 1 (05:37–05:42) 8/9:** U1 pazarlar BTC/ETH/SOL live · JUP offline, imza anahtarı `e6ea82c6…` · U2 sunucu kotasyonu = RN kural kopyası (11 alan, fark < 1e-9; BTC mark 83.492,86 → entry 83.501,21, open fee 0,10 $, liq 250,78) · Ranked → 409 `RANKED_NOT_OPEN` → "rankedKapali" · U3 aç (TP/SL uzak) → ikinci açılış 409 `POSITION_OPEN` · U4 TP PATCH 200 · yanlış yön 422 `{field: tp}` · U5 elle kapanış → karne (net −0,22 $ = maliyet) → **sunucu imzası RN Ed25519 ile GEÇERLİ**, bir alan bozulunca GEÇERSİZ · **U6b STOP-LOSS gözcüden 30,3 sn · U6c TRAILING STOP 1,3 sn**, ikisi de WS `positionClosedDetail` ile karneye düştü, imza geçerli · U7 JUP (tik 38,7 sn) → 409 `PRICE_OFFLINE`, hiçbir şey açılmadı · ✕ U6a TAKE-PROFIT 240 sn'de tetiklenmedi (fiyat açılıştan sonra aşağı gitti; TP 83.495 · fiyat 83.450). **Koşu 2 (05:43–05:48, 75 sn'lik denemeler):** 4 deneme tetiklenmedi → elle kapandı (imzalı) · 5. denemede **TAKE-PROFIT 9,5 sn** → U6a ✓. Ölçülen yarış: 4. denemede gözcü TP'si ile zaman aşımındaki elle kapanış aynı saniyede — terminal ikinci kapanışı GÖNDERMEDİ (pozisyon WS ile listeden inmişti), tek karne. **LİKİDASYON canlıda ÖLÇÜLEMEDİ:** Fun kaldıracı sunucuda 1,0× (K3), likidasyon ~%99,7 düşüş ister; kural + karne yolu birim testte (Server vektörleri, P/S testleri). Sunucu kapatıldı (PID 7418, `TaskStop`), 3019 boş; Redis db 6'da sunucumun 24 anahtarı (çoğu TTL'li) ve kendi DB'm duruyor |
| 4 | **Derleme + nöbet** | **Gradle `assembleDebug` BUILD SUCCESSFUL** (13 dk 52 sn · 968 görev · `app-debug.apk` 218.337.710 B) — SDK kendi kopyamız `~/sk-data/android-sdk` (`/Users/ustareader/**`e dokunulmadı), JDK 17 Homebrew, `-Pandroid.builder.sdkDownload=false`, `--no-daemon` (`--stop` KULLANILMADI: komşu oturumların daemon'larını düşürürdü), `local.properties` yazılmadı · **release JS paketi** (Metro `--dev false`) çıkış 0, 5,47 MB · **Hermes `hermesc -O`** çıkış 0, 7,88 MB, hata 0 (BigInt'li Ed25519 Hermes'te derleniyor) · **nöbet** (`tools/nobetler.sh`, `AD_TARAMASI` süreç ortamında): 🟢 6 (ad · gizli · cdn_yok · simulated_yok · i18n · tsc) · 🟠 eslint **69/239 = tavan** (terminal dosyaları 0/0) · 🔴 `sk_kabuk_sozlesme` (iOS kayması, 09-30'dan, sahibi A-10/sk-kabuk2) · 🔴 jest 268/278 (tek kırık `mesajSeti` `sk:wallet`, 09-30'dan, A-2; 9 atlanan = uçtan uca) · ⚪ `yol_paritesi` (openapi.json yok). **Bulgu (A-0'a):** Gradle sonrası `android/app/build/` `eslint .`e giriyor (13 hata · 4.310 uyarı) → nöbet yalancı kırmızı; ölçüm derleme çıktısı geçici olarak ağaç dışına TAŞINARAK alındı (silinmedi, geri kondu). `.eslintignore`a `android/app/build/` |

**ÖLÇÜLEMEDİ:** (1) **emülatör karesi** — bu oturumun AVD'si yok; çalışan `emulator-5584` A-5'in `sk_spike_a5`i (dokunulmadı). Kendi AVD'mle de uygulamayı terminale getirmek gerçek Firebase girişi + `.env` `API_URL` ister (Reader) → kare ↔ iOS `karne/terminal` yan yana kabul yapılamadı; yerine kök çizim testi Ç1–Ç7. (2) `gfxinfo` / 120 Hz (gerçek cihaz yok). (3) Likidasyon canlıda (Fun 1,0×).

**Bu dalın TAŞIMADIĞI iOS yerleşim B parçaları (eksiltme değil, sıradaki iş):** SK·AI paneli (`SKAjan` kural motoru, h.45 kutusu) · Fun tahtası (`/board`) · Fun sohbeti (RN'de dünya sohbeti ekranı yok) · Ranked kulvarı (`/lanes`, cutoff sayacı) · token karnesi (sunucu 503, dürüst kapalı satır) · ses (chime/tick/hiss — A-5 ses kararı) · parçacık (CLOSE kıvılcımı, klavye buharı — A-8 fx) · LIVE noktasının nabzı (bugün sabit nokta) · kaynak izi balonu (A-8; kod metin olarak duruyor) · klavye sanatı (A-8 `SkKlavyeSanati` `sk`ye gelince `klavyeSanati.tsx` tek gövde). Taşıma geçitleri tek satır: tema `tema.ts` (A-7) · kural/ayna `@ch/sk-core` (A-6).

**Dar istisnalar (yazma alanı dışı, gerekçeli):** `src/sk/kabuk/SkDunyaKoku.tsx` +1 import +1 satır (Terminal'in boş kökü burada; `yol.ts`te terminal satırı yok) · `__tests__/sk-kabuk/kabuk.test.tsx` 3 satır (A-10'un "SEALED" beklentisi gerçek köke) · DURUM. Kendiliğinden kapanır: A-10 dosyaları birleşimde bu satırları alır.

**İmleç:** A-9 kodu tamam, `origin/sk-terminal`e itildi; `sk`ye birleştirme orkestranın/Reader'ın. Sıradaki: (a) yukarıdaki beş panel (SK·AI · tahta · sohbet · kulvar · token karnesi), (b) A-8 birleşince klavye sanatı, (c) Reader `.env` + giriş + AVD ile kare ↔ iOS `karne/terminal`.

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
