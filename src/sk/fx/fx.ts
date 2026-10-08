/**
 * SK EFEKT KATMANI — TEK SOYUTLAMA (A-8).
 *
 * Ekranlar ses, haptik ve parçacığı YALNIZ buradan çağırır: `fx.ses(...)`,
 * `fx.his(...)`, `fx.yay(...)`. Arkadaki kütüphane A-5 spike'ının kararına
 * bağlıdır (Skia · `react-native-audio-api` · haptic); karar gelince yalnız bu
 * dosyanın ADAPTÖRLERİ değişir, çağıranlar değişmez.
 *
 * ═══ BUGÜNKÜ ADAPTÖRLER (karar gelmeden, en az bağımlı yol) ═══
 *  · Haptik: `react-native-haptic-feedback` (repoda var, A-10 `his.ts` aynı).
 *  · Parçacık: saf fizik (`parcacik.ts`, iOS `SKParcacikFizigi` birebir) +
 *    `react-native-svg` katmanı, `requestAnimationFrame` ile YALNIZ havuz
 *    doluyken akar (`SkParcacikKatmani`). Skia gelirse yalnız çizici değişir.
 *  · Ses: **YOK**. RN'de sentez/örnek çalan kütüphane yok (A-5 `audio-api`
 *    ölçümü bekliyor). Sessiz adaptör çağrıyı düşürmez, SAYAR (`sesGunlugu`,
 *    `eylemGunlugu`): iOS'un çaldığı her an Android'de de aynı yerde çağrılır,
 *    test bunu ölçer. Oyuncu bugün ses DUYMAZ — rapor bunu "yok" diye yazar.
 *
 * ═══ A-5 · iOS `SFXManager` ROLLERİ (e1f33f22) ═══
 *  · `fx.eylem(ActionSound, his?)` = `playEnhanced(_:haptic:)` (yeni yüzey sesi)
 *  · `fx.sistem(SFX, his?)`        = `play(_:haptic:)` / `playEnhanced(SFX)`
 *  · `fx.his(HapticEvent)`         = `haptic(_:)` — altı olay birebir
 *  · AYAR: her çağrı ateşleme anında `sfxEnabled` / `hapticEnabled`ı okur
 *    (`ayar.ts`); kapı ADAPTÖRÜN ÖNÜNDE durur, adaptör değişse de kalır.
 *    Kabuk `his()` ve paket `paketHissi()` buraya devreder — `src/sk` altında
 *    haptik kütüphanesini yalnız bu dosya içe aktarır (`toren_ses` nöbeti T4).
 *  · Blok 79: kapı BÜTÜN `src` içindir — Classic'in doğrudan haptikleri
 *    `fx.his`e, `Vibration` desenleri `fx.titresim`e geçti (`his_ayar` H4).
 *    Desen Android'e özgü (iOS'ta karşılığı yok); aynı desen çalar, yalnız
 *    `hapticEnabled` kapalıyken çalmaz.
 */
import { Vibration } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { havuz, type ParcacikTuru } from './parcacik';
import { geriBildirimAyari } from './ayar';
import type { EsyaKademesi } from '../ekranlar/defterler/sicil/envanter';

/** iOS `SKSes` — sentez kiti adları birebir. */
export type SesTuru =
  | 'click' | 'thock' | 'tick' | 'heartbeat' | 'chime' | 'hiss' | 'whoosh' | 'clang'
  | 'wake' | 'hammer' | 'stamp' | 'rarity' | 'crate' | 'fire' | 'zap' | 'target';

export type SesSecenegi = { kazanc?: number; perde?: number };

/** iOS `ActionSound` (kimlik sting'leri hariç — RN'de kuşanma sistemi yok). */
export type EylemSesi =
  | 'buy' | 'sell' | 'win' | 'loss' | 'tradeOpen' | 'attack' | 'harvest' | 'select' | 'tab'
  | 'action' | 'equip' | 'unequip' | 'login' | 'error' | 'mantra' | 'step' | 'lfaHit' | 'lfaDash'
  | 'equipParagon' | 'equipAncient' | 'equipPrimal';
/** iOS `SFX` (sistem sesi ailesi). */
export type SistemSesi = 'tap' | 'combo' | 'success' | 'rare' | 'error' | 'dismiss';
export type SesAilesi = 'eylem' | 'sistem';

export type SesAdaptoru = {
  ad: string;
  hazirla: () => void;
  cal: (tur: SesTuru, s: SesSecenegi) => void;
  /** iOS `playEnhanced(ActionSound)` · `play(SFX)`. */
  calEylem: (aile: SesAilesi, ses: EylemSesi | SistemSesi) => void;
};
/**
 * iOS `HapticEvent` birebir: light · medium · heavy · successPop · warning · selectionChange.
 * Blok 84: + iOS `hapticFeedback(style: .rigid/.soft)` (yenilgi töreni · LFA çıkarma ·
 * Dōjō whiff) ve `hata` = iOS `HapticManager.fire(.error)` (rigid + 80 ms sonra rigid).
 * Blok 86: `agirBasari` = iOS `HapticManager.fire(.success)` (heavy + 80 ms sonra success;
 * LFA kuşanma başarısı).
 */
export type HisTuru =
  | 'light' | 'medium' | 'heavy' | 'success' | 'uyari' | 'secim' | 'rigid' | 'soft' | 'hata' | 'agirBasari';
export type HisAdaptoru = { ad: string; tetikle: (tur: HisTuru) => void };

/** Son çağrılar (en çok 64) — sessiz adaptörün dürüst kaydı ve testlerin ölçüsü. */
export const sesGunlugu: Array<{ tur: SesTuru; kazanc: number; perde: number }> = [];
export const eylemGunlugu: Array<{ aile: SesAilesi; ses: EylemSesi | SistemSesi }> = [];

export const SESSIZ: SesAdaptoru = {
  ad: 'sessiz (A-5 kararı bekleniyor)',
  hazirla: () => {},
  cal: (tur, s) => {
    sesGunlugu.push({ tur, kazanc: s.kazanc ?? 1, perde: s.perde ?? 1 });
    if (sesGunlugu.length > 64) sesGunlugu.shift();
  },
  calEylem: (aile, ses) => {
    eylemGunlugu.push({ aile, ses });
    if (eylemGunlugu.length > 64) eylemGunlugu.shift();
  },
};

/** iOS `UIImpactFeedbackGenerator` · `UINotificationFeedbackGenerator` · `UISelectionFeedbackGenerator`. */
const HAPTIK_TURU = {
  light: 'impactLight',
  medium: 'impactMedium',
  heavy: 'impactHeavy',
  success: 'notificationSuccess',
  uyari: 'notificationWarning',
  secim: 'selection',
  rigid: 'rigid',
  soft: 'soft',
} as const;

const HAPTIK_AYAR = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
export const HAPTIK: HisAdaptoru = {
  ad: 'react-native-haptic-feedback',
  tetikle: tur => {
    try {
      if (tur === 'agirBasari') {
        // iOS `HapticManager.fire(.success)`: heavy, 80 ms sonra success bildirimi.
        ReactNativeHapticFeedback.trigger('impactHeavy', HAPTIK_AYAR);
        setTimeout(() => {
          try {
            ReactNativeHapticFeedback.trigger('notificationSuccess', HAPTIK_AYAR);
          } catch {}
        }, 80);
        return;
      }
      if (tur === 'hata') {
        // iOS `HapticManager.fire(.error)`: rigid, 80 ms sonra ikinci rigid.
        ReactNativeHapticFeedback.trigger('rigid', HAPTIK_AYAR);
        setTimeout(() => {
          try {
            ReactNativeHapticFeedback.trigger('rigid', HAPTIK_AYAR);
          } catch {}
        }, 80);
        return;
      }
      ReactNativeHapticFeedback.trigger(HAPTIK_TURU[tur], HAPTIK_AYAR);
    } catch {}
  },
};

/** iOS `SFXManager.identitySting(for:)` — kimlik hattı eşyaları (sting'i olanlar). */
const KIMLIK_KODLARI = new Set([
  'BUSHIDO_ZANSHIN_BLADE', 'BUSHIDO_MUSHIN_KEYS', 'BUSHIDO_ENSO_BRUSH', 'BUSHIDO_FUDO_EMBER', 'BUSHIDO_IKKEN_TAIKO',
  'TEMPEST_RAIKO_FANG', 'TEMPEST_ARASHI_KEYS', 'TEMPEST_KAMINARI_DRUM', 'TEMPEST_DENKO_COIL', 'TEMPEST_SUSANOO_BANNER',
  'TETSU_ANVIL', 'TETSU_HAMMER', 'TETSU_CHAIN', 'TETSU_BRAND', 'TETSU_CORE',
]);
/** iOS `playEquip(tier:)` — kademe → (ses, ilk vuruş). */
const KUSANMA: Record<EsyaKademesi, [EylemSesi, HisTuru]> = {
  STANDARD: ['equip', 'medium'],
  PARAGON: ['equipParagon', 'heavy'],
  ANCIENT: ['equipAncient', 'heavy'],
  PRIMAL_ANCIENT: ['equipPrimal', 'heavy'],
};

let ses: SesAdaptoru = SESSIZ;
let his: HisAdaptoru = HAPTIK;

/** Spike kararı geldiğinde tek değişiklik yeri. */
export const adaptorleriKur = (a: { ses?: SesAdaptoru; his?: HisAdaptoru }) => {
  if (a.ses) ses = a.ses;
  if (a.his) his = a.his;
};

/** iOS `haptic(_:)` — `hapticEnabled` kapalıysa hiçbir şey. */
const hisCal = (tur: HisTuru) => {
  if (geriBildirimAyari().his) his.tetikle(tur);
};
/** iOS `playEnhanced` / `play` — `sfxEnabled` kapalıysa ses düşer, haptik sürer. */
const sesCal = (aile: SesAilesi, s: EylemSesi | SistemSesi, h?: HisTuru) => {
  if (geriBildirimAyari().ses) ses.calEylem(aile, s);
  if (h) hisCal(h);
};

export const fx = {
  sesHazirla: () => ses.hazirla(),
  // iOS `SKSesCalar`: sentez kiti de `sfxEnabled`a uyar ("iki ayrı ses kapalı olmaz").
  ses: (tur: SesTuru, s: SesSecenegi = {}) => {
    if (geriBildirimAyari().ses) ses.cal(tur, s);
  },
  his: (tur: HisTuru = 'light') => hisCal(tur),
  /** Classic titreşim deseni (ms dizisi) — `hapticEnabled` kapalıysa çalmaz. */
  titresim: (desen: number[]) => {
    if (geriBildirimAyari().his) Vibration.vibrate(desen);
  },
  titresimIptal: () => Vibration.cancel(),
  eylem: (s: EylemSesi, h?: HisTuru) => sesCal('eylem', s, h),
  sistem: (s: SistemSesi, h?: HisTuru) => sesCal('sistem', s, h),
  /**
   * iOS `SFXManager.playEquip(tier:itemCode:)` — kademe merdiveni: Standard medium ·
   * Paragon heavy · Ancient heavy + 150 ms success · Primal heavy + 120 ms success +
   * 260 ms heavy. Kimlik eşyasında sting katmanı: Ancient 400 ms light · Primal 750 ms
   * success (sting sesinin kendisi RN ses kataloğunda yok; adaptör bugün sessiz).
   */
  kusanma: (tier: EsyaKademesi, itemCode?: string | null) => {
    const [s, h] = KUSANMA[tier];
    sesCal('eylem', s, h);
    const sonra = (ms: number, t: HisTuru) => setTimeout(() => hisCal(t), ms);
    if (tier === 'ANCIENT') sonra(150, 'success');
    if (tier === 'PRIMAL_ANCIENT') {
      sonra(120, 'success');
      sonra(260, 'heavy');
    }
    if (itemCode && KIMLIK_KODLARI.has(itemCode)) {
      if (tier === 'ANCIENT') sonra(400, 'light');
      if (tier === 'PRIMAL_ANCIENT') sonra(750, 'success');
    }
  },
  /** Prototipin `emit(kind, x, y, count, power)`i — `nokta` pencere koordinatı. */
  yay: (tur: ParcacikTuru, nokta: { x: number; y: number }, sayi: number, guc: number) =>
    havuz.yay(tur, nokta.x, nokta.y, sayi, guc),
  adaptorler: () => ({ ses: ses.ad, his: his.ad, parcacik: 'svg + requestAnimationFrame' }),
};
