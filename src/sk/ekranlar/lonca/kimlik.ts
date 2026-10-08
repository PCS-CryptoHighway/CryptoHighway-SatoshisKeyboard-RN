/**
 * Doktrin kimliği — iOS `IdentitySet` (SetCompletionHost.swift) + `KimlikRenkleri`
 * + `OrderHubView.people` aynası (A-20).
 *
 * Renkler `sozlesme/renkler.json`dan (iOS'tan üretilir, nöbetle doğrulanır);
 * TEMAYA BAĞLI DEĞİL — iOS'ta da kazanılmış kimliğin rengi sabittir.
 * Doktrin satırları "— The Reader" imzalı [K] sınıfı: iOS'ta da ÇEVRİLMEZ.
 *
 * ⚠ GİYİLEN KİMLİK (`identityAmbienceLine`) Android'de YOK: iOS'ta yerel bir
 * cihaz ayarı ve onu yazan yüzeyler (set töreni, LFA kuşanma) RN'de yok. O
 * hâlde iOS'un `worn == nil` dalı çizilir (derinlik zemini, nötr cyan) —
 * uydurma bir kimlik seçilmez.
 */
import renkler from './sozlesme/renkler.json';
import { renkDizesi } from '../../tema';

export type Doktrin = 'bushido' | 'tempest' | 'tetsu';
export const DOKTRINLER: readonly Doktrin[] = ['bushido', 'tempest', 'tetsu'];

const hex = (h: string) => `#${h}`;

export const KIMLIK_AKSANI: Record<Doktrin, string> = {
  bushido: hex(renkler.kimlik.bushido),
  tempest: hex(renkler.kimlik.tempest),
  tetsu: hex(renkler.kimlik.tetsu),
};

/** iOS asset kataloğundaki sabit (temasız) renkler. */
export const SABIT_RENK = {
  /** `.colorPrimary2` — Clash'in vurgusu (iOS'ta temaya bağlı değil). */
  primary2: hex(renkler.sabit.primary2),
  /** `.colorError`. */
  hata: hex(renkler.sabit.error),
  /** `Color.colorTextMutedDark2`. */
  solukKoyu2: hex(renkler.sabit.textMutedDark2),
  /** `StarfieldBackdrop` Pro dalı (giyilen kimlik yokken). */
  zeminBosluk: hex(renkler.sabit.zeminBosluk),
  deepNavy: hex(renkler.sabit.deepNavy),
};

/** "BUSHIDO" → 'bushido'; tanınmayan → null (iOS `IdentitySet(rawValue:)`). */
export const doktrin = (order: string | null | undefined): Doktrin | null => {
  const k = (order ?? '').toLowerCase();
  return (DOKTRINLER as readonly string[]).includes(k) ? (k as Doktrin) : null;
};

export const DOKTRIN_SATIRI: Record<Doktrin, string> = {
  bushido: 'Stillness is speed. — The Reader',
  tempest: "Don't measure the storm. Be the storm. — The Reader",
  tetsu: 'It is going to hurt more. — The Reader',
};

/**
 * `IdentitySet.title` — doktrinin büyük harf adı (iOS `SetCompletionHost.swift:56`,
 * DİL [K]: bilerek çevrilmez). Daily Return altbilgisinin Order satırı okur (Blok 115).
 */
export const DOKTRIN_ADI: Record<Doktrin, string> = {
  bushido: 'STILL HAND',
  tempest: 'STORMBORN',
  tetsu: 'UNBROKEN',
};

/** `people(_:)` — "the Stormborn" gibi halk adı; tanınmayan "the Nameless". */
export const halk = (order: string): string => {
  switch (doktrin(order)) {
    case 'bushido':
      return 'the Still Hand';
    case 'tempest':
      return 'the Stormborn';
    case 'tetsu':
      return 'the Unbroken';
    default:
      return 'the Nameless';
  }
};

/** `peopleTitle` — cümle başı: "The Stormborn". */
export const halkBasligi = (order: string): string => {
  const p = halk(order);
  return p.charAt(0).toUpperCase() + p.slice(1);
};

/** `accent(_:)` — doktrin aksanı; tanınmayan → `brandCyan` (temanın vurgusu). */
export const aksan = (order: string | null | undefined, brandCyan: string): string => {
  const d = doktrin(order);
  return d ? KIMLIK_AKSANI[d] : brandCyan;
};

/**
 * `#RRGGBB` + alfa → tema çekirdeğinin biçimi (`renkDizesi`). Zaten alfalı
 * bir renk (`rgba(…)`) olduğu gibi döner: iki alfa çarpılmaz, sessizce
 * başka bir renk üretilmez.
 */
export const alfa = (renk: string, a: number): string =>
  /^#[0-9a-f]{6}$/i.test(renk) ? renkDizesi(renk.slice(1), a) : renk;
