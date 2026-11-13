/**
 * X165 · DERSLER KARAR 153 K3 — canlı PnL'in YAŞI (saf).
 *
 * Tek eşik: `şimdi − asOf > 5 sn` → değer soluk + «son görülen · N sn» (`sk.terminal.sonGorulenKisa`, X150 /
 * SK pazar listesinin aynı rolü; yeni söz yok). `asOf` yoksa (CH_13 yayını, eski sunucu) sayı AYNEN: yaş satırı
 * yok, «—» yok (KARAR 149'un «—» ağı yalnız tanınmayan ham değer içindir).
 *
 * K4 / X159: REST yanıtı ile canlı yayından ANI YENİ olan seçilir; istemci hesaplamaz, toplamaz (455 · KARAR 61).
 */
import { tTf } from '../../sk/terminal/dil';
import type { PnlData } from './pnl.registry';

export const TAZE_MS = 5_000;
/** Bayat değerin görünürlüğü (iOS `SKGrafikCanlilikKatmani` / RN Train grafiği `SOLUK_GORUNURLUK` emsali). */
export const BAYAT_GORUNURLUK = 0.6;

export type Yas = { bayat: boolean; sn: number };

/** `asOf` yoksa `null` (yaş bilinmez → sayı aynen). Gelecekteki an (saat kayması) 0 sn sayılır. */
export const yasDurumu = (asOf: number | undefined, simdi: number): Yas | null => {
  if (asOf === undefined || !Number.isFinite(asOf)) return null;
  const ms = Math.max(0, simdi - asOf);
  return { bayat: ms > TAZE_MS, sn: Math.floor(ms / 1000) };
};

/** Bayatken satır, değilse `null`. */
export const yasSatiri = (yas: Yas | null): string | null =>
  yas?.bayat ? tTf('sk.terminal.sonGorulenKisa', yas.sn) : null;

export type SunucuPnl = { pnl: number; asOf?: number };

/**
 * REST satırı (`pnlUsd` + `pnlAsOf`) ile son canlı yayından hangisi gösterilir: canlı yoksa REST; ikisinin de anı
 * varsa ANI YENİ olan (eşitlikte canlı); REST'in anı yoksa canlı (yayın her zaman listeden sonradır).
 */
export const canliSecim = (rest: SunucuPnl, canli: PnlData | undefined): SunucuPnl => {
  if (!canli) return rest;
  if (rest.asOf !== undefined && canli.asOf !== undefined && rest.asOf > canli.asOf) return rest;
  return canli.asOf === undefined ? { pnl: canli.pnl } : { pnl: canli.pnl, asOf: canli.asOf };
};
