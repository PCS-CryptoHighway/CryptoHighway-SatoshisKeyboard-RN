/**
 * Canlı APS — saniyedeki vuruş (Blok 563; iOS `LFAPlayView.recordTap` / `refreshAPS` / `apsAccent`).
 *
 * Her vuruş (Normal · Dash · ULTI · ONE · OMEG) zaman damgası bırakır; 1 sn kayan pencere. Damgalar
 * modül kutusunda (iOS `LFATapScratch`): hiçbir görünüm okumaz, yazım ekranı yeniden çizdirmez.
 * Ekrana giden tek türev 5 Hz okunan sayıdır (`ApsGostergesi`).
 */
export const APS_PENCERE_MS = 1000;
export const APS_TAZELEME_MS = 200;

const damgalar: number[] = [];

/** iOS `recordTap`: eklerken pencere dışını kırp (`< kesim`), sonra ekle. */
export const apsKaydet = (simdi: number = Date.now()) => {
  const kesim = simdi - APS_PENCERE_MS;
  while (damgalar.length && damgalar[0] < kesim) damgalar.shift();
  damgalar.push(simdi);
};

/** iOS `refreshAPS`: yalnız OKUR, `> kesim` sayılır. */
export const apsSay = (simdi: number = Date.now()): number => {
  const kesim = simdi - APS_PENCERE_MS;
  let n = 0;
  for (const d of damgalar) if (d > kesim) n += 1;
  return n;
};

/** Test için. */
export const apsSifirla = () => {
  damgalar.length = 0;
};

/** iOS `apsAccent`: 0 soluk · 1–15 camgöbeği · 16–25 parlak kehribar · 26+ kırmızı (ısı semantiği, kimlik değil). */
export type ApsRengi = 'brandMuted' | 'brandCyan' | 'brandAmberBright' | 'brandRed';
export const apsRengi = (aps: number): ApsRengi =>
  aps === 0 ? 'brandMuted' : aps < 16 ? 'brandCyan' : aps < 26 ? 'brandAmberBright' : 'brandRed';
/** iOS: sıfırda 0,25 opaklık (gösterge silinmez — ZeroLaw kapsamı dışı, REJECTED mührü). */
export const APS_BOS_OPAKLIK = 0.25;
