/**
 * Uyanışın HTTP köprüsü (A-8). Tek istemci RN'in `apiClient`i (Firebase ID
 * token + `Accept-Language`, A-1). Bu dosya yalnız yol ve gövde bilir; karar
 * vermez, sayı üretmez.
 *
 * ⚠ OKUNAMADI ≠ KAPALI DEĞİL: taban adres yokken (`API_URL` tanımsız) ya da
 *   oturum yokken istek ATILMAZ ve sonuç `{ hata: { status: undefined } }`dır
 *   — çağıran onu "ulaşılamadı/kapalı" diye dürüstçe yazar. `new URL()` fırlatırsa
 *   da aynısı (A-10 `guvenliGet` dersi).
 */
import { API_URL } from '@env';
import { Platform } from 'react-native';
import { apiClient, type UrlParams } from '../../../services/apiClient';
import { useAuthStore } from '../../../store/authStore';
import type {
  ArcadeDurum,
  ArcadeGiris,
  ArcadeTur,
  CuzdanDurumu,
  CuzdanSaglayici,
  OnboardingDurumu,
  StrikeAcilisi,
  StrikeCanli,
  StrikeDurumu,
  StrikeSonucu,
  StrikeTarafi,
  YasalUyari,
} from './tipler';

export type Hata = { status?: number; code?: string; message?: string };
export type Sonuc<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: Hata };

export const adresVar = (): boolean => typeof API_URL === 'string' && API_URL.trim().length > 0;
export const oturumVar = (): boolean => useAuthStore.getState().user != null;
export const uid = (): string | null => useAuthStore.getState().user?.uid ?? null;

const sonuca = <T>(r: { data?: unknown; error?: { status?: number; code?: string; message?: string } }): Sonuc<T> =>
  r.error ? { hata: { status: r.error.status, code: r.error.code, message: r.error.message } } : { veri: r.data as T };

/**
 * İki yerel sarmalayıcı: yol İLK parametredir ve `apiClient.<m>(yol)`a aynen
 * geçer — REST sözleşme nöbeti (A-1 `istemci-yollari.js`) bu biçimi tanır ve
 * her uyanış çağrısını sunucu rota tablosuyla eşler.
 */
const guvenliGet = async <T>(yol: string, params?: UrlParams): Promise<Sonuc<T>> => {
  if (!adresVar()) return { hata: { message: 'API_URL yok' } };
  try {
    return sonuca<T>(await apiClient.get<T>(yol, params ? { params } : undefined));
  } catch (e) {
    return { hata: { message: String(e) } };
  }
};

const guvenliPost = async <T>(yol: string, govde: unknown): Promise<Sonuc<T>> => {
  if (!adresVar()) return { hata: { message: 'API_URL yok' } };
  try {
    return sonuca<T>(await apiClient.post<T>(yol, govde));
  } catch (e) {
    return { hata: { message: String(e) } };
  }
};

// ── Onboarding kaydı ──────────────────────────────────────────────────────────
export const onboardingOku = () => guvenliGet<OnboardingDurumu>('/sk/onboarding');
export const vurusGonder = (beat: string) => guvenliPost<OnboardingDurumu>('/sk/onboarding/beat', { beat });
export const tamamlaGonder = () => guvenliPost<OnboardingDurumu>('/sk/onboarding/complete', {});

// ── Strike ───────────────────────────────────────────────────────────────────
export const strikeAc = (side: StrikeTarafi) => guvenliPost<StrikeAcilisi>('/sk/onboarding/strike', { side });

export const strikeDurumu = async (id: string): Promise<Sonuc<StrikeDurumu>> => {
  const r = await guvenliGet<Record<string, unknown>>(`/sk/onboarding/strike/${encodeURIComponent(id)}`);
  if (r.hata) return r;
  const g = r.veri;
  if (g?.status === 'OPEN') return { veri: { tur: 'acik', canli: g as unknown as StrikeCanli } };
  return { veri: { tur: 'bitti', sonuc: g as unknown as StrikeSonucu } };
};

export const strikeKapat = (id: string) =>
  guvenliPost<StrikeSonucu>(`/sk/onboarding/strike/${encodeURIComponent(id)}/close`, {});

// ── Cüzdan ───────────────────────────────────────────────────────────────────
export const cuzdanOku = () => guvenliGet<CuzdanDurumu>('/sk/wallet');
/** Firebase bağlaması BİTTİKTEN sonra: sunucu token'daki yeni kimliği arar. */
export const cuzdanBagla = (provider: CuzdanSaglayici) => guvenliPost<CuzdanDurumu>('/sk/wallet/link', { provider });
export const cuzdanErtele = () => guvenliPost<CuzdanDurumu>('/sk/wallet/defer', {});

// ── Arcade ───────────────────────────────────────────────────────────────────
export const arcadeTur = () => guvenliGet<ArcadeTur>('/sk/onboarding/arcade/round');
export const arcadeGir = (roundId: string, side: 'up' | 'down', stake: number) =>
  guvenliPost<ArcadeGiris>('/sk/onboarding/arcade/entry', { roundId, side, stake });
export const arcadeDurum = (id: string) => guvenliGet<ArcadeDurum>(`/sk/onboarding/arcade/entry/${encodeURIComponent(id)}`);

// ── Gold (iOS `UserRepository.fetchUserItemByCode`, önbelleksiz) ─────────────
/** Sunucu cevap verdi, GOLD satırı yok ⇒ 0 (gerçek). Hata ⇒ `hata` (sayaç çizilmez). */
export const goldOku = async (): Promise<Sonuc<number>> => {
  const u = uid();
  if (!u) return { hata: { message: 'oturum yok' } };
  const r = await guvenliGet<unknown>(`/users/${u}/items`, { query: 'item.itemCode==GOLD', limit: 1 });
  if (r.hata) return r;
  const ham = r.veri as { data?: unknown } | unknown[];
  const satirlar = (Array.isArray(ham) ? ham : Array.isArray((ham as { data?: unknown })?.data) ? (ham as { data: unknown[] }).data : []) as Array<{
    itemCode?: string;
    item?: { itemCode?: string };
    availableQuantity?: number;
  }>;
  const s = satirlar.find(x => (x.itemCode ?? x.item?.itemCode) === 'GOLD');
  return { veri: typeof s?.availableQuantity === 'number' ? s.availableQuantity : 0 };
};

// ── Yasal uyarı (Server evi) ──────────────────────────────────────────────────
/**
 * Platform sorgusu (Blok 473 · onay 117 Y-2): Server abonelik maddesini Android'de
 * onaylı D-2 baytıyla (Apple cümlesi + Google Play eşi) verir. iOS'ta sorgu YOK —
 * platformsuz istek Apple-only varsayılandır (Apple 2.3.10: iOS metninde Google Play geçmez).
 */
export const yasalUyariSorgusu = (): UrlParams | undefined => (Platform.OS === 'android' ? { platform: 'android' } : undefined);
export const yasalUyariOku = () => guvenliGet<YasalUyari>('/app-disclaimer', yasalUyariSorgusu());

// ── Kaynak izi (açık uç; iOS `SKKaynakIziDeposu`) ──────────────────────────
export const kaynakIziOku = () => guvenliGet<{ surum: number; kayitlar: unknown[] }>('/sk/kaynak-izi');
export const kaynakIziCanli = (kod: string) => guvenliGet<unknown>(`/sk/kaynak-izi/${encodeURIComponent(kod)}/canli`);

// ── Misafir doğumu (iOS `GuestSession.bootstrap` adım 2) ──────────────────────
export const misafirDogur = (birthDate: string) =>
  guvenliPost<unknown>('/users/guest', { platform: 'ANDROID', birthDate });
