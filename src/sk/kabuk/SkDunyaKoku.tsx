/**
 * Bir dünyanın (ve pil tarafının) KÖK EKRANI (A-10; iOS `SKDunyaKoku`).
 *
 * On pil tarafının ÜÇÜ bugün RN'de gerçek, biri boş kök, altısı henüz yok (ölçüldü):
 *   · Train · Dōjō      → `LFAScreen`     (Classic LFA sekmesi)      ✅
 *   · Signal · Signals  → `TerminalScreen` modül `signal`            ✅
 *   · Pro               → `ProScreen`     (Classic Pro sekmesi)      ✅
 *   · Keyboard · Legend → boş kök (iOS `SKLegendKoku`, M3 I4-K: başlık + ⓘ + OFFLINE)
 *   · Fun / Ranked · Lessons · Workshop · SK·AI → yok (A-9 · içerik · M2 · A-9)
 *
 * ⚠ OLMAYAN EKRANIN YERİNE YAKIN BİR EKRAN KONMADI: boş olan boş görünür —
 *   dünyanın adı + "SEALED" + bugün gidilebilen çipleri (D7). Kilometre taşı
 *   oyuncuya ÇİZİLMEZ (§0.3 "inşaatçı notu yok"); `tas` yalnız JSON'da yaşar.
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import LFAScreen from '../../screens/LFAScreen';
import ProScreen from '../../screens/ProScreen';
import TerminalScreen from '../../screens/TerminalScreen';
import { useTerminalStore } from '../../screens/TerminalScreen/store/terminalStore';
import { SkYazi } from './SkYazi';
import { rdl } from './tema';
import { skT } from './dil';
import { cipDilAnahtari, ray, type SkDunyaAdi } from './sozlesme';
import { cipCizilirMi } from './SkRaySatiri';
import { SkBosKokKarti } from './SkBosKok';
import { useSkKaydirma } from './kaydirma';
import { SkTerminalKoku } from '../terminal/SkTerminalKoku';

type Props = { dunya: SkDunyaAdi; pilDegeri: string; altPay: number };

const SignalKoku: React.FC = () => {
  const setActiveModule = useTerminalStore(s => s.setActiveModule);
  // Classic çekmecesinin "Signal" satırıyla aynı yan etki: modül `signal`.
  useFocusEffect(
    React.useCallback(() => {
      setActiveModule('signal');
    }, [setActiveModule]),
  );
  return <TerminalScreen />;
};

export const SkDunyaKoku: React.FC<Props> = ({ dunya, pilDegeri, altPay }) => {
  if (dunya === 'train' && pilDegeri === 'dojo') return <LFAScreen />;
  if (dunya === 'signal' && pilDegeri === 'signals') return <SignalKoku />;
  if (dunya === 'pro') return <ProScreen />;
  if (dunya === 'keyboard' && pilDegeri === 'legend') return <SkLegendKoku dunya={dunya} altPay={altPay} />;
  if (dunya === 'terminal') return <SkTerminalKoku mod={pilDegeri === 'ranked' ? 'ranked' : 'fun'} altPay={altPay} />;
  return <SkBekleyenDunya dunya={dunya} pilDegeri={pilDegeri} altPay={altPay} />;
};

/**
 * Legend'in kökü (iOS `SKLegendKoku`): M3 boş kökü — başlığı SK üst çubuğu
 * taşır, kart çipin kendi anahtarını (`sk.cip.legend`) ve ⓘ `legend.page`i alır.
 */
const SkLegendKoku: React.FC<{ dunya: SkDunyaAdi; altPay: number }> = ({ dunya, altPay }) => {
  const r = rdl();
  const kaydirma = useSkKaydirma(dunya);
  return (
    <ScrollView
      testID="sk-legend-koku"
      {...kaydirma}
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.legend, { paddingBottom: 12 + altPay }]}
    >
      <SkBosKokKarti baslik="LEGEND" dilAnahtari="sk.cip.legend" bilgi="legend.page" />
    </ScrollView>
  );
};

/** Henüz yazılmamış dünyanın kökü: sahte veri YOK, örnek kart YOK. */
export const SkBekleyenDunya: React.FC<Props> = ({ dunya, pilDegeri, altPay }) => {
  const r = rdl();
  const cipler = ray(dunya, pilDegeri);
  const kok = cipler[0];
  const kaydirma = useSkKaydirma(dunya);
  return (
    <ScrollView
      testID={`sk-bekleyen-${dunya}-${pilDegeri}`}
      {...kaydirma}
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.govde, { paddingBottom: altPay }]}
    >
      <View style={styles.orta}>
        {kok && (
          <SkYazi rol="bolum" renk={r.metin} tekSatir>{skT(cipDilAnahtari(kok), kok.ad)}</SkYazi>
        )}
        <SkYazi rol="etiket" renk={r.soluk} tekSatir>{skT('sk.pending.title', 'SEALED')}</SkYazi>
        <View style={styles.liste}>
          {cipler.slice(1).filter(cipCizilirMi).map(cip => (
            <SkYazi key={cip.ad} rol="satirMetni" renk={r.soluk}>{skT(cipDilAnahtari(cip), cip.ad)}</SkYazi>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  govde: { flexGrow: 1 },
  legend: { padding: 12 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 320 },
  liste: { alignItems: 'center', gap: 4, paddingTop: 8 },
});
