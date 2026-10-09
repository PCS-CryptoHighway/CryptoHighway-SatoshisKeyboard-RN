/**
 * Activity GAME MODULES girişi — iOS 72a330b9 `NewComponents/Activity/GameModulesCard` aynası (Blok 158).
 * Self-gating: hiçbir oyun modülü açık değilken (`arena evi available` değil ya da okunmadı) SIFIR iz;
 * okuma yine tetiklenir (iOS karanlık dalı da `fetchIfStale` çağırır). LFA'dan daha sessiz dil:
 * tek satır + çip (hero yarışı yok). Veri YALNIZ `useArena` (`GET` arena evi). Dokunuş: his light →
 * Games Hub. "DŌJŌ LIVE" iOS'ta verbatim çip (iki dilde aynı).
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import { SkIkon } from '../../../../sk/kabuk/SkIkon';
import { t } from '../../../../sk/ekranlar/ilerleme/dil';
import { HoloCerceve, inter, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { useArena } from '../../../../sk/ekranlar/salon/durum';
import { saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { EKSTRA_SOZ } from '../../../../sk/ekranlar/aktivite/ekstra';
import { horizontalScale, verticalScale } from '../../../../utils/metrics';

const OyunModulleriKarti: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  const ev = useArena(x => x.ev);
  const bayatsaGetir = useArena(x => x.bayatsaGetir);
  useEffect(() => {
    bayatsaGetir();
  }, [bayatsaGetir]);
  if (ev?.available !== true) return null;
  const vurgu = r('vurgu', K.cyan);
  return (
    <View style={s.dis}>
      <HoloCerceve vurgu={vurgu}>
        <Pressable
          testID="activity-oyun-modulleri"
          accessibilityRole="button"
          onPress={() => {
            fx.his('light');
            yolYurut('games', navigation as never);
          }}
          style={({ pressed }) => [
            s.kart,
            { backgroundColor: r('kart', K.h00000044), borderColor: saydam(vurgu, 0.18) },
            pressed && s.basili,
          ]}
        >
          <View style={[s.plaka, { backgroundColor: saydam(vurgu, 0.1), borderColor: saydam(vurgu, 0.3) }]}>
            <SkIkon ad="gamecontroller.fill" boy={14} renk={vurgu} />
          </View>
          <View style={s.govde}>
            <Text style={[mono(12, '900'), s.iz1, { color: vurgu }]}>{t('activity.gameModules')}</Text>
            <Text numberOfLines={1} style={[inter(11, 'medium'), { color: r('solukIkincil', K.white40) }]}>
              {t('activity.gameModules.sub')}
            </Text>
          </View>
          <View style={[s.cip, { backgroundColor: saydam(vurgu, 0.12), borderColor: saydam(vurgu, 0.4) }]}>
            <Text style={[mono(9, '900'), s.iz1, { color: vurgu }]}>{EKSTRA_SOZ.dojoCanli}</Text>
          </View>
        </Pressable>
      </HoloCerceve>
    </View>
  );
};

export default OyunModulleriKarti;

const s = StyleSheet.create({
  dis: { marginHorizontal: horizontalScale(16), marginTop: verticalScale(12), marginBottom: verticalScale(24) },
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: 16,
    borderWidth: 1,
  },
  basili: { transform: [{ scale: 0.97 }] },
  plaka: { width: 36, height: 36, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  govde: { flex: 1, gap: 2 },
  cip: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 0.5 },
  iz1: { letterSpacing: 1 },
});
