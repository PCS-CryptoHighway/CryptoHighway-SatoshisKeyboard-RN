/**
 * Dōjō dövüşünün saf kuralları (A-21) — iOS `FightStance.swift` (duruş +
 * `FightLocalJudge`), `FightCeremonyGate.swift` (MERDİVEN YASASI) ve
 * `DojoGateView` / `FightBoutView`in sunum kuralları.
 *
 * ⚠ KANONİK SKOR SUNUCUNUNDUR (`kata.sim.ts` yeniden oynatma). Buradaki yargı
 *   yalnız sahne geri bildirimidir; pencere sabitleri sunucuyla bire bir aynı
 *   tutulur ve `sozlesme/server-ayna.json` ile nöbetlenir.
 * ⚠ Duruş SALT KOZMETİK: skor/ödül üzerinde sıfır etki.
 */
import { CELIK_KOYU, CELIK_NOTR, BANT_YESILI, FIIL_MENEKSE, HAT_KODLARI, HAT_RENGI, type KimlikHatti, hatTamamMi, sahiplenilen } from './kimlik';
import type { AcilanKata, DovusFiili, GunlukSlotlar, KataOlayi } from './tipler';
import type { SalonEsyasi } from './tipler';
import { salonT } from './dil';

// ── Duruş ────────────────────────────────────────────────────────────────

export type Durus = 'ronin' | 'bushido' | 'tempest' | 'tetsu';
export const DURUSLAR: readonly Durus[] = ['ronin', 'bushido', 'tempest', 'tetsu'];
/** iOS `FightStance.storageKey` — aynı adla AsyncStorage'da. */
export const DURUS_ANAHTARI = 'fightArenaStance';

export const durusMu = (v: unknown): v is Durus =>
  v === 'ronin' || v === 'bushido' || v === 'tempest' || v === 'tetsu';

export const durusHatti = (d: Durus): KimlikHatti | null => (d === 'ronin' ? null : d);

/** [K] */
export const DURUS_ADI: Record<Durus, string> = {
  ronin: 'RONIN',
  bushido: 'BUSHIDŌ',
  tempest: 'TEMPEST',
  tetsu: 'TETSU',
};

/** [K] — doktrin sesi, çevrilmez. */
export const DURUS_DOKTRINI: Record<Durus, string> = {
  ronin: 'No banner yet. Every master began here.',
  bushido: 'The parry is a decision made before the strike.',
  tempest: "Don't count the storm's strikes. Be one of them.",
  tetsu: "The anvil doesn't dodge. It answers.",
};

/**
 * Vitrin alt satırı (salt anlatı, mekanik değil) — iOS 171/185 `FightStance.styleSignature`
 * tablodan okur (`fight.stance.style.*`; TR "DENGELİ FORM"…). Sözleşme `ayna.json › durusImzasiAnahtari`.
 */
export const DURUS_IMZASI_ANAHTARI: Record<Durus, string> = {
  ronin: 'fight.stance.style.ronin',
  bushido: 'fight.stance.style.bushido',
  tempest: 'fight.stance.style.tempest',
  tetsu: 'fight.stance.style.tetsu',
};
export const durusImzasi = (d: Durus): string => salonT(DURUS_IMZASI_ANAHTARI[d]);

/** RONIN nötr çelik: kazanılmamış hiçbir hat rengini taşımaz. */
export const durusRengi = (d: Durus): string => (d === 'ronin' ? CELIK_NOTR : HAT_RENGI[d]);

/** Sahiplikten kilit: hattın en az 1 parçası duruşu açar (satın alma yolu YOK). */
export const durusAcikMi = (d: Durus, esyalar: readonly SalonEsyasi[]): boolean => {
  const hat = durusHatti(d);
  return hat === null ? true : sahiplenilen(hat, esyalar) > 0;
};

/** 5/5 → master varyant (unvan çipi). */
export const durusUstaMi = (d: Durus, esyalar: readonly SalonEsyasi[]): boolean => {
  const hat = durusHatti(d);
  return hat !== null && hatTamamMi(hat, esyalar);
};

export const durusParcaSayisi = (d: Durus, esyalar: readonly SalonEsyasi[]): [number, number] => {
  const hat = durusHatti(d);
  return hat === null ? [0, 0] : [sahiplenilen(hat, esyalar), HAT_KODLARI[hat].length];
};

// ── Yerel yargı (sunucu `kata.sim.ts` aynası) ────────────────────────────

export const VURUS_PENCERESI_MS = 150;
export const KUSURSUZ_PENCERESI_MS = 60;
/** Bout sonrası kabul edilen kuyruk payı (sunucu `TAPE_TAIL_GRACE_MS`). */
export const BANT_KUYRUK_MS = 2000;

export type Yargi = 'perfect' | 'hit' | 'whiff';

/** iOS `FightLocalJudge`: aynı fiilden, pencere içinde, tüketilmemiş EN YAKIN olay. */
export class YerelHakem {
  private readonly olaylar: readonly KataOlayi[];
  private readonly tuketilen = new Set<number>();

  constructor(olaylar: readonly KataOlayi[]) {
    this.olaylar = olaylar;
  }

  yargila(fiil: DovusFiili, tMs: number): { yargi: Yargi; olay: number | null } {
    let enIyi = -1;
    let enIyiDt = Number.POSITIVE_INFINITY;
    this.olaylar.forEach((o, i) => {
      if (this.tuketilen.has(i) || o.verb !== fiil) return;
      const dt = Math.abs(o.atMs - tMs);
      if (dt <= VURUS_PENCERESI_MS && dt < enIyiDt) {
        enIyi = i;
        enIyiDt = dt;
      }
    });
    if (enIyi < 0) return { yargi: 'whiff', olay: null };
    this.tuketilen.add(enIyi);
    return { yargi: enIyiDt <= KUSURSUZ_PENCERESI_MS ? 'perfect' : 'hit', olay: enIyi };
  }

  get eslesen(): number {
    return this.tuketilen.size;
  }
}

/** Kombo eskalasyonu — 5'ten başlar (iOS `comboBanner`). [K] Kombo sayısı çarpan yazımıyla: sonda `x` (KARAR 62 c). */
export const komboAfisi = (kombo: number): string | null => {
  if (kombo >= 20) return `ŌMEGATSU ${kombo}x`;
  if (kombo >= 12) return `STORMBREAK ${kombo}x`;
  if (kombo >= 5) return `ZANSHIN ${kombo}x`;
  return null;
};

export const fiilRengi = (fiil: DovusFiili, r: { brandCyan: string; brandGold: string }): string =>
  fiil === 'STRIKE' ? r.brandCyan : fiil === 'PARRY' ? r.brandGold : FIIL_MENEKSE;

/** Rakip glifi — koyu çelik (iOS `celikKoyu`). */
export const RAKIP_RENGI = CELIK_KOYU;

// ── MERDİVEN YASASI (FightCeremonyGate.swift) ────────────────────────────

export type TorenTusu =
  | { tur: 'kapi'; kataId: string; etiket: string }
  | { tur: 'birDaha' }
  | { tur: 'yenidenSaldir' };

/**
 *  1. YENİLGİ MERDİVEN AÇMAZ — `defeated` ise her koşulda yeniden saldır.
 *  2. KAPI YOKSA TEKRAR HAKKI VAR — "bir bout daha" asla kaybolmaz.
 *  3. KAPI VARSA KAPI BİRİNCİLDİR — açılan düğüm adıyla ve hedefiyle.
 */
export const torenTusu = (yenildi: boolean, acilan: AcilanKata | null | undefined): TorenTusu => {
  if (yenildi) return { tur: 'yenidenSaldir' };
  if (!acilan) return { tur: 'birDaha' };
  return { tur: 'kapi', kataId: acilan.id, etiket: kapiEtiketi(acilan.index, acilan.title) };
};

/** [K] "KATA 02 · TWIN GATES ›" — numara merdiveni, ad kazanımı söyler. */
export const kapiEtiketi = (sira: number, baslik: string): string =>
  `KATA ${String(sira).padStart(2, '0')} · ${baslik.toLocaleUpperCase('en-US')} ›`;

// ── Kapı ekranının sunum kuralları (DojoGateView) ────────────────────────

/** Sunucunun kendi sırası (`BAND_REWARD_GOLD`); bilinmeyen kuşak SONA düşer, kaybolmaz. */
const KUSAK_SIRASI = ['S', 'A', 'B', 'C', 'D'];

/**
 * YOKLUK SIFIR GİBİ GÖRÜNEMEZ: kuşaklar SUNUCUNUN anahtarlarından türetilir;
 * demediği çizilmez, `?? 0` yoktur. Tablo boşsa kart hiç açılmaz.
 */
export const kusakSatirlari = (tablo: Record<string, number> | undefined): { ad: string; altin: number }[] => {
  const t = tablo ?? {};
  const bilinen = KUSAK_SIRASI.filter(k => k in t).map(ad => ({ ad, altin: t[ad] }));
  const yabanci = Object.keys(t)
    .filter(k => !KUSAK_SIRASI.includes(k))
    .sort()
    .map(ad => ({ ad, altin: t[ad] }));
  return [...bilinen, ...yabanci];
};

/** iOS `bandColor` — tek kaynak (kapı + tören). */
export const kusakRengi = (kusak: string, r: { brandGold: string; brandCyan: string }): string => {
  switch (kusak) {
    case 'S':
      return r.brandGold;
    case 'A':
      return r.brandCyan;
    case 'B':
      return BANT_YESILI;
    case 'C':
      return CELIK_NOTR;
    default:
      return HAT_RENGI.tetsu;
  }
};

/** Slot şeridinin durum anahtarı (baskısız dil: tavandan sonra "antrenman akar"). */
export const slotDurumAnahtari = (g: GunlukSlotlar): string =>
  g.nextRewardPercent === 100 ? 'fight.dojo.nextFull' : g.nextRewardPercent === 50 ? 'fight.dojo.nextHalf' : 'fight.dojo.trainingMode';

/** Slot hücreleri: dolu/yarım ve kullanılmış mı (iOS `dailySlotsCard`). */
export const slotHucreleri = (g: GunlukSlotlar): { tam: boolean; kullanildi: boolean }[] =>
  Array.from({ length: Math.max(0, g.fullSlots + g.halfSlots) }, (_, i) => ({
    tam: i < g.fullSlots,
    kullanildi: i < g.fullSlotsUsed,
  }));

/** Oyun salonu kartındaki günlük satır — ZERO LAW: sıfırken "hepsi açık". */
export const gunlukSatir = (g: GunlukSlotlar): { anahtar: 'games.bouts.used' | 'games.bouts.allOpen'; argumanlar: string[] } => {
  const kullanilan = Math.min(g.fullSlotsUsed, g.fullSlots);
  return kullanilan > 0
    ? { anahtar: 'games.bouts.used', argumanlar: [String(kullanilan), String(g.fullSlots)] }
    : { anahtar: 'games.bouts.allOpen', argumanlar: [String(g.fullSlots)] };
};
