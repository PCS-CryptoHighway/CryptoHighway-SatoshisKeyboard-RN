/**
 * Törenler (X114-D4-6; iOS `LFAPlayView` L585–648 + `scheduleDojoRitual` / `presentDojoRitual` L405–473 +
 * `.onChange(of: isOmegatsuActive)` mantra).
 *
 * · DŌJŌ RİTÜELİ — oturumda bir kez, açılıştan 1,2 sn sonra: «◇ DŌJŌ ◇» (`bolum` rolü, aksan %90),
 *   kuşanılmışsa kazanılmış unvan (32 pt kalın eş aralıklı, aksan), altında mantra (14 pt, ensō kâğıdı).
 *   Mantra %22 olasılıkla üç köprü satırından biri (`lfa.dojo.bridge.*`), değilse `MantraVault.pool()`
 *   (RN'de kazanılmış mantra yazarı yok → yalnız `lfa.mantra.base`). Aynı anda dünya «eğilir»
 *   (`dunyaToreni`, kuşanılmışta 1,0 / nötrde 0,55). 2,4 sn sonra söner. Omegatsu sonucu açıkken
 *   bayrağa dokunmadan 1 sn arayla yeniden dener, 60 sn'de vazgeçer (karşılama borç değil jesttir).
 * · USTA MANTRASI — boss fazı açılırken bir kez, 2,2 sn: «STOP COUNTING» (24 pt, metin) / «JUST ATTACK»
 *   (32 pt, menekşe); kasıtlı EN (iOS tablosunda TR'si de EN).
 * Ritüel yalnız ekran odaktayken zamanlanır (sekme görünmeden bağlı olabilir).
 * Hepsi dokunuşa kapalı bindirme; yaprak yalnız tören anında çizilir (dokunuşta değil).
 * Bilinen farklar: ses yok (RN ses motoru yok, X114 notu §4); iOS unvan gölgesi (r 14) yok;
 * kutlama bindirmesi açıkken sönme (`celebrationDimsAmbient`) RN'de kutlama bindirmesi olmadığı için yok;
 * coachmark / karşılama / ilk açılış engelleri RN'de bu ekranda yok (rota D4-7'de bağlanır).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSkDurum } from '../../../kabuk/durum';
import { Text } from '../../../harf/Metin';
import { useLFAStore } from '../../../../store/LFA/LFAStore';
import { useTema } from '../../../tema';
import { HAREKET_IOS } from '../../../tema/tokens';
import { yay as yayDonustur } from '../../../tema/roller';
import { SkYazi } from '../../../kabuk/SkYazi';
import { fx } from '../../../fx/fx';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_UNVANI } from '../../../ekranlar/salon/kimlik';
import { MOTIF_RENGI } from '../../../ekranlar/defterler/kanit/kimlikRenkleri';
import { renkDizesi } from '../../../tema';
import { oyunT } from '../dil';
import { useGiyilenAksan } from '../aksan';
import { DURUST_SURE, useHareketKapisi, type HareketKapisi } from '../hareket';
import { dunyaToreni } from '../oda/OdaDunyasi';

export const RITUEL = { gecikmeSn: 1.2, denemeSn: 1.0, butceSn: 60, sureSn: 2.4, kopruOlasilik: 0.22, ustOteleme: 150 } as const;
export const MANTRA = { sureSn: 2.2, ustOteleme: 120 } as const;
/** iOS `igniteInvestiture`: kuşanılmışta tepe 1,0, nötr odada 0,55. */
export const TOREN_TEPESI = { kusanilmis: 1, notr: 0.55 } as const;

let rituelGosterildi = false;
/** Test için: oturum bayrağını sıfırlar. */
export const __rituelSifirla = () => {
  rituelGosterildi = false;
};

/** iOS `presentDojoRitual` mantra seçimi. `zar` 0..1. */
export const rituelMantrasi = (zar: () => number): string =>
  zar() < RITUEL.kopruOlasilik
    ? oyunT(`lfa.dojo.bridge.${1 + Math.min(2, Math.floor(zar() * 3))}`)
    : oyunT('lfa.mantra.base');

/** Giriş (yay) ve çıkış (`arrive`) — `honest`: «motion» kapalı anında, Reduce Motion 0,12 sn opaklık. */
const gir = (v: Animated.Value, k: HareketKapisi, yay: { response: number; dampingFraction: number }) => {
  if (!k.hareket) return v.setValue(1);
  if (k.az) return Animated.timing(v, { toValue: 1, duration: DURUST_SURE * 1000, useNativeDriver: true }).start();
  Animated.spring(v, { toValue: 1, ...yayDonustur(yay), useNativeDriver: true }).start();
};
const cik = (v: Animated.Value, k: HareketKapisi, bitti: () => void) => {
  if (!k.hareket) {
    v.setValue(0);
    bitti();
    return;
  }
  const sure = k.az ? DURUST_SURE : HAREKET_IOS.sure.arrive;
  Animated.timing(v, { toValue: 0, duration: sure * 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }).start(() => bitti());
};

/** Bindirme kabı: ortada, `ustOteleme` kadar yukarıda; giriş ölçeği `olcek` → 1 (Reduce Motion'da yalnız opaklık). */
const Bindirme: React.FC<{ testID: string; v: Animated.Value; olcek: number; ustOteleme: number; az: boolean; children: React.ReactNode }> = ({
  testID, v, olcek, ustOteleme, az, children,
}) => (
  <Animated.View
    testID={testID}
    pointerEvents="none"
    style={[
      styles.bindirme,
      {
        opacity: v,
        transform: [{ translateY: -ustOteleme }, { scale: az ? 1 : v.interpolate({ inputRange: [0, 1], outputRange: [olcek, 1] }) }],
      },
    ]}
  >
    {children}
  </Animated.View>
);

export const DojoRitueli: React.FC<{ zar?: () => number }> = ({ zar = Math.random }) => {
  const aksan = useGiyilenAksan();
  const hat = useSecimler(s => s.yururluk);
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  const [mantra, setMantra] = useState<string | null>(null);
  const v = useRef(new Animated.Value(0)).current;

  // Sekme ekranı görünmeden bağlı ve «odakta» olabilir (emülatörde ölçüldü: Fun açıkken Train ekranı
  // odakta=true). Ritüel yalnız GÖRÜNÜRKEN zamanlanır: gezinme odağı VE kabuğun etkin dünyası Train —
  // görünmez sunulup tek-atım bayrağını yakmak iOS'un adlı hata sınıfı (CelebrationExclusion).
  const gezinmeOdagi = useIsFocused();
  const trainDunyasi = useSkDurum(s => s.dunya === 'train');
  const odakta = gezinmeOdagi && trainDunyasi;
  useEffect(() => {
    if (rituelGosterildi || !odakta) return;
    const bas = Date.now();
    let zamanlayici: ReturnType<typeof setTimeout> | null = null;
    const dene = (ilk: boolean) => {
      if (Date.now() - bas >= RITUEL.butceSn * 1000 || rituelGosterildi) return;
      zamanlayici = setTimeout(() => {
        if (rituelGosterildi) return;
        // Sunulamaz (Omegatsu sonucu açık): bayrağa DOKUNMA, sonra yine bak.
        if (useLFAStore.getState().omegatsuResult != null) return dene(false);
        rituelGosterildi = true;
        fx.his('medium');
        dunyaToreni(hat ? TOREN_TEPESI.kusanilmis : TOREN_TEPESI.notr);
        setMantra(rituelMantrasi(zar));
        gir(v, kapi.current, { response: 0.32, dampingFraction: 0.75 });
        zamanlayici = setTimeout(() => cik(v, kapi.current, () => setMantra(null)), RITUEL.sureSn * 1000);
      }, (ilk ? RITUEL.gecikmeSn : RITUEL.denemeSn) * 1000);
    };
    dene(true);
    return () => {
      if (zamanlayici) clearTimeout(zamanlayici);
    };
    // Oturum başına bir kez; hat/zar değişimi yeniden zamanlamaz, odak kaybı zamanlayıcıyı iptal eder.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odakta]);

  if (mantra === null) return null;
  return (
    <Bindirme testID="lfa-toren-dojo" v={v} olcek={1.08} ustOteleme={RITUEL.ustOteleme} az={az}>
      <SkYazi rol="bolum" renk={renkDizesi(aksan.replace('#', '').slice(0, 6).toUpperCase(), 0.9)}>{oyunT('lfa.dojo.ritualTitle')}</SkYazi>
      {hat ? (
        <Text testID="lfa-toren-unvan" style={[styles.unvan, { color: aksan }]}>{HAT_UNVANI[hat]}</Text>
      ) : null}
      <Text testID="lfa-toren-mantra" style={[styles.rituelMantra, { color: renkDizesi(MOTIF_RENGI.ensoKagit) }]}>{mantra}</Text>
    </Bindirme>
  );
};

export const UstaMantrasi: React.FC = () => {
  const r = useTema().renk;
  const { az, hareket } = useHareketKapisi();
  const kapi = useRef<HareketKapisi>({ az, hareket });
  kapi.current = { az, hareket };
  const [gorunur, setGorunur] = useState(false);
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let zamanlayici: ReturnType<typeof setTimeout> | null = null;
    const birak = useLFAStore.subscribe((s, once) => {
      if (!s.isOmegatsuActive || once.isOmegatsuActive) return;
      setGorunur(true);
      v.setValue(0);
      gir(v, kapi.current, { response: 0.28, dampingFraction: 0.7 });
      if (zamanlayici) clearTimeout(zamanlayici);
      zamanlayici = setTimeout(() => cik(v, kapi.current, () => setGorunur(false)), MANTRA.sureSn * 1000);
    });
    return () => {
      birak();
      if (zamanlayici) clearTimeout(zamanlayici);
    };
  }, [v]);

  if (!gorunur || useLFAStore.getState().omegatsuResult != null) return null;
  return (
    <Bindirme testID="lfa-toren-mantra-boss" v={v} olcek={1.15} ustOteleme={MANTRA.ustOteleme} az={az}>
      <Text style={[styles.mantra1, { color: r.metin }]}>{oyunT('lfa.mantra.line1')}</Text>
      <Text style={[styles.mantra2, { color: r.menekse }]}>{oyunT('lfa.mantra.line2')}</Text>
    </Bindirme>
  );
};

const styles = StyleSheet.create({
  bindirme: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 6 },
  unvan: { fontSize: 32, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 3, paddingTop: 2 },
  rituelMantra: { fontSize: 14, fontWeight: '700', fontFamily: 'monospace', letterSpacing: 1, textAlign: 'center', paddingHorizontal: 24, paddingTop: 2 },
  mantra1: { fontSize: 24, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 3 },
  mantra2: { fontSize: 32, fontWeight: '900', fontFamily: 'monospace', letterSpacing: 3 },
});
