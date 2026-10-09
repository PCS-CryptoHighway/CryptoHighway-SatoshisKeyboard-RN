/**
 * DAILY RETURN KÖKÜ — iOS ebcd7751 `DailyReturnSceneHost` (Blok 115).
 *
 * iOS sahneyi kökte iki kabukta da taşır (`MainTabView:725` + `SKKokKatmani:143`); RN'de
 * eşi `RootNavigator`, `SkYeniKabukKarti`nin yanında (girişli, admin değil). Sahne TEK
 * yerde takılıdır (Activity kartı yalnız sunum ister).
 *
 * OTOMATİK AÇILIŞ (iOS `tryAutoPresent` birebir):
 *   · kalıcı koşul `otomatikAcilabilir` (available ∧ claimable ∧ rewardEligible ≠ false ∧
 *     sunucu `dateKey` ≠ son gösterilen ∧ sahne kapalı) — tutmazsa yeniden deneme YOK
 *   · anlık kapı (LFA'da / tören, çekmece, yasal uyarı varken) → 2 sn arayla en çok 15
 *     deneme (~30 sn), sonra Activity kartı devralır
 *   · gösterim kaydı SUNUMDAN ÖNCE, sunucunun `dateKey`iyle (cihaz saati değil; yalnız UX)
 *   · denemeler: kök belirişi 0.8 sn · ön plana dönüş 1.0 sn · ev değişimi 0.6 sn
 * Ön planda UTC gece yarısını geçen oturum için 60 sn'de bir devrilme denetimi (no-op ucuz).
 * Kapılar deneme ANINDA imperatif okunur: bu kök LFA'nın tap frekansında yeniden çizilmez.
 */
import React, { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GunlukDonusSahnesi } from './GunlukDonusSahnesi';
import { otomatikAcilabilir } from './kurallar';
import { lfaRotasinda, otomatikSessiz } from './kapilar';
import { useGunlukDonus } from '../../../store/gunlukDonusStore';
import { hatirlaticiDokunusu } from './hatirlatici';
import { useSezonDeposu } from '../sezon/depo';
import { useFlagsStore } from '../../../store/flagsStore';

/** iOS `retryBudget = 15` (~30 sn pencere, 2 sn aralık). */
export const YENIDEN_DENEME = 15;
const DENEME_ARALIGI_MS = 2000;
/** iOS 60 sn devrilme zamanlayıcısı. */
const DEVRILME_MS = 60_000;

/** Highway Pass dürtmesinin verisi ısıtılır (yalnız SK: dürtme yalnız orada çizilir). */
const passIsit = () => {
  if (useFlagsStore.getState().kabuk === 'sk') useSezonDeposu.getState().tazeyseGetir();
};

export const GunlukDonusKoku: React.FC = () => {
  const navigation = useNavigation();
  const home = useGunlukDonus(d => d.home);
  const refetchIfDayRolled = useGunlukDonus(d => d.refetchIfDayRolled);
  const hak = useRef(0);
  const bekleyen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const dene = useCallback(() => {
    const d = useGunlukDonus.getState();
    const dateKey = otomatikAcilabilir(d.home, d.otomatikGosterilen, d.sahneAcik);
    // Kalıcı engel/gerek yok — yeniden deneme kurulmaz.
    if (dateKey === undefined) return;
    const rota = (navigation as unknown as { getCurrentRoute?: () => { name: string } | undefined }).getCurrentRoute?.()?.name;
    // Kalıcı kayıt okunmadan karar yok (aynı gün ikinci kez açılmasın).
    if (!d.kayitlarOkundu || lfaRotasinda(rota) || !otomatikSessiz()) {
      if (hak.current <= 0) return;
      hak.current -= 1;
      bekleyen.current = setTimeout(dene, DENEME_ARALIGI_MS);
      return;
    }
    d.gosterimiYaz(dateKey);
    d.sunumIste('auto');
  }, [navigation]);

  const kur = useCallback(
    (ms: number) => {
      hak.current = YENIDEN_DENEME;
      clearTimeout(bekleyen.current);
      bekleyen.current = setTimeout(dene, ms);
    },
    [dene],
  );

  useEffect(() => {
    const d = useGunlukDonus.getState();
    d.kayitlariOku().catch(() => undefined);
    d.fetchIfStale();
    passIsit();
    kur(800);
    const abone = AppState.addEventListener('change', durum => {
      if (durum !== 'active') return;
      useGunlukDonus.getState().fetchIfStale();
      passIsit();
      kur(1000);
    });
    return () => {
      abone.remove();
      clearTimeout(bekleyen.current);
    };
  }, [kur]);

  // iOS `.onChange(of: vm.home)` — yeni ev geldiğinde yeniden dene.
  useEffect(() => {
    if (home) kur(600);
  }, [home, kur]);

  useEffect(() => {
    const z = setInterval(() => refetchIfDayRolled(), DEVRILME_MS);
    return () => clearInterval(z);
  }, [refetchIfDayRolled]);

  // iOS `AppDelegate.didReceive` (`deeplink: daily_return`) → ELLE yol `notif` (Blok 121).
  useEffect(() => hatirlaticiDokunusu(() => useGunlukDonus.getState().sunumIste('notif')), []);

  return <GunlukDonusSahnesi />;
};
