/**
 * Activity ORDER PRESENCE — iOS 72a330b9 `NewComponents/Activity/OrderPresenceCard` aynası (Blok 158).
 * Aidiyetin her gün görünürlüğü: kendi Order'ın + Convergence sırası + canlı akış ipucu.
 * Veri YALNIZ `GET /orders/standings` (`useOrderStandings`); `available` değil, Order yok ya da
 * Order sıralamada değil → SIFIR iz (iOS `Color.clear.frame(height: 0)`). Dokunuş → Order Hub.
 * Alt satır ve halk adı tablodan (iOS 163 `orders.presence.*` · `purchase.orders.people.*`); sayı dilin kısa biçimi.
 * Hesap `sk/ekranlar/aktivite/ekstra.ts`; nöbet `tools/nobet/extras_nav.py`.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { fx } from '../../../../sk/fx/fx';
import { yolYurut } from '../../../../sk/kabuk/yol';
import { SkYazi } from '../../../../sk/kabuk/SkYazi';
import { t } from '../../../../sk/ekranlar/ilerleme/dil';
import { IlerlemeIkon } from '../../../../sk/ekranlar/ilerleme/ikon';
import { HoloCerceve, mono } from '../../../../sk/ekranlar/ilerleme/ortak';
import { LoncaIkon } from '../../../../sk/ekranlar/lonca/ikon';
import { aksan } from '../../../../sk/ekranlar/lonca/kimlik';
import { useOrderStandings } from '../../../../sk/ekranlar/lonca/orders/useOrders';
import { saydam } from '../../../../sk/ekranlar/sezon/parcalar';
import { seciliParaDili } from '../../../../sk/para/sanalDolar';
import { akisGlifi, orderAltSatiri, orderHalki, orderKapisi } from '../../../../sk/ekranlar/aktivite/ekstra';
import { horizontalScale, verticalScale } from '../../../../utils/metrics';

const OrderVarligiKarti: React.FC = () => {
  const r = useRenk();
  const navigation = useNavigation();
  const { data } = useOrderStandings();
  const kapi = orderKapisi(data);
  if (!kapi) return null;
  const vurgu = r('vurgu', K.cyan);
  const acc = aksan(kapi.me.order, vurgu);
  const ipucu = kapi.feed[0];
  return (
    <View style={s.dis}>
      <HoloCerceve vurgu={vurgu}>
        <Pressable
          testID="activity-order-varligi"
          accessibilityRole="button"
          onPress={() => {
            fx.his('light');
            fx.eylem('select');
            yolYurut('orders', navigation as never);
          }}
          style={({ pressed }) => [
            s.kart,
            { backgroundColor: r('kart', K.h00000044), borderColor: saydam(acc, 0.3) },
            pressed && s.basili,
          ]}
        >
          <View style={[s.daire, { backgroundColor: saydam(acc, 0.16) }]}>
            <LoncaIkon ad="flame.fill" boy={16} renk={acc} />
          </View>
          <View style={s.govde}>
            <SkYazi rol="bolum" renk={acc} numberOfLines={1}>
              {t('orders.youAre', orderHalki(kapi.me.order))}
            </SkYazi>
            <Text style={[mono(9, '700'), { color: r('solukIkincil', K.white40) }]}>{orderAltSatiri(kapi, seciliParaDili())}</Text>
            {ipucu ? (
              <View style={s.ipucu}>
                <LoncaIkon ad={akisGlifi(ipucu.kind)} boy={8} renk={saydam(acc, 0.75)} />
                <Text numberOfLines={1} style={[mono(8, '500'), s.esnek, { color: saydam(acc, 0.75) }]}>
                  {`${ipucu.username} · ${ipucu.label}`}
                </Text>
              </View>
            ) : null}
          </View>
          <IlerlemeIkon ad="chevron.right" boy={12} renk={saydam(acc, 0.6)} />
        </Pressable>
      </HoloCerceve>
    </View>
  );
};

export default OrderVarligiKarti;

const s = StyleSheet.create({
  dis: { marginHorizontal: horizontalScale(16), marginTop: verticalScale(12) },
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(12),
    borderRadius: 12,
    borderWidth: 1,
  },
  basili: { transform: [{ scale: 0.97 }] },
  daire: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  govde: { flex: 1, gap: 2 },
  ipucu: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  esnek: { flexShrink: 1 },
});
