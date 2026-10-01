/**
 * VIP ekranının SAF kararları (A-19) — iOS `View/Main/VIP/VIPStatusView.swift`.
 * Eşik, ad, motif, renk TEK KAYNAK sunucudur; burada hiçbir eşik literali yok.
 */
import type { VipDurumu, VipKademesi } from './tipler';

/** iOS `frameTier(_:)` — sunucu motifi → çerçeve kademesi. */
export type CerceveKademesi = 'standard' | 'paragon' | 'ancient' | 'primalAncient';
export const cerceveKademesi = (motif: string | undefined): CerceveKademesi =>
  motif === 'paragon' ? 'paragon' : motif === 'ancient' ? 'ancient' : motif === 'primal' ? 'primalAncient' : 'standard';

/** Basamak durumu: altı kazanıldı ✓ · eşit "buradasın" · üstü kilitli (soluk). */
export type BasamakDurumu = 'kazanildi' | 'burada' | 'kilitli';
export const basamakDurumu = (t: Pick<VipKademesi, 'tier'>, simdiki: number): BasamakDurumu =>
  t.tier < simdiki ? 'kazanildi' : t.tier === simdiki ? 'burada' : 'kilitli';

/** Merdiven çubuğu oranı — `pointsIntoTier / max(1, pointsForNextTier)`, 1'e kırpılır. */
export const merdivenOrani = (d: Pick<VipDurumu, 'pointsIntoTier' | 'pointsForNextTier'>) =>
  Math.min(1, (d.pointsIntoTier ?? 0) / Math.max(1, d.pointsForNextTier ?? 1));

/** Merdiven yalnız sunucu `tiers` yolladıysa ve boş değilse çizilir (eski sunucu → yok). */
export const merdivenVar = (d: VipDurumu) => !!d.tiers && d.tiers.length > 0;

/** Ödeneksiz basamak SUSAR — "0 Gold" boş bir vaattir. */
export const odenekVar = (n: number | undefined): n is number => n !== undefined && n > 0;
