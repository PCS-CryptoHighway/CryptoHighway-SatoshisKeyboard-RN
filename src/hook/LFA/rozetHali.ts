/**
 * Rozet / yuva isteğinin KARAR 93 hâli — iOS `LFARozetHali` aynası (Blok 375).
 *
 * `/lfa/badge` ve `/v3/badges` düşünce ekran sessiz kalıyordu (servis `null`
 * dönüyor, `isError` hiç `true` olmuyordu): rozet kartı yok, yuvalar sıfır sayıyordu.
 * "Bağlı değil" ile "hiç eşyan yok" aynı şekle sahipti (plan §0.3).
 *
 *   · yerel oturum yok · 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED → `hesap`
 *   · 404 (bayrak/rota yok)                                              → `kapali`
 *   · gerisi (ağ · adres · 5xx · zaman aşımı)                            → `offline`
 *
 * Söz yalnız onaylı satırlardan: `sk.m3.durum.offline` · `sk.m3.durum.kapali`
 * (kabuk tablosu) · `sk.hesap.gerekli` (KARAR 36/93 hesap cümlesi). Yeni anahtar yok.
 * 🔒 Nöbet: tools/nobet/lfa_rozet_hali.py
 */
import { skT } from '../../sk/kabuk/dil';
import { hT } from '../../sk/hesap/dil';

export type RozetHali = 'offline' | 'kapali' | 'hesap';

type HamHata = { status?: number; code?: string; backendCode?: string } | null | undefined;

export const rozetHaliSinifla = (e: unknown): RozetHali => {
  const h = e as HamHata;
  const kod = h?.backendCode ?? h?.code;
  if (h?.status === 404) return 'kapali';
  if (h?.status === 401) return 'hesap';
  if (h?.status === 409 && kod === 'ACCOUNT_REQUIRED') return 'hesap';
  if (h?.status === 403 && kod === 'ACCOUNT_LINK_REQUIRED') return 'hesap';
  return 'offline';
};

/**
 * Sorgunun hâli: oturum yoksa `hesap` (istek atılmaz, `enabled: !!uid`); hata varsa
 * ve elde veri yoksa sınıflanmış hâl; veri bir kez geldiyse o gerçek kalır → `undefined`.
 */
export const rozetHaliOku = (
  uid: string | undefined,
  sorgu: { isError: boolean; error: unknown; data: unknown },
): RozetHali | undefined => {
  if (!uid) return 'hesap';
  if (sorgu.data !== undefined && sorgu.data !== null) return undefined;
  return sorgu.isError ? rozetHaliSinifla(sorgu.error) : undefined;
};

export const rozetHaliMetni = (h: RozetHali): string => {
  switch (h) {
    case 'hesap':
      return hT('sk.hesap.gerekli');
    case 'kapali':
      return skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER');
    default:
      return skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED');
  }
};
