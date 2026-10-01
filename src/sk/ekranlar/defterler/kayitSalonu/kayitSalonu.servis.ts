/**
 * KAYIT SALONU (THE RECORD HALL) — Android kapısı (A-17; iOS `RecordHallView`in
 * iki ortam nesnesi: `PositionsViewModel.closedPositions` + `SignalViewModel.signalProgress`).
 *
 * İki AYRI okuma, iki AYRI hata (Proving kalıbı): biri düşerse öteki susmaz.
 *   · Kapanmış pozisyonlar — iOS `positionsVM.refreshPositions(targetStatus: "CLOSED")`:
 *     `PositionsService.getPositions(limit: 20, status: "CLOSED", mode: "MARKET")`
 *     → `GET /active-intel?limit=20&query=status==CLOSED&query=mode==MARKET`.
 *     iOS bunu HER AÇILIŞTA çağırır ("bayat önbellek 'hiç düşmedin' der ve bu
 *     bir YALANDIR") — burada da her açılışta okunur.
 *   · Dönüş serisi — iOS `signalVM.signalProgress?.longestStreak`: `GET /intel/progress`.
 *     iOS bu ekranda çağırmaz, kabuğun üst çubuğu (`SKUstBar`) her görünüşte
 *     çeker. RN'in SK kabuğunda bu istemci YOK (`ustBarOzeti.ts` başlığı) →
 *     aynı uç burada okunur (60 sn kapısı).
 */
import { apiClient } from '../../../../services/apiClient';
import { defterDeposu } from '../ortak/depo';
import { diziMi, nesneMi, oku, type Okuma } from '../ortak/okuma';
import { dosyalar, type KaynakSonucu, type PozisyonTel } from './kayitSalonu.cekirdek';

/** iOS `PositionsViewModel.pageSize` — ilk sayfa (salon `loadMore` çağırmaz). */
export const KAPALI_SAYFA = 20;

const dizeYaDaBos = (v: unknown) => v === undefined || v === null || typeof v === 'string';

/**
 * iOS `Position: Decodable`in bu ekranın okuduğu alanları. iOS'ta tek satırın
 * tipi bozuksa TÜM liste çözülemez (`getPositionsError`) — burada da biçimsiz
 * tek satır okumayı HATA yapar; boş defter gibi görünmez. Biçimi doğru ama
 * DEĞERİ çözülemeyen satır (tarih/fiyat dizesi) çekirdekte düşer ve sayılır.
 */
export const pozisyonTelMi = (v: unknown): v is PozisyonTel =>
  nesneMi(v) &&
  typeof v.id === 'string' &&
  typeof v.symbol === 'string' &&
  typeof v.entryPrice === 'string' &&
  typeof v.openedAt === 'string' &&
  dizeYaDaBos(v.closedAt) &&
  dizeYaDaBos(v.liquidationPrice) &&
  dizeYaDaBos(v.stopLossPrice) &&
  dizeYaDaBos(v.takeProfitPrice) &&
  dizeYaDaBos(v.closePrice) &&
  dizeYaDaBos(v.closeReason) &&
  (v.leverage === undefined || v.leverage === null || Number.isInteger(v.leverage));

export const pozisyonListesiMi = (v: unknown): v is PozisyonTel[] => diziMi(v) && v.every(pozisyonTelMi);

/** GET /active-intel — TOKEN SAHİBİNİN KENDİ kapanmış pozisyonları (iOS sorgusu birebir). */
export const kapaliPozisyonlariOku = async (): Promise<Okuma<KaynakSonucu>> => {
  const o = await oku(
    apiClient.get<PozisyonTel[]>('/active-intel', {
      params: { limit: KAPALI_SAYFA, query: ['status==CLOSED', 'mode==MARKET'] },
    }),
    pozisyonListesiMi,
  );
  return o.hata !== undefined ? o : { veri: dosyalar(o.veri) };
};

/** Sunucu `getSignalProgress` çıktısının bu ekranın okuduğu tek alanı. */
export type SeriTel = { longestStreak: number };

export const seriTelMi = (v: unknown): v is SeriTel => nesneMi(v) && Number.isInteger(v.longestStreak);

/**
 * GET /intel/progress — sunucu-otoriter `longestStreak`.
 * ⚠ Uç SALT OKUMA DEĞİLDİR: kırılma bildirimini tek atış verir
 *   (`brokenNoticeSeenAt` yazılır). Bu ekran o alanı okumaz; bildirim RN'de
 *   bugün hiçbir yüzeyde çizilmiyor (1.3 `StreakBar` de okumaz).
 */
export const seriOku = async (): Promise<Okuma<number>> => {
  const o = await oku(apiClient.get<SeriTel>('/intel/progress'), seriTelMi);
  return o.hata !== undefined ? o : { veri: o.veri.longestStreak };
};

export const useKayitDeposu = defterDeposu(kapaliPozisyonlariOku);
export const useSeriDeposu = defterDeposu(seriOku);

/**
 * Ekran açılışı: pozisyonlar HER AÇILIŞTA (iOS `onAppear { refreshPositions }`;
 * yeniden giriş korumalı — iOS `guard !isLoading`), seri 60 sn kapısıyla.
 */
export const kayitSalonuAcilis = () => {
  const k = useKayitDeposu.getState();
  if (!k.yukleniyor) k.oku();
  useSeriDeposu.getState().okuIfStale();
};
