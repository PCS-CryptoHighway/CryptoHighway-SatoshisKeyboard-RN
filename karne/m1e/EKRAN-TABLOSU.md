# A-12 · CH ekranları yeni dilde — ekran listesi (RN ↔ iOS `karne/m1e`)

**Tarih:** 2026-10-01 · dal `sk-ekranlar` · iOS karşılığı M1-E (E-1 tema kapısı, E-2 Pro / Item Terminal / Activity).

**RN karesi: ÖLÇÜLEMEDİ, her satırda.** Gerekçe ölçüldü:
- Ekranlar giriş arkasında. SK kabuğu ve Classic kökü Google girişinden sonra kurulur; kimlik girilmez (CLAUDE.md §6).
- Bu Mac'teki tek AVD (`sk_spike_a5`) A-5'in. Aynı anda ikinci bir oturum onu açamaz ve `cmdline-tools` (avdmanager) olmadığı için yeni AVD kurulamaz.
- "Kod var" kare değildir. Bu tablo yalnız eşleme ve yapılan değişikliktir; görsel kabul Reader'ın cihaz/emülatör adımında yapılır.

iOS kare yolları klasör köküne göredir (`~/Desktop/CryptoHighway-SatoshisKeyboard/`); `-pro` Classic eşdeğeri, `-simple`/`-focus` açık temalar.
RN'de açık temalar (Simple/Focus) seçicide yok (`ACIK_TEMA_KAPISI_YESIL = false`, iOS ile aynı). Roller üç paletin hepsini çözer (jest `tema.test`), ama açık tema karesi ve kontrast kapısı ölçülemedi.

| RN ekranı (`src/screens/…`) | SK'deki evi | A-12'de değişen | iOS karesi (M1-E) |
|---|---|---|---|
| `ProScreen` | Pro dünyası kökü | Renk rolleri (G5). **SK gövdesi:** MARKET OPS · BLOCKCHAIN, piyasa pili BTC / ETH·PAXG / SOL·KEY, REINFORCE·ATTACK·ACTION tuşları, KEY OFFLINE, LIVE · VIRTUAL $, filigran. Classic = matris ekranı aynen | `IOS-ekranlar/karne/m1e/e2/e22/pro-btc-{pro,simple,focus}.png` · `e22/pro-key-{pro,simple}.png` · `e22/pro-paxg-pro.png` · `e23/pro-*.png` · `e24/pro-market-bilgi.png` |
| `TerminalScreen` (item / caravan) | Pro rayı › ITEM TERMINAL | Renk rolleri (G3). **SK:** COINS · OFFERS pili (COINS dürüst boş + OFFLINE, OFFERS = Item modülü), "Official store ›" → CARAVAN · OFFICIAL; modül filtresi SK'de çizilmez | `IOS-ekranlar/karne/m1e/e2/e23/itemTerminal-{pro,simple,focus}.png` · `e23/terminalCaravan-*.png` · `e24/caravan-official.png` |
| `TerminalScreen` (signal) | Signal › Signals kökü | Renk rolleri (G3). **SK:** yalnız Signal içeriği (filtre yok) | `IOS-tema/karne/m1e/e1/e8/signal-*.png` · `IOS-ekranlar/karne/m1e/e2/once-kok/sk-signal-signals.png` |
| `TerminalScreen` (crypto) | SK'de Pro gövdesi | **SK:** "Market'i aç" niyeti → Pro trading gövdesi | (Pro satırı) |
| `ActivityScreen` | Pro rayı › ACTIVITY | Renk rolleri (G8). **SK:** Market/Signal kartları iki katman (başlık + ⓘ + rozet, tek satır, etiket + değer), LFA kartı açıklaması → ⓘ; Signal/Market'e geçiş dünya değiştirir (iOS #42). Classic aynen (§9 D8: Sade Classic Android'e taşınmadı) | `IOS-ekranlar/karne/m1e/e2/e24/activity-sk.png` · `e22/activity-*.png` |
| `LFAScreen` | Train › Dōjō kökü | Renk rolleri (G8); LFA oyun paleti kimlik | `IOS-tema/karne/m1e/e1/e8/lfa-*.png` · `IOS-ekranlar/karne/m1e/e2/once-kok/sk-train-dojo.png` |
| `LFAMiniScreen` | Dōjō › LFA PLAY | Renk rolleri (G8) | `IOS-tema/karne/m1e/e1/e8/lfaPlay-*.png` |
| `LfaEquipmentScreen` | Dōjō › LFA EQUIPMENT | Renk rolleri (G4); altın dolgu kimlik, altın yazı `altinMetin` | `IOS-tema/karne/m1e/e1/e7/lfaEquipment-*.png` |
| `LFALaserScreen` | Dōjō › LFA LASER | Renk rolleri (G8) | iOS M1-E karesi yok |
| `LeaderboardScreen` | Pro rayı › LEADERBOARDS | Renk rolleri (G4) | `IOS-tema/karne/m1e/e1/e8/leaderboards-*.png` |
| `Profiles/WalletScreen` | Pro rayı › WALLET | Renk rolleri (G4); `WALLET_COLORS` söküldü | `IOS-ekranlar/karne/m1e/e2/e21/wallet-*.png` |
| `Profiles/ProfileScreen` | çekmece › PROFILE | Renk rolleri (G4) | `IOS-ekranlar/karne/m1e/e2/e21/profile-*.png` |
| `Profiles/SettingsScreen` | Pro rayı › SETTINGS | Renk rolleri (G4) | `IOS-ekranlar/karne/m1e/e2/e21/settings-*.png` |
| `Profiles/InventoryScreen` | Pro rayı › INVENTORY | Renk rolleri (G4) | `IOS-tema/karne/m1e/e1/e8/inventory-*.png` |
| `Profiles/FriendsScreen` | çekmece › FRIENDS | Renk rolleri (G4) | `IOS-tema/karne/m1e/e1/e8/friends-*.png` |
| `Profiles/AccountInfoScreen` | çekmece › ACCOUNT INFO | Renk rolleri (G4) | `IOS-tema/karne/m1e/e1/e8/accountInfo-*.png` |
| `Profiles/NotificationsScreen` | Pro rayı › NOTIFICATIONS | Renk rolleri (G4) | `IOS-tema/karne/m1e/e1/e7/notifications-*.png` |
| `Profiles/LanguageSelect` | çekmece › LANGUAGE | Renk rolleri (G4) | iOS M1-E karesi yok |
| `RefinementScreen` | Pro rayı › QUANTUM REFORGE | Renk rolleri (G7) | `IOS-tema/karne/m1e/e1/e7/quantumForge-*.png` |
| `MarketScreen` | (Classic Terminal içi) | Renk rolleri (G7); grafik `gorunum`u rollerden | `IOS-tema/karne/m1e/e1/e8/market-*.png` |
| `TerminalProScreen` (TradePairDetail) | çekmece › TRADE | Renk rolleri (G5); `PRO_COLORS` söküldü | `IOS-tema/karne/m1e/e1/e8/trade-*.png` |
| `LastTransactionScreen` · `SwapDetailScreen` | çekmece › HISTORY | Renk rolleri (G7) | `IOS-tema/karne/m1e/e1/e8/history-*.png` |
| `LimitOrderScreen` | çekmece › MY ORDERS | Renk rolleri (G7) | `IOS-tema/karne/m1e/e1/e8/myOrders-*.png` |
| `PnlAnalysis` | çekmece › PNL ANALYSIS | Renk rolleri (G4) | iOS M1-E karesi yok |
| `CreateOrderScreen` | Pro tuşundan (REINFORCE/ATTACK) | Renk rolleri (G7) | iOS'ta ayrı ekran değil (LongShortSheet) |
| `MineRiftScreen` | Pro rayı › MINERIFT | Renk rolleri (G8) | `IOS-tema/karne/m1e/e1/e8/rift-*.png` |
| `MergeFallScreen` | Classic Unity oyunu (SK MERGE FALL ayrı, boş kök) | Renk rolleri (G8) | — |
| `LockScreen` | kilitli modül | Renk rolleri (G6) | — |
| `Legal` (Privacy / Terms) | çekmece › PRIVACY · TERMS | Renk rolleri (G6); **hukuki metin değişmedi** (Reader) | — |
| Giriş akışı: `SignIn` · `Registration` · `ForgotPassword` · `VerifyOtp` · `ResetPassword` · `CreatePassword` · `Welcome` · `Onboarding` · `LinkSolanaWallet` · `Storyboard` · `Splash` | kabuk öncesi | Renk rolleri (G6); onboarding marka gradyanı + splash siyahı kimlik | iOS eşiği M1-C (`karne/skbeat`), M1-E değil |
| `Admin/**` (11 bölüm) | yalnız Classic (RootNavigator Admin) | Renk rolleri (G1 + G2); kullanıcı detayı `/users/:id/memory-core` | — |

## Ölçülen (kod düzeyi)
- `hex_yok` 2232 → **0** (taban `ham_renk` 322 + `klasik_dogrudan` 1910; adlı renk 2 sonradan). Mutasyon 18/18.
- Classic'te her rol çağrısı ikinci argümanını bayt bayt döndürür (`tema.test`: 201 Classic anahtarı — 76 `COLORS` + 125 elle yazılmış — × 23 rol).
- SK dalları jest'te: Pro (5), Item Terminal (3), Signal/crypto (1), Activity (3), Classic dalları yerinde (3) — `ekranlar.test`.
