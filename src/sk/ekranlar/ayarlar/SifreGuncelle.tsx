/**
 * A-15 · PASSWORD — iOS `Components/Settings/UpdatePasswordView` (319 satır).
 *
 * iOS bu ekranda SUNUCUYA GİTMEZ: `FirebaseAuthService.updatePassword` =
 * mevcut şifreyle yeniden doğrulama + `updatePassword`; "mevcut şifreyi
 * hatırlamıyorum" çıkışı `sendPasswordReset(email)` (Firebase e-postası).
 * Server `/auth/*` bu akışta çağrılmaz (ANDROID-PARITE §1.3 #42 "ölçülen"
 * sütunu klasör gürültüsü; iOS kaynağı okundu). Android aynı Firebase
 * çağrılarını modüler API ile yapar.
 *
 * Hükümler iOS'tan: eşik kayıtla hizalı (min 8) · kurtarmanın dört kuralı
 * TAVSİYE ağırlığında (kapı değil) · HATA ekrandan ATMAZ (yalnız mevcut şifre
 * temizlenir) ve sıfırlama e-postası tek dokunuş ötede · e-posta gidince
 * ADRES gösterilir · başarı geri döner.
 */
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { EmailAuthProvider, getAuth, reauthenticateWithCredential, sendPasswordResetEmail, updatePassword } from '@react-native-firebase/auth';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { toAppError } from '../../../utils/error';
import { aT } from './dil';
import { AyarEkrani, UyariKarti, Yazi } from './bilesenler';
import { sifreDugmesiKapali, sifreKurali, uyusmazlik } from './kurallar';
import { hataMetni } from './servis';

/** iOS `FirebaseAuthService.updatePassword(currentPassword:newPassword:)`. */
export const sifreyiDegistir = async (mevcut: string, yeni: string): Promise<void> => {
  const kullanici = getAuth().currentUser;
  if (!kullanici?.email) throw new Error('User not found');
  await reauthenticateWithCredential(kullanici, EmailAuthProvider.credential(kullanici.email, mevcut));
  await updatePassword(kullanici, yeni);
};

type Kapanis = { tur: 'basari' } | { tur: 'hata'; metin: string } | { tur: 'gitti'; eposta: string } | { tur: 'gitmedi' };

export const SifreGuncelle: React.FC = () => {
  const t = useTema();
  const navigation = useNavigation();
  const [mevcut, setMevcut] = useState('');
  const [yeni, setYeni] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kapanis, setKapanis] = useState<Kapanis | null>(null);

  const kural = sifreKurali(yeni);
  const hataVar = uyusmazlik(yeni, tekrar);
  const kapali = sifreDugmesiKapali({ mevcut, yeni, tekrar });

  const degistir = async () => {
    if (yeni !== tekrar) return;
    setYukleniyor(true);
    try {
      await sifreyiDegistir(mevcut, yeni);
      his('success'); // iOS UpdatePasswordView: playEnhanced(.win, haptic: .successPop)
      setKapanis({ tur: 'basari' });
    } catch (e) {
      setKapanis({ tur: 'hata', metin: hataMetni(toAppError(e)) });
    } finally {
      setYukleniyor(false);
    }
  };

  const sifirlamaGonder = async () => {
    const eposta = getAuth().currentUser?.email;
    if (!eposta) {
      setKapanis({ tur: 'gitmedi' });
      return;
    }
    try {
      await sendPasswordResetEmail(getAuth(), eposta);
      setKapanis({ tur: 'gitti', eposta });
    } catch {
      setKapanis({ tur: 'gitmedi' });
    }
  };

  const girdi = (etiket: string, yer: string, deger: string, degisti: (s: string) => void, testID: string, hata = false) => (
    <View style={stil.alan}>
      <Yazi rol="satirMetni" renk="soluk">{etiket}</Yazi>
      <SifreGirdisi deger={deger} degisti={degisti} yer={yer} testID={testID} hata={hata} />
    </View>
  );

  return (
    <AyarEkrani
      baslik={aT('page.updatePassword')}
      testID="ayar-sifre"
      alt={
        <View style={[stil.alt, { borderTopColor: t.renk.cizgi, backgroundColor: t.renk.zemin }]}>
          {yukleniyor ? (
            <ActivityIndicator testID="ayar-sifre-yukleniyor" color={t.renk.vurgu} />
          ) : (
            <Pressable
              testID="ayar-sifre-degistir"
              accessibilityRole="button"
              accessibilityState={{ disabled: kapali }}
              disabled={kapali}
              onPress={() => {
                his(); // iOS CustomButton: hapticFeedback() → action()
                degistir();
              }}
              style={[stil.dugme, { borderRadius: t.olcu.dugmeKosesi, backgroundColor: kapali ? t.renk.vurgu10 : t.renk.vurgu }]}
            >
              <Yazi rol="dugme" renk={kapali ? 'soluk' : 'vurguUstu'} tekSatir>{aT('settings.password.title')}</Yazi>
            </Pressable>
          )}
        </View>
      }
      ust={
        <>
          <UyariKarti
            gorunur={kapanis?.tur === 'basari'}
            testID="ayar-sifre-basari"
            baslik={aT('settings.password.success.title')}
            govde={aT('settings.password.updated')}
            kapat={() => {
              setKapanis(null);
              navigation.goBack();
            }}
            dugmeler={[{ etiket: aT('common.ok'), birincil: true, testID: 'ayar-sifre-basari-tamam', basildi: () => { setKapanis(null); navigation.goBack(); } }]}
          />
          <UyariKarti
            gorunur={kapanis?.tur === 'hata'}
            testID="ayar-sifre-hata"
            baslik={aT('settings.password.fault.title')}
            govde={kapanis?.tur === 'hata' ? kapanis.metin || aT('settings.password.fault.body') : undefined}
            kapat={() => {
              setKapanis(null);
              setMevcut('');
            }}
            dugmeler={[
              { etiket: aT('common.ok'), testID: 'ayar-sifre-hata-tamam', basildi: () => { setKapanis(null); setMevcut(''); } },
              { etiket: aT('settings.password.fault.action.mail'), birincil: true, testID: 'ayar-sifre-hata-eposta', basildi: () => { setKapanis(null); sifirlamaGonder(); } },
            ]}
          />
          <UyariKarti
            gorunur={kapanis?.tur === 'gitti'}
            testID="ayar-sifre-gitti"
            baslik={aT('settings.password.reset.sent.title')}
            govde={kapanis?.tur === 'gitti' ? kapanis.eposta : undefined}
            kapat={() => setKapanis(null)}
            dugmeler={[{ etiket: aT('common.ok'), birincil: true, testID: 'ayar-sifre-gitti-tamam', basildi: () => setKapanis(null) }]}
          />
          <UyariKarti
            gorunur={kapanis?.tur === 'gitmedi'}
            testID="ayar-sifre-gitmedi"
            baslik={aT('settings.password.reset.failed.title')}
            govde={aT('settings.password.reset.failed.body')}
            kapat={() => setKapanis(null)}
            dugmeler={[{ etiket: aT('common.ok'), birincil: true, testID: 'ayar-sifre-gitmedi-tamam', basildi: () => setKapanis(null) }]}
          />
        </>
      }
    >
      {girdi(aT('settings.password.current'), aT('settings.password.current'), mevcut, setMevcut, 'ayar-sifre-mevcut')}
      {girdi(aT('settings.password.new'), aT('settings.password.new'), yeni, setYeni, 'ayar-sifre-yeni', hataVar)}
      {girdi(aT('settings.password.confirm'), aT('settings.password.confirm'), tekrar, setTekrar, 'ayar-sifre-tekrar', hataVar)}
      <Yazi testID="ayar-sifre-uyusmazlik" rol="satirMetni" renk="zarar" style={hataVar ? null : stil.gizli}>
        {aT('auth.password.mismatch')}
      </Yazi>

      {/* Öneriler — kayıt ve kurtarma ikizleriyle AYNI üç metin; zorunlu ile tavsiye aynı görünmez. */}
      <View testID="ayar-sifre-oneriler" style={[t.rol.kart, stil.oneriler]}>
        <Yazi rol="bolum" renk="vurgu">{aT('settings.password.tips.title')}</Yazi>
        <Yazi testID="ayar-sifre-kural-karisik" rol="satirMetni" renk={kural.meetsServerPolicy ? 'vurgu' : 'soluk'}>
          {aT('auth.password.tip.mix')}
        </Yazi>
        <Yazi rol="satirMetni" renk="soluk">{aT('auth.password.tip.personalData')}</Yazi>
        <Yazi testID="ayar-sifre-kural-8" rol="satirMetni" renk={kural.hasMinimumLength ? 'kazanc' : 'soluk'}>
          {aT('At least 8 characters.')}
        </Yazi>
      </View>
    </AyarEkrani>
  );
};

const SifreGirdisi: React.FC<{ deger: string; degisti: (s: string) => void; yer: string; testID: string; hata: boolean }> = ({
  deger, degisti, yer, testID, hata,
}) => {
  const t = useTema();
  const [gizli, setGizli] = useState(true);
  return (
    <View style={[stil.girdi, { backgroundColor: t.renk.girdi, borderColor: hata ? t.renk.zarar : t.renk.cizgi, borderRadius: t.olcu.kartKosesi }]}>
      <TextInput
        testID={testID}
        value={deger}
        onChangeText={degisti}
        placeholder={yer}
        placeholderTextColor={t.renk.solukIkincil}
        secureTextEntry={gizli}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="password"
        textContentType="password"
        style={[t.yazi.satirMetni, stil.metinKutusu, { color: t.renk.metin }]}
      />
      <Pressable
        testID={`${testID}-goster`}
        accessibilityRole="button"
        accessibilityState={{ checked: !gizli }}
        accessibilityLabel={yer}
        hitSlop={8}
        onPress={() => setGizli(g => !g)}
      >
        <Yazi rol="satirMetni" renk={gizli ? 'soluk' : 'vurgu'}>{gizli ? '◉' : '◎'}</Yazi>
      </Pressable>
    </View>
  );
};

const stil = StyleSheet.create({
  alan: { gap: 8, paddingTop: 8 },
  gizli: { opacity: 0 },
  girdi: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 12, minHeight: 48, gap: 8 },
  metinKutusu: { flex: 1, paddingVertical: 12 },
  oneriler: { gap: 12, marginTop: 8 },
  alt: { paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1 },
  dugme: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
