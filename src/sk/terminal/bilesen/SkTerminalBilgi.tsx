/**
 * Terminalin ⓘ tetiği (A-9). Kabuk kataloğunda olan kimlik (ör. `craft.mode`)
 * kabuğun KENDİ düğmesiyle çizilir; terminal kataloğundaki (`terminal.*`,
 * `perps.flow`, `token.card`) aynı rol, aynı ölçü (16 daire · soluk %40 ·
 * vurgu %40 · 44 dokunma) ve aynı sheet gövdesiyle (`SkBilgiGovdesi`) açılır.
 * İki katalog A-6'da birleşince bu dosya `SkBilgiDugmesi`ne iner.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { bilgiCizilirMi } from '../../bilgi/SkBilgiKatalog';
import { SkBilgiGovdesi } from '../../bilgi/SkBilgiSayfasi';
import { SkYazi } from '../../kabuk/SkYazi';
import { skT } from '../../kabuk/dil';
import { his } from '../../kabuk/his';
import { useSheetStore } from '../../../store/sheetStore';
import { OLCU, rdl } from '../tema';
import { terminalBilgiSayfasi } from '../bilgi/katalog';

export const SkTerminalBilgi: React.FC<{ kimlik: string }> = ({ kimlik }) => {
  if (bilgiCizilirMi(kimlik)) return <SkBilgiDugmesi kimlik={kimlik} />;
  const sayfa = terminalBilgiSayfasi(kimlik);
  if (!sayfa) return null;
  const r = rdl();
  return (
    <Pressable
      testID={`sk-bilgi-${kimlik}`}
      accessibilityRole="button"
      accessibilityLabel={skT('sk.bilgi.ac', 'What is this?')}
      accessibilityHint={sayfa.baslik}
      hitSlop={(OLCU.hedef - OLCU.bilgiCapi) / 2}
      onPress={() => {
        his('light');
        useSheetStore.getState().open(
          'custom',
          { render: (id: string) => <SkBilgiGovdesi id={id} sayfa={sayfa} canli={[]} /> },
          {
            snapPoints: ['72%'],
            enableDynamicSizing: true,
            allowBackdropClose: true,
            wrapWithBase: false,
            backgroundStyle: { backgroundColor: r.zemin, borderTopLeftRadius: 0, borderTopRightRadius: 0 },
          },
        );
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
