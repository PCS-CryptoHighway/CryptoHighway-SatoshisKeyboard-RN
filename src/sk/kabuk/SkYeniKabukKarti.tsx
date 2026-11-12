/**
 * 2.0'ın ilk açılış kartı (A-10; iOS `SKYeniKabukKarti` + `SKKabukKarti`).
 * Plan §0.3 h.46: mevcut hesaplar 2.0'ı ilk açtığında BİR KEZ —
 * "Satoshi's Keyboard geldi · Dene / Classic'te kal".
 *
 * · Tıklayıp geçilemez: cevaplanmadan kapanan kart bir daha sorar.
 * · Tek anahtar, üç hâl (`sk_kabuk_karti`: boş · classic · sk): ayrı bir
 *   "gösterildi" bayrağı yok — iki bayrak iki gerçektir.
 * · Yeni oyuncuya sorulmaz: uyanış (A-8) sonunda `yanitla('sk')` çağırır ve
 *   kart hiç doğmaz. Bugün RN'de uyanış yok → 1.3'ten gelen herkese bir kez.
 * · Vaat yok: metin bugün gerçekten olanı söyler (aynı hesap, aynı ilerleme).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SkYazi } from './SkYazi';
import { OLCU, rdl } from './tema';
import { skT } from './dil';
import { his } from './his';
import { useFlagsStore, type KabukModu } from '../../store/flagsStore';
import { useAuthStore } from '../../store/authStore';

export const KART_ANAHTARI = 'sk_kabuk_karti';

export const SkKabukKarti = {
  yanitlandi: async (): Promise<boolean> => {
    try {
      return !!(await AsyncStorage.getItem(KART_ANAHTARI));
    } catch {
      return true; // okunamıyorsa sormayız: ikinci kez sormak, hiç sormamaktan kötü
    }
  },
  /** Kartın cevabı — kabuğu da BURADAN değiştirir (kart ve anahtar aynı kapı). */
  yanitla: async (secilen: KabukModu) => {
    try {
      await AsyncStorage.setItem(KART_ANAHTARI, secilen);
    } catch {}
    await useFlagsStore.getState().kabukSec(secilen);
  },
};

export const SkYeniKabukKarti: React.FC = () => {
  const r = rdl();
  const girisli = useAuthStore(s => s.isAuthenticated);
  const [goster, setGoster] = useState(false);

  useEffect(() => {
    let iptal = false;
    if (!girisli) {
      setGoster(false);
      return;
    }
    SkKabukKarti.yanitlandi().then(y => {
      if (!iptal) setGoster(!y);
    });
    return () => {
      iptal = true;
    };
  }, [girisli]);

  if (!goster) return null;
  const yanitla = (m: KabukModu) => {
    his('light');
    setGoster(false);
    SkKabukKarti.yanitla(m);
  };
  return (
    <View testID="sk-yeni-kabuk-karti" style={[styles.perde, { backgroundColor: r.ortu(0.55) }]} accessibilityViewIsModal>
      <View style={[styles.kart, { backgroundColor: r.ortuPaneli, borderColor: r.cizgi }]}>
        <SkYazi rol="etiket" renk={r.soluk} tekSatir>{skT('sk.kabuk.kart.etiket', 'NEW IN 2.0')}</SkYazi>
        <SkYazi rol="kartBasligi" renk={r.metin} tekSatir style={styles.baslik}>
          {skT('sk.kabuk.kart.baslik', "Satoshi's Keyboard is here")}
        </SkYazi>
        <SkYazi rol="satirMetni" renk={r.soluk} style={styles.govde}>
          {skT('sk.kabuk.kart.govde', 'Same account, same progress — a different shell. You can switch back any time in Settings › Mode.')}
        </SkYazi>
        <View style={styles.dugmeler}>
          <Pressable testID="sk-kart-classic" accessibilityRole="button" onPress={() => yanitla('classic')} style={[styles.dugme, styles.ikincil, { borderColor: r.cizgi }]}>
            <SkYazi rol="dugme" renk={r.metin} tekSatir>{skT('sk.kabuk.kart.classic', 'STAY IN CLASSIC')}</SkYazi>
          </Pressable>
          <Pressable testID="sk-kart-dene" accessibilityRole="button" onPress={() => yanitla('sk')} style={[styles.dugme, { backgroundColor: r.brandCyan }]}>
            <SkYazi rol="dugme" renk={r.vurguUstu} tekSatir>{skT('sk.kabuk.kart.dene', 'TRY IT')}</SkYazi>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  perde: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  kart: { alignSelf: 'stretch', padding: OLCU.kartIcBosluk, borderRadius: OLCU.kartKosesi, borderWidth: 1, gap: 12 },
  baslik: {},
  govde: {},
  dugmeler: { flexDirection: 'row', gap: 8, paddingTop: 4 },
  dugme: { flex: 1, height: OLCU.hedef, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
  ikincil: { borderWidth: 1 },
});
