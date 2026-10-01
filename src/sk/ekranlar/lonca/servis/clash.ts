/**
 * CLASH istemcisi — iOS `ClashService.swift`in Android eşi (A-20).
 *
 * 🔴 İSTEMCİ HİÇBİR KURAL TAŞIMAZ (iOS ile aynı tez): güç, enerji, alan etkisi,
 * kazanan — hepsi sunucudan. Buradan yalnız NİYET gider (`moves`).
 *
 * Çağrı kümesi iOS'unkiyle AYNI (10 uç). iOS'un çağırmadığı `POST /clashes`
 * (meydan okuma) ve `/:id/accept` burada da yok: o kapı iOS'ta yazılınca
 * buraya gelir; Android önden yeni bir oyun yolu açmaz.
 */
import { apiClient } from '../../../../services/apiClient';
import { iste } from './istek';
import type {
  ClashGorunum,
  ClashHamle,
  ClashKart,
  ClashKuyruk,
  ClashKuyrugaGir,
  ClashListeSatiri,
  ClashSiralamaSatiri,
} from './tipler';

const yolId = (id: string) => encodeURIComponent(id);

export const clashServisi = {
  kartlar: () => iste(() => apiClient.get<ClashKart[]>('/clashes/cards')),
  liste: () => iste(() => apiClient.get<ClashListeSatiri[]>('/clashes')),
  gorunum: (id: string) => iste(() => apiClient.get<ClashGorunum>(`/clashes/${yolId(id)}`)),
  /**
   * ⚠ Eşleştirme turu sunucuda BU UCUN İÇİNDE koşar (`matchmakeOnce`);
   * ayrı bir "eşleştir" çağrısı yoktur (iOS ile aynı).
   */
  kuyruk: () => iste(() => apiClient.get<ClashKuyruk>('/clashes/queue')),
  kuyrugaGir: () => iste(() => apiClient.post<ClashKuyrugaGir>('/clashes/queue')),
  kuyruktanCik: () => iste(() => apiClient.delete<{ removed: boolean }>('/clashes/queue')),
  siralama: () => iste(() => apiClient.get<ClashSiralamaSatiri[]>('/clashes/ladder')),
  teslim: (id: string, moves: ClashHamle[]) =>
    iste(() =>
      apiClient.post<{ turn?: number; revealed?: boolean; status?: string }>(`/clashes/${yolId(id)}/turn`, { moves }),
    ),
  yukselt: (id: string) => iste(() => apiClient.post<{ raises: number; stake: number }>(`/clashes/${yolId(id)}/raise`)),
  cekil: (id: string) => iste(() => apiClient.post<{ status: string; lost: number }>(`/clashes/${yolId(id)}/retreat`)),
};
