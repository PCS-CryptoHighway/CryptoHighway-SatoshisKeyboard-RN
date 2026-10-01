/**
 * GÜN DEFTERİ (THE DAY LEDGER) — Android okuma kapısı (A-17; iOS
 * `HighwayPassViewModel` + `DailyChallengeViewModel` + `SignalViewModel`in
 * defterin okuduğu yarısı + `LedgerService`/`WhatRemainsViewModel`).
 *
 * Dört AYRI okuma, bilerek (iOS'ta da dört ayrı VM): biri düşerse öteki susmaz.
 *   · `GET /season/home`           → HXP kotaları · sezon kademesi · `available`
 *   · `GET /daily-challenge/status`→ bugünkü zincir / hedef
 *   · `GET /intel/progress`        → en uzun seri · en uzun zincir · tepe efor
 *   · `GET /ledger`                → WHAT REMAINS (kalıcı katmanın şeridi)
 *   · `POST /ledger/claim {rung}`  → basamak toplama (eşik SUNUCUDA, idempotent)
 *
 * HESAP SUNUCUNUN: istemci kota/tavan/eşik HESAPLAMAZ, okur. Biçimsiz yanıt da
 * bir HATADIR, boş defter değil (`ortak/okuma.ts`).
 *
 * ⚠ iOS'TAN AYRILAN TEK YER (bağlayıcı kural): iOS'ta sezon · zincir · ilerleme
 *   okumaları SESSİZ düşer (VM'ler hatayı yutar) ve defter "boş" der. Burada
 *   her okumanın hatası AYRICA tutulur ve ekran onu söyler — "boş" ile
 *   "okuyamadım" aynı şekle sahip olamaz.
 */
import { create } from 'zustand';
import { apiClient } from '../../../../services/apiClient';
import { defterDeposu } from '../ortak/depo';
import { diziMi, nesneMi, oku, type Okuma } from '../ortak/okuma';
import type {
  GunDefteriKota,
  IlerlemeKesiti,
  LedgerDurum,
  LedgerKatalogBasamak,
  SezonKesiti,
  ZincirKesiti,
} from './gunDefteri.cekirdek';

// ── Biçim denetçileri ───────────────────────────────────────────────────

/** Swift `Int` — tam sayı (kesir, NaN, ∞, dize değil). */
const tamSayi = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const yokMu = (v: unknown) => v === null || v === undefined;
const dize = (v: unknown): v is string => typeof v === 'string';

/** iOS `SeasonQuotaDTO` — beş alan da zorunlu. */
export const kotaMi = (v: unknown): v is GunDefteriKota & { xp: number } =>
  nesneMi(v) && dize(v.metric) && tamSayi(v.xp) && tamSayi(v.dailyCap) && tamSayi(v.used) && tamSayi(v.remaining);

/**
 * `GET /season/home` (Server `season.service.ts › getSeasonHome`): `available`
 * daima gelir; `progress` ve `dailyQuota` yalnız açık sezonda (arşivde kota YOK).
 */
export const sezonTelMi = (v: unknown): v is SezonKesiti =>
  nesneMi(v) &&
  typeof v.available === 'boolean' &&
  (yokMu(v.progress) || (nesneMi(v.progress) && tamSayi(v.progress.tier))) &&
  (yokMu(v.dailyQuota) || (diziMi(v.dailyQuota) && v.dailyQuota.every(kotaMi)));

/** `GET /daily-challenge/status` (Server `getUserChallengeStatus`). */
export const zincirTelMi = (v: unknown): v is ZincirKesiti =>
  nesneMi(v) && tamSayi(v.currentChain) && tamSayi(v.targetChain);

/**
 * `GET /intel/progress` (Server `mission.progress.service.ts › getSignalProgress`).
 * `longestStreak` zorunlu (iOS `SignalProgress`); zincir ve efor opsiyonel.
 * `bestPeakAps` Prisma `Float` → sayı.
 */
export const ilerlemeTelMi = (v: unknown): v is IlerlemeKesiti =>
  nesneMi(v) &&
  tamSayi(v.longestStreak) &&
  (yokMu(v.longestChainCount) || tamSayi(v.longestChainCount)) &&
  (yokMu(v.bestPeakAps) || (typeof v.bestPeakAps === 'number' && Number.isFinite(v.bestPeakAps)));

const katalogBasamagiMi = (b: unknown): b is LedgerKatalogBasamak =>
  nesneMi(b) &&
  dize(b.kod) &&
  dize(b.sayac) &&
  tamSayi(b.esik) &&
  dize(b.adEn) &&
  dize(b.satirEn) &&
  dize(b.satirTr) &&
  tamSayi(b.odulGold) &&
  dize(b.kanal);

/** `GET /ledger` (Server `defter.controller.ts › getDefterHandler`) — iOS `LedgerDurum`. */
export const ledgerTelMi = (v: unknown): v is LedgerDurum =>
  nesneMi(v) &&
  diziMi(v.sayaclar) &&
  v.sayaclar.every(s => nesneMi(s) && dize(s.kod) && dize(s.deger)) &&
  diziMi(v.basamaklar) &&
  v.basamaklar.every(
    b => nesneMi(b) && dize(b.kod) && tamSayi(b.ilerleme) && typeof b.ulasildi === 'boolean' && typeof b.toplandi === 'boolean',
  ) &&
  (yokMu(v.odulUygun) || typeof v.odulUygun === 'boolean') &&
  nesneMi(v.katalog) &&
  dize(v.katalog.ad) &&
  dize(v.katalog.mantra) &&
  diziMi(v.katalog.sayaclar) &&
  v.katalog.sayaclar.every(
    s => nesneMi(s) && dize(s.kod) && dize(s.adEn) && dize(s.adTr) && dize(s.tur) && dize(s.kanal),
  ) &&
  diziMi(v.katalog.basamaklar) &&
  v.katalog.basamaklar.every(katalogBasamagiMi);

/** `POST /ledger/claim` cevabı — iOS `LedgerToplamaSonucu`. `tekrar` = ödeme zaten yapılmıştı. */
export type LedgerToplamaSonucu = { basamakKodu: string; toplandi: boolean; tekrar: boolean; odulGold: number };
export const toplamaSonucuMu = (v: unknown): v is LedgerToplamaSonucu =>
  nesneMi(v) && dize(v.basamakKodu) && typeof v.toplandi === 'boolean' && typeof v.tekrar === 'boolean' && tamSayi(v.odulGold);

// ── Okuyucular (her yol KENDİ satırında: sözleşme nöbeti literal yolu görür) ──

/** GET /season/home — TOKEN SAHİBİNİN sezonu; `available:false` bir HATA değildir. */
export const sezonOku = (): Promise<Okuma<SezonKesiti>> =>
  oku(apiClient.get<SezonKesiti>('/season/home'), sezonTelMi);

/** GET /daily-challenge/status — bugünkü zincir (sunucunun `bugunkuZincir`i). */
export const zincirOku = (): Promise<Okuma<ZincirKesiti>> =>
  oku(apiClient.get<ZincirKesiti>('/daily-challenge/status'), zincirTelMi);

/** GET /intel/progress — ömür boyu rekorlar (iOS `SignalService.getSignalProgress`). */
export const ilerlemeOku = (): Promise<Okuma<IlerlemeKesiti>> =>
  oku(apiClient.get<IlerlemeKesiti>('/intel/progress'), ilerlemeTelMi);

/** GET /ledger — sayaçlar · basamaklar · katalog (iOS `LedgerService.getLedger`). */
export const ledgerOku = async (): Promise<Okuma<LedgerDurum>> => {
  const o = await oku(apiClient.get<LedgerDurum>('/ledger'), ledgerTelMi);
  if (o.hata !== undefined) return o;
  // `odulUygun` eski sunucuda gelmeyebilir → `null` (ekran `?? true` okur, iOS gibi).
  return { veri: { ...o.veri, odulUygun: o.veri.odulUygun ?? null } };
};

// ── Depolar (iOS `.shared` VM'leri) ─────────────────────────────────────

export const useSezonDeposu = defterDeposu(sezonOku);
export const useZincirDeposu = defterDeposu(zincirOku);
export const useIlerlemeDeposu = defterDeposu(ilerlemeOku);
export const useLedgerDeposu = defterDeposu(ledgerOku);

/** iOS `HighwayPassViewModel.fetchIfStale` penceresi: 30 sn (kardeşlerinin 60'ı DEĞİL). */
export const SEZON_BAYAT_PENCERESI_MS = 30_000;

/** iOS `HighwayPassViewModel.fetchIfStale` — 30 sn. */
export const sezonOkuIfStale = (saat: () => number = Date.now) => {
  const s = useSezonDeposu.getState();
  if (s.sonOkuma !== undefined && saat() - s.sonOkuma < SEZON_BAYAT_PENCERESI_MS) return;
  s.oku();
};

/**
 * iOS `DayLedgerView.onAppear`: `dailyVM.fetchIfStale()` + `seasonVM.fetchIfStale()`.
 * İlerleme iOS'ta ortam nesnesinden (`SignalViewModel`, başka yüzeyin okuması)
 * gelir; RN kabuğunda o paylaşılan okuma YOK → burada aynı uçtan, 60 sn kapıyla.
 * Bayat okuma "bugün hiç yapmadın" der ve bu bir YALANDIR.
 */
export const gunDefteriOkuIfStale = () => {
  useZincirDeposu.getState().okuIfStale();
  sezonOkuIfStale();
  useIlerlemeDeposu.getState().okuIfStale();
};

// ── Toplama (iOS `WhatRemainsViewModel.topla`) ──────────────────────────

type ToplamaDurumu = {
  /** Şu an toplanmakta olan basamağın kodu — çift dokunuşu kapatır. */
  toplanan: string | null;
  /** Az önce ALINAN basamak (tören tetiği için; iOS'ta da okuyan yok). */
  sonAlinan: LedgerKatalogBasamak | null;
  topla: (kod: string) => Promise<void>;
  sifirla: () => void;
};

/**
 * Eşik SUNUCUDA doğrulanır; başarıdan sonra durum YENİDEN OKUNUR — yerelde
 * "toplandı" bayrağı çevirmek, ödeme reddedilse bile "alındı" gösterirdi.
 * Hata ledger deposunun `hata`sına yazılır (iOS'ta ortak `hataMesaji`).
 */
export const useToplamaDeposu = create<ToplamaDurumu>((set, get) => ({
  toplanan: null,
  sonAlinan: null,
  topla: async (kod: string) => {
    if (get().toplanan !== null) return;
    set({ toplanan: kod });
    useLedgerDeposu.setState({ hata: undefined });
    const o = await oku(apiClient.post<LedgerToplamaSonucu>('/ledger/claim', { rung: kod }), toplamaSonucuMu);
    if (o.hata !== undefined) {
      set({ toplanan: null });
      useLedgerDeposu.setState({ hata: o.hata });
      return;
    }
    // TEKRARDA TÖREN YOK: `tekrar` ise ödeme zaten yapılmıştı.
    if (o.veri.toplandi && !o.veri.tekrar) {
      const b = useLedgerDeposu.getState().veri?.katalog.basamaklar.find(k => k.kod === o.veri.basamakKodu);
      set({ sonAlinan: b ?? null });
    }
    set({ toplanan: null });
    await useLedgerDeposu.getState().oku();
  },
  sifirla: () => set({ toplanan: null, sonAlinan: null }),
}));

/** Testlerin ve hesap değişiminin tek kapısı. */
export const gunDefteriSifirla = () => {
  useSezonDeposu.getState().sifirla();
  useZincirDeposu.getState().sifirla();
  useIlerlemeDeposu.getState().sifirla();
  useLedgerDeposu.getState().sifirla();
  useToplamaDeposu.getState().sifirla();
};
