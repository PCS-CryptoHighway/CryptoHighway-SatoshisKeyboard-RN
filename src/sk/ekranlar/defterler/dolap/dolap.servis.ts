/**
 * KAZANIM DOLABI (THE PROOF LOCKER) — Android kapısı (A-17). iOS'ta dolap üç
 * paylaşılan VM'den okur; RN SK kabuğunda onların karşılığı yok, bu yüzden
 * AYNI üç sunucu ucu burada okunur:
 *
 *   · nöbet  ← `SignalViewModel.signalProgress.longestStreak` — `GET /intel/progress`
 *   · kavşak ← `HighwayPassViewModel.shared.home`             — `GET /season/home`
 *   · mühür  ← `OrdersViewModel.shared.standings`             — `GET /orders/standings`
 *
 * Üç AYRI okuma, üç ayrı hata: biri düşerse öteki susmaz.
 *
 * ═══ OKUNMAYAN KAYNAK "BOŞ" DEĞİLDİR (iOS'tan bilinçli sapma) ═══
 * iOS okunamayan kaynağı varsayılana düşürür (`longestStreak ?? 0` → bütün nöbet
 * karoları KİLİTLİ; `standings == nil` → "Join an Order"). Bu depoda kural
 * bağlayıcı: "okuyamadım" ile "boş" aynı şekle sahip olamaz. Bu yüzden
 * `dolapGorunumu` YALNIZ okunmuş kaynağın karolarını üretir; sayaç ve boş durum
 * üç kaynak da okunmadan BASILMAZ (eksik paydalı "0 / 1 PROVEN" bir yalandır).
 * Okunan kaynakta hesap iOS'unkiyle birebir (`dolap.cekirdek.ts`).
 */
import { apiClient } from '../../../../services/apiClient';
import { defterDeposu, BAYAT_PENCERESI_MS, type DefterDurumu } from '../ortak/depo';
import { diziMi, nesneMi, oku, type Okuma } from '../ortak/okuma';
import {
  bos,
  kanitSayaci,
  kavsakKarolari,
  muhurKarosu,
  nobetKarolari,
  sezonAdi,
  type DolapKarosu,
  type DolapSezonSatiri,
} from './dolap.cekirdek';
import type { StoreApi, UseBoundStore } from 'zustand';

/**
 * KANONİK STREAK MERDİVENİ — iOS `NewComponents/Common/StreakBadge.swift ›
 * StreakTier.milestones` (tek kaynak; çekirdek merdiveni YAZMAZ, çağıran geçer).
 * RN'de bu merdivenin başka bir kopyası YOK (ölçüldü: `src` içinde 1280 yok).
 */
export const STREAK_BASAMAKLARI: readonly number[] = [7, 30, 90, 365, 730, 1280];

// ── Tel biçimleri (iOS Decodable aynaları; yalnız dolabın okuduğu alanlar) ──

/** iOS `SignalProgress` (Server `mission.progress.service.ts › getProgress`). */
export type SinyalIlerlemesiTel = {
  currentStreak: number;
  /** Sunucuda `max(longest, new)` ile yazılır — kazanılan geri alınmaz. */
  longestStreak: number;
};

/** iOS `SeasonTierDTO` (Server `season.service.ts › SeasonHome.tiers`). */
export type SezonKademesiTel = {
  tier: number;
  track: string;
  claimed: boolean;
  claimable: boolean;
};

/** iOS `SeasonHomeData` — dolabın okuduğu kesit. */
export type SezonEviTel = {
  available: boolean;
  season?: { code: string; xpPerTier: number } | null;
  tiers?: SezonKademesiTel[] | null;
};

/** iOS `OrderStandingsData` — dolabın okuduğu kesit (Server `orders.service.ts › OrderStandings`). */
export type OrderDurumuTel = {
  available: boolean;
  me?: { order: string; points: number; rank: number | null } | null;
  crests?: number | null;
};

const tamSayi = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const yokYaDa = (v: unknown, kosul: (x: unknown) => boolean) => v === undefined || v === null || kosul(v);

/** iOS `SignalProgress` çözümü `Int` ister; biçimsiz yanıt HATADIR. */
export const sinyalTelMi = (v: unknown): v is SinyalIlerlemesiTel =>
  nesneMi(v) && tamSayi(v.currentStreak) && tamSayi(v.longestStreak);

export const sezonTelMi = (v: unknown): v is SezonEviTel =>
  nesneMi(v) &&
  typeof v.available === 'boolean' &&
  yokYaDa(v.season, s => nesneMi(s) && typeof s.code === 'string' && tamSayi(s.xpPerTier)) &&
  yokYaDa(
    v.tiers,
    t =>
      diziMi(t) &&
      t.every(
        k =>
          nesneMi(k) &&
          tamSayi(k.tier) &&
          typeof k.track === 'string' &&
          typeof k.claimed === 'boolean' &&
          typeof k.claimable === 'boolean',
      ),
  );

export const orderTelMi = (v: unknown): v is OrderDurumuTel =>
  nesneMi(v) &&
  typeof v.available === 'boolean' &&
  yokYaDa(v.me, m => nesneMi(m) && typeof m.order === 'string') &&
  yokYaDa(v.crests, tamSayi);

// ── Okumalar (yol her satırda LİTERAL — sözleşme nöbeti görsün) ─────────

/** GET /intel/progress — iOS `SignalService.getSignalProgress`. */
export const sinyalIlerlemesiOku = (): Promise<Okuma<SinyalIlerlemesiTel>> =>
  oku(apiClient.get<SinyalIlerlemesiTel>('/intel/progress'), sinyalTelMi);

/** GET /season/home — iOS `SeasonService.getHome`. */
export const sezonEviOku = (): Promise<Okuma<SezonEviTel>> =>
  oku(apiClient.get<SezonEviTel>('/season/home'), sezonTelMi);

/** GET /orders/standings — iOS `OrdersService.getStandings`. */
export const orderDurumuOku = (): Promise<Okuma<OrderDurumuTel>> =>
  oku(apiClient.get<OrderDurumuTel>('/orders/standings'), orderTelMi);

// ── Depolar (iOS üç `.shared` VM'in dolabın okuduğu yarısı) ─────────────

/**
 * Depoların ve kapının TEK saati. `Date.now` referansı değil çağrısı: üç kaynak
 * aynı saatle damgalanır, aynı saatle ölçülür (pencereler karşılaştırılabilir).
 */
const simdi = () => Date.now();

export const useDolapSinyalDeposu = defterDeposu(sinyalIlerlemesiOku, simdi);
export const useDolapSezonDeposu = defterDeposu(sezonEviOku, simdi);
export const useDolapOrderDeposu = defterDeposu(orderDurumuOku, simdi);

/** iOS bayatlık pencereleri: `HighwayPassViewModel.fetchIfStale` 30 sn, `OrdersViewModel.fetchIfStale` 45 sn. */
export const SEZON_PENCERESI_MS = 30_000;
export const ORDER_PENCERESI_MS = 45_000;
/**
 * iOS dolabı sinyal ilerlemesini KENDİ okumaz (uygulama geneli VM'e yaslanır);
 * RN SK kabuğunda o VM yok → defterlerin ortak 60 sn kapısı.
 */
export const SINYAL_PENCERESI_MS = BAYAT_PENCERESI_MS;

type Depo<T> = UseBoundStore<StoreApi<DefterDurumu<T>>>;

const bayatsaOku = <T>(depo: Depo<T>, pencereMs: number, saat: () => number) => {
  const s = depo.getState();
  if (s.sonOkuma !== undefined && saat() - s.sonOkuma < pencereMs) return;
  s.oku();
};

/** iOS `.onAppear { seasonVM.fetchIfStale(); ordersVM.fetchIfStale() }` (+ sinyal, yukarıdaki not). */
export const dolapOkuIfStale = (saat: () => number = simdi) => {
  bayatsaOku(useDolapSinyalDeposu, SINYAL_PENCERESI_MS, saat);
  bayatsaOku(useDolapSezonDeposu, SEZON_PENCERESI_MS, saat);
  bayatsaOku(useDolapOrderDeposu, ORDER_PENCERESI_MS, saat);
};

// ── Tel → çekirdek girdisi (iOS `KazanimDolabiView` hesaplanan özellikleri) ──

/** iOS `sezonSatirlari` — `home?.tiers ?? []`in saf aynası. */
export const sezonSatirlari = (ev: SezonEviTel): DolapSezonSatiri[] =>
  (ev.tiers ?? []).map(t => ({ kademe: t.tier, serit: t.track, alindi: t.claimed, alinabilir: t.claimable }));

/**
 * iOS `muhurSayaci`: `standings.me != nil ? (crests ?? 0) : nil`.
 * 🔴 `null` ile `0` AYRI ŞEY — `null` = hiç Order katkısı yok.
 */
export const muhurSayaci = (d: OrderDurumuTel): number | null =>
  d.me !== undefined && d.me !== null ? (d.crests ?? 0) : null;

export type DolapGirdisi = {
  /** `/intel/progress` okunduysa. */
  sinyal?: SinyalIlerlemesiTel;
  /** `/season/home` okunduysa. */
  sezon?: SezonEviTel;
  /** `/orders/standings` okunduysa. */
  order?: OrderDurumuTel;
};

export type DolapGorunumu = {
  karolar: DolapKarosu[];
  /** Üç kaynak da okunduysa sayaç; değilse `null` (eksik payda basılmaz). */
  sayac: { kazanilmis: number; toplam: number } | null;
  /** Üç kaynak da okunduysa ve hiç kanıt yoksa `true`; okunmayan varken `false`. */
  bos: boolean;
};

/**
 * Okunan kaynaklardan dolap. Sıra iOS `dolap(...)`: nöbet · kavşak · mühür.
 * Nöbet basamağı `longestStreak`ten — 🔴 KAZANILAN GERİ ALINMAZ (iOS 2026-09-13).
 */
export const dolapGorunumu = (g: DolapGirdisi, basamaklar: readonly number[] = STREAK_BASAMAKLARI): DolapGorunumu => {
  const karolar: DolapKarosu[] = [
    ...(g.sinyal ? nobetKarolari(g.sinyal.longestStreak, basamaklar) : []),
    ...(g.sezon
      ? kavsakKarolari(sezonSatirlari(g.sezon), g.sezon.season?.xpPerTier ?? 0, sezonAdi(g.sezon.season?.code ?? ''))
      : []),
    ...(g.order ? [muhurKarosu(muhurSayaci(g.order))] : []),
  ];
  const tam = g.sinyal !== undefined && g.sezon !== undefined && g.order !== undefined;
  return { karolar, sayac: tam ? kanitSayaci(karolar) : null, bos: tam && bos(karolar) };
};
