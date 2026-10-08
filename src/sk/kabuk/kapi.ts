/**
 * Sunucu kapıları — iOS 9c31896f `SKCipKapisi` (SKDunya.swift, saf tablo) +
 * `SKKapiDurumu` (canlı hâl) aynası: iOS'un DOKUZ kapısının hepsi
 * (RN-cekmece-kapi dört kapıyı, RN-kapi-2 kalan beşini getirdi).
 *
 * Kapı kapalıyken satır/çip yerinde DURUR (eksiltme yasak) ama dürüst KAPALI
 * çizilir: çekmecede soluk + "CLOSED" rozeti + basılmaz (`SkCekmece`), rayda
 * `solukIkincil` + basınca nedenini söyler (`SkRaySatiri.kapaliSoyle`).
 *
 * Kaynak = iOS'un okuduğunun aynısı (`tools/nobet/cekmece_kapi.py` K2 ölçer):
 *   · ORDERS      → `GET /orders/standings` `available` (lonca react-query önbelleği,
 *                   Order Hub ile ORTAK — iOS `OrdersViewModel.shared`)
 *   · LIVE EVENTS → `GET /events/calendar` `available` (`useTakvimDeposu`)
 *   · VIP         → `GET /vip/status` `available` (`useVipDeposu`)
 *   · DAILY QUESTS→ `GET /quests/home` `available` (`gorevlerAcik`, KARAR 61)
 *   · FIGHT ARENA → `GET /fight-arena/home` `available` (`useArena`, Dōjō ile ORTAK)
 *   · HIGHWAY PASS→ `GET /season/home` `available` (`useSezonDeposu`, Pass ekranıyla ORTAK)
 *   · CLASH · MINERIFT · TRAIN → uzak bayrak (`GET /config/flags`, `useFlagsStore`;
 *                   iOS `FeatureGate.*SurfaceEnabled` → `RemoteConfigManager`)
 * Okunmamış (`undefined`) KAPALI sayılır — karanlık tarafta güvenli yön; bayrak
 * setinde olmayan bayrak da KAPALI (iOS `flags[key] ?? false`).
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
import { useArena } from '../ekranlar/salon/durum';
import type { ArenaEvi } from '../ekranlar/salon/tipler';
import { useSezonDeposu } from '../ekranlar/sezon/depo';
import type { SezonEvi } from '../ekranlar/sezon/tipler';
import { bayrakAcikMi, useFlagsStore } from '../../store/flagsStore';
import type { SkCipHedefi, SkYol } from './sozlesme';

/** iOS `SKCipKapisi` vakaları (ham değer iOS `rawValue`). */
export type SkCipKapisi =
  | 'clash' | 'rift' | 'fightArena' | 'orders' | 'highwayPass' | 'liveEvents' | 'vip' | 'train' | 'gunlukGorevler';

/** iOS `SKCipKapisi.kapi(_ yol:)` — kapılı on iki yol; ötekiler kapısız. */
export const CIP_KAPISI: Partial<Record<SkYol, SkCipKapisi>> = {
  clash: 'clash',
  rift: 'rift',
  fightArena: 'fightArena',
  orders: 'orders',
  highwayPass: 'highwayPass',
  liveEvents: 'liveEvents',
  vip: 'vip',
  trainDersler: 'train',
  trainYollar: 'train',
  trainUstalik: 'train',
  trainIlerleme: 'train',
  dailyQuests: 'gunlukGorevler',
};

/** iOS `FeatureGate.{clash,rift,train}RemoteFlag` — uzak bayrak kapılarının adı. */
export const KAPI_BAYRAGI = {
  clash: 'CLASH_ENABLED',
  rift: 'PHOTON_ENABLED',
  train: 'SK_TRAIN_ENABLED',
} as const;

/** iOS `SKCipKapisi.kapi(_ hedef:)` — yalnız `yol` hedefleri kapı taşır. */
export const kapiOf = (hedef: SkCipHedefi): SkCipKapisi | undefined =>
  hedef.tur === 'yol' ? CIP_KAPISI[hedef.yol] : undefined;

/** iOS `SKKapiDurumu.kapali(_ hedef:)` — kapısız hedef her zaman açık. */
export const kapiKapali = (hedef: SkCipHedefi, kapali: ReadonlySet<SkCipKapisi>): boolean => {
  const k = kapiOf(hedef);
  return k !== undefined && kapali.has(k);
};

type Bayraklar = Parameters<typeof bayrakAcikMi>[0];

export type KapiKaynaklari = {
  orders?: Pick<OrderStandings, 'available'>;
  takvim?: Pick<EtkinlikTakvimi, 'available'>;
  vip?: Pick<VipDurumu, 'available'>;
  quest?: QuestHome;
  arena?: Pick<ArenaEvi, 'available'>;
  sezon?: Pick<SezonEvi, 'available'>;
  bayraklar?: Bayraklar;
};

/** Bayrak açık mı — set okunmamışsa da bayrak yoksa da KAPALI (iOS `flags[key] ?? false`). */
const bayrakAcik = (b: Bayraklar | undefined, ad: string): boolean => b !== undefined && bayrakAcikMi(b, ad);

/** iOS `SKKapiDurumu.olc` — şu an KAPALI kapılar. Okunmamış = kapalı. */
export const olc = (k: KapiKaynaklari): Set<SkCipKapisi> => {
  const s = new Set<SkCipKapisi>();
  if (!bayrakAcik(k.bayraklar, KAPI_BAYRAGI.clash)) s.add('clash');
  if (!bayrakAcik(k.bayraklar, KAPI_BAYRAGI.rift)) s.add('rift');
  if (k.arena?.available !== true) s.add('fightArena');
  if (k.orders?.available !== true) s.add('orders');
  if (k.sezon?.available !== true) s.add('highwayPass');
  if (k.takvim?.available !== true) s.add('liveEvents');
  if (k.vip?.available !== true) s.add('vip');
  if (!bayrakAcik(k.bayraklar, KAPI_BAYRAGI.train)) s.add('train');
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
 * Kaynakları tazele — çekmece açılışında ve kabuk kökü belirince (iOS
 * `SKKapiDurumu.tazele`: `SKCekmece` `.onAppear` · `SKKokKatmani.kokGorundu`).
 * Her biri kendi frenini taşır (iOS eşikleri). Uzak bayraklar burada okunmaz:
 * iOS'ta da `RemoteConfigManager.refresh` ayrı (RN: `RootNavigator`).
 */
export const kapilariTazele = () => {
  useArena.getState().bayatsaGetir();
  ordersTazele();
  useSezonDeposu.getState().tazeyseGetir();
  useTakvimDeposu.getState().tazeyseGetir();
  useVipDeposu.getState().tazeyseGetir();
  useQuestDurumu.getState().fetchIfStale();
};

/**
 * Şu an KAPALI kapılar (iOS `@ObservedObject SKKapiDurumu.ortak`). Yalnız
 * kaynakların okunan değeri değişince yeniden ölçülür.
 */
export const useKapaliKapilar = (): ReadonlySet<SkCipKapisi> => {
  const orders = useSyncExternalStore(ordersAbone, () => queryClient.getQueryData<OrderStandings>(ORDERS_ANAHTAR.standings));
  const takvim = useTakvimDeposu(s => s.takvim);
  const vip = useVipDeposu(s => s.durum);
  const quest = useQuestDurumu(s => s.home);
  const arena = useArena(s => s.ev);
  const sezon = useSezonDeposu(s => s.ev);
  const userFlags = useFlagsStore(s => s.userFlags);
  const globalFlags = useFlagsStore(s => s.globalFlags);
  return useMemo(() => {
    // İki set de okunmamışsa bayrak kaynağı yok sayılır (okunmamış = kapalı).
    const bayraklar = userFlags === undefined && globalFlags === undefined ? undefined : { userFlags, globalFlags };
    return olc({ orders, takvim, vip, quest, arena, sezon, bayraklar });
  }, [orders, takvim, vip, quest, arena, sezon, userFlags, globalFlags]);
};
