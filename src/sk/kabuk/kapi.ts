/**
 * Çekmece sunucu kapıları — iOS 9c31896f `SKCipKapisi` (SKDunya.swift, saf
 * tablo) + `SKKapiDurumu` (canlı hâl) aynası. DAR KAPSAM (orkestra "ilerle",
 * 2026-10-08): ORDERS · LIVE EVENTS · VIP · DAILY QUESTS. iOS'un öteki
 * kapıları (clash · rift · fightArena · highwayPass · train) ölçüldü, burada
 * YOK — ayrı dilim (DURUM).
 *
 * Kapı kapalıyken satır yerinde DURUR (eksiltme yasak) ama dürüst KAPALI
 * çizilir: soluk, "CLOSED" rozeti, basılmaz (`SkCekmece`).
 *
 * Kaynak = iOS'un okuduğunun aynısı (`tools/nobet/cekmece_kapi.py` K2 ölçer):
 *   · ORDERS      → `GET /orders/standings` `available` (lonca react-query önbelleği,
 *                   Order Hub ile ORTAK — iOS `OrdersViewModel.shared`)
 *   · LIVE EVENTS → `GET /events/calendar` `available` (`useTakvimDeposu`)
 *   · VIP         → `GET /vip/status` `available` (`useVipDeposu`)
 *   · DAILY QUESTS→ `GET /quests/home` `available` (`gorevlerAcik`, KARAR 61)
 * Okunmamış (`undefined`) KAPALI sayılır — karanlık tarafta güvenli yön.
 *
 * ⚠ Kabuk sözleşmesi (`sozlesme/skDunya.json`) iOS 136c2ff5'ten üretilir ve
 *   kapı tablosunu TAŞIMAZ; tablo burada, nöbet onu 9c31896f'e karşı ölçer.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { queryClient } from '../../providers/QueryProvider';
import { ORDERS_ANAHTAR } from '../ekranlar/lonca/orders/useOrders';
import { ordersServisi } from '../ekranlar/lonca/servis/orders';
import type { OrderStandings } from '../ekranlar/lonca/servis/tipler';
import { useTakvimDeposu, useVipDeposu } from '../ekranlar/sezon/depo';
import type { EtkinlikTakvimi, VipDurumu } from '../ekranlar/sezon/tipler';
import { gorevlerAcik, useQuestDurumu } from '../../store/questStore';
import type { QuestHome } from '../../services/quest/quest.service';
import type { SkCipHedefi, SkYol } from './sozlesme';

/** iOS `SKCipKapisi` vakaları (kapsamdakiler; ham değer iOS `rawValue`). */
export type SkCipKapisi = 'orders' | 'liveEvents' | 'vip' | 'gunlukGorevler';

/** iOS `SKCipKapisi.kapi(_ yol:)` — kapsamdaki dört yol; kapısız yol yok. */
export const CIP_KAPISI: Partial<Record<SkYol, SkCipKapisi>> = {
  orders: 'orders',
  liveEvents: 'liveEvents',
  vip: 'vip',
  dailyQuests: 'gunlukGorevler',
};

/** iOS `SKCipKapisi.kapi(_ hedef:)` — yalnız `yol` hedefleri kapı taşır. */
export const kapiOf = (hedef: SkCipHedefi): SkCipKapisi | undefined =>
  hedef.tur === 'yol' ? CIP_KAPISI[hedef.yol] : undefined;

/** iOS `SKKapiDurumu.kapali(_ hedef:)` — kapısız hedef her zaman açık. */
export const kapiKapali = (hedef: SkCipHedefi, kapali: ReadonlySet<SkCipKapisi>): boolean => {
  const k = kapiOf(hedef);
  return k !== undefined && kapali.has(k);
};

export type KapiKaynaklari = {
  orders?: Pick<OrderStandings, 'available'>;
  takvim?: Pick<EtkinlikTakvimi, 'available'>;
  vip?: Pick<VipDurumu, 'available'>;
  quest?: QuestHome;
};

/** iOS `SKKapiDurumu.olc` — şu an KAPALI kapılar. Okunmamış = kapalı. */
export const olc = (k: KapiKaynaklari): Set<SkCipKapisi> => {
  const s = new Set<SkCipKapisi>();
  if (k.orders?.available !== true) s.add('orders');
  if (k.takvim?.available !== true) s.add('liveEvents');
  if (k.vip?.available !== true) s.add('vip');
  if (!gorevlerAcik(k.quest)) s.add('gunlukGorevler');
  return s;
};

// ── ORDERS kaynağı: lonca react-query önbelleği (Order Hub ile ortak) ─────
/** iOS `OrdersViewModel.fetchIfStale` eşiği (45 sn) — başarısız okuma da freni kurar. */
export const ORDERS_BAYATLIK_MS = 45_000;
let ordersSonOkuma: number | undefined;

/** iOS `OrdersViewModel.fetchIfStale` — hata son okunanı silmez (react-query `data` kalır). */
export const ordersTazele = () => {
  if (ordersSonOkuma !== undefined && Date.now() - ordersSonOkuma < ORDERS_BAYATLIK_MS) return;
  ordersSonOkuma = Date.now();
  queryClient
    .fetchQuery({ queryKey: ORDERS_ANAHTAR.standings, queryFn: ordersServisi.standings, staleTime: 0 })
    .catch(() => undefined);
};

/** Test/oturum kapanışı: fren sıfırlanır; `veriKalir` değilse son okunan da düşer. */
export const ordersKapisiniSifirla = (o?: { veriKalir?: boolean }) => {
  ordersSonOkuma = undefined;
  if (!o?.veriKalir) queryClient.removeQueries({ queryKey: ORDERS_ANAHTAR.standings });
};

const ordersAbone = (cb: () => void) => queryClient.getQueryCache().subscribe(cb);

/**
 * Kaynakları tazele — çekmece açılışında (iOS `SKKapiDurumu.tazele`, `SKCekmece`
 * `.onAppear`). Her biri kendi frenini taşır (iOS eşikleri).
 */
export const kapilariTazele = () => {
  ordersTazele();
  useTakvimDeposu.getState().tazeyseGetir();
  useVipDeposu.getState().tazeyseGetir();
  useQuestDurumu.getState().fetchIfStale();
};

/**
 * Şu an KAPALI kapılar (iOS `@ObservedObject SKKapiDurumu.ortak`). Yalnız dört
 * kaynağın okunan değeri değişince yeniden ölçülür.
 */
export const useKapaliKapilar = (): ReadonlySet<SkCipKapisi> => {
  const orders = useSyncExternalStore(ordersAbone, () => queryClient.getQueryData<OrderStandings>(ORDERS_ANAHTAR.standings));
  const takvim = useTakvimDeposu(s => s.takvim);
  const vip = useVipDeposu(s => s.durum);
  const quest = useQuestDurumu(s => s.home);
  return useMemo(() => olc({ orders, takvim, vip, quest }), [orders, takvim, vip, quest]);
};
