/**
 * Üst çubuğun ÖZETİ (A-10; iOS `SKUstBarOzeti` + `SKUstBarKoprusu`).
 *
 * Çubuğun gösterdiği her şey tek bir değer; kaynaklar RN'in mevcut hook'ları
 * (`useWallet` · `useUserItem('GOLD')` · `useUnreadCount` · `useWebSocket` ·
 * `useProfile`). Beş dünya beş çubuk taşır; sorgular `react-query`de
 * anahtarla paylaşılır — beş abonelik BİR istek demektir.
 *
 * ═══ SAHTE SAYI YOK ═══
 * Bakiye okunamıyorsa `-` (iOS `HeaderView` kuralı). H2O'nun BUGÜN KAYNAĞI
 * YOK (M2 IAP) → `-`. Seri: RN 1.3'te `/intel/progress` istemcisi YOK →
 * `0` = `DAY ONE` (iOS `?? 0` kuralının aynısı; A-8 uyanış istemciyi getirir).
 */
import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProfile, useWallet } from '../../hook/profile/profile.hook';
import { useUserItem } from '../../hook/inventory/inventory.hook';
import { useUnreadCount } from '../../hook/notification.hook';
import { useWebSocket } from '../../providers/WebSocketProvider/WebSocketProvider';
import { useAuthStore } from '../../store/authStore';
import { p1xMetni, seciliParaDili, type ParaDili } from '../para/sanalDolar';
import { sayiMetni } from '../sayi/sayi';
import { ITEM_CODES } from '../../constants/items';

export type SkUstBarOzeti = {
  avatarUrl: string;
  para: string;
  gold: string;
  h2o: string;
  seri: number;
  okunmamis: number;
  bagli: boolean;
  cevrimici: number;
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

export const useUstBarOzeti = (): SkUstBarOzeti => {
  const { data: profil } = useProfile();
  const { data: cuzdan } = useWallet();
  const { data: gold } = useUserItem(ITEM_CODES.GOLD);
  const { data: okunmamis } = useUnreadCount();
  const { isConnected, onlineCount } = useWebSocket();
  const dil = seciliParaDili();
  return useMemo(
    () => ({
      avatarUrl: profil?.avatarUrl ?? '',
      para: cuzdan ? paraMetni(cuzdan.usdBalance, dil) : '-',
      gold: gold ? adetMetni((gold as { availableQuantity?: number }).availableQuantity, dil) : '-',
      h2o: '-',
      seri: 0,
      okunmamis: okunmamis?.count ?? 0,
      bagli: !!isConnected,
      cevrimici: onlineCount ?? 0,
    }),
    [profil?.avatarUrl, cuzdan, gold, okunmamis?.count, isConnected, onlineCount, dil],
  );
};

/** Tekrar basış = YENİLE: cüzdan · zil zorla tazelenir (iOS `SKUstBarKoprusu`). */
export const useUstBarTazele = () => {
  const qc = useQueryClient();
  const uid = useAuthStore(s => s.user?.uid);
  return () => {
    qc.invalidateQueries({ queryKey: ['wallet', uid] });
    qc.invalidateQueries({ queryKey: ['notifications', 'unread-count', uid] });
    qc.invalidateQueries({ queryKey: ['user-item-by-code', uid, ITEM_CODES.GOLD] });
  };
};
