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
 * `skCHEkranlari()` = iOS `skRotaHedefleri`nin ikizi: ekran tablosu TEK
 * yerde (Classic'in dosyalarından `import`), her dünya yığınına aynı liste.
 * `Activity` · `ModuleMain` · `ModulePro` · `LFA` itilen ekran olarak da
 * kayıtlı: CH ekranlarının kendi `navigate('ModulePro')` çağrıları SK'de
 * çökmez, Classic'teki gibi `GlobalHeader` ile gelir.
 *
 * ⚠ KAPALI DOĞAR: `RootNavigator` bu kökü yalnız `flagsStore.kabuk === 'sk'`
 *   iken kurar; varsayılan `classic`tir (anahtar `sk_kabuk`).
 */
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { SkKabuk } from '../sk/kabuk/SkKabuk';
import { SkAltNavigator, KAPSUL, dunyaRotasi } from '../sk/kabuk/SkAltNavigator';
import { SkCekmece } from '../sk/kabuk/SkCekmece';
import { SkBosKokEkrani } from '../sk/kabuk/SkBosKok';
import { BOS_KOK_ROTASI } from '../sk/kabuk/yol';
import { useSkDurum } from '../sk/kabuk/durum';
import { rdl } from '../sk/kabuk/tema';
import { SK_DUNYALAR, type SkDunyaAdi } from '../sk/kabuk/sozlesme';

const Tab = createBottomTabNavigator();
const Yigin = createNativeStackNavigator();

const renderGlobalHeader = () => <GlobalHeader />;
const renderKapsul = (props: BottomTabBarProps) => <SkAltNavigator {...props} />;

/** Ekran tablosu TEK yerde — her dünya yığını aynı listeyi alır. */
const skCHEkranlari = () => (
  <>
    <Yigin.Screen name="Activity" component={ActivityScreen} options={{ headerShown: true, header: renderGlobalHeader }} />
    <Yigin.Screen name="ModuleMain" component={TerminalScreen} options={{ headerShown: true, header: renderGlobalHeader }} />
    <Yigin.Screen name="ModulePro" component={ProScreen} options={{ headerShown: true, header: renderGlobalHeader }} />
    <Yigin.Screen name="LFA" component={LFAScreen} options={{ headerShown: true, header: renderGlobalHeader }} />
    <Yigin.Screen name="Profile" component={ProfileNavigator} />
    <Yigin.Screen name="LockScreen" component={LockScreen} options={{ animation: 'ios_from_right' }} />
    <Yigin.Screen name="MineRift" component={MineRift} options={{ gestureEnabled: false }} />
    <Yigin.Screen name="LimitOrderScreen" component={LimitOrderScreen} options={{ animation: 'slide_from_right' }} />
    <Yigin.Screen name="LastTransactionScreen" component={LastTransactionScreen} options={{ animation: 'fade', animationDuration: 150 }} />
    <Yigin.Screen name="SwapDetailScreen" component={SwapDetailScreen} options={{ animation: 'slide_from_right' }} />
    <Yigin.Screen name="PnlAnalysis" component={PnlAnalysis} options={{ animation: 'slide_from_right' }} />
    <Yigin.Screen name="Leaderboard" component={LeaderboardScreen} options={{ animation: 'fade', animationDuration: 150 }} />
    <Yigin.Screen name="MergeFall" component={MergeFallScreen} options={{ gestureEnabled: false }} />
    <Yigin.Screen name="TradePairDetailScreen" component={TradePairDetailScreen} options={{ animation: 'slide_from_right' }} />
    <Yigin.Screen name="CreateOrderScreen" component={CreateOrderScreen} options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
    <Yigin.Screen name="LFAMiniScreen" component={LFAMiniScreen} options={{ animation: 'fade', animationDuration: 150 }} />
    <Yigin.Screen name="LFALaserScreen" component={LFALaserScreen} options={{ animation: 'fade', animationDuration: 150 }} />
    <Yigin.Screen name="LfaEquipment" component={LfaEquipmentScreen} options={{ animation: 'slide_from_right' }} />
    {/* Android'de ekranı olmayan yolların dürüst boş kökü (çekmece satırından itilir). */}
    <Yigin.Screen name={BOS_KOK_ROTASI} component={SkBosKokEkrani} options={{ animation: 'slide_from_right' }} />
    <Yigin.Screen name="SkUyanis" component={SkUyanisEkrani} options={{ animation: 'fade', gestureEnabled: false }} />
  </>
);

const DunyaKoku: React.FC<{ dunya: SkDunyaAdi }> = ({ dunya }) => {
  const navigation = useNavigation();
  const kokeDon = useCallback(() => {
    (navigation.navigate as (ad: string, p?: object) => void)(dunyaRotasi(dunya), { screen: 'SkKok' });
  }, [navigation, dunya]);
  return <SkKabuk dunya={dunya} kokeDon={kokeDon} />;
};

const dunyaYigini = (dunya: SkDunyaAdi) => {
  const Kok = () => <DunyaKoku dunya={dunya} />;
  const DunyaYigini = () => (
    <Yigin.Navigator
      initialRouteName="SkKok"
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: rdl().zemin } }}
    >
      <Yigin.Screen name="SkKok" component={Kok} />
      {skCHEkranlari()}
    </Yigin.Navigator>
  );
  DunyaYigini.displayName = `SkDunyaYigini(${dunya})`;
  return DunyaYigini;
};

const YIGINLAR = Object.fromEntries(SK_DUNYALAR.map(d => [d.ad, dunyaYigini(d.ad)])) as unknown as Record<
  SkDunyaAdi,
  React.ComponentType
>;

export default function SkNavigator() {
  const r = rdl();
  const insets = useSafeAreaInsets();
  const yukle = useSkDurum(s => s.yukle);
  const acilisDunyasi = useSkDurum.getState().dunya;
  useEffect(() => {
    yukle();
  }, [yukle]);
  // İtilen CH ekranları kapsülün altında kalmasın: sahne payı (iOS `SKAltKapsul` 57 pt).
  const altPay = Math.max(insets.bottom + KAPSUL.insetAlt, KAPSUL.insetUst) + KAPSUL.yukseklik + KAPSUL.insetUst;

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
          sceneStyle: { backgroundColor: r.zemin, paddingBottom: altPay },
        }}
      >
        {SK_DUNYALAR.map(d => (
          <Tab.Screen key={d.ad} name={dunyaRotasi(d.ad)} component={YIGINLAR[d.ad]} />
        ))}
      </Tab.Navigator>
      <SkCekmece />
      {/* Unity katmanı Classic kökündeki gibi (eksiltme yok): MineRift · MergeFall. */}
      <UnityGameLayer />
    </View>
  );
}

const styles = StyleSheet.create({ kok: { flex: 1 } });
