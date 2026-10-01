/**
 * `SKYol` → RN rotası (A-10). iOS `SKYol.yurut(_:)`in Android karşılığı.
 *
 * 60 vaka sözleşmeden gelir (`SK_YOLLAR`); bu tablo her birine BİR cevap verir:
 *   · `{ rota, params? }` — RN'de bugün gerçekten var olan ekran (ölçüldü:
 *     `src/navigations/types.ts` + `Sidebar/index.tsx`in yaptığı şey).
 *   · `null` + gerekçe — RN 1.3'te o ekran YOK. Çip ve çekmece satırı
 *     ÇİZİLMEZ (ANDROID-MIMARI-NOTU §2.1 A-10 · D7 M1-E kuralı: yapılmamış
 *     şey gösterilmez; "yakında" yazılmaz). Eksiltme değil: iOS'ta olan şey
 *     Android'de A-8/A-9/A-12 ile doğdukça bu tabloda `null` → rota olur ve
 *     çip kendiliğinden görünür — kabuk kodu değişmez.
 *
 * ⚠ HER VAKA BURADA OLMAK ZORUNDA: `__tests__/sk-kabuk/yol.test.ts` 60/60 sayar.
 *   Bilinmeyen bir ad sessizce "yok" sayılamaz — o zaman bir ekran eklendiğinde
 *   kimse fark etmezdi.
 */
import type { NavigationProp } from '@react-navigation/native';
import type { SkYol } from './sozlesme';
import { useTerminalStore } from '../../screens/TerminalScreen/store/terminalStore';
import { MODULE_REGISTRY } from '../../store/moduleStore';

export type SkRnHedefi =
  | { rota: string; params?: Record<string, unknown>; /** gitmeden önce koşar (modül seçimi) */ once?: () => void }
  | null;

type Tablo = Record<SkYol, SkRnHedefi | { yok: string }>;

const profil = (screen: string): SkRnHedefi => ({ rota: 'Profile', params: { screen } });
const modul = (m: 'item' | 'signal' | 'crypto' | 'caravan'): SkRnHedefi => ({
  rota: 'ModuleMain',
  once: () => useTerminalStore.getState().setActiveModule(m),
});
/** Classic çekmecesinin kilitli modül davranışı birebir (`Sidebar.handleSelectModule`). */
const kilitli = (id: keyof typeof MODULE_REGISTRY): SkRnHedefi => ({
  rota: 'LockScreen',
  params: { title: MODULE_REGISTRY[id].label, subtitle: MODULE_REGISTRY[id].lockMessage },
});

export const YOL_TABLOSU: Tablo = {
  // ── raydakiler ────────────────────────────────────────────────────────
  activity:       { rota: 'Activity' },
  itemTerminal:   modul('item'),
  quantumForge:   profil('Refinement'),        // Classic çekmecesi: "Refinement" = Quantum Reforge
  inventory:      profil('Inventory'),
  leaderboards:   { rota: 'Leaderboard' },
  wallet:         profil('Wallet'),
  streakHub:      { yok: 'RN 1.3: Streak Hub ekranı yok' },
  dailyChallenge: { yok: 'RN 1.3: Daily Challenge ekranı yok' },
  achievements:   { yok: 'RN 1.3: Achievements ekranı yok' },
  highwayPass:    { yok: 'RN 1.3: Highway Pass ekranı yok' },
  liveEvents:     { yok: 'RN 1.3: Live Events ekranı yok' },
  vip:            { yok: 'RN 1.3: VIP ekranı yok' },
  orders:         { yok: 'RN 1.3: Order Hub ekranı yok (LimitOrderScreen = MY ORDERS)' },
  clash:          { yok: 'RN 1.3: Clash ekranı yok' },
  fightArena:     kilitli('FightArena'),        // Classic'te kilitli modül: LockScreen (bugünkü davranış)
  rift:           { rota: 'MineRift' },
  sefer:          { yok: 'RN 1.3: Sefer ekranı yok' },
  hunt:           { yok: 'RN 1.3: Hunt ekranı yok' },
  honestPart:     { yok: 'RN 1.3: Proving Ledger ekranı yok' },
  games:          { yok: 'RN 1.3: Games Hub ekranı yok' },
  tutorials:      { yok: 'RN 1.3: Tutorials ekranı yok' },
  settings:       profil('Settings'),
  notifications:  profil('Notifications'),
  signal:         modul('signal'),
  lfa:            { rota: 'LFA' },
  lfaPlay:        { rota: 'LFAMiniScreen' },
  lfaEquipment:   { rota: 'LfaEquipment' },
  lfaLaser:       { rota: 'LFALaserScreen' },
  dojoHome:       { yok: 'RN 1.3: Dōjō Home ekranı yok' },
  packs:          { yok: 'RN 1.3: Packs sekmesi yok (satın alma sheet ile, A-4)' },
  // ── rayda olmayan, çekmecede olanlar ──────────────────────────────────
  profile:              profil('ProfileScreen'),
  accountInfo:          profil('AccountInfo'),
  trade:                { rota: 'ModulePro' },  // RN "Trade" = TerminalPro (ModulePro)
  friends:              profil('Friends'),
  worldChat:            { yok: 'RN 1.3: World Chat ekranı yok' },
  dmInbox:              { yok: 'RN 1.3: DM ekranı yok' },
  market:               modul('crypto'),        // Classic çekmecesi: Market → activeModule 'crypto'
  history:              { rota: 'LastTransactionScreen' },
  pnlAnalysis:          { rota: 'PnlAnalysis' },
  dayLedger:            { yok: 'RN 1.3: Day Ledger yok' },
  recordHall:           { yok: 'RN 1.3: Record Hall yok' },
  kazanimDolabi:        { yok: 'RN 1.3: Locker yok' },
  kazanimSicili:        { yok: 'RN 1.3: Sicil yok' },
  kanitKozmetikleri:    { yok: 'RN 1.3: Proof Skins yok' },
  rewards:              { yok: 'RN 1.3: Rewards ekranı yok' },
  userStats:            { yok: 'RN 1.3: Stats ekranı yok' },
  showcaseManagement:   { yok: 'RN 1.3: Showcase yok' },
  stanceChamber:        { yok: 'RN 1.3: Stance Chamber yok' },
  myOrders:             { rota: 'LimitOrderScreen' },
  terminalCaravan:      modul('caravan'),
  subscriptionStatus:   { yok: 'RN 1.3: abonelik durumu sheet ile (A-4), ekran yok' },
  purchaseSubscriptions:{ yok: 'RN 1.3: abonelik satın alma sheet ile (A-4), ekran yok' },
  purchaseGold:         { yok: 'RN 1.3: gold satın alma ekranı yok (A-4 TOPUP)' },
  notificationsSettings:{ yok: 'RN 1.3: bildirim ayarları ekranı yok' },
  graphicsSettings:     { yok: 'RN 1.3: grafik ayarları ekranı yok' },
  chooseLanguage:       profil('LanguageSelect'),
  privacyPolicy:        { rota: 'PrivacyPolicy' },
  termsOfUse:           { rota: 'TermsOfUse' },
  updatePassword:       { yok: 'RN 1.3: şifre değiştirme ekranı yok' },
  onboarding:           { rota: 'SkUyanis' },  // A-8: SK uyanışı (eşik + 13 vuruş); iOS'ta bu satır 1.3 turuna gider
};

export const rnHedefi = (yol: SkYol): SkRnHedefi => {
  const h = YOL_TABLOSU[yol];
  if (!h || 'yok' in h) return null;
  return h;
};

/** Bu yol Android'de bugün gidilebilir mi (çip/satır çizilir mi). */
export const yolHazirMi = (yol: SkYol): boolean => rnHedefi(yol) !== null;

/** iOS `SKYol.yurut(_:)` — adı bilinen bir yere gitmek. */
export const yolYurut = (yol: SkYol, navigation: NavigationProp<any>): boolean => {
  const h = rnHedefi(yol);
  if (!h) return false;
  h.once?.();
  (navigation.navigate as (ad: string, p?: object) => void)(h.rota, h.params);
  return true;
};
