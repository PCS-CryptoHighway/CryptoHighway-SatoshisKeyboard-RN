/**
 * `Classic | Satoshi's Keyboard` anahtarı (A-10; iOS `SKKabukAnahtari`).
 * Plan §0.3 h.46: anahtar ÜÇ yerde (Ayarlar › Mode · ilk açılış kartı · iki
 * çekmecenin tepesi) ve TEK bileşen — aynı rol, aynı görünüm, iki gramerde.
 * Tek gerçek `flagsStore.kabuk` (A-3, anahtar `sk_kabuk`); burası onu yazar.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SkYazi } from './SkYazi';
import { OLCU, rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useFlagsStore, type KabukModu } from '../../store/flagsStore';

const KABUKLAR: { mod: KabukModu; anahtar: string; etiket: string }[] = [
  { mod: 'classic', anahtar: 'sk.kabuk.classic', etiket: 'CLASSIC' },
  { mod: 'sk', anahtar: 'sk.kabuk.sk', etiket: "SATOSHI'S KEYBOARD" },
];

type Props = { kapanis?: () => void; baslikGoster?: boolean };

export const SkKabukAnahtari: React.FC<Props> = ({ kapanis, baslikGoster = true }) => {
  const r = rdl();
  const kabuk = useFlagsStore(s => s.kabuk);
  const kabukSec = useFlagsStore(s => s.kabukSec);
  const degistir = (mod: KabukModu) => {
    if (mod === kabuk) return;
    his('light');
    if (!kapanis) {
      kabukSec(mod);
      return;
    }
    // Önce kapan, sonra değiş — `SideMenuView.handleAction` zamanlaması (0,18 sn).
    kapanis();
    setTimeout(() => kabukSec(mod), 180);
  };
  return (
    <View testID="sk-kabuk-anahtari">
      {baslikGoster && (
        <SkYazi rol="etiket" renk={r.soluk} tekSatir style={styles.baslik}>
          {skT('sk.kabuk.baslik', 'MODE')}
        </SkYazi>
      )}
      <View accessibilityRole="radiogroup" accessibilityLabel={skT('sk.kabuk.baslik', 'MODE')} style={[styles.kutu, { borderColor: r.cizgi }]}>
        {KABUKLAR.map(k => {
          const secili = k.mod === kabuk;
          return (
            <Pressable
              key={k.mod}
              testID={`sk-kabuk-${k.mod}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: secili, checked: secili }}
              onPress={() => degistir(k.mod)}
              style={[styles.yaka, secili && { backgroundColor: r.brandCyan }]}
            >
              <SkYazi rol="rozet" renk={secili ? r.vurguUstu : r.soluk} tekSatir>
                {skT(k.anahtar, k.etiket)}
              </SkYazi>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  baslik: { marginBottom: 4 },
  kutu: { flexDirection: 'row', padding: 2, borderWidth: 1, borderRadius: OLCU.dugmeKosesi },
  yaka: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: OLCU.cipKosesi },
});
