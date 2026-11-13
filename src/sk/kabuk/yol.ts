/**
 * `SKYol` → RN varışı (A-10 · sk-kabuk2). iOS `SKYol.yurut(_:)`in Android karşılığı.
 *
 * 84 vaka sözleşmeden gelir (`SK_YOLLAR`; iOS `sk` @ abf0592b: 60 + M1-E 2 +
 * M3 9 + M4 7; iOS a8bb2aa0 I4-K2 +6); bu tablo her birine BİR cevap verir:
 *   · `{ rota, params? }` — RN'de bugün gerçekten var olan ekran (ölçüldü:
 *     `src/navigations/types.ts` + `Sidebar/index.tsx`in yaptığı şey).
 *   · `{ bos: gerekçe, bilgi? }` — Android'de o ekran HENÜZ YOK: yol yine bir
 *     yere çıkar — iOS'un M3/M4 boş kökü gibi DÜRÜST BOŞ KÖK (`SkBosKok`:
 *     başlık + ⓘ + tek satır OFFLINE). Sahte satır, örnek kart, "yakında" yok.
 *     `bilgi` = iOS kökünün ⓘ kimliği (yoksa ⓘ çizilmez).
 *
 * EKSİLTME YASAK (sk-kabuk2 kararı, 2026-09-30): iOS'ta olan her yol Android'de
 * de bir yere çıkar. Eski D7 süzgeci ("RN'de ekranı yoksa çip çizilmez") yol
 * çiplerinden KALKTI; yalnız `henuzYok` çipleri (iOS'ta da kapalı) çizilmez.
 *
 * A-13 KAYIT KANCASI (2026-10-01): bu dosya TABANDIR (`YOL_TABANI`) ve dilimler
 * ona dokunmaz. Ekran doğunca dilim kendi `src/sk/ekranlar/<grup>/rotalar.ts`
 * dosyasına yolu yazar; `yolTablosu()` grupları tabanın üstüne bindirir
 * (`bos` → `rota`). Kabuk kodu değişmez; grup dosyası geri alınırsa yol
 * dürüst boş köke döner.
 *
 * ⚠ HER VAKA BURADA OLMAK ZORUNDA: `__tests__/sk-kabuk/yol.test.ts` 78/78 sayar,
 *   sayıyı tablodan hesaplar ve çift kaydı (`kayitDenetimi`) kırmızı yakar.
 *   Bilinmeyen bir ad sessizce boş sayılamaz — o zaman bir ekran eklendiğinde
 *   kimse fark etmezdi.
 */
import type { NavigationProp } from '@react-navigation/native';
import type { SkYol } from './sozlesme';
import { useTerminalStore } from '../../screens/TerminalScreen/store/terminalStore';
import { MODULE_REGISTRY } from '../../store/moduleStore';
import { BOS_KOK_ROTASI, skGruplari, type SkGrupRotalari } from '../ekranlar/kayit';

export type SkRnHedefi =
  | { rota: string; params?: Record<string, unknown>; /** gitmeden önce koşar (modül seçimi) */ once?: () => void }
  | null;

export type SkBosKokHedefi = { bos: string; bilgi?: string };
type Tablo = Record<SkYol, SkRnHedefi | SkBosKokHedefi>;

/** İtilen boş kökün rota adı (tanım `ekranlar/kayit.ts`te; kabuk buradan okur). */
export { BOS_KOK_ROTASI };

const profil = (screen: string): SkRnHedefi => ({ rota: 'Profile', params: { screen } });
const modul = (m: 'item' | 'signal' | 'crypto' | 'caravan'): SkRnHedefi => ({
  rota: 'ModuleMain',
  once: () => useTerminalStore.getState().setActiveModule(m),
});
/** Classic çekmecesinin kilitli modül davranışı birebir (`Sidebar.handleSelectModule`). */
const kilitli = (id: keyof typeof MODULE_REGISTRY): SkRnHedefi => ({
  rota: 'LockScreen',
  // Gezinme anında okunur: kilit metni uygulamanın o anki dilinde (RN-ch-dil).
  get params() {
    return { title: MODULE_REGISTRY[id].label, subtitle: MODULE_REGISTRY[id].lockMessage };
  },
});

/** Taban (A-10, ölçüm 2026-09-30: 27 ekran · 51 boş kök). Dilimler buraya yazmaz. */
export const YOL_TABANI: Tablo = {
  // ── raydakiler ────────────────────────────────────────────────────────
  activity:       { rota: 'Activity' },
  itemTerminal:   modul('item'),
  quantumForge:   profil('Refinement'),        // Classic çekmecesi: "Refinement" = Quantum Reforge
  inventory:      profil('Inventory'),
  leaderboards:   { rota: 'Leaderboard' },
  wallet:         profil('Wallet'),
  streakHub:      { bos: 'RN 1.3: Streak Hub ekranı yok' },
  dailyChallenge: { bos: 'RN 1.3: Daily Challenge ekranı yok' },
  achievements:   { bos: 'RN 1.3: Achievements ekranı yok' },
  highwayPass:    { bos: 'RN 1.3: Highway Pass ekranı yok' },
  liveEvents:     { bos: 'RN 1.3: Live Events ekranı yok' },
  vip:            { bos: 'RN 1.3: VIP ekranı yok' },
  orders:         { bos: 'RN 1.3: Order Hub ekranı yok (LimitOrderScreen = MY ORDERS)' },
  clash:          { bos: 'RN 1.3: Clash ekranı yok' },
  fightArena:     kilitli('FightArena'),        // Classic'te kilitli modül: LockScreen (bugünkü davranış)
  rift:           { rota: 'MineRift' },
  sefer:          { bos: 'RN 1.3: Sefer ekranı yok' },
  hunt:           { bos: 'RN 1.3: Hunt ekranı yok' },
  honestPart:     { bos: 'RN 1.3: Proving Ledger ekranı yok' },
  games:          { bos: 'RN 1.3: Games Hub ekranı yok' },
  tutorials:      { bos: 'RN 1.3: Tutorials ekranı yok' },
  settings:       profil('Settings'),
  notifications:  profil('Notifications'),
  signal:         modul('signal'),
  lfa:            { rota: 'LFA' },
  lfaPlay:        { rota: 'LFAMiniScreen' },
  lfaEquipment:   { rota: 'LfaEquipment' },
  lfaLaser:       { rota: 'LFALaserScreen' },
  dojoHome:       { bos: 'RN 1.3: Dōjō Home ekranı yok' },
  packs:          { bos: 'RN 1.3: Packs sekmesi yok (satın alma sheet ile, A-4)' },
  // M1-E · E-2: TRUE MIND iOS'ta Activity'nin `TrueMindCard` çıpası. Blok 147: RN Activity'de kart
  // doğdu; yolu `ekranlar/salon/rotalar.ts` TME kapısıyla açar. Bu TABAN kaydı yedektir (A-13).
  trueMind:       { bos: 'RN 1.3: Activity ekranında TRUE MIND kartı yok (iOS: Activity çıpası)' },
  // D-a (iOS 58be9bb5, KARAR 65 c): çekmece "STREAK & QUESTS" ikiye — STREAK → streakHub ·
  // DAILY QUESTS → iOS'ta Activity'nin `QuestStripView` çıpası ("quests"). Kuyruk a8: RN Activity'de
  // şerit doğdu; yolu A-26 `ekranlar/gorev/rotalar.ts` sunucu kapısıyla açar (iOS 9c31896f, KARAR 61).
  // Bu TABAN kaydı yedektir: grup dosyası geri alınırsa yol yine dürüst boş köke döner (A-13).
  dailyQuests:    { bos: 'RN 1.3: Activity ekranında DAILY QUESTS şeridi yok (iOS: Activity çıpası)' },
  // K6 Train (iOS sk-k6-birlesim-6): Train · Lessons rayının dört çipi `henuzYok`tan yola geçti
  // (LESSONS · PATHS · MASTERCLASS · PROGRESS); RN'de Train ekranları yok → dürüst boş kök.
  trainDersler:   { bos: 'RN: SK Train ders listesi yok (iOS SKDersListesi)' },
  trainYollar:    { bos: 'RN: SK Train yollar ekranı yok (iOS SKYollar)' },
  trainUstalik:   { bos: 'RN: SK Train ustalık çıpası yok (iOS SKYollar › ustalikCipasi)' },
  trainIlerleme:  { bos: 'RN: SK Train ilerleme ekranı yok (iOS SKTrainIlerleme)' },
  // M2 I3-k: Workshop PACKS = SK açık oranlı paketler (mağaza `packs` çekmecede kalır).
  skPacks:        { bos: 'RN: SK açık oranlı paketler ekranı yok (iOS SKPaketlerKoku)', bilgi: 'packs.odds' },
  // ── rayda olmayan, çekmecede olanlar ──────────────────────────────────
  profile:              profil('ProfileScreen'),
  accountInfo:          profil('AccountInfo'),
  trade:                { rota: 'ModulePro' },  // RN "Trade" = TerminalPro (ModulePro)
  friends:              profil('Friends'),
  worldChat:            { bos: 'RN 1.3: World Chat ekranı yok' },
  dmInbox:              { bos: 'RN 1.3: DM ekranı yok' },
  market:               modul('crypto'),        // Classic çekmecesi: Market → activeModule 'crypto'
  history:              { rota: 'LastTransactionScreen' },
  pnlAnalysis:          { rota: 'PnlAnalysis' },
  dayLedger:            { bos: 'RN 1.3: Day Ledger yok' },
  recordHall:           { bos: 'RN 1.3: Record Hall yok' },
  kazanimDolabi:        { bos: 'RN 1.3: Locker yok' },
  kazanimSicili:        { bos: 'RN 1.3: Sicil yok' },
  kanitKozmetikleri:    { bos: 'RN 1.3: Proof Skins yok' },
  rewards:              { bos: 'RN 1.3: Rewards ekranı yok' },
  userStats:            { bos: 'RN 1.3: Stats ekranı yok' },
  showcaseManagement:   { bos: 'RN 1.3: Showcase yok' },
  stanceChamber:        { bos: 'RN 1.3: Stance Chamber yok' },
  myOrders:             { rota: 'LimitOrderScreen' },
  terminalCaravan:      modul('caravan'),
  subscriptionStatus:   { bos: 'RN 1.3: abonelik durumu sheet ile (A-4), ekran yok' },
  purchaseSubscriptions:{ bos: 'RN 1.3: abonelik satın alma sheet ile (A-4), ekran yok' },
  purchaseGold:         { bos: 'RN 1.3: gold satın alma ekranı yok (A-4 TOPUP)' },
  notificationsSettings:{ bos: 'RN 1.3: bildirim ayarları ekranı yok' },
  graphicsSettings:     { bos: 'RN 1.3: grafik ayarları ekranı yok' },
  chooseLanguage:       profil('LanguageSelect'),
  privacyPolicy:        { rota: 'PrivacyPolicy' },
  termsOfUse:           { rota: 'TermsOfUse' },
  openSourceLicenses:   { rota: 'OpenSourceLicenses' },   // X151 — yasal alan (Terms/Privacy yanı)
  updatePassword:       { bos: 'RN 1.3: şifre değiştirme ekranı yok' },
  // Orkestra 10-01, iOS paritesi: iOS çekmecesinde ONBOARDING 1.3 turuna gider; tur A-23 grubunda
  // (`SkRehberOnboarding`). Uyanış (`SkUyanis`, A-8) çekmecede değil — yığında kayıtlı, dev probe açar.
  onboarding:           { bos: 'RN tabanında Onboarding turu yok; tur A-23 rehber grubunda (iOS Onboarding)' },
  // ── M3 yüzeyleri (iOS I4-K boş kök; ⓘ kimliği iOS kökününki) ─────────────
  arcade:               { bos: 'RN: SK Arcade ekranı yok (iOS SKArcadeKoku)', bilgi: 'arcade.page' },
  events:               { bos: 'RN: SK Events ekranı yok (iOS SKEventsKoku)', bilgi: 'events.page' },
  manipulation:         { bos: 'RN: SK Manipulation ekranı yok (iOS SKManipulationEkrani)', bilgi: 'manip.page' },
  tokenLaunch:          { bos: 'RN: SK Token Launch ekranı yok (iOS SKTokenLaunchEkrani)', bilgi: 'launch.page' },
  council:              { bos: 'RN: SK Council ekranı yok (iOS SKCouncilKoku)', bilgi: 'council.page' },
  vote:                 { bos: 'RN: SK Vote ekranı yok (iOS SKVoteKoku)', bilgi: 'vote.page' },
  hallOfChampions:      { bos: 'RN: SK Hall of Champions ekranı yok (iOS SKHallOfChampionsKoku)', bilgi: 'hall.page' },
  transparency:         { bos: 'RN: SK Transparency ekranı yok (iOS SKTransparencyKoku)', bilgi: 'transparency.page' },
  inviteGift:           { bos: 'RN: SK Invite & Gift ekranı yok (iOS SKInviteGiftKoku)', bilgi: 'invite.page' },
  // ── M4 yüzeyleri (iOS I5-0 boş kök) ─────────────────────────────────────
  lfk:                  { bos: 'RN: SK LFK sayfası yok (iOS SKLfkKoku)', bilgi: 'lfa.page' },
  laser:                { bos: 'RN: SK Laser ekranı yok (iOS SKLaserKoku; RN LFALaserScreen = Dōjō LFA LASER)', bilgi: 'lfa.reflex' },
  lsa:                  { bos: 'RN: SK LSA ekranı yok (iOS SKLsaKoku)', bilgi: 'lfa.focus' },
  // RN `MergeFallScreen` Classic'in Unity oyunudur; SK MERGE FALL ayrı ekran (iOS SKMergeFallEkrani).
  mergeFall:            { bos: 'RN: SK Merge Fall ekranı yok (iOS SKMergeFallKoku)', bilgi: 'mf.page' },
  arenaDuel:            { bos: 'RN: SK Arena düellosu yok (iOS SKArenaDuelKoku)', bilgi: 'arena.duel' },
  arenaRoyale:          { bos: 'RN: SK PVP Royale yok (iOS SKArenaRoyaleKoku)', bilgi: 'arena.royale' },
  // iOS kökü de ⓘ'siz (`bilgi: nil`): sayfa iOS'a bağlanınca burası da bağlanır.
  btcFall:              { bos: 'RN: SK BTC Fall ekranı yok (iOS SKBtcFallKoku)' },
  // ── kabuk 2 yüzeyleri (iOS I4-K2 a8bb2aa0; ⓘ kimliği iOS sayfasınınki, yoksa ⓘ yok) ──
  skEnvanter:           { bos: 'RN: SK Inventory kökü yok (iOS SKEnvanterKoku, iskelet)', bilgi: 'inventory.nft' },
  skBoards:             { bos: 'RN: SK Boards kökü yok (iOS SKBoardsKoku, iskelet)', bilgi: 'boards.periods' },
  skUyarilar:           { bos: 'RN: SK Alerts kökü yok (iOS SKUyarilarKoku, iskelet)', bilgi: 'notify.page' },
  skAkis:               { bos: 'RN: LIVE FLOW sayfası yok (iOS SKAkisSayfasi = SKAkisPaneli)' },
  skJeton:              { bos: 'RN: TOKEN REPORT sayfası yok (iOS SKJetonSayfasi)' },
  // sk-rn-sk-streak (iOS 9a1a34fe `SKYol.skStreak`): SK › STREAK sayfası; ekranı A-18 ilerleme grubu açar.
  // Bu TABAN kaydı yedektir: grup satırı geri alınırsa yol dürüst boş köke döner (A-13).
  skStreak:             { bos: 'RN tabanında SK Streak sayfası yok (iOS SKStreakKoku)', bilgi: 'streak.page' },
  skSinyalTahtasi:      { bos: 'RN: SIGNAL BOARD sayfası yok (iOS SKSinyalTahtasiSayfasi = SKTahtaPaneli)' },
};

/** Tabanın üstüne grup kayıtları: grubun yolu tabandaki cevabın yerini alır. */
export const tabloyaBindir = (taban: Tablo, gruplar: Readonly<Record<string, SkGrupRotalari>>): Tablo => {
  const t: Tablo = { ...taban };
  for (const g of Object.values(gruplar)) Object.assign(t, g.yollar);
  return t;
};

let birlesik: Tablo | undefined;
/**
 * 78 vakanın bugünkü cevabı (taban + gruplar). İlk okumada bir kez kurulur:
 * grup ekranı `yolYurut`u import ettiğinde döngüsel import açılışta
 * yarım modül okumasın diye.
 */
export const yolTablosu = (): Tablo => {
  if (!birlesik) birlesik = tabloyaBindir(YOL_TABANI, skGruplari());
  return birlesik;
};

/** RN'de bugün ekranı olan varış; boş köklü yolda `null`. */
export const rnHedefi = (yol: SkYol): SkRnHedefi => {
  const h = yolTablosu()[yol];
  if (!h || 'bos' in h) return null;
  return h;
};

/** Yol Android'de henüz ekransızsa boş kökün tanımı. */
export const bosKok = (yol: SkYol): SkBosKokHedefi | undefined => {
  const h = yolTablosu()[yol];
  return h && 'bos' in h ? h : undefined;
};

/** Bu yolun Android'de bugün GERÇEK bir ekranı var mı (ⓘ LIVE VALUES "ALREADY BUILT"). */
export const yolEkraniVarMi = (yol: SkYol): boolean => rnHedefi(yol) !== null;

/**
 * iOS `SKYol.yurut(_:)` — adı bilinen bir yere gitmek. Her yol bir yere çıkar:
 * ekranı varsa o ekran, yoksa itilen boş kök (`SkBosKok`, kendi başlığıyla).
 */
export const yolYurut = (yol: SkYol, navigation: NavigationProp<any>): boolean => {
  const nav = navigation.navigate as (ad: string, p?: object) => void;
  const h = rnHedefi(yol);
  if (!h) {
    if (!bosKok(yol)) return false; // tabloda yok: test kırmızı, uydurma varış yok
    nav(BOS_KOK_ROTASI, { yol });
    return true;
  }
  h.once?.();
  nav(h.rota, h.params);
  return true;
};
