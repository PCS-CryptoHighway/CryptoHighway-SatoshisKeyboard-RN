/**
 * Activity EXTRAS hesabı (Blok 158) — iOS 72a330b9 `OrderPresenceCard` · `DailyChallengeActivityCard` ·
 * `GameModulesCard`; Blok 164b ← iOS 163 (50dffdc9): kartların sözleri tablodan.
 * RN'siz; yüzeyler `screens/ActivityScreen/components/EkstraKartlar/`. Nöbet `tools/nobet/extras_nav.py`.
 */
import { doktrin } from '../lonca/kimlik';
import type { OrderFeedItem, OrderMe, OrderStanding, OrderStandings } from '../lonca/servis/tipler';
import type { GunlukModifier } from '../ilerleme/tipler';
import { kisaSayiMetni, type SayiDili } from '../../sayi/sayi';
import { t } from '../ilerleme/dil';

/**
 * [K] iOS kartlarının SABİT sözü — iOS bunu `Text("UTC")` ile iki dilde aynı basar (birim,
 * anahtar yok). Öteki sözler iOS 163'ten beri tablodan (`orders.presence.*` ·
 * `activity.gameModules.live` · `daily.card.syncing`). Nöbet E4 sözün iOS kaynağında aynen
 * geçtiğini ölçer — uydurma söz yok.
 */
export const EKSTRA_SOZ = {
  utc: 'UTC',
} as const;

/**
 * Kartın halk adı — iOS `OrderPresenceCard.people(_:)` (iOS 163): TABLODAN, OrderHub'ın okuduğu
 * aynı anahtar; baş harf kod yereliyle büyür (`buyukHarf(.kod)`): EN "The Still Hand" · TR
 * "Still Hand"; Order yoksa `purchase.orders.people.none` ("Your Order" · "Order'ın").
 */
export const orderHalki = (order: string): string => {
  const p = (() => {
    switch (doktrin(order)) {
      case 'bushido':
        return t('purchase.orders.people.bushido');
      case 'tempest':
        return t('purchase.orders.people.tempest');
      case 'tetsu':
        return t('purchase.orders.people.tetsu');
      default:
        return t('purchase.orders.people.none');
    }
  })();
  return p.slice(0, 1).toLocaleUpperCase('en-US') + p.slice(1);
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
 * iOS 163: satır tablodan (`orders.presence.line` · `.line.solo` · `.mine` · `.mine.zero`).
 */
export const orderAltSatiri = ({ me, orders }: OrderKarti, dil: SayiDili): string => {
  const ix = orders.findIndex(o => o.order === me.order);
  const sira = (ix < 0 ? 0 : ix) + 1;
  const uye = orders.find(o => o.order === me.order)?.members ?? 0;
  const benim = me.points > 0 ? t('orders.presence.mine', kisaSayiMetni(me.points, dil)) : t('orders.presence.mine.zero');
  return uye > 0
    ? t('orders.presence.line', kisaSayiMetni(uye, dil), sira, benim)
    : t('orders.presence.line.solo', sira, benim);
};

/** Akış ipucunun glifi — iOS: JOIN → `person.badge.plus` · DROP → `sparkles` · gerisi `bolt.fill`. */
export const akisGlifi = (kind: string): string => (kind === 'JOIN' ? 'person.badge.plus' : kind === 'DROP' ? 'sparkles' : 'bolt.fill');

/** Ödül çarpanı çipi — iOS: nötr çarpan (×1) rozet değildir; `> 0` olmayan da çizilmez. */
export const carpanCipiVar = (m: GunlukModifier): boolean => m.bonusMultiplier !== 1 && m.bonusMultiplier > 0;

/** Altın YALNIZ gerçek bonusa (> 1) — tabanın altındaki çarpan ödül vaadi değildir. */
export const carpanAltinMi = (m: GunlukModifier): boolean => m.bonusMultiplier > 1;
