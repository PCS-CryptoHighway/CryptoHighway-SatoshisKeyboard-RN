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
 *    ölçümü bekliyor). Sessiz adaptör çağrıyı düşürmez, SAYAR (`sesGunlugu`):
 *    iOS'un çaldığı her an Android'de de aynı yerde çağrılır, test bunu ölçer.
 *    Oyuncu bugün ses DUYMAZ — rapor bunu "ölçülemedi/yok" diye yazar.
 */
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { havuz, type ParcacikTuru } from './parcacik';

/** iOS `SKSes` — sentez kiti adları birebir. */
export type SesTuru =
  | 'click' | 'thock' | 'tick' | 'heartbeat' | 'chime' | 'hiss' | 'whoosh' | 'clang'
  | 'wake' | 'hammer' | 'stamp' | 'rarity' | 'crate' | 'fire' | 'zap' | 'target';

export type SesSecenegi = { kazanc?: number; perde?: number };

export type SesAdaptoru = { ad: string; hazirla: () => void; cal: (tur: SesTuru, s: SesSecenegi) => void };
export type HisTuru = 'light' | 'medium' | 'success';
export type HisAdaptoru = { ad: string; tetikle: (tur: HisTuru) => void };

/** Son çağrılar (en çok 64) — sessiz adaptörün dürüst kaydı ve testlerin ölçüsü. */
export const sesGunlugu: Array<{ tur: SesTuru; kazanc: number; perde: number }> = [];

export const SESSIZ: SesAdaptoru = {
  ad: 'sessiz (A-5 kararı bekleniyor)',
  hazirla: () => {},
  cal: (tur, s) => {
    sesGunlugu.push({ tur, kazanc: s.kazanc ?? 1, perde: s.perde ?? 1 });
    if (sesGunlugu.length > 64) sesGunlugu.shift();
  },
};

const HAPTIK_AYAR = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
export const HAPTIK: HisAdaptoru = {
  ad: 'react-native-haptic-feedback',
  tetikle: tur => {
    try {
      ReactNativeHapticFeedback.trigger(
        tur === 'light' ? 'impactLight' : tur === 'success' ? 'notificationSuccess' : 'impactMedium',
        HAPTIK_AYAR,
      );
    } catch {}
  },
};

let ses: SesAdaptoru = SESSIZ;
let his: HisAdaptoru = HAPTIK;

/** Spike kararı geldiğinde tek değişiklik yeri. */
export const adaptorleriKur = (a: { ses?: SesAdaptoru; his?: HisAdaptoru }) => {
  if (a.ses) ses = a.ses;
  if (a.his) his = a.his;
};

export const fx = {
  sesHazirla: () => ses.hazirla(),
  ses: (tur: SesTuru, s: SesSecenegi = {}) => ses.cal(tur, s),
  his: (tur: HisTuru = 'light') => his.tetikle(tur),
  /** Prototipin `emit(kind, x, y, count, power)`i — `nokta` pencere koordinatı. */
  yay: (tur: ParcacikTuru, nokta: { x: number; y: number }, sayi: number, guc: number) =>
    havuz.yay(tur, nokta.x, nokta.y, sayi, guc),
  adaptorler: () => ({ ses: ses.ad, his: his.ad, parcacik: 'svg + requestAnimationFrame' }),
};
