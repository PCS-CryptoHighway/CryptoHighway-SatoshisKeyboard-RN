/**
 * Kimlik hatları (A-21) — iOS `IdentitySet` (SetCompletionHost.swift) +
 * `IdentityLadder` / `KimlikBasamagi` (IdentityLadderRail.swift) +
 * `IdentityAppearanceSlot` (IdentityAppearanceSlot.swift) + `FightStance`.
 *
 * Saf veri ve kural; RN'siz. Kodlar, unvanlar, doktrin cümleleri ve renkler
 * iOS kaynağıyla `sozlesme/ios-ayna.json` üzerinden nöbetlenir — burada bir
 * değer değişirse test kırmızıya döner.
 *
 * İKİ EKSEN AYRIDIR (iOS REJECTED-BY-DESIGN mührü):
 *   · TOPLAMA (sahiplik, `quantity > 0`) → unvan, 5/5, basamaklar
 *   · KUŞANMA (seçim, cihazda)           → odanın aksanı, `identityAmbienceLine`
 *
 * Doktrin cümleleri ve unvanlar [K] kanondur: ÇEVRİLMEZ.
 */
import type { SalonEsyasi } from './tipler';

export type KimlikHatti = 'bushido' | 'tempest' | 'tetsu';
export const KIMLIK_HATLARI: readonly KimlikHatti[] = ['bushido', 'tempest', 'tetsu'];

export const HAT_KODLARI: Record<KimlikHatti, readonly string[]> = {
  bushido: ['BUSHIDO_ZANSHIN_BLADE', 'BUSHIDO_ENSO_BRUSH', 'BUSHIDO_MUSHIN_KEYS', 'BUSHIDO_FUDO_EMBER', 'BUSHIDO_IKKEN_TAIKO'],
  tempest: ['TEMPEST_RAIKO_FANG', 'TEMPEST_ARASHI_KEYS', 'TEMPEST_KAMINARI_DRUM', 'TEMPEST_DENKO_COIL', 'TEMPEST_SUSANOO_BANNER'],
  tetsu: ['TETSU_ANVIL', 'TETSU_HAMMER', 'TETSU_CHAIN', 'TETSU_BRAND', 'TETSU_CORE'],
};

/** Kazanılan unvan — [K]. */
export const HAT_UNVANI: Record<KimlikHatti, string> = {
  bushido: 'STILL HAND',
  tempest: 'STORMBORN',
  tetsu: 'UNBROKEN',
};

/** "— The Reader" imzalı doktrin satırı — [K]. */
export const HAT_DOKTRINI: Record<KimlikHatti, string> = {
  bushido: 'Stillness is speed. — The Reader',
  tempest: "Don't measure the storm. Be the storm. — The Reader",
  tetsu: 'It is going to hurt more. — The Reader',
};

/** iOS `KimlikRenkleri` — kimliğin rengi her yüzeyde aynı sabittir. */
export const HAT_RENGI: Record<KimlikHatti, string> = {
  bushido: '#D9A441',
  tempest: '#35E0FF',
  tetsu: '#E0562B',
};

/** iOS `IdentitySet.dunyaAdi` (WornStateRail) — [K]. */
export const HAT_DUNYASI: Record<KimlikHatti, string> = {
  bushido: 'THE STILL DŌJŌ',
  tempest: 'THE STORM',
  tetsu: 'THE FORGE',
};

export const HAT_DUNYA_CUMLESI: Record<KimlikHatti, string> = {
  bushido: 'dojo.worn.desc.bushido',
  tempest: 'dojo.worn.desc.tempest',
  tetsu: 'dojo.worn.desc.tetsu',
};

/** iOS Color.swift — çelik ve kuşak renkleri (kimlik dışı nötrler). */
export const CELIK_NOTR = '#8FA3AD';
export const CELIK_KOYU = '#5A6B75';
export const BANT_YESILI = '#6FBF8F';
export const FIIL_MENEKSE = '#9D6CFF';

export const hatMi = (v: unknown): v is KimlikHatti =>
  v === 'bushido' || v === 'tempest' || v === 'tetsu';

const sahipKodlari = (esyalar: readonly SalonEsyasi[]): Set<string> =>
  new Set(esyalar.filter(e => e.quantity > 0 && e.itemCode).map(e => e.itemCode as string));

/** Hattın kaç parçası sahiplenilmiş — iOS `IdentityLadder.sahiplenilen` (`quantity > 0`). */
export const sahiplenilen = (hat: KimlikHatti, esyalar: readonly SalonEsyasi[]): number => {
  const sahip = sahipKodlari(esyalar);
  return HAT_KODLARI[hat].filter(k => sahip.has(k)).length;
};

/** 5/5 — iOS `IdentitySet.isComplete(in:)`. */
export const hatTamamMi = (hat: KimlikHatti, esyalar: readonly SalonEsyasi[]): boolean =>
  sahiplenilen(hat, esyalar) === HAT_KODLARI[hat].length;

// ── Merdiven (IdentityLadderRail) ───────────────────────────────────────

export type KimlikBasamagi = 'cevap' | 'durus' | 'ad';
export const BASAMAKLAR: readonly KimlikBasamagi[] = ['cevap', 'durus', 'ad'];

/** iOS `IdentityAppearanceSlot.acikEsik` / `ustaEsik`. */
export const ACIK_ESIK = 3;
export const USTA_ESIK = 25;

export const basamakEsigi = (b: KimlikBasamagi, toplam: number): number =>
  b === 'cevap' ? 2 : b === 'durus' ? ACIK_ESIK : toplam;

export const basamakAcik = (b: KimlikBasamagi, sahip: number, toplam: number): boolean =>
  sahip >= basamakEsigi(b, toplam);

export const BASAMAK_BASLIGI: Record<KimlikBasamagi, string> = {
  cevap: 'identity.ladder.rung.answers',
  durus: 'identity.ladder.rung.stands',
  ad: 'identity.ladder.rung.named',
};
export const BASAMAK_ETKISI: Record<KimlikBasamagi, string> = {
  cevap: 'identity.ladder.effect.answers',
  durus: 'identity.ladder.effect.stands',
  ad: 'identity.ladder.effect.named',
};

/** [K] — iOS `IdentityLadder.mantra`. */
export const MERDIVEN_MANTRASI = 'A ladder is not a door. Every rung is a room you already earned. — The Reader';

// ── Kuşanma yuvası (IdentityAppearanceSlot) ─────────────────────────────

export type Rutbe = 0 | 1 | 2 | 3; // kilitli · açık · kanıtlı · usta
export const RUTBE = { kilitli: 0, acik: 1, kanitli: 2, usta: 3 } as const;

export type HatDurumu = {
  hat: KimlikHatti;
  sahiplenilen: number;
  toplam: number;
  rutbe: Rutbe;
  /** En yüksek `masteryCount` — ustalık zinciri. */
  zincir: number;
  acikMi: boolean;
};

/**
 * iOS `IdentityAppearanceSlot.durum`: < 3/5 kilitli; yaldızlı parça → usta
 * (parayla üretilemez); hattın sahip olunan parçalarının hepsi `EARNED` →
 * kanıtlı; gerisi açık.
 */
export const hatDurumu = (hat: KimlikHatti, esyalar: readonly SalonEsyasi[]): HatDurumu => {
  const kodlar = HAT_KODLARI[hat];
  const hattinkiler = esyalar.filter(e => e.quantity > 0 && e.itemCode && kodlar.includes(e.itemCode));
  const sayi = new Set(hattinkiler.map(e => e.itemCode)).size;
  const zincir = hattinkiler.reduce((m, e) => Math.max(m, e.masteryCount ?? 0), 0);
  const kur = (rutbe: Rutbe): HatDurumu => ({
    hat,
    sahiplenilen: sayi,
    toplam: kodlar.length,
    rutbe,
    zincir,
    acikMi: rutbe >= RUTBE.acik,
  });
  if (sayi < ACIK_ESIK) return kur(RUTBE.kilitli);
  if (hattinkiler.some(e => !!e.gildedAt)) return kur(RUTBE.usta);
  const hepsiKazanilmis = hattinkiler.length > 0 && hattinkiler.every(e => e.origin === 'EARNED');
  return kur(hepsiKazanilmis ? RUTBE.kanitli : RUTBE.acik);
};

export const tumHatDurumlari = (esyalar: readonly SalonEsyasi[]): HatDurumu[] =>
  KIMLIK_HATLARI.map(h => hatDurumu(h, esyalar));

export const RUTBE_ANAHTARI: Record<Rutbe, string> = {
  0: 'dojo.worn.chip.open',
  1: 'dojo.worn.chip.open',
  2: 'dojo.worn.chip.proof',
  3: 'dojo.worn.chip.master',
};

/** iOS anahtar adları (UserDefaults) — AsyncStorage'da aynı adla. */
export const KUSANMA_ANAHTARLARI = {
  secim: 'identityWornChoice',
  acikHatlar: 'identityWornOpenLines',
  yururluk: 'identityAmbienceLine',
  otomatik: 'identityWornAuto',
} as const;

/**
 * iOS `IdentityAppearanceSlot.cozumle`: oyuncunun seçimi açık bir hatsa o;
 * değilse otomatik hat (kuşanma töreninin yazdığı). Kilitli hat kuşanılamaz.
 */
export const yururlugeCozumle = (
  secim: string,
  otomatik: string | null,
  acikHatlar: ReadonlySet<string>,
): KimlikHatti | null => {
  if (secim && acikHatlar.has(secim) && hatMi(secim)) return secim;
  return hatMi(otomatik) ? otomatik : null;
};
