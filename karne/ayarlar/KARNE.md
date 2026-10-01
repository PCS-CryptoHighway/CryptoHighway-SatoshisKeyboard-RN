# Karne · A-15 Ayarlar + istatistik (RN `sk-ayarlar`)

**Tarih:** 2026-10-01 · **Taban:** RN `origin/sk-birlesim2` @ `b3894e1` · **Kaynaklar (salt okundu):** iOS `origin/sk` @ `4e6228de`, Server `sk` @ `07838f36`.
**Sahiplik:** yalnız `src/sk/ekranlar/ayarlar/**` + bu karne. Ortak dosyaya (`yol.ts`, `SkNavigator.tsx`, `src/screens/Profiles/Settings/**`, `tools/nobetler.sh`) dokunulmadı.

## Ekranlar

| # | SKYol | iOS (satır) | RN | Server | Android'de farklı olan (gerekçe) |
|---|---|---|---|---|---|
| 40 | notificationsSettings | `NotificationsSettingsView` 729 + `MarketingConsentSheet` 97 | `BildirimAyarlari.tsx` | `GET/POST /notifications/preferences` · `GET/POST/DELETE /notifications/consent/marketing` | GAME REMINDERS iki satırı **kilitli + NOT AVAILABLE**: iOS'ta yerel bildirim zamanlayıcısı; RN'de yerel zamanlayıcı kütüphanesi yok → `/daily-return/*` bu ekrandan çağrılmaz. "Saved" kayıt **başarılı olunca**. Çıkış yedeği yalnız yüklenmiş + değişmiş tercih. SIGNAL korunur. Primer/ayar metni "iOS" yerine "Android" (3 anahtar, `dil/android.json`). |
| 41 | graphicsSettings | `GraphicsSettingsView` 567 + `EffectsSettings` 312 | `GrafikAyarlari.tsx` + `efekt.ts` | yerel | Değerler iOS anahtarlarıyla AsyncStorage'da; **hiçbir kanalın Android tüketicisi yok** → kontroller kilitli + NOT AVAILABLE (tüketici `efektTuketicisiKaydet` ile açar). Yenileme tavanı UNMEASURED. Şiddet kaydırıcı yerine ±5 adım. |
| 42 | updatePassword | `UpdatePasswordView` 319 + `PasswordPolicy` 124 | `SifreGuncelle.tsx` | **yok** (iOS da Server'a gitmez: Firebase yeniden doğrulama + `updatePassword`, sıfırlama `sendPasswordResetEmail`) | Uyarılar sistem kutusu değil kart (iOS `rdl_alert_guard`). |
| 43 | userStats | `UserStats` 321 + `StatisticsService` 120 | `Istatistik.tsx` | `GET /statistics/:uid/:title` (yalnız `lfa`) | Server gövdesi **çıplak** (`data` yok) — `apiClient` iki biçimi de açar. Yıldız tozu/holo çerçeve yok (RN SK'de bileşen yok). |

Kayıt: `rotalar.ts` (A-13 biçimi `{ yollar, ekranlar }`); A-13 birleşince dört yol `bos` → `rota` (test: 27/51 → **31/47**).

## Kanıt

| Ölçü | Sonuç |
|---|---|
| `tsc --noEmit` | **0** |
| eslint (dilimin dosyaları, `--max-warnings 0`) | **0** |
| jest dilim | **71/71** (6 dosya) |
| jest repo | **366/366** (34 dosya) |
| Sözleşme (yol ↔ Server) | 6/6 uç commit'li tabloda **ve** canlı Server kaynağında; enum · gövde alanları · locale/timezone regex · rıza kaynağı · `{data}` sarmalı Server kaynağından okunup ölçüldü |
| Sözleşme (iOS) | ön ayar sayıları (5 alan × 6) · kanal matrisi · 13 anahtar · konu sırası + kodlar · 1,2/2 sn · LFA-only liste · madalya hex · şifre eşiği |
| Dil | 159 anahtar × EN/TR, `uret.mjs --dogrula` 🟢 |
| Mutasyon | **15/15 yakalandı** (SIGNAL düşer · rızasız MARKETING · primer atlanır · gecikme · round · ultra 1.2 · performance glow · kilit kalkar · yol yazım · rıza kaynağı · eşik 6 · hata ekrandan atar · UNSEALED→0 · TR anahtar silinir · "iOS" metni) |
| `tools/nobetler.sh` | 🟢 8 · 🔴 0 · 🟠 1 (eslint 69/239 tavanda, taban) · ⚪ 2 (ad listesi · openapi.json yok) |
| `src/sk/ekranlar/ayarlar/nobet.sh` | 🟢 (koşucuya kayıtlı DEĞİL — `tools/nobetler.sh` sahiplik dışı) |
| Emülatör karesi | **ölçülemedi** (SDK'da `cmdline-tools`/AVD yok; ekranlar A-13 kaydı olmadan kabuktan açılmaz) |
| Kişisel ad taraması | elle, ağaç + diff + commit iletisi: **0** |
