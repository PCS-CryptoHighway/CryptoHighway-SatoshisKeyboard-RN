# A-8 · Uyanış karnesi — iOS ↔ Android (2026-10-01)

**Android kareleri: ÖLÇÜLEMEDİ.** Üç sebep, üçü de ölçüldü:

1. Worktree'de `.env` yok (`API_URL`); kural gereği `.env*` okunmaz/yazılmaz → uygulama sunucuya bağlanamaz, giriş olmaz. Uyanışın Android girişi SK kabuğunun çekmecesi (`yol.ts` › `onboarding` → `SkUyanis`) ve SK kabuğu girişli oyuncuya açılır.
2. SDK kopyasında (`~/sk-data/android-sdk`) `cmdline-tools` yok → `avdmanager` yok; tek AVD `sk_spike_a5` A-5 spike oturumunundur (paralellik = ayrıklık: paylaşılmadı).
3. 120 Hz / p99 kare süresi yalnız gerçek cihazda anlamlıdır (emülatör 60 Hz vsync) — cihaz kayıtlı değil.

Yerine ölçülenler: render testleri (`__tests__/sk-uyanis/ekran.test.tsx` — her sahne çizilir, dürüst hâller yazılır), vuruş zamanlaması ±1 kare (`akis.test.ts`, sahte tekdüze saat), Gradle `assembleDebug` BUILD SUCCESSFUL, Metro release paketi.

## Yan yana tablo (iOS karesi ↔ Android)

| Vuruş / yüzey | iOS karesi (`IOS/karne/…`) | Android | Android'de koşan kod |
|---|---|---|---|
| Eşik (logo · görünüm seçici · CONTINUE) | — (iOS'ta karesi `-skEsik` ile alınır; dosya yok) | ölçülemedi | `src/sk/uyanis/esik/SkEsik.tsx` |
| Yasal uyarı (tek çıkış) | `duzelt/disclaimer-sk.png` | ölçülemedi | `yasal/YasalUyariKatmani.tsx` (metin Server, yedek bayt bayt) |
| Misafir 17+ · SET OUT | — | ölçülemedi | `esik/SkMisafir.tsx` |
| intro | `skbeat/intro.png` | ölçülemedi | `ekran/Ust.tsx` › `GirisSatirlari` |
| prompt | `skbeat/prompt.png` | ölçülemedi | `Ust.tsx` › `Istem` |
| waking | `skbeat/waking.png` | ölçülemedi | `klavye/SkKlavyeSanati.tsx` (dalga 55 ms/birim) |
| awake | `skbeat/awake.png` | ölçülemedi | `Ust.tsx` › `AISatiri` + fiyat satırı |
| strike-offer | `skbeat/strike-offer.png` | ölçülemedi | `ekran/Strike.tsx` › `StrikeTeklifi` |
| strike-live | `skbeat/strike-live.png` | ölçülemedi | `Strike.tsx` › `StrikeCanliSahne` |
| strike-result | `skbeat/strike-result.png` | ölçülemedi | `Strike.tsx` › `StrikeSonucKarti` + KARAR 10 dökümü |
| leaderboard | `skbeat/leaderboard.png` | ölçülemedi | `Strike.tsx` › `Siralama` |
| connect | `skbeat/connect.png` | ölçülemedi | `ekran/Baglanti.tsx` › `BaglantiKarti` + sheet |
| identity | `skbeat/identity.png` | ölçülemedi | `Baglanti.tsx` › `KimlikSahnesi` |
| arcade-call | `skbeat/arcade-call.png` | ölçülemedi | `ekran/Arcade.tsx` › `ArcadeCagrisi` |
| arcade-locked | `skbeat/arcade-locked.png` | ölçülemedi | `Arcade.tsx` › `ArcadeKilitli` + ESC alevi |
| arcade-result | `skbeat/arcade-result.png` | ölçülemedi | `Arcade.tsx` › `ArcadeSonucu` |
| Kaynak izi (0 → 1 → 2) | `kaynak-izi/dokunus-{0,1,2}-…png` | ölçülemedi | `iz/SkIzBolumu.tsx` (ⓘ sayfasının SOURCE TRACE bölümü) |

M0 taslağının aynı ekranları: `M0/m0/ch-sk-m0.html` (`BEATS`, `strikeStage()`, `connectStage()`, `arcadeStage()`).

## Ölçülebilir olduğu gün (sıra)

1. Reader: SDK'ya `cmdline-tools` (Android Studio › SDK Manager) — A-8'in kendi AVD'si (`sk_uyanis_a8`, 120 Hz Pixel profili, arm64).
2. Reader'ın kendi terminalinde `.env` (değer ajana gösterilmez) + test hesabıyla giriş; Ayarlar › Mode = SK.
3. Dev menüsü: "SK · uyanış probe: sıradaki vuruş" (`esik/probe.ts`) her vuruşa atlar; çekmece › ONBOARDING uyanışı açar. Eşik için "SK · eşik probe aç/kapa" (girişsiz).
4. `adb exec-out screencap -p` ile 13 + 3 kare `karne/uyanis/<vuruş>.png`; bu tabloya yazılır.
