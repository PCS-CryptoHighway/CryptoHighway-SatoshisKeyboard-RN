/**
 * Klavye kuşanma — SAF kural (Blok 279 · T6; iOS ikizi Blok 269 `SKKlavyeKusanma`).
 *
 * Deneme sinemasının "Equip it"i: `POST /sk/keyboard/equip` `{keyboardId}` (Server
 * `sk-klavye/kusanma.route.ts` zod gövdesi, S2-b'). Kuşanmayı SUNUCU yapar; burada yerel kuşanma
 * YOK. Slot bayrağı `SK_TERMINAL_KLAVYE_ENABLED` kapalıysa Server kodsuz 404 der → düğmenin yerine
 * satır, ikinci istek yok (web `TrialUnlockCinematic` + `serverRefusal` eşi; not §4 Equip satırı).
 *
 * Taşıyıcı dışarıdan verilir: uygulamada `services/skKlavye/skKlavye.service.ts`, testte istek
 * sayan bir sahte `apiClient`.
 */

export const KUSANMA_YOLU = '/sk/keyboard/equip';

/** Server zod `body: { keyboardId }` ile birebir. */
export type KusanmaGovdesi = { keyboardId: string };

/** Taşıyıcının cevabı (servis `apiClient` hatasından çevirir). */
export type KusanmaCevabi =
  | { tur: 'tamam' }
  /** HTTP durumu · sunucu kodu · sunucunun oyuncuya satırı (yoksa null). */
  | { tur: 'ret'; durum: number; kod: string | null; satir: string | null }
  | { tur: 'ulasilamadi' };

export type KusanmaSonucu =
  | { tur: 'kusandi' }
  /** 404: slot bayrağı kapalı (satırsız) ya da klavye yok (sunucunun satırı). */
  | { tur: 'kapali'; satir: string | null }
  /** 400 · 409 (TRIAL_ENDED · LEGEND_LOST · EQUIP_BUSY …): sunucunun satırı. */
  | { tur: 'reddedildi'; satir: string | null }
  | { tur: 'ulasilamadi' };

/** Sinemadaki Equip'in hâli. */
export type KusanmaHali = { tur: 'hazir' } | { tur: 'gidiyor' } | { tur: 'sonuc'; sonuc: KusanmaSonucu };

/** Düğmenin yerine yazılan satır. */
export type KusanmaSatiri = { tur: 'sunucu'; metin: string } | { tur: 'kapali' } | { tur: 'ulasilamadi' };

export type Gonderici = (yol: string, govde: KusanmaGovdesi) => Promise<KusanmaCevabi>;

/** Bir basış = bir istek. Sonuç yalnız sunucunun cevabıdır. */
export const kus = async (id: string, gonder: Gonderici): Promise<KusanmaSonucu> => {
  const c = await gonder(KUSANMA_YOLU, { keyboardId: id });
  if (c.tur === 'tamam') return { tur: 'kusandi' };
  if (c.tur === 'ulasilamadi') return { tur: 'ulasilamadi' };
  if (c.durum === 404) return { tur: 'kapali', satir: c.satir };
  return { tur: 'reddedildi', satir: c.satir };
};

/** Yalnız hazırken basılır: istek giderken ya da cevaptan sonra ikinci istek yok. */
export const basilabilir = (h: KusanmaHali): boolean => h.tur === 'hazir';

/** Düğme cevaptan önce çizilir; cevap geldiyse yerinde satır (ya da kapanış). */
export const dugmeVar = (h: KusanmaHali): boolean => h.tur === 'hazir' || h.tur === 'gidiyor';

export const satir = (h: KusanmaHali): KusanmaSatiri | null => {
  if (h.tur !== 'sonuc') return null;
  const s = h.sonuc;
  switch (s.tur) {
    case 'kusandi':
      return null;
    case 'kapali':
      return s.satir != null ? { tur: 'sunucu', metin: s.satir } : { tur: 'kapali' };
    case 'reddedildi':
      return s.satir != null ? { tur: 'sunucu', metin: s.satir } : { tur: 'ulasilamadi' };
    case 'ulasilamadi':
      return { tur: 'ulasilamadi' };
  }
};

/** `apiClient` hatası (`ApiError`: `{status?, code?, message?, details?}`). */
export type IstemciHatasi = { status?: number; code?: string; message?: string; details?: unknown };

const dize = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/**
 * Sunucunun oyuncuya satırı — önce iki dilli cümle (`details.en/tr`, KARAR 85: yalnız istemciye
 * açık hatada), sonra `message`. Kodsuz 404 (slot bayrağı kapalı, gövde yalnız "Not Found")
 * satırsızdır: sinema kendi kapalı satırını yazar (iOS `SKKlavyeKusanmaAgi` aynı sıra).
 */
export const sunucuSatiri = (e: IstemciHatasi, dil: string): string | null => {
  const d = e.details && typeof e.details === 'object' ? (e.details as Record<string, unknown>) : undefined;
  const iki = dil === 'tr' && dize(d?.tr) ? d!.tr : dize(d?.en) ? d!.en : undefined;
  if (iki !== undefined) return iki as string;
  if (e.status === 404 && !e.code) return null;
  return dize(e.message) ? e.message : null;
};

/** `apiClient` yanıtı → kuşanma cevabı. Durumsuz hata (ağ, zaman aşımı) = ulaşılamadı. */
export const cevapCoz = (y: { error?: IstemciHatasi } | undefined, dil: string): KusanmaCevabi => {
  if (!y) return { tur: 'ulasilamadi' };
  if (!y.error) return { tur: 'tamam' };
  if (typeof y.error.status !== 'number') return { tur: 'ulasilamadi' };
  return { tur: 'ret', durum: y.error.status, kod: y.error.code ?? null, satir: sunucuSatiri(y.error, dil) };
};
