/**
 * SEFER + HUNT tel sözleşmesi (A-22) — Server `sk` `features/{sefer,hunt}`in
 * cevap biçimleri, iOS `SeferService.swift` / `HuntService.swift` modelleriyle
 * aynı adlarla.
 *
 * ═══ ÇÖZÜCÜ KAPALI DÜŞER ═══════════════════════════════════════════════════
 * iOS `Decodable` gibi: zorunlu alan yoksa ya da tipi tutmuyorsa cevap
 * REDDEDİLİR (`null`) ve ekran hatayı söyler. Eksik alan sıfırla, boş listeyle
 * ya da `false`la DOLDURULMAZ — "hiç sefer yok" ile "okunamadı" aynı şekle
 * sahip olamaz. Tam sayı alanları iOS `Int` gibi tam sayı olmak zorunda.
 *
 * ═══ AD AYRIMI ═══════════════════════════════════════════════════════════
 * Tel `saat` → model `saatSayisi` (iOS `CodingKeys`; sunucuda `saat` adlı
 * BAŞKA bir alan bölmeyle üretiliyor). Gidiş yönünde tel adı yine `saat`.
 *
 * ═══ YOK SAYILANLAR (bilerek) ═════════════════════════════════════════════
 * Katalogdaki `kimlik` · `metinler` · basamak/pencere `en`/`tr` alanları
 * çözülmez: cümle tablonun (`dil/`), sayı sunucunun (iOS aynı kural).
 */

// ── Sefer ────────────────────────────────────────────────────────────────

/** Sunucu `sefer.hesap.ts#SeferKirilimi`. Çarpanlar YÜZ TABANLI (`200` = ×2,00). */
export type SeferKirilimi = {
  temelSaatlikP1x: number;
  saatSayisi: number;
  /** `STANDARD` · `PARAGON` · `ANCIENT` · `PRIMAL_ANCIENT`. */
  kademe: string;
  kademeYuz: number;
  seriYuz: number;
  siralamaYuz: number;
  toplamP1x: number;
};

export type SeferSatiri = {
  id: string;
  userItemId: string;
  saatSayisi: number;
  baslangic: Date;
  donus: Date;
  /** Sunucunun hükmü — istemci saat karşılaştırması YAPMAZ. */
  dondu: boolean;
  kirilim: SeferKirilimi;
};

export type SeferPenceresi = { saatSayisi: number; acilisSeriGunu: number };

export type SeferBasamagi = {
  kod: string;
  basamak: number;
  saatlikP1x: number;
  /** KAZANILMIŞ P1X bedeli, Gold değil. */
  bedelP1x: number;
  zincirHedefi: number;
};

export type SeferSlotu = { kod: string; sira: number };

export type SeferKatalogu = {
  pencereler: SeferPenceresi[];
  basamaklar: SeferBasamagi[];
  slotlar: SeferSlotu[];
};

/**
 * Açık kalibrasyon penceresi (KARAR 128) — Server `KalibrasyonPenceresi`, iOS
 * `SeferKalibrasyonPenceresi`. İlerleme bir SAYAÇTIR, zamanlayıcı değil:
 * `atilan` = pencerede atılan temiz LFA zinciri.
 */
export type SeferKalibrasyonPenceresi = { hedefBasamak: number; atilan: number; hedef: number };

/** Server `KalibrasyonDurumu`. Dolmuş pencereyi SUNUCU mühürler; istemci basamağı ilerletmez. */
export type SeferKalibrasyonDurumu = { basamak: number; pencere: SeferKalibrasyonPenceresi | null };

export type SeferDurumu = {
  acik: SeferSatiri[];
  slotTavani: number;
  seriGun: number;
  kalibrasyonBasamagi: number;
  temelSaatlikP1x: number;
  /**
   * KARAR 128 — yalnız `SK_SEFER_KALIBRASYON_ENABLED` açıkken gövdede (iOS
   * `kalibrasyon?`). Alan YOKSA `null`: «YATIR» düğmesi doğmaz, istemci
   * bayrağı tahmin etmez.
   */
  kalibrasyon: SeferKalibrasyonDurumu | null;
  katalog: SeferKatalogu;
};

export type SeferGonderSonucu = { seferId: string; donus: Date; kirilim: SeferKirilimi };

export type SeferToplamaSonucu = {
  seferId: string;
  toplandi: boolean;
  /** `true` → ödeme ZATEN yapılmıştı, tören YOK. */
  tekrar: boolean;
  odenenP1x: number;
};

/** Server `KalibrasyonYatirSonucu`. Bedel KAZANILMIŞ P1X'tir ve iade edilmez. */
export type SeferKalibrasyonSonucu = { hedefBasamak: number; bedelP1x: number; durum: SeferKalibrasyonDurumu };

// ── Hunt ─────────────────────────────────────────────────────────────────

export type HuntSatiri = {
  slot: number;
  hedefTuru: string | null;
  hedefKodu: string | null;
  categoryId: string | null;
  /** Bildirim ANINDAKİ mesafe, DİZE (P1X 2^53'ü aşabilir). */
  ilkMesafe: string | null;
  ilanTarihi: Date | null;
  menzilBildirildi: boolean;
  kullanildi: boolean;
};

export type HuntDurumu = {
  slotlar: HuntSatiri[];
  slotTavani: number;
  seriGun: number;
  muhurluTahta: boolean;
  bugunZincirVar: boolean;
  bugunHarcandi: boolean;
};

export type HuntBildirimi = {
  slot: number;
  hedefTuru: string;
  hedefKodu: string;
  categoryId: string | null;
  /** ⚠ DİZE — sayı gönderilseydi büyük P1X sessizce yuvarlanırdı. */
  ilkMesafe: string;
};

export type HuntBildirimSonucu = {
  slot: number;
  /** `BEDELSIZ` · `HAK_VAR` — sunucunun hükmü. */
  hukum: string;
  hakHarcandi: boolean;
};

// ── Çözücüler ────────────────────────────────────────────────────────────

class CozumHatasi extends Error {}

type Nesne = Record<string, unknown>;
const nesne = (v: unknown, yer: string): Nesne => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new CozumHatasi(yer);
  return v as Nesne;
};
const tam = (o: Nesne, k: string): number => {
  const v = o[k];
  if (typeof v !== 'number' || !Number.isInteger(v)) throw new CozumHatasi(k);
  return v;
};
const dize = (o: Nesne, k: string): string => {
  const v = o[k];
  if (typeof v !== 'string') throw new CozumHatasi(k);
  return v;
};
const dizeYaDaNull = (o: Nesne, k: string): string | null => {
  const v = o[k];
  if (v === null || v === undefined) return null;
  if (typeof v !== 'string') throw new CozumHatasi(k);
  return v;
};
const mantik = (o: Nesne, k: string): boolean => {
  const v = o[k];
  if (typeof v !== 'boolean') throw new CozumHatasi(k);
  return v;
};
const tarih = (o: Nesne, k: string): Date => {
  const d = new Date(dize(o, k));
  if (Number.isNaN(d.getTime())) throw new CozumHatasi(k);
  return d;
};
const tarihYaDaNull = (o: Nesne, k: string): Date | null => {
  const s = dizeYaDaNull(o, k);
  if (s === null) return null;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new CozumHatasi(k);
  return d;
};
const dizi = <T>(o: Nesne, k: string, coz: (v: unknown) => T): T[] => {
  const v = o[k];
  if (!Array.isArray(v)) throw new CozumHatasi(k);
  return v.map(coz);
};

const kirilimCoz = (v: unknown): SeferKirilimi => {
  const o = nesne(v, 'kirilim');
  return {
    temelSaatlikP1x: tam(o, 'temelSaatlikP1x'),
    saatSayisi: tam(o, 'saat'),
    kademe: dize(o, 'kademe'),
    kademeYuz: tam(o, 'kademeYuz'),
    seriYuz: tam(o, 'seriYuz'),
    siralamaYuz: tam(o, 'siralamaYuz'),
    toplamP1x: tam(o, 'toplamP1x'),
  };
};

const seferSatiriCoz = (v: unknown): SeferSatiri => {
  const o = nesne(v, 'acik[]');
  return {
    id: dize(o, 'id'),
    userItemId: dize(o, 'userItemId'),
    saatSayisi: tam(o, 'saat'),
    baslangic: tarih(o, 'baslangic'),
    donus: tarih(o, 'donus'),
    dondu: mantik(o, 'dondu'),
    kirilim: kirilimCoz(o.kirilim),
  };
};

const katalogCoz = (v: unknown): SeferKatalogu => {
  const o = nesne(v, 'katalog');
  return {
    pencereler: dizi(o, 'pencereler', p => {
      const x = nesne(p, 'pencereler[]');
      return { saatSayisi: tam(x, 'saat'), acilisSeriGunu: tam(x, 'acilisSeriGunu') };
    }),
    basamaklar: dizi(o, 'basamaklar', b => {
      const x = nesne(b, 'basamaklar[]');
      return {
        kod: dize(x, 'kod'),
        basamak: tam(x, 'basamak'),
        saatlikP1x: tam(x, 'saatlikP1x'),
        bedelP1x: tam(x, 'bedelP1x'),
        zincirHedefi: tam(x, 'zincirHedefi'),
      };
    }),
    slotlar: dizi(o, 'slotlar', s => {
      const x = nesne(s, 'slotlar[]');
      return { kod: dize(x, 'kod'), sira: tam(x, 'sira') };
    }),
  };
};

/** Alan VAR ama biçimi bozuksa bütün cevap reddedilir (eksik alan sıfırla doldurulmaz). */
const kalibrasyonDurumuCoz = (v: unknown): SeferKalibrasyonDurumu => {
  const o = nesne(v, 'kalibrasyon');
  if (!('pencere' in o)) throw new CozumHatasi('pencere');
  const p = o.pencere === null ? null : nesne(o.pencere, 'pencere');
  return {
    basamak: tam(o, 'basamak'),
    pencere: p && { hedefBasamak: tam(p, 'hedefBasamak'), atilan: tam(p, 'atilan'), hedef: tam(p, 'hedef') },
  };
};

const huntSatiriCoz = (v: unknown): HuntSatiri => {
  const o = nesne(v, 'slotlar[]');
  return {
    slot: tam(o, 'slot'),
    hedefTuru: dizeYaDaNull(o, 'hedefTuru'),
    hedefKodu: dizeYaDaNull(o, 'hedefKodu'),
    categoryId: dizeYaDaNull(o, 'categoryId'),
    ilkMesafe: dizeYaDaNull(o, 'ilkMesafe'),
    ilanTarihi: tarihYaDaNull(o, 'ilanTarihi'),
    menzilBildirildi: mantik(o, 'menzilBildirildi'),
    kullanildi: mantik(o, 'kullanildi'),
  };
};

/** Çözücü sarmalı: biçim tutmazsa `null` (fırlatmaz). */
const guvenli =
  <T>(coz: (v: unknown) => T) =>
  (v: unknown): T | null => {
    try {
      return coz(v);
    } catch (e) {
      if (e instanceof CozumHatasi) return null;
      throw e;
    }
  };

export const seferDurumuCoz = guvenli((v): SeferDurumu => {
  const o = nesne(v, 'data');
  return {
    acik: dizi(o, 'acik', seferSatiriCoz),
    slotTavani: tam(o, 'slotTavani'),
    seriGun: tam(o, 'seriGun'),
    kalibrasyonBasamagi: tam(o, 'kalibrasyonBasamagi'),
    temelSaatlikP1x: tam(o, 'temelSaatlikP1x'),
    kalibrasyon: o.kalibrasyon === undefined || o.kalibrasyon === null ? null : kalibrasyonDurumuCoz(o.kalibrasyon),
    katalog: katalogCoz(o.katalog),
  };
});

export const seferKalibrasyonSonucuCoz = guvenli((v): SeferKalibrasyonSonucu => {
  const o = nesne(v, 'data');
  return { hedefBasamak: tam(o, 'hedefBasamak'), bedelP1x: tam(o, 'bedelP1x'), durum: kalibrasyonDurumuCoz(o.durum) };
});

export const seferGonderSonucuCoz = guvenli((v): SeferGonderSonucu => {
  const o = nesne(v, 'data');
  return { seferId: dize(o, 'seferId'), donus: tarih(o, 'donus'), kirilim: kirilimCoz(o.kirilim) };
});

export const seferToplamaSonucuCoz = guvenli((v): SeferToplamaSonucu => {
  const o = nesne(v, 'data');
  return {
    seferId: dize(o, 'seferId'),
    toplandi: mantik(o, 'toplandi'),
    tekrar: mantik(o, 'tekrar'),
    odenenP1x: tam(o, 'odenenP1x'),
  };
});

export const huntDurumuCoz = guvenli((v): HuntDurumu => {
  const o = nesne(v, 'data');
  return {
    slotlar: dizi(o, 'slotlar', huntSatiriCoz),
    slotTavani: tam(o, 'slotTavani'),
    seriGun: tam(o, 'seriGun'),
    muhurluTahta: mantik(o, 'muhurluTahta'),
    bugunZincirVar: mantik(o, 'bugunZincirVar'),
    bugunHarcandi: mantik(o, 'bugunHarcandi'),
  };
});

export const huntBildirimSonucuCoz = guvenli((v): HuntBildirimSonucu => {
  const o = nesne(v, 'data');
  return { slot: tam(o, 'slot'), hukum: dize(o, 'hukum'), hakHarcandi: mantik(o, 'hakHarcandi') };
});

export const huntBirakmaSonucuCoz = guvenli((v): number => tam(nesne(v, 'data'), 'slot'));
