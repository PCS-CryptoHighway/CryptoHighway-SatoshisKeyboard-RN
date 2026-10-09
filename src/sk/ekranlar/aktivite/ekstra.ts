/**
 * Activity EXTRAS hesabı (Blok 158) — iOS 72a330b9 `OrderPresenceCard` · `DailyChallengeActivityCard` ·
 * `GameModulesCard`. RN'siz; yüzeyler `screens/ActivityScreen/components/EkstraKartlar/`.
 * Nöbet `tools/nobet/extras_nav.py`.
 */
import { doktrin } from '../lonca/kimlik';
import type { OrderFeedItem, OrderMe, OrderStanding, OrderStandings } from '../lonca/servis/tipler';
import type { GunlukModifier } from '../ilerleme/tipler';
import { kisaSayiMetni, type SayiDili } from '../../sayi/sayi';

/**
 * [K] iOS kartlarının SABİT sözleri — iOS bunları `Text("…")` ile iki dilde aynı basar
 * (anahtar yok); RN aynı sözü taşır (iOS paritesi; çevirisi iOS i18n dilimi). Nöbet E4
 * her sözün iOS kaynağında aynen geçtiğini ölçer — uydurma söz yok.
 */
export const EKSTRA_SOZ = {
  guclu: 'strong',
  orderin: 'your order',
  yakinsama: 'The Convergence',
  senin: 'your',
  ilkIz: 'your first mark awaits',
  dojoCanli: 'DŌJŌ LIVE',
  syncing: 'SYNCING',
  utc: 'UTC',
} as const;

/** Kartın halk adı — iOS `OrderPresenceCard.people(_:)` (lonca `halk`tan ayrı: yedek "Your Order"). */
export const orderHalki = (order: string): string => {
  switch (doktrin(order)) {
    case 'bushido':
      return 'The Still Hand';
    case 'tempest':
      return 'The Stormborn';
    case 'tetsu':
      return 'The Unbroken';
    default:
      return 'Your Order';
  }
};

export type OrderKarti = { me: OrderMe; orders: OrderStanding[]; feed: OrderFeedItem[] };

/** iOS kapısı: `available` + `me` + `orders` içinde `me.order`; değilse kart SIFIR iz. */
export const orderKapisi = (s: OrderStandings | undefined): OrderKarti | null => {
  if (!s || !s.available || !s.me || !s.orders) return null;
  const me = s.me;
  if (!s.orders.some(o => o.order === me.order)) return null;
  return { me, orders: s.orders, feed: s.feed ?? [] };
};

/**
 * Alt satır — iOS: `rank` ORDER'ın Convergence sırası (oyuncunun değil); puan 0 ise rakam
 * değil ileri bakan cümle (ZERO LAW); üye 0 ise "The Convergence". Sayı dilin kısa biçimi.
 */
export const orderAltSatiri = ({ me, orders }: OrderKarti, dil: SayiDili): string => {
  const ix = orders.findIndex(o => o.order === me.order);
  const sira = (ix < 0 ? 0 : ix) + 1;
  const uye = orders.find(o => o.order === me.order)?.members ?? 0;
  const benim = me.points > 0 ? `${EKSTRA_SOZ.senin} ${kisaSayiMetni(me.points, dil)}` : EKSTRA_SOZ.ilkIz;
  return uye > 0
    ? `${kisaSayiMetni(uye, dil)} ${EKSTRA_SOZ.guclu} · ${EKSTRA_SOZ.orderin} #${sira} · ${benim}`
    : `${EKSTRA_SOZ.orderin} #${sira} · ${EKSTRA_SOZ.yakinsama} · ${benim}`;
};

/** Akış ipucunun glifi — iOS: JOIN → `person.badge.plus` · DROP → `sparkles` · gerisi `bolt.fill`. */
export const akisGlifi = (kind: string): string => (kind === 'JOIN' ? 'person.badge.plus' : kind === 'DROP' ? 'sparkles' : 'bolt.fill');

/** Ödül çarpanı çipi — iOS: nötr çarpan (×1) rozet değildir; `> 0` olmayan da çizilmez. */
export const carpanCipiVar = (m: GunlukModifier): boolean => m.bonusMultiplier !== 1 && m.bonusMultiplier > 0;

/** Altın YALNIZ gerçek bonusa (> 1) — tabanın altındaki çarpan ödül vaadi değildir. */
export const carpanAltinMi = (m: GunlukModifier): boolean => m.bonusMultiplier > 1;
