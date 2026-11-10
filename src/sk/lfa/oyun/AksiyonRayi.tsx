/**
 * Aksiyon rayı (X114-D4-1; iOS `LFAPlayView.actionButtons` L1488–1535).
 *
 * ULTI · TAP · ONE/OMEG. Davranış iOS ile aynı:
 *   ULTI      → `sendUltimate()`, yalnız `canUltimate` penceresinde açık (iOS `.disabled(!canUltimate)`).
 *   TAP       → `sendNormal()` (yüzeyle aynı eylem; iOS TAP hapı yalnız orta titreşim).
 *   ONE/OMEG  → `canOmegatsu` ise Omegatsu, değilse Onegetsu; Omegatsu fazı sürerken kapalı.
 * Alt etiketler iOS anahtarlarıyla (`lfa.action.*.sub`, `etiket.*`); tabloya D4-2 girer, o güne
 * dek `skT` iOS'un EN baytını yedek olarak basar (yeni TR uydurulmaz). ONE/OMEG adları iOS'ta da
 * sabit İngilizce.
 *
 * ALT PAY (X97 #1 eşi): SK kabuğunda `altPay` = kapsülün örttüğü yükseklik (iOS
 * `SKAltNavigator.ortuPayi` = normalize(yükseklik + altPay + insetUst); RN `SkKabuk` aynı formül).
 * Kabuk dışında iOS gibi 40. Ray yüzeyden SONRA çizilir: Android dokunuşu en üstteki kardeşe verir,
 * ray hapları yüzeyin altında kalmaz (X94b ölçümü).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import { LFA_SABITLERI } from '../../../store/LFA/lfaSabitleri';
import { ONEGETSU_P1X_BEDELI } from '../../../components/LFA/LfaSoketKoprusu';
import { useTema } from '../../tema';
import { SkYazi } from '../../kabuk/SkYazi';
import { skT, skDil } from '../../kabuk/dil';
import { fx } from '../../fx/fx';
import { kisa, seciliParaDili } from '../../para/sanalDolar';
import { sayiMetni } from '../../sayi/sayi';
// `%@` / `%N$@` tek biçimleyiciden (konumlu biçim yasası, `sayi/__tests__/konumluBicim`).
import { bicimle } from '../../terminal/dil';

export const KABUK_DISI_ALT_PAY = 40;
const P1X_DOLAR = 100;

/** iOS `P1XSymbol.kisaBedel`: bedel yukarı yuvarlanır (küçük görünmez) — `kisa(-x)` aynası. */
export const kisaBedel = (p1x: number): string => kisa(-p1x / P1X_DOLAR, seciliParaDili()).replace(/^-/, '');


export const AksiyonRayi: React.FC<{ altPay?: number }> = ({ altPay }) => {
  const t = useTema();
  const r = t.renk;
  const canUltimate = useLFAStore(s => s.canUltimate);
  const canOmegatsu = useLFAStore(s => s.canOmegatsu);
  const omegatsuSuruyor = useLFAStore(s => s.isOmegatsuActive);

  const ulti = () => {
    fx.his('heavy');
    useLFAStore.getState().sendUltimate();
  };
  const tap = () => {
    fx.his('medium');
    useLFAStore.getState().sendNormal();
  };
  const sag = () => {
    if (useLFAStore.getState().isOmegatsuActive) return;
    if (useLFAStore.getState().canOmegatsu) {
      fx.his('success');
      useLFAStore.getState().sendOmegatsu();
    } else {
      fx.his('heavy');
      useLFAStore.getState().sendOnegetsu();
    }
  };

  const saniye = sayiMetni(LFA_SABITLERI.OMEGATSU_PHASE_MS / 1000, seciliParaDili(), { min: 1, max: 1 });
  const sagAlt = canOmegatsu
    ? bicimle(skT('lfa.action.omeg.sub', skDil() === 'tr' ? 'BOSS · %@ sn' : 'BOSS · %@s'), saniye)
    : bicimle(skT('lfa.action.one.sub', '%@'), kisaBedel(ONEGETSU_P1X_BEDELI));

  return (
    <View testID="lfa-oyun-ray" style={[styles.ray, { paddingBottom: altPay ?? KABUK_DISI_ALT_PAY }]}>
      <Hap
        testID="lfa-oyun-ulti"
        ad={skT('etiket.ulti', 'ULTI')}
        alt={skT('lfa.action.ulti.sub', 'BURN COMBO')}
        renk={r.amber ?? r.vurgu}
        acik={canUltimate}
        onPress={ulti}
      />
      <Hap
        testID="lfa-oyun-tap"
        ad={skT('etiket.tap', 'TAP')}
        alt={skT('lfa.action.tap.sub', 'ATTACK')}
        renk={r.vurgu}
        acik
        onPress={tap}
      />
      <Hap
        testID="lfa-oyun-sag"
        ad={canOmegatsu ? 'OMEG' : 'ONE'}
        alt={sagAlt}
        renk={r.menekse ?? r.vurgu}
        acik={!omegatsuSuruyor}
        onPress={sag}
      />
    </View>
  );
};

const Hap: React.FC<{ testID: string; ad: string; alt: string; renk: string; acik: boolean; onPress: () => void }> = ({
  testID, ad, alt, renk, acik, onPress,
}) => {
  const t = useTema();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !acik }}
      disabled={!acik}
      onPress={onPress}
      style={[styles.hap, { borderColor: renk, opacity: acik ? 1 : 0.4, backgroundColor: t.renk.kart }]}
    >
      <SkYazi rol="kartBasligi" renk={renk} tekSatir>{ad}</SkYazi>
      <SkYazi rol="etiket" renk={t.renk.soluk} tekSatir>{alt}</SkYazi>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  ray: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, zIndex: 1 },
  hap: { flex: 1, minHeight: 56, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
