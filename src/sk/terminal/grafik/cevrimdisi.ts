/**
 * Grafiğin OFFLINE katmanı (Blok 259 · DERSLER KARAR 97; iOS 258 `SKGrafikCanlilikKatmani`, web `PriceChart.tsx`
 * `OfflineLine` emsali) — saf.
 *
 * OFFLINE iken grafik son gerçek fiyatı ve YAŞINI söyler: "OFFLINE · last seen $83,160.00 · 31h 05m ago". Son gerçek
 * nokta canlı tik (WS) ile `/market/chart` geçmişinin son noktasından hangisi YENİYSE odur; ikisi de yoksa iOS'un
 * "OFFLINE · no live price" satırı. Fiyat uydurulmaz, yaş saklanmaz.
 */
import type { GrafikNoktasi } from '../../../providers/Price/grafikVerisi';
import { seciliParaDili } from '../../para/sanalDolar';
import { fiyatIkiHane } from '../bicim';
import { tT, tTf } from '../dil';

export type GercekNokta = { fiyat: number; zaman: number };

/** Web `fmtAgoT` kalıbı: EN 42s · 7m · 31h 05m — TR 42 sn · 7 dk · 31 sa 05 dk. Sonlu olmayan girdi 0 (iOS `SKGecenSure`, onay 80 D-6). */
export const yasYazisi = (ms: number): string => {
  const sn = Math.max(0, Math.floor(Number.isFinite(ms) ? ms / 1000 : 0));
  if (sn < 60) return tTf('sk.terminal.grafik.yas.sn', sn);
  const dk = Math.floor(sn / 60);
  if (dk < 60) return tTf('sk.terminal.grafik.yas.dk', dk);
  return tTf('sk.terminal.grafik.yas.saDk', Math.floor(dk / 60), String(dk % 60).padStart(2, '0'));
};

/** Canlı tik ile geçmişin son noktasından yenisi (geçmiş `time` saniyedir). */
export const sonGercekNokta = (tik: GercekNokta | null, gecmis: readonly GrafikNoktasi[]): GercekNokta | null => {
  const son = gecmis.length ? gecmis[gecmis.length - 1] : null;
  const g = son ? { fiyat: son.value, zaman: son.time * 1000 } : null;
  if (!tik) return g;
  if (!g) return tik;
  return tik.zaman >= g.zaman ? tik : g;
};

/**
 * Mum geçmişiyle son gerçek gözlem (X231; Train `sunum.sonGorulen` · iOS X150 kuralı, 1 dk). Yanıtın son mumu
 * OLUŞAN mumdur: kapanışı yanıtın alındığı ana aittir, o an bilinmez — yaş uydurulmaz. Kapanışı geçmiş en yeni mum
 * (`(time + 60) s ≤ şimdi`) kendi kapanış anıyla gözlemdir; canlı tik ondan yeniyse tik.
 */
export const sonGorulenMum = (
  tik: GercekNokta | null,
  yanit: ReadonlyArray<{ time: number; close: number }>,
  simdiMs: number,
): GercekNokta | null => {
  let g: GercekNokta | null = null;
  for (let i = yanit.length - 2; i >= 0; i--) {
    const kapanisMs = (yanit[i].time + 60) * 1000;
    if (kapanisMs <= simdiMs) {
      g = { fiyat: yanit[i].close, zaman: kapanisMs };
      break;
    }
  }
  if (!tik) return g;
  if (!g) return tik;
  return tik.zaman >= g.zaman ? tik : g;
};

export const cevrimdisiSatiri = (nokta: GercekNokta | null, simdi: number): string =>
  nokta
    ? tTf('sk.terminal.grafik.sonGorulen', fiyatIkiHane(nokta.fiyat, seciliParaDili()), yasYazisi(simdi - nokta.zaman))
    : tT('sk.terminal.grafik.canliYok');

/**
 * LAST TRADE katmanı (X135; iOS `SKGrafikCanlilikKatmani` `.sonIslem` → `SKGrafikSonNokta.baslikSatiri`): bağlantı
 * canlı, bu sembolde işlem yok — OFFLINE sözü yok, grafik solmaz: "last seen $X · N ago". Nokta yoksa satır yok.
 */
export const sonIslemSatiri = (nokta: GercekNokta | null, simdi: number): string | null =>
  nokta ? tTf('sk.terminal.sonGorulenOnce', fiyatIkiHane(nokta.fiyat, seciliParaDili()), yasYazisi(simdi - nokta.zaman)) : null;

/** OFFLINE'da eski verinin solukluğu (iOS 258: son değer etiketi örtüyle aynı solukluk). */
export const SOLUK_OPAKLIK = 0.4;
