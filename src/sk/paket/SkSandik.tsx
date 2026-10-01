/**
 * SANDIK — SK paketinin KENDİ töreni (iOS `SKSandik`). CH IAP paketinin
 * açılış töreni ayrı bir olaydır ve dokunulmaz.
 *
 * ═══ TEK ATIŞ, 550 ms ═══
 * Sarsıntı TEK bir 550 ms jesttir ve bir kez oynar (döngü yok). Açılış SUNUCU
 * CEVABINI bekler: cevap sarsıntıdan önce gelirse sonuç sarsıntının bitişinde,
 * sonra gelirse geldiği anda açılır. Beklerken sandık DURUR ve altında tek
 * satır "sunucu bekleniyor" yazar — oyuncu donmuş bir animasyona bakmaz.
 * Sistem "hareketi azalt" açıksa sarsıntı yok, bekleme 0.
 *
 * ⚠ Sonucun nadirliği sunucudan gelmeden BİLİNMEZ: açılıştan önce nadirlik
 *   renginde parlayan sandık yok (istemci sonucu bilmiyor).
 *
 * Duyular: dokunuş açılışta (medium) ve sonuçta (epic/relic heavy, öteki
 * medium) — iOS ile aynı. iOS'un SESİ (`crate` · `rarity`) ve PARÇACIĞI
 * (`SKParcacikKatmani`) Android'de henüz yok (A-5: ses + Skia kararı);
 * yapılmamış şey taklit edilmez, DURUM'da açık fark olarak yazılı.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { temaStili, useTema } from '../tema';
import { PaketYazi, paketHissi } from './ortak';
import { SkPaketSonucu } from './SkPaketSonucu';
import { paketT } from './dil';
import { nadirlikOku, type PaketAcilisi } from './sozlesme';

/** M2 §2.2 / §6: sandık 550 ms tek atış. */
export const SANDIK_SURESI_MS = 550;
/** Prototipin sarsıntı dizisi (0, −4, 4, −6, 6, −3, 3, 0) — tek tur, eşit aralık. */
const ACILAR = [-4, 4, -6, 6, -3, 3, 0];
const DIKEY = [-2, 0, -4, 0];

const useStil = temaStili(t => ({
  perde: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.9)' },
  orta: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 16 },
  sandik: {
    width: 208,
    height: 160,
    borderRadius: t.olcu.kartKosesi,
    borderWidth: 4,
    borderColor: t.renk.soluk,
    backgroundColor: t.renk.kart,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yatayKusak: { position: 'absolute', left: 0, right: 0, height: 12, backgroundColor: t.renk.soluk },
  dikeyKusak: { position: 'absolute', top: 0, bottom: 0, width: 12, backgroundColor: t.renk.soluk },
}));

type Props = {
  paketAdi: string;
  /** `undefined` = sunucu henüz cevap vermedi. */
  acilis?: PaketAcilisi;
  odenen?: string;
  kapat: () => void;
};

export const SkSandik: React.FC<Props> = ({ paketAdi, acilis, odenen, kapat }) => {
  const s = useStil();
  const t = useTema();
  const azalt = useReducedMotion();
  const aci = useSharedValue(0);
  const y = useSharedValue(0);
  const [sarsintiBitti, setSarsintiBitti] = useState(false);
  const gosterilen = sarsintiBitti ? acilis : undefined;
  const calinan = useRef<string | null>(null);

  useEffect(() => {
    paketHissi('medium');
    if (!azalt) {
      const adim = SANDIK_SURESI_MS / ACILAR.length;
      const dikey = SANDIK_SURESI_MS / DIKEY.length;
      const dogru = { easing: Easing.linear };
      aci.value = withSequence(...ACILAR.map(d => withTiming(d, { duration: adim, ...dogru })));
      y.value = withSequence(...DIKEY.map(d => withTiming(d, { duration: dikey, ...dogru })));
    }
    const zaman = setTimeout(() => setSarsintiBitti(true), azalt ? 0 : SANDIK_SURESI_MS);
    return () => clearTimeout(zaman);
    // Tek atış: açılışta bir kez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sonuç GÖRÜNDÜĞÜ an (sarsıntı bitti VE cevap geldi — hangisi sonra olursa) bir kez.
  useEffect(() => {
    if (!gosterilen || calinan.current === gosterilen.id) return;
    calinan.current = gosterilen.id;
    const n = nadirlikOku(gosterilen.rarity) ?? 'common';
    paketHissi(n === 'relic' || n === 'epic' ? 'heavy' : 'medium');
  }, [gosterilen]);

  const sarsinti = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { rotate: `${aci.value}deg` }],
  }));

  return (
    <View testID="sk-paket-sandik" style={StyleSheet.absoluteFill}>
      {/* Perde dokunuşu yutar: arkadaki kart bu sırada açılmaz. */}
      <Pressable style={s.perde} accessible={false} onPress={() => {}} />
      <View style={s.orta} pointerEvents="box-none">
        <PaketYazi rol="etiket" renk={t.renk.soluk} tekSatir>{paketAdi}</PaketYazi>
        {gosterilen ? (
          <Animated.View key={gosterilen.id} entering={sonucGirisi(t.hareket.reveal)} style={styles.sonuc}>
            <SkPaketSonucu acilis={gosterilen} odenen={odenen} kapat={kapat} />
          </Animated.View>
        ) : (
          <>
            <Animated.View
              testID="sk-paket-sandik-kutu"
              accessible
              accessibilityLabel={paketT('sk.paket.sandik', 'Crate opening')}
              style={[s.sandik, sarsinti]}
            >
              <View style={s.yatayKusak} />
              <View style={s.dikeyKusak} />
            </Animated.View>
            {sarsintiBitti ? (
              <PaketYazi testID="sk-paket-bekliyor" rol="satirMetni" renk={t.renk.soluk} tekSatir>
                {paketT('sk.paket.bekliyor', 'Waiting for the server…')}
              </PaketYazi>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
};

/** iOS `.transition(.scale(0.7).combined(.opacity))` + `RDLMotion.reveal`. */
const sonucGirisi = (sure: number) => () => {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.7 }] },
    animations: {
      opacity: withTiming(1, { duration: sure }),
      transform: [{ scale: withTiming(1, { duration: sure }) }],
    },
  };
};

const styles = StyleSheet.create({ sonuc: { width: '100%', alignItems: 'center' } });
