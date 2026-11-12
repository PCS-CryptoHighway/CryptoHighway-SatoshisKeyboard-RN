/**
 * Koç katmanı — motoru ekrana bağlar (X114-D4-3).
 *
 * · Saniyelik tık: store'u ABONELİKSİZ okur (`getState`), kök yeniden çizilmez.
 * · Pencereler: `useLFAStore.subscribe` ile `canUltimate` / `canOmegatsu` geçişleri anında
 *   (iOS `.onChange`). ULTI isimlendirme kapsülü sayacı (İ-06) D4-7'de gelir; o güne dek kapsül
 *   yok → koç ilk açılıştan konuşur (`KOC.ultiIpucuSiniri` kadar sayılmış kabul edilir).
 * · Dokunuş: yüzey ve TAP hapı `kocDokunus()` çağırır; sayaç motorda düz alan (sıcak yol).
 * · Sensei: kuşanılan hat `useSecimler.yururluk` (iOS `identityAmbienceLine`), son zincir günü
 *   `lfaLastChainStreak` (açılışta bir kez okunur), önceki zirve iOS `lfaPeakCombo` (D4-6: yazarı bu
 *   katman — çıkışta, rekor geçildiyse; `kaplama/zirve.ts`).
 * · Zirveyi aşma töreni (D4-6, iOS `fireSurpassRitual`): rekor ≥ 100 ilk geçildiğinde, koç boşsa, eşik anı.
 * · Konum: `kocUstPay` (X107) — ustanın koni sonu (`usta/olcu › koniSonuY`, fazın ölçeğiyle) + 4,
 *   en çok sayı bloğunun tepesi − 28. Oyun alanının tepesi kök koordinatında 0 (koç katmanı kökün
 *   tepesinde). Faz değişince satır yerine panel yayıyla kayar (iOS `.animation(honest(panel))`).
 */
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLFAStore, selectCombo } from '../../../../store/LFA/LFAStore';
import { useSecimler } from '../../../ekranlar/salon/secimler';
import { HAT_DOKTRINI, HAT_UNVANI } from '../../../ekranlar/salon/kimlik';
import { SON_SERI_ANAHTARI } from '../../../ekranlar/gunlukDonus/hatirlatici';
import { KOC } from './havuz';
import { ZIRVE_ANAHTARI, ZIRVE_TUTUS_SN, zirveAc, zirveAdim, zirveCumlesi, zirveKaydet, zirveYazilacak, type ZirveDurumu } from '../kaplama/zirve';
import { sayiMetni } from '../../../sayi/sayi';
import { seciliParaDili } from '../../../para/sanalDolar';
import { KocMotoru, gercekKocOrtami, type KocAni, type KocOrtami } from './motor';
import { KocSatiri } from './KocSatiri';
import { kocUstPay } from './kocPayi';
import { selectLfaFazi, useOyunYerlesimi, ustaUstY } from '../yerlesim';
import { FAZ_OLCEGI, koniSonuY } from '../usta/olcu';
import { PANEL_YAYI, durust, useHareketKapisi } from '../hareket';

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
  // D4-6 zirve hafızası (iOS Sensei Memory): rekor açılışta bir kez okunur, oturum boyu sabit.
  const zirve = useRef<ZirveDurumu | null>(null);

  useEffect(() => {
    aktifMotor = motor;
    let canli = true;
    AsyncStorage.getItem(SON_SERI_ANAHTARI)
      .then(v => {
        const n = Number.parseInt(v ?? '', 10);
        if (canli && Number.isFinite(n) && n > 0) sonSeriGun.current = n;
      })
      .catch(() => {});
    AsyncStorage.getItem(ZIRVE_ANAHTARI)
      .then(v => {
        const n = Number.parseInt(v ?? '', 10);
        if (canli) {
          zirve.current = zirveAc(Number.isFinite(n) && n > 0 ? n : 0, selectCombo(useLFAStore.getState()));
          zirveKaydet(zirve.current); // Blok 568: Omegatsu sonucu rekoru zincir anında mühürler (iOS `globalPeakWatch` flush)
        }
      })
      .catch(() => {});

    const an = (): KocAni => {
      const hat = useSecimler.getState().yururluk;
      return {
        kombo: selectCombo(useLFAStore.getState()),
        sensei: hat
          ? { unvan: HAT_UNVANI[hat], doktrin: HAT_DOKTRINI[hat], sonSeriGun: sonSeriGun.current, oncekiZirve: zirve.current?.hatirlanan ?? 0 }
          : null,
      };
    };
    // Karşılama tıktan ÖNCE zamanlanır: ikisi 1. saniyede çakışınca davet konuşur (iOS niyeti).
    motor.basla();
    const tik = setInterval(() => motor.tik(an()), KOC.tickSn * 1000);
    const birak = useLFAStore.subscribe((s, once) => {
      if (s.canUltimate !== once.canUltimate) motor.ultiDegisti(s.canUltimate, KOC.ultiIpucuSiniri);
      if (s.canOmegatsu !== once.canOmegatsu) motor.omegDegisti(once.canOmegatsu, s.canOmegatsu);
      // D4-6 zirveyi aşma töreni (iOS `fireSurpassRitual`): yalnız kombo değişiminde, bir kez.
      const d = zirve.current;
      if (d && s.rawCombo !== once.rawCombo) {
        const kombo = selectCombo(s);
        if (zirveAdim(d, kombo, motor.gorunur)) {
          const hat = useSecimler.getState().yururluk;
          const sayi = (n: number) => sayiMetni(n, seciliParaDili(), { min: 0, max: 0 });
          motor.goster(zirveCumlesi(sayi(kombo), sayi(d.hatirlanan), hat ? HAT_UNVANI[hat] : null), 'hard', ZIRVE_TUTUS_SN, true);
        }
      }
    });
    return () => {
      canli = false;
      clearInterval(tik);
      birak();
      motor.bitir();
      if (aktifMotor === motor) aktifMotor = null;
      // Rekor yalnız çıkışta ve geçildiyse yazılır (iOS `onDisappear`; dokunuş başına disk yazımı yok).
      const yaz = zirve.current ? zirveYazilacak(zirve.current) : null;
      if (yaz !== null) AsyncStorage.setItem(ZIRVE_ANAHTARI, String(yaz)).catch(() => {});
    };
  }, [motor]);

  const faz = useLFAStore(selectLfaFazi);
  const oda = useOyunYerlesimi(s => s.oda);
  const komboUstY = useOyunYerlesimi(s => s.komboUstY);
  const ustY = ustaUstY(useOyunYerlesimi(s => s.lentoAltY));
  const pay = kocUstPay({
    koniSonuY: oda ? koniSonuY(ustY, oda, FAZ_OLCEGI[faz]) : undefined,
    oyunUstY: oda ? 0 : undefined,
    komboUstY: komboUstY ?? undefined,
  });
  const { az, hareket } = useHareketKapisi();
  const y = useRef(new Animated.Value(pay)).current;
  useEffect(() => {
    const a = durust(y, pay, { az, hareket }, () => Animated.spring(y, { toValue: pay, ...PANEL_YAYI, useNativeDriver: true }));
    a?.start();
    return () => a?.stop();
  }, [pay, az, hareket, y]);

  return (
    <Animated.View testID="lfa-koc" pointerEvents="none" style={[styles.katman, { transform: [{ translateY: y }] }]}>
      <KocSatiri motor={motor} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  katman: { position: 'absolute', top: 0, left: 0, right: 0 },
});
