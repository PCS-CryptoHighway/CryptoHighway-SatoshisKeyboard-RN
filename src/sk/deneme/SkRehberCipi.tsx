/**
 * Üst çubuğun rehber çipi (Blok 268 · T4; web `AppBar` "one chip, always in the same place").
 * Sunucu denemesi canlı / bitiyor / replay iken `TRIAL m:ss · <ad>` (son 30 sn `TRIAL ENDS`);
 * aksi hâlde GUIDE — bugünkü hâl aynen. Ad KADEME adı (web `tierName` · iOS `kademeAdi`), sunucu klavye adı değil.
 * Saniye sayacı yalnız çip canlıyken döner; kalan oyun saatiyle (`serverNow` farkı) sayılır.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SkYazi } from '../kabuk/SkYazi';
import { OLCU, rdl } from '../kabuk/tema';
import { skT } from '../kabuk/dil';
import { cipMetni } from './gorunum';
import { denemeT } from './dil';
import { ustBarDenemesi, type DenemeYolKaynagi } from './useDenemeYolu';

type Props = {
  deneme: DenemeYolKaynagi | undefined;
  onPress: () => void;
  /** Testler: sabit an (verilirse sayaç dönmez). */
  simdiMs?: number;
  style?: StyleProp<ViewStyle>;
};

export const SkRehberCipi: React.FC<Props> = ({ deneme, onPress, simdiMs, style }) => {
  const r = rdl();
  const [tik, setTik] = useState(() => Date.now());
  const an = simdiMs ?? tik;
  const cip = ustBarDenemesi(deneme, an);
  const canli = cip != null && simdiMs == null;
  useEffect(() => {
    if (!canli) return;
    const z = setInterval(() => setTik(Date.now()), 1000);
    return () => clearInterval(z);
  }, [canli]);

  const renk = cip ? (cip.bitiyor ? r.brandRed : r.brandAmber) : r.soluk;
  return (
    <Pressable
      testID="sk-rehber-cipi"
      accessibilityRole="button"
      accessibilityLabel={cip ? denemeT('sk.bar.trial.aria', 'Your first 30 minutes') : undefined}
      onPress={onPress}
      style={styles.hedef}
    >
      <View style={[styles.rehber, style, { borderColor: cip ? renk : r.cizgi }]}>
        <SkYazi rol="rozet" renk={renk} mono={cip != null} tekSatir>
          {cip ? cipMetni(cip, denemeT) : skT('sk.bar.guide', 'GUIDE')}
        </SkYazi>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  // R7: dokunma alanı 44 dp, çerçeve eski ölçüsünde içeride.
  hedef: { minWidth: OLCU.hedef, height: OLCU.hedef, alignItems: 'center', justifyContent: 'center' },
  rehber: { borderWidth: 1, borderRadius: OLCU.cipKosesi, paddingHorizontal: 4, paddingVertical: 2 },
});
