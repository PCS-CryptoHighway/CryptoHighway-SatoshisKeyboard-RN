/**
 * Mağazanın okuma servisi (A-16) — yalnız GET. Satın alma A-4'ün kancalarında.
 *
 * Her çağrı ÜÇ hâlden birini döner; ekran üçünü ayrı çizer:
 *   · `tamam`   — sunucu cevap verdi (boş liste de bir cevaptır: "yok" ≠ "bilmiyorum"),
 *   · `offline` — sunucuya ulaşılamadı (status yok) → OFFLINE,
 *   · `hata`    — sunucu reddetti (4xx/5xx) → dürüst hata satırı.
 * Uydurma yedek, önbellekten "canlı" gösterme yok.
 */
import { apiClient, type ApiError } from '../../../services/apiClient';
import { getBootstrap, getUserFlags } from '../../../services/sk/sk.service';
import { H2O_MODUL_BAYRAGI, H2O_SEMSIYE_BAYRAGI } from './sozlesme';
import type {
  H2oKapisi,
  KurucuTeklifi,
  PaketKatalogSatiri,
  SiraDurumu,
  TopupSatiri,
  VipDurumu,
} from './sozlesme';

export type Okuma<T> =
  | { durum: 'tamam'; veri: T }
  | { durum: 'offline' }
  | { durum: 'hata'; status: number; kod?: string };

export const okumaSonucu = <T>(r: { data?: T; error?: ApiError }, bos: T): Okuma<T> => {
  if (r.error) {
    const status = r.error.status;
    if (!status) return { durum: 'offline' };
    return { durum: 'hata', status, kod: r.error.code };
  }
  return { durum: 'tamam', veri: (r.data ?? bos) as T };
};

const sar = async <T>(is: () => Promise<{ data?: T; error?: ApiError }>, bos: T): Promise<Okuma<T>> => {
  try {
    return okumaSonucu(await is(), bos);
  } catch {
    return { durum: 'offline' };
  }
};

/** Aktif paket kataloğu (Genesis + starter dahil; ekran hangisini nerede çizeceğini seçer). */
export const paketKatalogu = () =>
  sar<PaketKatalogSatiri[]>(() => apiClient.get<PaketKatalogSatiri[]>('/purchases/packs/catalog'), []);

/** Genesis Founder penceresi (sunucu saati, sunucu kapıları). */
export const kurucuTeklifi = () =>
  sar<KurucuTeklifi>(() => apiClient.get<KurucuTeklifi>('/store-offers/founder'), {
    available: false,
    serverNow: '',
  });

/**
 * TOPUP kademeleri — para birimine göre (GOLD · H2O). Sunucu oyuncuya yalnız
 * teslim edilebilir (ACTIVE, abonelik-dışı) ürünleri listeler; H2O ürünleri
 * tohumda INACTIVE doğar → liste boş döner ve bu dürüst bir "satışta değil"dir.
 */
export const topuplar = (para: 'GOLD' | 'H2O') =>
  sar<TopupSatiri[]>(
    () => apiClient.get<TopupSatiri[]>('/caravan/topups', { params: { query: `currency==${para}`, limit: 20 } }),
    [],
  );

export const vipDurumu = () =>
  sar<VipDurumu>(() => apiClient.get<VipDurumu>('/vip/status'), { available: false });

export const siraDurumu = () =>
  sar<SiraDurumu>(() => apiClient.get<SiraDurumu>('/orders/standings'), { available: false });

/**
 * H2O satış kapısı — TAZE okunur (A-3 `flagsStore`un AsyncStorage önbelleği
 * para kapısında kullanılmaz: bayat "açık" ödeme sonrası 410 demektir).
 * Okuyucular A-3'ün (`getBootstrap` · `getUserFlags`), salt kullanılır.
 */
export const h2oKapisi = async (): Promise<H2oKapisi> => {
  const [b, u] = await Promise.all([getBootstrap().catch(() => undefined), getUserFlags().catch(() => undefined)]);
  return {
    semsiye: b?.globalFlags ? b.globalFlags[H2O_SEMSIYE_BAYRAGI] === true : null,
    modul: u ? u[H2O_MODUL_BAYRAGI] === true : null,
  };
};
