/**
 * ⓘ tetiği (A-10; iOS `SKBilgiDugmesi`). TEK yerdedir: 61 çip ve gelecek
 * kartların hiçbiri kendi ⓘ'sini çizmez. Rol tablosu §0.3: 16 px daire ·
 * soluk çerçeve %40 · vurgu %40 · 10 px · aralık 0. Glif 16, dokunma alanı 44.
 * Katalogda sayfası olmayan kimlik ÇİZİLMEZ.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from '../kabuk/SkYazi';
import { OLCU, rdl } from '../kabuk/tema';
import { skT } from '../kabuk/dil';
import { his } from '../kabuk/his';
import { bilgiCizilirMi, SkBilgiKatalog } from './SkBilgiKatalog';
import { bilgiSayfasiAc, type SkCanliDeger } from './SkBilgiSayfasi';

type Props = { kimlik: string; canli?: SkCanliDeger[] };

export const SkBilgiDugmesi: React.FC<Props> = ({ kimlik, canli = [] }) => {
  if (!bilgiCizilirMi(kimlik)) return null;
  const r = rdl();
  return (
    <Pressable
      testID={`sk-bilgi-${kimlik}`}
      accessibilityRole="button"
      accessibilityLabel={skT('sk.bilgi.ac', 'What is this?')}
      accessibilityHint={SkBilgiKatalog.sayfa(kimlik)?.baslik ?? ''}
      hitSlop={(OLCU.hedef - OLCU.bilgiCapi) / 2}
      onPress={() => {
        his('light');
        bilgiSayfasiAc({ kimlik, canli });
      }}
      style={styles.hedef}
    >
      <View style={[styles.daire, { borderColor: r.bilgiCerceve }]}>
        <SkYazi rol="bilgi" renk={r.bilgi} tekSatir>
          i
        </SkYazi>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  hedef: { width: OLCU.bilgiCapi, height: OLCU.bilgiCapi, alignItems: 'center', justifyContent: 'center' },
  daire: {
    width: OLCU.bilgiCapi,
    height: OLCU.bilgiCapi,
    borderRadius: OLCU.bilgiCapi / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
