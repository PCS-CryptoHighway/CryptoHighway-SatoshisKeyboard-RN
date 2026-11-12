/**
 * Bir dünyanın (ve pil tarafının) KÖK EKRANI (A-10; iOS `SKDunyaKoku`).
 *
 * Pil taraflarının kökleri (ölçüldü):
 *   · Train · Dōjō      → `LFAScreen`     (Classic LFA sekmesi)      ✅
 *   · Signal · Signals  → `TerminalScreen` modül `signal`            ✅
 *   · Pro               → `ProScreen`     (Classic Pro sekmesi)      ✅
 *   · Fun / Ranked      → `SkTerminalKoku` (A-9)                     ✅
 *   · Keyboard · Legend → boş kök (iOS `SKLegendKoku`, M3 I4-K: başlık + ⓘ + OFFLINE)
 *   · Keyboard · Workshop → boş kök SK INVENTORY (iOS `SKEnvanterKoku`, I4-K2 a8bb2aa0;
 *                           M0 `ROOT.kb`; içini I3-c doldurur)
 *   · Train · Lessons   → `TrainKoku` (iOS `SKTrainKoku`, Blok 519)          ✅
 *   · SK·AI             → yok (içerik · A-9)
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
import { TrainKoku } from '../ekranlar/train/TrainKoku';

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

/**
 * Blok 567 · Classic kökleri `altPay` almaz: sahne kapsülün arkasına uzandığı için pay
 * onlara kap olarak BİR KEZ verilir (önceki sahne payının aynısı; çift pay yok).
 */
const ClassicKok: React.FC<{ altPay: number; children: React.ReactNode }> = ({ altPay, children }) => (
  <View testID="sk-classic-kok" style={[styles.classic, { paddingBottom: altPay }]}>{children}</View>
);

export const SkDunyaKoku: React.FC<Props> = ({ dunya, pilDegeri, altPay }) => {
  if (dunya === 'train' && pilDegeri === 'dojo') return <ClassicKok altPay={altPay}><LFAScreen /></ClassicKok>;
  if (dunya === 'train' && pilDegeri === 'lessons') return <TrainKoku altPay={altPay} />;
  if (dunya === 'signal' && pilDegeri === 'signals') return <ClassicKok altPay={altPay}><SignalKoku /></ClassicKok>;
  if (dunya === 'pro') return <ClassicKok altPay={altPay}><ProScreen /></ClassicKok>;
  if (dunya === 'keyboard' && pilDegeri === 'legend') return <SkLegendKoku dunya={dunya} altPay={altPay} />;
  if (dunya === 'keyboard' && pilDegeri === 'workshop') return <SkEnvanterKoku dunya={dunya} altPay={altPay} />;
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

/**
 * Keyboard · Workshop kökü (iOS `SKEnvanterKoku`, I4-K2): SK Inventory'nin dürüst
 * iskeleti, iOS'un ⓘ'si `inventory.nft`. X114 D3 (iOS X97 #11): rayda başlık çipin adıdır
 * (KEYBOARD · `sk.cip.keyboard`, Legend kökü gibi); çekmecenin SK INVENTORY satırı ayrı
 * köke gider (`yol.ts › skEnvanter`) ve kendi adını taşır.
 */
export const ENVANTER_RAY_BASLIGI = { baslik: 'KEYBOARD', dilAnahtari: 'sk.cip.keyboard' } as const;
const SkEnvanterKoku: React.FC<{ dunya: SkDunyaAdi; altPay: number }> = ({ dunya, altPay }) => {
  const r = rdl();
  const kaydirma = useSkKaydirma(dunya);
  return (
    <ScrollView
      testID="sk-envanter-koku"
      {...kaydirma}
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.legend, { paddingBottom: 12 + altPay }]}
    >
      <SkBosKokKarti {...ENVANTER_RAY_BASLIGI} bilgi="inventory.nft" />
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
  classic: { flex: 1 },
  govde: { flexGrow: 1 },
  legend: { padding: 12 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, minHeight: 320 },
  liste: { alignItems: 'center', gap: 4, paddingTop: 8 },
});
