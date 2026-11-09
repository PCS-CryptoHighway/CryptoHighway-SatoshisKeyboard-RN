/**
 * Classic alt çubuğun GİZLİ sekmeleri (LFA · Profile) — RN X94 (X76 R8 kalanı).
 *
 * İki gizli sekme düğmesiz doğar (`tabBarButton: () => null`). Ölçülen kusur:
 * ekranda başlık ve geri yoktu, alt çubukta hiçbir sekme seçili çizilmiyordu.
 * iOS'ta Profil ve LFA bir sekmenin YIĞININA itilir: geldiğin sekme seçili kalır
 * ve geri seni oraya döndürür. Rol kuralı: iki gizli sekme aynı yolu kullanır.
 *
 * - `gorunurSekme(aktif, son)` alt çubukta seçili çizilecek sekmeyi verir.
 * - `GizliSekmeBasligi` yalnız Classic sekme bağlamında çizer (bağlam yoksa
 *   hiçbir şey) — aynı `LFAScreen` SK Dōjō'da ve SK yığınında başlığıyla gelir.
 * - Geri (düğme + Android geri tuşu) son görünür sekmeye döner.
 */
import React, { createContext, useCallback, useContext } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import BackHeader from '../components/BackHeader';
import { horizontalScale } from '../utils/metrics';

export const GORUNUR_SEKMELER = ['Activity', 'ModuleMain', 'ModulePro'] as const;
export type GorunurSekme = (typeof GORUNUR_SEKMELER)[number];
export const GIZLI_SEKMELER = ['LFA', 'Profile'] as const;

export const gorunurMu = (ad: string | undefined): ad is GorunurSekme =>
  (GORUNUR_SEKMELER as readonly string[]).includes(ad ?? '');

/** Alt çubukta seçili çizilen sekme: görünür sekmedeysen o, gizlideysen geldiğin. */
export const gorunurSekme = (aktif: string | undefined, son: GorunurSekme): GorunurSekme =>
  gorunurMu(aktif) ? aktif : son;

/** Bağlam: Classic sekme gezgininin bildiği son görünür sekme. */
type Baglam = { son: GorunurSekme };
const GizliSekmeBaglami = createContext<Baglam | null>(null);
export const GizliSekmeSaglayici = GizliSekmeBaglami.Provider;

/** Bağlam yoksa (SK Dōjō · SK yığını) hiçbir şey çizmez, navigasyon kancası da çağırmaz. */
export const GizliSekmeBasligi: React.FC<{ baslik: string }> = ({ baslik }) => {
  const baglam = useContext(GizliSekmeBaglami);
  return baglam ? <Baslik baslik={baslik} son={baglam.son} /> : null;
};

const Baslik: React.FC<{ baslik: string; son: GorunurSekme }> = ({ baslik, son }) => {
  const navigation = useNavigation();
  // `navigate` iç yığından (Profile) üst sekme gezginine kadar çıkar.
  const geri = useCallback(
    () => (navigation.navigate as (ad: string) => void)(son),
    [navigation, son],
  );

  useFocusEffect(
    useCallback(() => {
      const abone = BackHandler.addEventListener('hardwareBackPress', () => {
        geri();
        return true;
      });
      return () => abone.remove();
    }, [geri]),
  );

  return (
    <BackHeader
      testID="gizli-sekme-geri"
      onPress={geri}
      title={baslik}
      paddingHorizontal={horizontalScale(16)}
    />
  );
};
