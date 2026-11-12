/**
 * Lento şeridi — «LFA Core · İlk disiplin. Yine sor.» (Blok 563; iOS `LFAPlayView` L675–684
 * `LFAModeStickyHeader(currentMode: .core, chrome: .lintel)` + 📖 el kitabı kapısı).
 *
 * · Kart: ilerleme dilimindeki `LfaModKarti` (iOS `LFAPairSelectCard`, ikinci kopya yazılmaz),
 *   `lento` kabuğuyla; lento çizgisi kuşanılan aksanın %18'i. Dokun → mod seçimi (iOS sheet).
 * · Sağda 📖 (iOS `RDLInfoButton(systemName: "text.book.closed")`: 44 kutu, 14 pt ince, soluk) →
 *   LFA el kitabı (`rehber/LfaRehberi`, iOS `LFATutorialView`) tam sayfa.
 * · Ölçü (iOS X60-E C16): şeridin alt kenarı `yerlesim.lentoAltY` olarak yazılır; usta bu çizginin
 *   12 pt altından asılır, koç satırı ustanın koni sonundan hesaplanır.
 */
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTema, renkDizesi } from '../../tema';
import { his } from '../../kabuk/his';
import { LfaModKarti } from '../../ekranlar/ilerleme/LfaModSecici';
import { LfaRehberi } from '../../ekranlar/rehber/LfaRehberi';
import { useGiyilenAksan } from './aksan';
import { oyunT } from './dil';
import { useOyunYerlesimi } from './yerlesim';

/** iOS lento çizgisi: `wornAccent.opacity(0.18)`. */
export const LENTO_CIZGI_ALFA = 0.18;

const aksanAlfa = (renk: string, a: number): string => {
  const h = renk.replace('#', '').slice(0, 6);
  return /^[0-9A-Fa-f]{6}$/.test(h) ? renkDizesi(h.toUpperCase(), a) : renk;
};

/** SF `text.book.closed` — ince kontur (iOS `.light`), 24 ızgara. */
const KitapIkon: React.FC<{ renk: string; boy: number }> = ({ renk, boy }) => (
  <Svg width={boy} height={boy} viewBox="0 0 24 24" testID="lfa-oyun-el-kitabi-ikon">
    <Path
      d="M6.5 3h11a1 1 0 0 1 1 1v14.5H7a1.5 1.5 0 0 0 0 3h11.5M5.5 19.8V4.5A1.5 1.5 0 0 1 7 3M9 7.5h6.5M9 10.5h6.5"
      fill="none"
      stroke={renk}
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const LentoSeridi: React.FC = () => {
  const t = useTema();
  const aksan = useGiyilenAksan();
  const [kitap, setKitap] = useState(false);
  return (
    <View
      testID="lfa-oyun-lento"
      onLayout={e => {
        const { y, height } = e.nativeEvent.layout;
        useOyunYerlesimi.getState().lentoOlc(y + height);
      }}
    >
      <LfaModKarti
        simdiki="core"
        kabuk={{ tur: 'lento', cizgi: aksanAlfa(aksan, LENTO_CIZGI_ALFA) }}
        sag={
          <Pressable
            testID="lfa-oyun-el-kitabi"
            accessibilityRole="button"
            accessibilityLabel={oyunT('lfa.manual.a11y')}
            onPress={() => {
              his();
              setKitap(true);
            }}
            style={styles.kitap}
          >
            <KitapIkon renk={t.renk.soluk} boy={16} />
          </Pressable>
        }
      />
      <Modal visible={kitap} animationType="slide" onRequestClose={() => setKitap(false)}>
        {kitap ? <LfaRehberi kapat={() => setKitap(false)} /> : null}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  kitap: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginVertical: -6, marginRight: -4 },
});
