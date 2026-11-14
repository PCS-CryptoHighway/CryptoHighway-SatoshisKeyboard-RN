/**
 * Grafiğin FİYAT ÇİZGİLERİ (A-9; iOS `SKTerminalCizgiler.onizleme`) — saf.
 *
 * Açık SK_1 pozisyonun çizgileri (prototip `PriceChart.tsx`; ⓘ terminal.chart
 * metniyle aynı stil): ENTRY düz · LIQ kesik · TP kesik · SL noktalı · TRAIL
 * noktalı. Fiyatlar sunucu DTO'sundan; trailing duruş fiyatı sunucunun
 * çapasından (`trailStopPrice`, kural kopyası). Klavye başına tek açık
 * pozisyon: pozisyon varken form önizlemesi çizilmez.
 * Pozisyon yokken emir formundaki TP (kesik, amber) / SL (noktalı, zarar)
 * girildiği an çizilir.
 */
import { trailStopPrice, type Position } from '../kural/perps.rules';
import type { PozisyonDTO } from '../sozlesme';
import { tT } from '../dil';

export type CizgiStili = 'duz' | 'kesik' | 'noktali';
export type FiyatCizgisi = { id: string; fiyat: number; renk: string; stil: CizgiStili; baslik: string };

export type CizgiRenkleri = { amber: string; zarar: string; veri: string; soluk: string };

/** SK_1 DTO → kuralın `Position`ı (yalnız GÖRÜNTÜ hesapları için). */
export const dtodanKuralPozisyonu = (p: PozisyonDTO, trailCapasi?: number): Position | null => {
  if (p.rulesVersion !== 'SK_1') return null;
  const acilis = Date.parse(p.openedAt);
  return {
    id: p.id,
    marketId: p.marketId as Position['marketId'],
    side: p.side,
    leverage: p.leverage,
    margin: p.marginUsd,
    collateral: p.collateralUsd,
    size: p.sizeUsd,
    qty: p.qty,
    entryPrice: p.entryPrice,
    markAtOpen: p.markAtOpen,
    openedAt: Number.isFinite(acilis) ? acilis : 0,
    keyboardId: 'std-default',
    mode: p.mode === 'ranked' ? 'craft' : 'play',
    waived: false,
    openFee: p.costsSoFar.open,
    impactFee: p.costsSoFar.impact,
    entrySlippageUsd: p.costsSoFar.slipEntry,
    closeFeeBps: p.feeSnapshot.closeFeeBps,
    borrowPctPerHour: p.feeSnapshot.borrowPctPerHour,
    slippageBps: p.feeSnapshot.slippageBps,
    tp: p.tp,
    sl: p.sl,
    trailPct: p.trailPct,
    trailAnchor: trailCapasi ?? p.trailAnchor ?? p.entryPrice,
  };
};

export function fiyatCizgileri(
  sembol: string,
  pozisyonlar: PozisyonDTO[],
  form: { tp: number | null; sl: number | null },
  renk: CizgiRenkleri,
): FiyatCizgisi[] {
  for (const p of pozisyonlar) {
    if (p.rulesVersion !== 'SK_1' || p.marketId !== sembol) continue;
    const c: FiyatCizgisi[] = [
      { id: 'poz.entry', fiyat: p.entryPrice, renk: renk.amber, stil: 'duz', baslik: tT('sk.terminal.poz.entry') },
      { id: 'poz.liq', fiyat: p.liqPrice, renk: renk.zarar, stil: 'kesik', baslik: tT('sk.terminal.poz.liq') },
    ];
    if (p.tp != null) c.push({ id: 'poz.tp', fiyat: p.tp, renk: renk.veri, stil: 'kesik', baslik: 'TP' });
    if (p.sl != null) c.push({ id: 'poz.sl', fiyat: p.sl, renk: renk.zarar, stil: 'noktali', baslik: 'SL' });
    const kural = dtodanKuralPozisyonu(p);
    const trail = kural ? trailStopPrice(kural) : null;
    if (trail != null) c.push({ id: 'poz.trail', fiyat: trail, renk: renk.soluk, stil: 'noktali', baslik: tT('sk.terminal.poz.trail') });
    return c;
  }
  const c: FiyatCizgisi[] = [];
  if (form.tp != null && form.tp > 0) c.push({ id: 'form.tp', fiyat: form.tp, renk: renk.amber, stil: 'kesik', baslik: 'TP' });
  if (form.sl != null && form.sl > 0) c.push({ id: 'form.sl', fiyat: form.sl, renk: renk.zarar, stil: 'noktali', baslik: 'SL' });
  return c;
}

/** 1 dakikalık mumlar — gerçek noktalardan (uydurma nokta yok). */
export type Mum = { time: number; open: number; high: number; low: number; close: number };

export function dakikaMumlari(noktalar: Array<{ time: number; value: number }>): Mum[] {
  const mumlar: Mum[] = [];
  for (const p of noktalar) {
    const t = Math.floor(p.time / 60) * 60;
    const son = mumlar[mumlar.length - 1];
    if (son && son.time === t) {
      son.high = Math.max(son.high, p.value);
      son.low = Math.min(son.low, p.value);
      son.close = p.value;
    } else if (!son || t > son.time) {
      mumlar.push({ time: t, open: p.value, high: p.value, low: p.value, close: p.value });
    }
  }
  return mumlar;
}

/** Canlı tik son muma işler ya da yeni dakikayı açar; geriye giden zaman yok sayılır. */
export function tikIsle(mumlar: Mum[], zamanMs: number, fiyat: number, enCok = 400): Mum | null {
  const t = Math.floor(zamanMs / 60_000) * 60;
  const son = mumlar[mumlar.length - 1];
  if (son && t < son.time) return null;
  if (son && son.time === t) {
    son.high = Math.max(son.high, fiyat);
    son.low = Math.min(son.low, fiyat);
    son.close = fiyat;
    return son;
  }
  const yeni = { time: t, open: fiyat, high: fiyat, low: fiyat, close: fiyat };
  mumlar.push(yeni);
  if (mumlar.length > enCok) mumlar.splice(0, mumlar.length - enCok);
  return yeni;
}

/**
 * Yeniden istenen geçmişi elde olanla birleştirir (X231; Train `sunum.gecmisBirlestir` · iOS 578 X148 kuralı, 1 dk).
 * Server'ın klines önbelleği 1m'de ≤ 30 sn eski olabilir: canlı tikin açtığı dakikayı bayat yanıt silmesin. Yanıtın
 * son mumundan YENİ yerel mumlar (yalnız canlı tikten doğmuş olabilirler) sona eklenir; yanıtın son mumu aynı dakikada
 * yerelde daha geniş/yeniyse fitil genişler, kapanış yerelin (son tik) olur. Pencere `n`.
 */
export function mumBirlestir(yerel: readonly Mum[], yeni: readonly Mum[], n: number): Mum[] {
  const sonYeni = yeni[yeni.length - 1];
  if (!sonYeni) return yerel.slice(-n);
  const birlesik = yeni.map(m => ({ ...m }));
  const ek = yerel.filter(m => m.time > sonYeni.time).map(m => ({ ...m }));
  if (ek.length) {
    const ayni = yerel.find(m => m.time === sonYeni.time);
    if (ayni) {
      birlesik[birlesik.length - 1] = {
        ...sonYeni,
        high: Math.max(sonYeni.high, ayni.high),
        low: Math.min(sonYeni.low, ayni.low),
        close: ayni.close,
      };
    }
    birlesik.push(...ek);
  }
  return birlesik.length > n ? birlesik.slice(birlesik.length - n) : birlesik;
}
