/**
 * MİSAFİR KAPISI — Guest 17+ · SET OUT (A-8). iOS `GuestEntryView` +
 * `GuestSession.bootstrap` + `AgeGateField` (tek istemci eşiği 17, sunucu
 * `MIN_SIGNUP_AGE`in aynası; sunucu bağımsız zorlar).
 *
 * SIRA: anonim Firebase oturumu → `POST /users/guest {platform:'ANDROID',
 * birthDate}` (kod adı SUNUCUDAN) → profil → içeri. 403 `GUEST_DISABLED` bir
 * hata değil POLİTİKA: oyuncu kayıt hunisine yönlendirilir. Dürüst kırılganlık
 * uyarısı: misafir ilerlemesi bu cihaza bağlıdır.
 * Doğum tarihi SUNUCU ÇAĞRISINDAN ÖNCE saklanır (yetim misafir kurtarması).
 *
 * ⚠ YAZILI SAPMA: iOS sistem tarih seçicisini kullanır; RN paketinde tarih
 *   seçici kütüphanesi yok — gün/ay/yıl adımlayıcısı (aynı varsayılan: 18 yıl
 *   önce; aynı kural: 17 altına kapı kapanır).
 */
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { getAuth, signInAnonymously } from '@react-native-firebase/auth';
import Logo from '../../../components/Logo';
import { useAuthStore } from '../../../store/authStore';
import { decideNextStep } from '../../../utils/handlers';
import { misafirDogur } from '../servis/istemci';
import { ut } from '../metin';
import { fx } from '../../fx/fx';
import { SessizDugme, UYazi, alfa, dinamik, r } from '../ekran/parcalar';
import { OLCU } from '../../kabuk/tema';

export const ASGARI_YAS = 17;
export const DOGUM_ANAHTARI = 'guest.birthDate';

/** Yaş (tam yıl) — iOS `Calendar.dateComponents([.year])`. Saf. */
export const yas = (dogum: { y: number; a: number; g: number }, bugun = new Date()): number => {
  let n = bugun.getFullYear() - dogum.y;
  const ay = bugun.getMonth() + 1;
  if (ay < dogum.a || (ay === dogum.a && bugun.getDate() < dogum.g)) n--;
  return n;
};

const ayGunu = (y: number, a: number) => new Date(y, a, 0).getDate();
const iso = (d: { y: number; a: number; g: number }) =>
  `${d.y}-${String(d.a).padStart(2, '0')}-${String(d.g).padStart(2, '0')}`;

export const SkMisafir: React.FC = () => {
  const c = r();
  const nav = useNavigation() as unknown as { goBack: () => void; navigate: (a: string) => void };
  const bugun = new Date();
  const [d, setD] = useState({ y: bugun.getFullYear() - 18, a: bugun.getMonth() + 1, g: bugun.getDate() });
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const yeterli = yas(d) >= ASGARI_YAS;

  // iOS AgeGateField: sistem DatePicker — uygulama kodu haptik çalmaz.
  const degistir = (alan: 'y' | 'a' | 'g', adim: number) => {
    setD(o => {
      const n = { ...o, [alan]: o[alan] + adim };
      if (n.a < 1) n.a = 12;
      if (n.a > 12) n.a = 1;
      n.y = Math.min(bugun.getFullYear(), Math.max(1900, n.y));
      const enCok = ayGunu(n.y, n.a);
      if (n.g < 1) n.g = enCok;
      if (n.g > enCok) n.g = alan === 'g' ? 1 : enCok;
      return n;
    });
  };

  const yolaCik = async () => {
    if (!yeterli || gonderiliyor) return;
    setGonderiliyor(true);
    try {
      const auth = getAuth();
      if (!auth.currentUser) await signInAnonymously(auth);
      await AsyncStorage.setItem(DOGUM_ANAHTARI, iso(d)).catch(() => {});
      const r2 = await misafirDogur(iso(d));
      if (r2.hata) {
        setGonderiliyor(false);
        if (r2.hata.status === 403 && String(r2.hata.code ?? r2.hata.message ?? '').includes('GUEST_DISABLED')) {
          Alert.alert(ut('guest.entry.disabledTitle'), ut('guest.entry.disabledBody'), [
            { text: ut('guest.entry.register'), onPress: () => nav.navigate('Registration') },
            { text: ut('common.ok'), style: 'cancel' },
          ]);
          return;
        }
        Alert.alert(ut('common.error'), ut("The gate didn't open. Check your connection and tap Set Out again."));
        return;
      }
      const user = auth.currentUser;
      if (!user) throw new Error('oturum yok');
      const karar = await decideNextStep(user);
      useAuthStore.getState().setUser(user);
      // Perde pencere takasına kadar durur; içeri alınamazsa dürüst hata.
      if (karar.step === 'HOME') useAuthStore.getState().setAuthenticated(true);
      else {
        setGonderiliyor(false);
        Alert.alert(ut('common.error'), ut("The gate didn't open. Check your connection and tap Set Out again."));
      }
    } catch {
      setGonderiliyor(false);
      Alert.alert(ut('common.error'), ut("The gate didn't open. Check your connection and tap Set Out again."));
    }
  };

  const adimlayici = (alan: 'g' | 'a' | 'y', deger: string) => (
    <View style={s.sutun}>
      <Pressable accessibilityRole="button" accessibilityLabel={`+ ${alan}`} onPress={() => degistir(alan, 1)} style={s.ok}>
        <UYazi rol="tus" renk={c.vurgu}>▲</UYazi>
      </Pressable>
      <UYazi rol="buyukDeger" renk={c.metin} mono>{deger}</UYazi>
      <Pressable accessibilityRole="button" accessibilityLabel={`- ${alan}`} onPress={() => degistir(alan, -1)} style={s.ok}>
        <UYazi rol="tus" renk={c.vurgu}>▼</UYazi>
      </Pressable>
    </View>
  );

  return (
    <View style={[s.kok, { backgroundColor: c.zemin }]} testID="sk-misafir">
      <View style={s.esnek} />
      <Logo size={96} style={null} />
      <UYazi rol="bolum" renk={alfa(c.vurgu, 0.85)} style={s.ust24}>{ut('auth.guest.passage')}</UYazi>
      <UYazi rol="kartBasligi" renk={c.metin} style={s.baslik}>{ut('guest.entry.title')}</UYazi>
      <UYazi rol="satirMetni" renk={alfa(c.metin, 0.6)} style={s.orta}>{ut('guest.entry.doctrine')}</UYazi>
      <View style={s.tarihKap}>
        <UYazi rol="etiket" renk={alfa(c.metin, 0.6)} tekSatir>{ut('auth.dob')}</UYazi>
        <View style={s.tarih}>
          {adimlayici('g', String(d.g).padStart(2, '0'))}
          {adimlayici('a', String(d.a).padStart(2, '0'))}
          {adimlayici('y', String(d.y))}
        </View>
        {!yeterli && <UYazi rol="satirMetni" renk={alfa(c.zarar, 0.8)} style={s.orta}>{ut('auth.fault.ageGate')}</UYazi>}
      </View>
      <Pressable
        testID="sk-misafir-yolaCik"
        accessibilityRole="button"
        disabled={!yeterli || gonderiliyor}
        onPress={() => {
          fx.his('light'); // iOS CustomButton: hapticFeedback() → action()
          yolaCik();
        }}
        style={[s.cta, dinamik({ backgroundColor: c.vurgu, opacity: yeterli ? 1 : 0.4 })]}
      >
        <UYazi rol="dugme" renk={c.vurguUstu} tekSatir>{ut(gonderiliyor ? 'guest.entry.opening' : 'guest.entry.setOut')}</UYazi>
      </Pressable>
      <UYazi rol="bilgi" renk={c.soluk} style={[s.orta, s.cihazNotu]}>{ut('guest.entry.deviceBound')}</UYazi>
      {/* h.53 — hesabı olanın kapısı: bugünkü giriş ekranı. */}
      <SessizDugme etiket={ut('esik.hesap')} renk={c.vurgu} acik={!gonderiliyor} hisTuru="secim" basildi={() => nav.navigate('Welcome')} />
      <View style={s.esnek} />
      <SessizDugme etiket={ut('guest.entry.back')} acik={!gonderiliyor} hisTuru={null} basildi={() => nav.goBack()} />
      {gonderiliyor && (
        <View style={[StyleSheet.absoluteFill, s.perde, { backgroundColor: alfa(c.zemin.slice(0, 7), 0.9) }]}>
          <ActivityIndicator color={c.vurgu} />
          <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('auth.loading.openingGate')}</UYazi>
        </View>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  kok: { flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingBottom: 24 },
  baslik: { fontSize: 24, marginTop: 6, textAlign: 'center' },
  orta: { textAlign: 'center', marginTop: 8 },
  tarih: { flexDirection: 'row', gap: 16 },
  sutun: { alignItems: 'center' },
  ok: { minWidth: OLCU.hedef, minHeight: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  cta: { marginTop: 24, alignSelf: 'stretch', marginHorizontal: 16, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  perde: { alignItems: 'center', justifyContent: 'center', gap: 12, zIndex: 999 },
  tarihKap: { marginTop: 24, alignItems: 'center', gap: 6 },
  ust24: { marginTop: 24 },
  cihazNotu: { marginTop: 12, paddingHorizontal: 16 },
  esnek: { flex: 1 },
});
