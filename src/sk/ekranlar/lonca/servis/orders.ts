/**
 * ORDERS (Doktrin Tarikatları) istemcisi — iOS `OrdersService.swift` +
 * `SaluteStore`un Android eşi (A-20).
 *
 *   GET  /orders/standings        → haftalık Convergence + senin Order'ın
 *   GET  /orders/feed             → SALUTE akışı (sunucu kimlikli satırlar + kota)
 *   POST /orders/feed/:id/salute  → tanıklık (kota LFA'da kazanılır, satılmaz)
 *
 * Sayılar YALNIZ sunucudan: iyimser artırma yok (iOS `SaluteStore` kuralı).
 */
import { apiClient } from '../../../../services/apiClient';
import { iste } from './istek';
import type { OrderStandings, SaluteFeedYaniti, SaluteSonucu } from './tipler';

export const ordersServisi = {
  standings: () => iste(() => apiClient.get<OrderStandings>('/orders/standings')),
  akis: () => iste(() => apiClient.get<SaluteFeedYaniti>('/orders/feed')),
  selamla: (id: string) =>
    iste(() => apiClient.post<SaluteSonucu>(`/orders/feed/${encodeURIComponent(id)}/salute`)),
};
