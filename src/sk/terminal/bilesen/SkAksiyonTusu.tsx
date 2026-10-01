/**
 * Aksiyon tuşu (A-9; iOS `SKAksiyonTusu`) — LONG · SHORT · CLOSE · UPDATE ORDERS.
 *
 * BASIŞ = AKSİYON (M1-D §2.6, prototip `pointerdown`): eylem parmak değdiği
 * an (`onPressIn`) koşar; bırakış (`onPress`) aynı basışı İKİNCİ KEZ
 * ateşlemez (iOS `SKBasisMandali`). Erişilebilirlik etkinleştirmesi (TalkBack
 * çift dokunuş `onPressIn` göndermez) `onPress` yolundan bir kez çalışır.
 *
 * Biçim: `tus` — girdi zemini, 2 pt renkli çerçeve, köşe 8, altında KATI
 * gölge (düz ofset dikdörtgen, iOS `rdlTusGolgesi`; bulanık gölge değil) ·
 * `birincil` — vurgu zemini, düğme rolü, köşe 6. Kapalıyken %40 opak ve
 * basılamaz; `secili` kapalıyken de görünür (SK·AI'ın kurduğu CLOSE).
 */
import React, { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { his } from '../../kabuk/his';
import { rdl } from '../tema';
import { Yazi, withAlpha } from './temel';

type Props = {
  etiket: string;
  /** Etiketin solundaki ok ("↑" · "↓"); iOS SF Symbol'ün metin karşılığı. */
  ok?: string;
  renk?: string;
  bicim?: { tur: 'tus'; golge: number } | { tur: 'birincil' };
  asgariYukseklik?: number;
  /** `true`: satırı doldurur (LONG/SHORT); `false`: metni kadar (CLOSE). */
  esnek?: boolean;
  acik?: boolean;
  secili?: boolean;
  basildi: () => void;
  testID?: string;
};

export const SkAksiyonTusu: React.FC<Props> = ({
  etiket,
  ok,
  renk,
  bicim = { tur: 'tus', golge: 6 },
  asgariYukseklik = 44,
  esnek = true,
  acik = true,
  secili = false,
  basildi,
  testID,
}) => {
  const r = rdl();
  const yandi = useRef(false);
  const renk_ = renk ?? r.vurgu;
  const etkin = acik || secili;

  const ates = () => {
    his('medium');
    basildi();
  };

  if (bicim.tur === 'birincil') {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: !etkin }}
        disabled={!etkin}
        onPressIn={() => {
          yandi.current = true;
          ates();
        }}
        onPress={() => {
          if (yandi.current) yandi.current = false;
          else ates();
        }}
        style={[styles.birincil, { backgroundColor: r.vurgu, minHeight: asgariYukseklik }, !etkin && styles.sonuk]}
      >
        <Yazi rol="dugme" renk={r.vurguUstu} tekSatir>
          {etiket}
        </Yazi>
      </Pressable>
    );
  }

  return (
    <View style={[esnek ? styles.esnek : null, { paddingBottom: bicim.golge }, !etkin && styles.sonuk]}>
      <View style={[StyleSheet.absoluteFill, styles.golge, { top: bicim.golge, backgroundColor: r.tusGolgesi }]} />
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: !etkin, selected: secili }}
        disabled={!etkin}
        onPressIn={() => {
          yandi.current = true;
          ates();
        }}
        onPress={() => {
          if (yandi.current) yandi.current = false;
          else ates();
        }}
        style={({ pressed }) => [
          styles.tus,
          {
            minHeight: asgariYukseklik,
            borderColor: renk_,
            backgroundColor: secili ? withAlpha(r.vurgu, 0.15) : r.girdi,
            transform: [{ translateY: pressed ? bicim.golge / 2 : 0 }],
          },
        ]}
      >
        <View style={styles.icerik}>
          {ok ? (
            <Yazi rol="dugme" renk={renk_}>
              {ok}
            </Yazi>
          ) : null}
          <Yazi rol="tus" renk={renk_} tekSatir>
            {etiket}
          </Yazi>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  /** Kapalı tuş %40 (iOS `.opacity(acik || secili ? 1 : 0.4)`). */
  sonuk: { opacity: 0.4 },
  golge: { borderRadius: 8 },
  tus: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  icerik: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  birincil: { borderRadius: 6, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
});
