import React, { useEffect, useMemo, useRef } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SkNavigator from './SkNavigator';
import { SkYeniKabukKarti } from '../sk/kabuk/SkYeniKabukKarti';
import { GunlukDonusKoku } from '../sk/ekranlar/gunlukDonus/GunlukDonusKoku';
import { StreakHatirlaticiKoku } from '../components/LFA/streakHatirlatici';
import { useFlagsStore } from '../store/flagsStore';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { createUILogger } from '../utils/logger';
import LockScreen from '../screens/LockScreen';
import DeviceInfo from 'react-native-device-info';
import { useTranslation } from 'react-i18next';
import AdminNavigator from './AdminNavigator';
import FloatingAdminSwitch from '../components/Admin/FloatingAdminSwitch';
import { COLORS } from '../theme/colors';
import TermsOfUseScreen from '../screens/Legal/TermsOfUseScreen';
import PrivacyPolicyScreen from '../screens/Legal/PrivacyPolicyScreen';
import OpenSourceLicensesScreen from '../screens/Legal/OpenSourceLicensesScreen';
import { usePushNotification } from '../hook/usePushNotification';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const UpdateRequiredScreen = () => {
  const { t } = useTranslation();
  const appInfo = useAppStore(state => state.appInfo);
  const currentVersion = DeviceInfo.getVersion();
  const subtitle = t('lockScreen.updateSubtitle', {
    currentVersion,
    minVersion: appInfo?.minVersion || 'N/A',
  });

  return (
    <LockScreen
      route={
        {
          params: {
            title: t('lockScreen.updateRequired', 'Update Required'),
            subtitle,
          },
        } as any
      }
      showUpdateButton={true}
    />
  );
};

/**
 * Push cihaz kaydı — oturum açıkken TAKILI, açılınca bir kez kaydeder (iOS kök
 * `requestPermissionAndRegister`in izinli dalı). İzin SORMAZ, tercih YAZMAZ;
 * izin yoksa hiçbir istek atmaz (`usePushNotification` başlığı). İki kabukta da
 * (Classic + SK) aynı yerde: kayıt kabuğa değil oturuma bağlıdır.
 */
const PushKaydi: React.FC<{ uid: string }> = ({ uid }) => {
  usePushNotification(uid);
  return null;
};

export default function RootNavigator() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const uid = useAuthStore(state => state.user?.uid);
  const isAdminMode = useAppStore(state => state.isAdminMode);
  const requiresUpdate = useAppStore(state => state.requiresUpdate);
  const appInfo = useAppStore(state => state.appInfo);
  const logger = useMemo(() => createUILogger('Nav:Root'), []);

  // ── A-3 · kabuk kapısı + bayraklar (plan B4) ─────────────────────────────
  // iOS `SKKabukKapisi` ile aynı biçim: TEK `if`, iki kök aynı yuvada. Kabuk
  // değişince `navigationKey` eski kökün yığınını söker (iOS denetim #43:
  // bir kabuğun yarım yığını ötekine taşınmaz). Varsayılan `classic`.
  const kabuk = useFlagsStore(state => state.kabuk);
  const oncekiGiris = useRef(isAuthenticated);

  useEffect(() => {
    const { bootstrapYukle, kabukYukle } = useFlagsStore.getState();
    kabukYukle();
    bootstrapYukle();
  }, []);

  useEffect(() => {
    const flags = useFlagsStore.getState();
    if (isAuthenticated) {
      flags.kullaniciBayraklariYukle();
    } else if (oncekiGiris.current) {
      flags.kullaniciBayraklariniUnut();
    }
    oncekiGiris.current = isAuthenticated;
  }, [isAuthenticated]);

  useEffect(() => {
    logger.info('Auth state -> navigator updated', {
      isAuthenticated,
      requiresUpdate,
    });
  }, [isAuthenticated, requiresUpdate, logger]);

  // Eğer update gerekiyorsa, her durumda UpdateRequired göster
  if (requiresUpdate) {
    return (
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          statusBarStyle: 'light',
          statusBarBackgroundColor: COLORS.black2,
          contentStyle: { backgroundColor: COLORS.black2 },
        }}
      >
        <RootStack.Screen
          name="UpdateRequired"
          component={UpdateRequiredScreen}
        />
      </RootStack.Navigator>
    );
  }

  return (
    <React.Fragment>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          statusBarStyle: 'light',
          statusBarBackgroundColor: COLORS.black2,
          contentStyle: { backgroundColor: COLORS.black2 },
        }}
      >
        <RootStack.Group>
          {isAuthenticated ? (
            isAdminMode ? (
              <RootStack.Screen name="Admin" component={AdminNavigator} />
            ) : (
              <RootStack.Screen
                name="Main"
                navigationKey={kabuk}
                component={kabuk === 'sk' ? SkNavigator : MainNavigator}
              />
            )
          ) : (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
        </RootStack.Group>
        
        <RootStack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
          <RootStack.Screen name="TermsOfUse" component={TermsOfUseScreen} />
          <RootStack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
          <RootStack.Screen name="OpenSourceLicenses" component={OpenSourceLicensesScreen} />
        </RootStack.Group>
      </RootStack.Navigator>
      {isAuthenticated && <FloatingAdminSwitch />}
      {isAuthenticated && uid ? <PushKaydi key={uid} uid={uid} /> : null}
      {/* A-10 · anahtarın üçüncü yeri: 2.0'ın ilk açılış kartı, iki kökün de
          ÜSTÜNDE (kart hangi kabukta olursa olsun bir kez sorar). */}
      {isAuthenticated && !isAdminMode && <SkYeniKabukKarti />}
      {/* Daily Return sahnesi kökte, iki kabukta (iOS MainTabView + SKKokKatmani) — Blok 115. */}
      {isAuthenticated && !isAdminMode && <GunlukDonusKoku />}
      {/* 22 sa streak hatırlatıcısı: dokunuş → LFA, Android açılışta geri kurma — Blok 123. */}
      {isAuthenticated && !isAdminMode && <StreakHatirlaticiKoku />}
    </React.Fragment>
  );
}
