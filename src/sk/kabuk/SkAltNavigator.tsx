/**
 * Alt navigatör (A-10; iOS `SKAltNavigator`): beş dünyalı cam kapsül;
 * kaydırınca Instagram gibi KÜÇÜLÜR, kaybolmaz (Reader 2026-09-25, ölçüldü:
 * 373 → 313 pt = ×0,84, çapa merkez, beş ikon kalır).
 *
 * Geometri native iOS 26 kapsülünden (karne, iPhone 18 Pro): yükseklik 61 ·
 * yanlardan 22 · alt kenardan 22. Seçili tuş: tint + %13 zemin. Yazı satır
 * metni rolü (dünya adları büyütülmez, çevrilmez); ikon 20.
 *
 * ═══ TUŞ DAVRANIŞI (iOS nöbet Y3/Y4) ═══
 * Başka dünya → geçiş; haptik iOS `SKKokKabuk.secim` gibi YÖN-ÖLÇEKLİ: sırada
 * ileri (içeri) `medium`, geri (dışarı) `light`. Kendi tuşu: itilmiş ekran varsa köke;
 * yoksa `durum.kendiTusu` (çift dokunuş → tepeye · kaydırılmışsa tepeye ·
 * Pro'da coin döngüsü · ötekilerde fren + tepeye çık + yenile). Yenileme
 * haptiği iOS `tepeYenile` `hapticFeedback()` = `light`; coin döngüsü iOS
 * `CryptoView` `playEnhanced(ActionSound.tab)` + `.selectionChanged`.
 * ⚠ HİÇBİR TUŞ ÇEKMECEYİ AÇMAZ (Reader 2026-09-23): bu dosyada `cekmeceAc` YOK.
 *
 * RN'de kapsül tab navigatörünün `tabBar` prop'udur: itilen ekranlarda da
 * durur (iOS `SKAltKapsul` itilen ekranlara da takılır).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SkYazi } from './SkYazi';
import { SkIkon } from './SkIkon';
import { SkCamBulaniklik, camHedefi } from './SkCam';
import { OLCU, rdl, type Rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { fx } from '../fx/fx';
import { useSkDurum } from './durum';
import { SkKaydirma, KUCUK_ORAN } from './kaydirma';
import { useUstBarTazele } from './ustBarOzeti';
import { SK_DUNYALAR, dunyaEtiketi, sekmeDilAnahtari, type SkDunyaAdi, type SkMod } from './sozlesme';

export const KAPSUL = { yukseklik: 61, altKenar: 22, yanKenar: 22, insetUst: 8, insetAlt: -12 } as const;
export const dunyaRotasi = (d: SkDunyaAdi) => `sk-${d}`;

/**
 * Kapsülün örttüğü yükseklik (iOS `SKAltNavigator.ortuPayi`): alt pay + kapsül + üst nefes.
 * Blok 567 · tek kaynak: kök içeriği kapsülün ARKASINA kadar uzanır ve bu payı kaydırma
 * içeriğinde BİR KEZ verir; itilen ekranlarda payı yığın verir (`SkNavigator`).
 */
export const kapsulOrtuPayi = (altGuvenliAlan: number) =>
  Math.max(altGuvenliAlan + KAPSUL.insetAlt, KAPSUL.insetUst) + KAPSUL.yukseklik + KAPSUL.insetUst;
export const useKapsulOrtuPayi = () => kapsulOrtuPayi(useSafeAreaInsets().bottom);

/** iOS `SKKokKabuk.tabRengi` — Classic `currentTabTint`in üç dalı, SK rolleriyle. */
export const tabRengi = (d: SkDunyaAdi, proCoin: string, r: Rdl): string => {
  switch (d) {
    case 'pro':
      return proCoin === 'BTC' ? r.coinBTC : proCoin === 'ETH' ? r.coinETH : proCoin === 'SOL' ? r.coinSOL : r.vurgu;
    case 'terminal':
      return r.veri; // RN'de alış/satış modu yok (A-9): alış dalı
    case 'train':
      return r.amber;
    case 'keyboard':
      return r.menekse; // kuşanılan doktrin RN'de yok (M2): varsayılan
    case 'signal':
      return r.vurgu;
  }
};

const ikonAdi = (ikon: string | { fun: string; ranked: string }, mod: SkMod) =>
  typeof ikon === 'string' ? ikon : ikon[mod];

export const SkAltNavigator: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const r = rdl();
  const insets = useSafeAreaInsets();
  const dunya = useSkDurum(s => s.dunya);
  const mod = useSkDurum(s => s.mod);
  const proCoin = useSkDurum(s => s.proCoin);
  const dunyaSec = useSkDurum(s => s.dunyaSec);
  const kendiTusu = useSkDurum(s => s.kendiTusu);
  const tazele = useUstBarTazele();
  const tint = tabRengi(dunya, proCoin, r);

  const olcek = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - (1 - KUCUK_ORAN) * SkKaydirma.kucul.value }],
  }));

  const sec = (d: SkDunyaAdi) => {
    const rota = state.routes.find(x => x.name === dunyaRotasi(d));
    if (!rota) return;
    if (d !== dunya) {
      const sira = (x: SkDunyaAdi) => SK_DUNYALAR.findIndex(y => y.ad === x);
      his(sira(d) > sira(dunya) ? 'medium' : 'light');
      dunyaSec(d);
      SkKaydirma.sifirla();
      SkKaydirma.tepeye(d);
      navigation.navigate(rota.name);
      return;
    }
    // Birinci kademe: dünyada itilmiş ekran varsa köke dön.
    const derinlik = (rota.state?.index ?? 0) > 0;
    if (derinlik) {
      navigation.navigate(rota.name, { screen: 'SkKok' } as never);
      return;
    }
    SkKaydirma.sifirla();
    const tepede = SkKaydirma.ofset(d) <= 24;
    const kademe = kendiTusu(d, tepede);
    if (kademe === 'tepeye' || kademe === 'yenile') SkKaydirma.tepeye(d);
    if (kademe === 'yenile') {
      his();
      tazele();
    }
    if (kademe === 'coin') fx.eylem('tab', 'secim');
  };

  const alt = Math.max(insets.bottom + KAPSUL.insetAlt, KAPSUL.insetUst);
  return (
    <View pointerEvents="box-none" style={[styles.yuva, { paddingBottom: alt, paddingTop: KAPSUL.insetUst }]}>
      <Animated.View
        testID="sk-alt-navigator"
        accessibilityRole="tablist"
        accessibilityLabel={skT('sk.sekme.navigator', 'Main navigator')}
        style={[styles.kapsul, { marginHorizontal: KAPSUL.yanKenar, borderColor: r.cizgi }, olcek]}
      >
        {/* Blok 577: dünyanın sahnesini (kök + itilen ekranlar) hedefler; sahne kapsülün arkasına uzanır (567). */}
        <SkCamBulaniklik hedef={camHedefi.sahne(dunya)} miktar={20} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: r.cam }]} />
        {SK_DUNYALAR.map(d => {
          const secili = d.ad === dunya;
          const ad = dunyaEtiketi(d.ad, mod);
          return (
            <Pressable
              key={d.ad}
              testID={`sk-sekme-${d.ad}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: secili }}
              accessibilityLabel={skT(sekmeDilAnahtari(d.ad, mod), ad)}
              onPress={() => sec(d.ad)}
              style={[styles.tus, secili && { backgroundColor: r.tint13(tint) }]}
            >
              <View style={styles.ikon}>
                <SkIkon ad={ikonAdi(d.ikon, mod)} boy={20} renk={secili ? tint : r.soluk} />
              </View>
              <SkYazi rol="satirMetni" renk={secili ? tint : r.soluk} tekSatir>
                {skT(sekmeDilAnahtari(d.ad, mod), ad)}
              </SkYazi>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  yuva: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  kapsul: {
    height: KAPSUL.yukseklik,
    borderRadius: KAPSUL.yukseklik / 2,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tus: { flex: 1, minHeight: OLCU.hedef, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, gap: 4, borderRadius: 30 },
  ikon: { height: 22, alignItems: 'center', justifyContent: 'center' },
});
