/**
 * Live Events takviminin SAF kararları (A-19) — iOS `LiveEventCalendarView.swift`.
 */
import { bitisGunu, kalanSaniye, kisaSayi, ledger } from './bicim';
import type { EtkinlikOzeti, EtkinlikTakvimi } from './tipler';

/** `EventVisual` — etkinlik tipi → tema rolü + ikon (tek kaynak). */
export type EtkinlikRolu = 'vurgu' | 'altin' | 'menekse' | 'mavi' | 'kazanc' | 'amber';

export const etkinlikGorunumu = (tip: string): { rol: EtkinlikRolu; ikon: string } => {
  switch (tip) {
    case 'LFA_TOURNAMENT':
      return { rol: 'vurgu', ikon: 'bolt.fill' };
    case 'TRADING_COMPETITION':
      return { rol: 'altin', ikon: 'chart.line.uptrend.xyaxis' };
    case 'DOUBLE_YIELD':
      return { rol: 'menekse', ikon: 'sparkles' };
    case 'SIGNAL_EVENT':
      return { rol: 'mavi', ikon: 'dot.radiowaves.left.and.right' };
    case 'COMMUNITY_GOAL':
      return { rol: 'kazanc', ikon: 'person.3.fill' };
    default:
      return { rol: 'amber', ikon: 'star.fill' };
  }
};

/** Sentetik "THE CONVERGENCE" girişi Order Hub'a gider (sunucu `buildConvergenceEntry`). */
export const CONVERGENCE = 'convergence';

/** Durum hapı — `ACTIVE` LIVE · `SCHEDULED` SOON · gerisi ENDED (iOS'ta da EN sabit). */
export const durumHapi = (durum: string): { metin: 'LIVE' | 'SOON' | 'ENDED'; rol: 'kazanc' | 'amber' | 'soluk' } =>
  durum === 'ACTIVE'
    ? { metin: 'LIVE', rol: 'kazanc' }
    : durum === 'SCHEDULED'
    ? { metin: 'SOON', rol: 'amber' }
    : { metin: 'ENDED', rol: 'soluk' };

/** ZERO LAW: "ENTERED · 0 pts" basılmaz; puan yoksa çip sade. */
export const katilimCipi = (e: Pick<EtkinlikOzeti, 'hasScore' | 'score'>) =>
  `ENTERED${e.hasScore && e.score > 0 ? ` · ${kisaSayi(e.score, 'en')} pts` : ''}`;

/** `countdownText` — cümle TEK anahtarda (parça birleştirme yok). */
export const geriSayim = (
  e: Pick<EtkinlikOzeti, 'status' | 'startsAt' | 'endsAt'>,
  t: (anahtar: string, varsayilan: string, ...d: Array<string | number>) => string,
  dil: 'en' | 'tr',
  simdi: number = Date.now(),
): string => {
  if (e.status === 'ACTIVE') {
    const k = kalanSaniye(e.endsAt, simdi);
    if (k === null) return t('events.cal.ended', 'Ended');
    return k <= 0 ? t('events.cal.endsNow', 'Ends now') : t('events.cal.endsIn', 'Ends in %@', ledger(k));
  }
  if (e.status === 'SCHEDULED') {
    const k = kalanSaniye(e.startsAt, simdi);
    if (k === null) return t('events.cal.ended', 'Ended');
    return k <= 0 ? t('events.cal.startsNow', 'Starts now') : t('events.cal.startsIn', 'Starts in %@', ledger(k));
  }
  // Bitmiş: tarih elimizde — söylenir; çözülemezse tek kelime (uydurma tarih yok).
  const gun = bitisGunu(e.endsAt, dil);
  return gun ? t('events.cal.endedOn', 'Ended %@', gun) : t('events.cal.ended', 'Ended');
};

/** Koşan etkinlik yok mu — OYNANABİLİR (now/soon) bir şey var mı (iOS 2026-08-12 koşulu). */
export const kosanYok = (c: EtkinlikTakvimi) => !(c.now?.length ?? 0) && !(c.soon?.length ?? 0);
