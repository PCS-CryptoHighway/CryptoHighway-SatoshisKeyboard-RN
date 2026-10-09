/**
 * Blok 123 · 22 sa STREAK hatırlatıcısı — iOS `LFAStreakReminderScheduler` (ebcd7751)
 * akışı. Kütüphane yalnız tek kapıdan (`gunlukDonus/hatirlatici.ts`, nöbet H2); izin
 * isteği yalnız Ayarlar'da, iki hatırlatıcı anahtarının TEK izin yolundan.
 *
 * iOS'tan birebir:
 *   · tetik = zinciri ilerleten her Omegatsu sonucu (`lfa:omegatsu_result`
 *     `currentStreak > 0`; iOS `LFAOmegatsuResultHost` §29.4): 22 sa tek atış + 72 sa D3;
 *   · ayar `lfaStreakRemindersEnabled` (KARAR 86: Android ≤ 12'de varsayılan kapalı);
 *     son zincir anı + seri ayardan bağımsız yazılır (anahtarı sonradan açan KALAN süreyle kurar);
 *   · Convergence sözü yalnız sunucu gerçeğinden (`kapanisHatirlatmasi`); yoksa kanonik söz;
 *   · dokunuş `deeplink: lfa_play` → LFA (iOS `PushDeepLinkRouter.handle("/lfa")`).
 *
 * Bilerek farklı:
 *   · Açılışta geri kurma (iOS'ta yok; Blok 121 Daily Return ile aynı gerekçe): Android
 *     "zorla durdur" alarmı siler. 22 sa slotu beklemiyorsa ayar açılışıyla AYNI hesap
 *     (son zincirden kalan süre) yeniden kurar; aynı kimlik → çift bildirim yok. İzin istemez.
 */
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { queryClient } from '../../providers/QueryProvider';
import { ORDERS_ANAHTAR } from '../../sk/ekranlar/lonca/orders/useOrders';
import { kapanisHatirlatmasi } from '../../sk/ekranlar/lonca/orders/hesap';
import type { OrderStandings } from '../../sk/ekranlar/lonca/servis/tipler';
import {
  ESIK_MS,
  SON_SERI_ANAHTARI,
  SON_ZINCIR_ANAHTARI,
  STREAK_SURE_MS,
  streakAyariOku,
  streakBekliyor,
  streakDokunusu,
  streakPlanla,
} from '../../sk/ekranlar/gunlukDonus/hatirlatici';

/** iOS `OrdersViewModel.shared.convergenceReminderOverride(fireInSeconds:)` — önbellekteki standings, gözlem yok. */
const convergence = (sureMs: number, simdi: number) =>
  kapanisHatirlatmasi(queryClient.getQueryData<OrderStandings>(ORDERS_ANAHTAR.standings), sureMs, simdi) ?? undefined;

/** iOS §29.4: `if let streak = result.currentStreak, streak > 0` → (ayar açıksa) 22 sa kur + son zinciri yaz. */
export const streakZinciri = async (seri: number | undefined, simdi: number = Date.now()): Promise<void> => {
  if (!seri || seri <= 0) return;
  if (await streakAyariOku()) await streakPlanla(STREAK_SURE_MS, convergence(STREAK_SURE_MS, simdi), simdi);
  await AsyncStorage.multiSet([
    [SON_ZINCIR_ANAHTARI, String(simdi / 1000)],
    [SON_SERI_ANAHTARI, String(seri)],
  ]).catch(() => undefined);
};

/** iOS ayar anahtarı AÇILINCA: son zincir varsa KALAN süreyle (`22 sa − geçen`, > 60 sn) kurar. */
export const streakKalanSureyleKur = async (simdi: number = Date.now()): Promise<boolean> => {
  const ts = Number(await AsyncStorage.getItem(SON_ZINCIR_ANAHTARI).catch(() => null));
  const seri = Number(await AsyncStorage.getItem(SON_SERI_ANAHTARI).catch(() => null));
  if (!(ts > 0 && seri > 0)) return false;
  const kalan = STREAK_SURE_MS - (simdi - ts * 1000);
  if (kalan <= ESIK_MS) return false;
  return streakPlanla(kalan, convergence(kalan, simdi), simdi);
};

/** Açılış (Android): ayar açık ve 22 sa slotu beklemiyorsa aynı kalan-süre hesabı. */
export const streakAcilistaGeriKur = async (simdi: number = Date.now()): Promise<boolean> => {
  if (!(await streakAyariOku()) || (await streakBekliyor())) return false;
  return streakKalanSureyleKur(simdi);
};

/** Kökte, iki kabukta (Daily Return kökünün yanında): dokunuş → LFA · açılışta geri kurma. */
export const StreakHatirlaticiKoku = () => {
  const navigation = useNavigation();
  useEffect(() => streakDokunusu(() => (navigation.navigate as (ad: string) => void)('LFA')), [navigation]);
  useEffect(() => {
    streakAcilistaGeriKur();
  }, []);
  return null;
};
