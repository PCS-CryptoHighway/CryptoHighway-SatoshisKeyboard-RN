/**
 * Koç katmanı — motoru ekrana bağlar (X114-D4-3).
 *
 * · Saniyelik tık: store'u ABONELİKSİZ okur (`getState`), kök yeniden çizilmez.
 * · Pencereler: `useLFAStore.subscribe` ile `canUltimate` / `canOmegatsu` geçişleri anında
 *   (iOS `.onChange`). ULTI isimlendirme kapsülü sayacı (İ-06) D4-7'de gelir; o güne dek kapsül
 *   yok → koç ilk açılıştan konuşur (`KOC.ultiIpucuSiniri` kadar sayılmış kabul edilir).
 * · Dokunuş: yüzey ve TAP hapı `kocDokunus()` çağırır; sayaç motorda düz alan (sıcak yol).
 * · Sensei: kuşanılan hat `useSecimler.yururluk` (iOS `identityAmbienceLine`), son zincir günü
 *   `lfaLastChainStreak` (açılışta bir kez okunur), önceki zirve iOS `lfaPeakCombo` — RN'de yazarı
 *   yok (D4-6), 0.
 * · Konum: `kocUstPay` (X107); usta (D4-4) gelene dek 20.
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLFAStore, selectCombo } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_DOKTRINI, HAT_UNVANI } from '../../../ekranlar/salon/kimlik';
import { SON_SERI_ANAHTARI } from '../../../ekranlar/gunlukDonus/hatirlatici';
import { KOC } from './havuz';
import { KocMotoru, gercekKocOrtami, type KocAni, type KocOrtami } from './motor';
import { KocSatiri } from './KocSatiri';
import { kocUstPay } from './kocPayi';

let aktifMotor: KocMotoru | null = null;

/** Dokunma yüzeyi ve TAP hapı her dokunuşta çağırır (iOS `triggerPump`). Ekran yoksa iş yok. */
export const kocDokunus = () => {
  aktifMotor?.dokunus(selectCombo(useLFAStore.getState()));
};

export const KocKatmani: React.FC<{ ortam?: KocOrtami }> = ({ ortam = gercekKocOrtami }) => {
  const motorRef = useRef<KocMotoru | null>(null);
  if (!motorRef.current) motorRef.current = new KocMotoru(ortam);
  const motor = motorRef.current;
  const sonSeriGun = useRef(0);

  useEffect(() => {
    aktifMotor = motor;
    let canli = true;
    AsyncStorage.getItem(SON_SERI_ANAHTARI)
      .then(v => {
        const n = Number.parseInt(v ?? '', 10);
        if (canli && Number.isFinite(n) && n > 0) sonSeriGun.current = n;
      })
      .catch(() => {});

    const an = (): KocAni => {
      const hat = useSecimler.getState().yururluk;
      return {
        kombo: selectCombo(useLFAStore.getState()),
        sensei: hat
          ? { unvan: HAT_UNVANI[hat], doktrin: HAT_DOKTRINI[hat], sonSeriGun: sonSeriGun.current, oncekiZirve: 0 }
          : null,
      };
    };
    // Karşılama tıktan ÖNCE zamanlanır: ikisi 1. saniyede çakışınca davet konuşur (iOS niyeti).
    motor.basla();
    const tik = setInterval(() => motor.tik(an()), KOC.tickSn * 1000);
    const birak = useLFAStore.subscribe((s, once) => {
      if (s.canUltimate !== once.canUltimate) motor.ultiDegisti(s.canUltimate, KOC.ultiIpucuSiniri);
      if (s.canOmegatsu !== once.canOmegatsu) motor.omegDegisti(once.canOmegatsu, s.canOmegatsu);
    });
    return () => {
      canli = false;
      clearInterval(tik);
      birak();
      motor.bitir();
      if (aktifMotor === motor) aktifMotor = null;
    };
  }, [motor]);

  return (
    <View testID="lfa-koc" pointerEvents="none" style={[styles.katman, { paddingTop: kocUstPay({}) }]}>
      <KocSatiri motor={motor} />
    </View>
  );
};

const styles = StyleSheet.create({
  katman: { position: 'absolute', top: 0, left: 0, right: 0 },
});
