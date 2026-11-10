/**
 * Üst çubuğun ÖZETİ (A-10; iOS `SKUstBarOzeti` + `SKUstBarKoprusu`).
 *
 * Çubuğun gösterdiği her şey tek bir değer; kaynaklar RN'in mevcut hook'ları
 * (`useWallet` · `useUserItem('GOLD')` · `useUnreadCount` · `useWebSocket` ·
 * `useProfile`). Beş dünya beş çubuk taşır; sorgular `react-query`de
 * anahtarla paylaşılır — beş abonelik BİR istek demektir.
 *
 * ═══ SAHTE SAYI YOK ═══
 * Bakiye okunamıyorsa `-` (iOS `HeaderView` kuralı).
 *   · Seri  ← `GET /intel/progress` (iOS `SKUstBarKoprusu`: `DurustSeri.gosterilecek`
 *            — kırık seri 0 = `DAY ONE`). Okunamayan seri `null` (iOS `seri: nil`):
 *            sayı yok, ses "CONNECTING…"; sıfır UYDURULMAZ.
 *   · H2O   ← `GET /sk/wallet` `balances.h2oCenti` (Server `sk-cuzdan`; G4 başlangıç
 *            kiti H2O verir). Okunamazsa `-` (modül kapalı · ağ · sakat gövde).
 * Önceden ikisi sabitti (`seri: 0`, `h2o: '-'`) → oyuncunun gerçek serisi ve
 * H2O'su hiç çizilmiyordu (sk-rn-ustbar-seri).
 */
import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useDenemeYolu, type DenemeYolKaynagi } from '../deneme/useDenemeYolu';
import { useProfile, useWallet } from '../../hook/profile/profile.hook';
import { useUserItem } from '../../hook/inventory/inventory.hook';
import { useUnreadCount } from '../../hook/notification.hook';
import { useWebSocket } from '../../providers/WebSocketProvider/WebSocketProvider';
import { useAuthStore } from '../../store/authStore';
import { p1xMetni, seciliParaDili, type ParaDili } from '../para/sanalDolar';
import { sayiMetni } from '../sayi/sayi';
import { ITEM_CODES } from '../../constants/items';
import { apiClient } from '../../services/apiClient';
import { seriIlerlemesiCoz } from '../ekranlar/ilerleme/tipler';
import { DurustSeri } from '../ekranlar/ilerleme/kurallar';
import { cuzdanCoz } from '../paket/sozlesme';

export type SkUstBarOzeti = {
  avatarUrl: string;
  para: string;
  gold: string;
  /** `null` = okunamadı: düğme ve şerit parçası çizilmez (iOS `h2o: String?`, X97 #17 · RN X114 D1). */
  h2o: string | null;
  /** Gösterilecek seri; 0 = `DAY ONE`; `null` = okunamadı (iOS `seri: Int?`). */
  seri: number | null;
  okunmamis: number;
  bagli: boolean;
  cevrimici: number;
  /** Blok 268: `/sk/path` (deneme çipi). Yoksa (eski taklit, okunmadı) çip GUIDE. */
  deneme?: DenemeYolKaynagi;
};

/** Gold adedi (en çok 2 hane, gruplu); ayraç oyuncunun dili (KARAR 52 i): EN `12,500` · TR `12.500`. Okunamazsa `-`. */
export const adetMetni = (v: unknown, dil: ParaDili): string => {
  if (v === undefined || v === null || v === '') return '-';
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return '-';
  return sayiMetni(n, dil, { min: 0, max: 2 });
};

/**
 * Sanal $ bakiyesi (iOS `SKSanalDolar.metin(p1xBalance / 100)`): `usdBalance`
 * sunucunun `p1xBalance`ıdır (`wallet.wire.ts`; h.34: 100 P1X = 1 $). Önceden
 * ham P1X sayısı `$`sız basılıyordu ($10.000 → "1,000,000"; RN-6 ölçümü).
 * Okunamayan bakiye `-` (sahte sayı yok).
 */
export const paraMetni = (p1x: unknown, dil: ParaDili): string => {
  if (typeof p1x !== 'number' && typeof p1x !== 'string') return '-';
  const m = p1xMetni(p1x, dil);
  return m === '—' ? '-' : m;
};

/**
 * `GET /intel/progress` gövdesi → gösterilecek seri (iOS `DurustSeri.gosterilecek`).
 * Sözleşmeye uymayan gövde `null` (okunamadı ≠ sıfır).
 */
export const seriDegeri = (govde: unknown, simdi: Date = new Date()): number | null => {
  const p = seriIlerlemesiCoz(govde);
  return p ? DurustSeri.gosterilecek(p.currentStreak, p.lastActiveDate, simdi) : null;
};

/**
 * `GET /sk/wallet` gövdesi → H2O metni (iOS `SKPaketParasi.metin` H2O kuralı:
 * centi; tam ise kesirsiz, değilse iki hane; ayraç oyuncunun dili). Okunamazsa `null`
 * (X114 D1: iOS X97 #17 — okunmamış H2O'da düğme yok; önce `-` basan boş düğmeydi).
 */
export const h2oMetni = (govde: unknown, dil: ParaDili): string | null => {
  const c = cuzdanCoz(govde)?.balances?.h2oCenti;
  if (c === undefined) return null;
  const hane = c % 100 === 0 ? 0 : 2;
  return sayiMetni(c / 100, dil, { min: hane, max: hane });
};

type HamYanit = { data?: unknown; error?: unknown };

/** Hata yanıtı fırlatılır: react-query `data` undefined kalır → okunamadı. */
const govdeOku = async (istek: Promise<HamYanit>): Promise<unknown> => {
  const y = await istek;
  if (y.error) throw y.error;
  return y.data ?? null;
};

/** Beş dünyanın beş çubuğu bu anahtarları paylaşır — beş abonelik BİR istek. */
export const SERI_ANAHTARI = 'sk-ust-bar-seri';
export const SK_CUZDAN_ANAHTARI = 'sk-ust-bar-sk-cuzdan';
/** `GET /sk/wallet` tazeliği (sn) — üst çubuk ve cüzdan geçmişi kartı aynı değer. */
export const SK_CUZDAN_TAZELIK = 30_000;
/**
 * `GET /sk/wallet` ham gövdesi (bakiye · etkinlik · klavye). Üst çubuk (H2O) ve cüzdan geçmişi
 * kartı (`cuzdan/hareket.ts`, RN Blok 364) AYNI anahtar + AYNI okuyucu ile sorar: BİR istek.
 */
export const skCuzdanOku = () => govdeOku(apiClient.get('/sk/wallet'));

export const useUstBarOzeti = (): SkUstBarOzeti => {
  const { data: profil } = useProfile();
  const { data: cuzdan } = useWallet();
  const { data: gold } = useUserItem(ITEM_CODES.GOLD);
  const { data: okunmamis } = useUnreadCount();
  const { isConnected, onlineCount } = useWebSocket();
  const uid = useAuthStore(s => s.user?.uid);
  const { data: ilerleme } = useQuery({
    queryKey: [SERI_ANAHTARI, uid],
    queryFn: () => govdeOku(apiClient.get('/intel/progress')),
    enabled: !!uid,
    staleTime: 30_000,
  });
  const { data: skCuzdan } = useQuery({
    queryKey: [SK_CUZDAN_ANAHTARI, uid],
    queryFn: skCuzdanOku,
    enabled: !!uid,
    staleTime: SK_CUZDAN_TAZELIK,
  });
  const deneme = useDenemeYolu(uid);
  const dil = seciliParaDili();
  return useMemo(
    () => ({
      avatarUrl: profil?.avatarUrl ?? '',
      para: cuzdan ? paraMetni(cuzdan.usdBalance, dil) : '-',
      gold: gold ? adetMetni((gold as { availableQuantity?: number }).availableQuantity, dil) : '-',
      h2o: h2oMetni(skCuzdan, dil),
      seri: ilerleme === undefined ? null : seriDegeri(ilerleme),
      okunmamis: okunmamis?.count ?? 0,
      bagli: !!isConnected,
      cevrimici: onlineCount ?? 0,
      deneme,
    }),
    [profil?.avatarUrl, cuzdan, gold, skCuzdan, ilerleme, okunmamis?.count, isConnected, onlineCount, dil, deneme],
  );
};

/** Tekrar basış = YENİLE: cüzdan · zil · seri zorla tazelenir (iOS `SKUstBarKoprusu`). */
export const useUstBarTazele = () => {
  const qc = useQueryClient();
  const uid = useAuthStore(s => s.user?.uid);
  return () => {
    qc.invalidateQueries({ queryKey: ['wallet', uid] });
    qc.invalidateQueries({ queryKey: ['notifications', 'unread-count', uid] });
    qc.invalidateQueries({ queryKey: ['user-item-by-code', uid, ITEM_CODES.GOLD] });
    qc.invalidateQueries({ queryKey: [SERI_ANAHTARI, uid] });
    qc.invalidateQueries({ queryKey: [SK_CUZDAN_ANAHTARI, uid] });
  };
};
