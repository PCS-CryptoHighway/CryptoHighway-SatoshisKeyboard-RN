/**
 * Satoshi's Keyboard kabuğunun KÖKÜ (A-10; iOS `SKKokKabuk`). A-3'ün boş
 * iskeletini devralır. Beş dünya = beş sekme, her dünya kendi yığını
 * (`SkKok` + itilebilen CH ekranları); kapsül `tabBar`, çekmece ve ilk açılış
 * kartı kökün kardeşi (`.sheet` değil — iOS `root_purity` gerekçesi).
 *
 * ═══ NEDEN `MainNavigator`İN İÇİNDE BİR DAL DEĞİL ═══
 * Kabul ölçütü *"Classic kabuk DEĞİŞMEMİŞ"*: `MainNavigator.tsx` ve
 * `TerminalNavigator.tsx` diff'i 0 satır. İki kabuk iki ayrı kök;
 * `RootNavigator` `navigationKey={kabuk}` ile birini kurar (A-3).
 *
 * ═══ CH EKRANLARI ═══
 * `CH_EKRANLARI` = iOS `skRotaHedefleri`nin ikizi: ekran tablosu TEK
 * yerde (Classic'in dosyalarından `import`), her dünya yığınına aynı liste.
 * `Activity` · `ModuleMain` · `ModulePro` · `LFA` itilen ekran olarak da
 * kayıtlı: CH ekranlarının kendi `navigate('ModulePro')` çağrıları SK'de
 * çökmez, Classic'teki gibi `GlobalHeader` ile gelir.
 *
 * ═══ GRUP EKRANLARI (A-13) ═══
 * Dilimlerin ekranları `src/sk/ekranlar/<grup>/rotalar.ts`ten gelir
 * (`grupEkranlari()`); yığın hepsini DÖNGÜYLE kaydeder. Yeni ekran bu dosyaya
 * satır eklemez. Ad çakışması `kayitDenetimi` (yol.test) ile kırmızıdır.
 *
 * ⚠ KAPALI DOĞAR: `RootNavigator` bu kökü yalnız `flagsStore.kabuk === 'sk'`
 *   iken kurar; varsayılan `classic`tir (anahtar `sk_kabuk`).
 */
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, type NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import GlobalHeader from '../components/GlobalHeader';
import UnityGameLayer from '../components/UnityGameLayer';
import ActivityScreen from '../screens/ActivityScreen';
import TerminalScreen from '../screens/TerminalScreen';
import ProScreen from '../screens/ProScreen';
import LFAScreen from '../screens/LFAScreen';
import ProfileNavigator from './ProfileNavigator';
import LockScreen from '../screens/LockScreen';
import MineRift from '../screens/MineRiftScreen';
import LimitOrderScreen from '../screens/LimitOrderScreen';
import LastTransactionScreen from '../screens/LastTransactionScreen';
import SwapDetailScreen from '../screens/SwapDetailScreen';
import PnlAnalysis from '../screens/PnlAnalysis';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import MergeFallScreen from '../screens/MergeFallScreen';
import TradePairDetailScreen from '../screens/TerminalProScreen/TradePairDetailScreen';
import CreateOrderScreen from '../screens/CreateOrderScreen';
import LFAMiniScreen from '../screens/LFAMiniScreen';
import LFALaserScreen from '../screens/LFALaserScreen';
import LfaEquipmentScreen from '../screens/LfaEquipmentScreen';
import { SkUyanisEkrani } from '../sk/uyanis/ekran/SkUyanisEkrani';
import { uyanisProbuKabukta } from '../sk/uyanis/esik/probe';
import { SkKabuk } from '../sk/kabuk/SkKabuk';
import { SkAltNavigator, dunyaRotasi, useKapsulOrtuPayi } from '../sk/kabuk/SkAltNavigator';
import { SkCamHedefi, camHedefi } from '../sk/kabuk/SkCam';
import { SkCekmece } from '../sk/kabuk/SkCekmece';
import { SkDenemeToreni } from '../sk/deneme/SkDenemeToreni';
import { SkBosKokEkrani } from '../sk/kabuk/SkBosKok';
import { BOS_KOK_ROTASI, SK_KOK_ROTASI, grupEkranlari, type SkChRotasi } from '../sk/ekranlar/kayit';
import { useSkDurum } from '../sk/kabuk/durum';
import { rdl } from '../sk/kabuk/tema';
import { SK_DUNYALAR, type SkDunyaAdi } from '../sk/kabuk/sozlesme';

const Tab = createBottomTabNavigator();
const Yigin = createNativeStackNavigator();

const renderGlobalHeader = () => <GlobalHeader />;
const renderKapsul = (props: BottomTabBarProps) => <SkAltNavigator {...props} />;

type YiginEkrani = { component: React.ComponentType<any>; options?: NativeStackNavigationOptions };
const baslikli: NativeStackNavigationOptions = { headerShown: true, header: renderGlobalHeader };

/** CH ekran tablosu TEK yerde — her dünya yığını aynı listeyi alır. Adlar `SK_CH_ROTALARI`yla tsc'de eş. */
const CH_EKRANLARI: Record<SkChRotasi, YiginEkrani> = {
  Activity: { component: ActivityScreen, options: baslikli },
  ModuleMain: { component: TerminalScreen, options: baslikli },
  ModulePro: { component: ProScreen, options: baslikli },
  LFA: { component: LFAScreen, options: baslikli },
  Profile: { component: ProfileNavigator },
  LockScreen: { component: LockScreen, options: { animation: 'ios_from_right' } },
  MineRift: { component: MineRift, options: { gestureEnabled: false } },
  LimitOrderScreen: { component: LimitOrderScreen, options: { animation: 'slide_from_right' } },
  LastTransactionScreen: { component: LastTransactionScreen, options: { animation: 'fade', animationDuration: 150 } },
  SwapDetailScreen: { component: SwapDetailScreen, options: { animation: 'slide_from_right' } },
  PnlAnalysis: { component: PnlAnalysis, options: { animation: 'slide_from_right' } },
  Leaderboard: { component: LeaderboardScreen, options: { animation: 'fade', animationDuration: 150 } },
  MergeFall: { component: MergeFallScreen, options: { gestureEnabled: false } },
  TradePairDetailScreen: { component: TradePairDetailScreen, options: { animation: 'slide_from_right' } },
  CreateOrderScreen: { component: CreateOrderScreen, options: { animation: 'slide_from_bottom', presentation: 'modal' } },
  LFAMiniScreen: { component: LFAMiniScreen, options: { animation: 'fade', animationDuration: 150 } },
  LFALaserScreen: { component: LFALaserScreen, options: { animation: 'fade', animationDuration: 150 } },
  LfaEquipment: { component: LfaEquipmentScreen, options: { animation: 'slide_from_right' } },
};

/**
 * Bir dünya yığınının itilebilen ekranları, kayıt sırasıyla: CH tablosu →
 * grup ekranları (A-13) → Android'de ekranı olmayan yolların dürüst boş kökü
 * (çekmece satırından itilir) → SK uyanışı (A-8, `onboarding` yolu).
 */
const yiginEkranlari = (): (YiginEkrani & { ad: string })[] => [
  ...Object.entries(CH_EKRANLARI).map(([ad, e]) => ({ ad, ...e })),
  ...grupEkranlari(),
  { ad: BOS_KOK_ROTASI, component: SkBosKokEkrani, options: { animation: 'slide_from_right' } },
  { ad: 'SkUyanis', component: SkUyanisEkrani, options: { animation: 'fade', gestureEnabled: false } },
];

const DunyaKoku: React.FC<{ dunya: SkDunyaAdi }> = ({ dunya }) => {
  const navigation = useNavigation();
  const kokeDon = useCallback(() => {
    (navigation.navigate as (ad: string, p?: object) => void)(dunyaRotasi(dunya), { screen: SK_KOK_ROTASI });
  }, [navigation, dunya]);
  // Uyanışın girişi dev probe'u (`__DEV__`; çekmece ONBOARDING A-23 turuna gider — orkestra 10-01).
  useEffect(() => {
    uyanisProbuKabukta().then(ac => {
      if (ac) (navigation.navigate as (ad: string) => void)('SkUyanis');
    });
  }, [navigation]);
  return <SkKabuk dunya={dunya} kokeDon={kokeDon} />;
};

const dunyaYigini = (dunya: SkDunyaAdi) => {
  const Kok = () => <DunyaKoku dunya={dunya} />;
  const DunyaYigini = () => {
    // Blok 567 · alt pay BİR KEZ: kök kapsülün arkasına uzanır ve payı kendi kaydırma
    // içeriğinde verir (iOS `SKAltKapsul` `safeAreaInset`); itilen ekran payı burada alır.
    const altPay = useKapsulOrtuPayi();
    const zemin = rdl().zemin;
    // Blok 577: yığın kapsülün cam hedefidir (kapsül `tabBar`da, hedefin KARDEŞİ — Dimezis 3 kuralı).
    return (
      <SkCamHedefi ad={camHedefi.sahne(dunya)} style={[styles.kok, { backgroundColor: zemin }]}>
        <Yigin.Navigator
          initialRouteName={SK_KOK_ROTASI}
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: zemin, paddingBottom: altPay } }}
        >
          <Yigin.Screen name={SK_KOK_ROTASI} component={Kok} options={{ contentStyle: { backgroundColor: zemin } }} />
          {yiginEkranlari().map(e => (
            <Yigin.Screen key={e.ad} name={e.ad} component={e.component} options={e.options} />
          ))}
        </Yigin.Navigator>
      </SkCamHedefi>
    );
  };
  DunyaYigini.displayName = `SkDunyaYigini(${dunya})`;
  return DunyaYigini;
};

const YIGINLAR = Object.fromEntries(SK_DUNYALAR.map(d => [d.ad, dunyaYigini(d.ad)])) as unknown as Record<
  SkDunyaAdi,
  React.ComponentType
>;

export default function SkNavigator() {
  const r = rdl();
  const yukle = useSkDurum(s => s.yukle);
  const acilisDunyasi = useSkDurum.getState().dunya;
  useEffect(() => {
    yukle();
  }, [yukle]);

  return (
    <View testID="sk-kok" style={[styles.kok, { backgroundColor: r.zemin }]}>
      <Tab.Navigator
        initialRouteName={dunyaRotasi(acilisDunyasi)}
        backBehavior="initialRoute"
        tabBar={renderKapsul}
        screenOptions={{
          headerShown: false,
          lazy: true,
          freezeOnBlur: true,
          // Sahne kapsülün ARKASINA uzanır (Blok 567): pay kökte içerikte, itilen ekranda yığında.
          sceneStyle: { backgroundColor: r.zemin },
        }}
      >
        {SK_DUNYALAR.map(d => (
          <Tab.Screen key={d.ad} name={dunyaRotasi(d.ad)} component={YIGINLAR[d.ad]} />
        ))}
      </Tab.Navigator>
      <SkCekmece />
      {/* Unity katmanı Classic kökündeki gibi (eksiltme yok): MineRift · MergeFall. */}
      <UnityGameLayer />
      {/* SK kökünün tören katmanı (iOS `SKKokKatmani` sırası: kesim · DENEME · piyasa şovu · Omegatsu;
          RN SK kökünde öteki üç yuva yok). Blok 279 · T6. */}
      <SkDenemeToreni />
    </View>
  );
}

const styles = StyleSheet.create({ kok: { flex: 1 } });
