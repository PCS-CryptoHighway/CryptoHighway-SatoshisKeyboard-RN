/**
 * Test girdileri — Server `sk` `features/sefer` cevabının BİÇİMİ ve katalog
 * DEĞERLERİ (`sefer.icerik.ts`: pencereler 4/8/12 · seri 1/3/7; basamaklar
 * 250k/320k/400k/500k; slotlar 1–3). Katalog değerleri `sozlesme.test` ile
 * Server kaynağına karşı ölçülür; oyuncu satırları (sefer, hedef) test kurgusu.
 */
const kirilim = { temelSaatlikP1x: 250_000, saat: 4, kademe: 'PARAGON', kademeYuz: 200, seriYuz: 170, siralamaYuz: 150, toplamP1x: 5_100_000 };

export const KATALOG_HAM = {
  kimlik: { kod: 'SEFER' },
  pencereler: [
    { kod: 'YAKIN_YOL', saat: 4, acilisSeriGunu: 1, en: 'x', tr: 'x' },
    { kod: 'UZUN_YOL', saat: 8, acilisSeriGunu: 3, en: 'x', tr: 'x' },
    { kod: 'UZAK_YOL', saat: 12, acilisSeriGunu: 7, en: 'x', tr: 'x' },
  ],
  basamaklar: [
    { kod: 'KALIBRASYON_0', basamak: 0, saatlikP1x: 250_000, bedelP1x: 0, zincirHedefi: 0 },
    { kod: 'KALIBRASYON_1', basamak: 1, saatlikP1x: 320_000, bedelP1x: 25_000_000, zincirHedefi: 50 },
    { kod: 'KALIBRASYON_2', basamak: 2, saatlikP1x: 400_000, bedelP1x: 120_000_000, zincirHedefi: 150 },
    { kod: 'KALIBRASYON_3', basamak: 3, saatlikP1x: 500_000, bedelP1x: 500_000_000, zincirHedefi: 400 },
  ],
  slotlar: [
    { kod: 'SLOT_1', sira: 1 },
    { kod: 'SLOT_2', sira: 2 },
    { kod: 'SLOT_3', sira: 3 },
  ],
  metinler: {},
};

/**
 * KARAR 128 (Server 421 `KalibrasyonDurumu`): yalnız `SK_SEFER_KALIBRASYON_ENABLED`
 * açıkken gövdede. Varsayılan örnek alanı TAŞIMAZ (bayrak kapalı = bugünkü gövde);
 * açık hâl testleri `seferDurumuHam({ kalibrasyon: kalibrasyonHam(…) })` ile kurar.
 */
export const kalibrasyonHam = (
  basamak = 1,
  pencere: { hedefBasamak: number; atilan: number; hedef: number } | null = null,
) => ({ basamak, pencere });

export const kalibrasyonSonucuHam = (hedefBasamak = 2) => ({
  hedefBasamak,
  bedelP1x: 120_000_000,
  durum: kalibrasyonHam(hedefBasamak - 1, { hedefBasamak, atilan: 0, hedef: 150 }),
});

export const seferDurumuHam = (p: Record<string, unknown> = {}) => ({
  acik: [
    {
      id: 'sf-1',
      userItemId: 'ui-1',
      saat: 4,
      baslangic: '2026-10-01T05:40:00.000Z',
      donus: '2026-10-01T09:40:00.000Z',
      dondu: true,
      kirilim,
    },
    {
      id: 'sf-2',
      userItemId: 'ui-2',
      saat: 8,
      baslangic: '2026-10-01T06:00:00.000Z',
      donus: '2026-10-01T14:00:00.000Z',
      dondu: false,
      kirilim: { ...kirilim, saat: 8, toplamP1x: 10_200_000 },
    },
  ],
  slotTavani: 2,
  seriGun: 3,
  kalibrasyonBasamagi: 1,
  temelSaatlikP1x: 320_000,
  katalog: KATALOG_HAM,
  ...p,
});

export const huntDurumuHam = (p: Record<string, unknown> = {}) => ({
  slotlar: [
    {
      slot: 1,
      hedefTuru: 'ITEM',
      hedefKodu: 'OMEGA_AXE',
      categoryId: null,
      ilkMesafe: '9007199254740993',
      ilanTarihi: '2026-09-30T12:00:00.000Z',
      menzilBildirildi: false,
      kullanildi: true,
    },
  ],
  slotTavani: 2,
  seriGun: 12,
  muhurluTahta: false,
  bugunZincirVar: true,
  bugunHarcandi: false,
  ...p,
});
