/**
 * Rehber renkleri (A-23) — iOS `Color.swift`in bu ekranlarda kullanılan adları.
 *
 * İki sınıf (iOS'taki gibi):
 *   · TEMALI — iOS `brand*Hex { TemaYonetici.palet.… }`: etkin temanın paletinden.
 *   · SABİT  — kimlik/kademe/kanon renkleri (`static let … = Color(hex:)`):
 *     temaya bağlanmaz; değer iOS `sk` @ 4e6228de'den birebir.
 * Ekran kodu hex yazmaz; adı buradan çözer.
 */
import { renkDizesi, type Tema } from '../../tema';

export const SABIT = {
  brandBlue: '60A5FA',
  brandGold: 'FFD700',
  brandAmberBright: 'FBBF24',
  tierParagon: '3B82F6',
  tierAncient: 'F97316',
  /** `ItemTier.ancient.nameColor` (`kademeAncientAd`). */
  kademeAncientAd: 'FB923C',
  comboPrimal: 'EC4899',
  tierPro: 'A78BFA',
  comboTranscendent: 'FCD34D',
  deepNavy: '0A1128',
  bgDeepEnd: '1A2345',
  inkOnGold: '020E14',
  /** Asset `color-text-dark` / `color-text-muted-dark` — temaya sağır. */
  colorTextDark: 'FFFFFF',
  colorTextMutedDark: 'BEBEBE',
  /** `Color.celikArduvaz` — muted slate (LFA Omegatsu «Basic» kademesi, Blok 568). */
  celikArduvaz: '64748B',
  siyah: '000000',
  beyaz: 'FFFFFF',
  /** LFA rehberi Primal Ancient satırı: iOS `"FF0000"` literal. */
  safKirmizi: 'FF0000',
  kademeZeminStandart: '1F2937',
  kademeZeminParagon: '1E3A5F',
  kademeZeminAncient: '3D1F00',
  kademeZeminPrimal: '3B0000',
  /** `KimlikRenkleri` — doktrin setleri. */
  setBushido: 'D9A441',
  setTempest: '35E0FF',
  setTetsu: 'E0562B',
  doktrinBushidoOrta: '1E1305',
  doktrinBushidoAlt: '060400',
  doktrinTempestOrta: '05141F',
  doktrinTempestAlt: '00050C',
  doktrinTetsuOrta: '1E0C06',
  doktrinTetsuAlt: '160600',
} as const;

/** iOS `brand*Hex` → palet alanı; `metin` = `rdlMetin` (ComboTier.absolute). */
const TEMALI = {
  brandCyan: 'vurgu',
  brandAmber: 'amber',
  brandPurple: 'menekse',
  brandMuted: 'soluk',
  brandRed: 'zarar',
  metin: 'metin',
} as const;

export type RenkAdi = keyof typeof SABIT | keyof typeof TEMALI;

export const RENK_ADLARI = [...Object.keys(SABIT), ...Object.keys(TEMALI)] as RenkAdi[];

/** `RRGGBB` (alfasız). */
export const hex = (ad: RenkAdi, t: Tema): string =>
  ad in TEMALI ? t.tarif[TEMALI[ad as keyof typeof TEMALI]].hex : SABIT[ad as keyof typeof SABIT];

/** iOS `Color(hex:).opacity(alfa)`. */
export const renk = (ad: RenkAdi, t: Tema, alfa = 1): string => renkDizesi(hex(ad, t), alfa);

/** iOS `Color.rdlMetin.opacity(a)` — rolün kendi alfasıyla çarpılır. */
export const metinA = (t: Tema, alfa: number): string => renkDizesi(t.tarif.metin.hex, t.tarif.metin.alfa * alfa);
