/**
 * STANCE CHAMBER (A-21) — iOS `StanceChamberView`. SKYol `stanceChamber`
 * (çekmece STANCE CHAMBER · Dōjō kapısının duruş şeridi).
 *
 * Tam ekran duruş vitrini. Kilit SAHİPLİKTEN: hattın parçası duruşu açar —
 * satın alma yolu YOK, fiyat YOK. Kilitli duruş aşağılamaz: hangi sahiplikle
 * açılacağını ve kaç parçanın elde olduğunu sessizce söyler.
 * Duruş SALT KOZMETİK (skor etkisi sıfır).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { salonT } from './dil';
import { useSalonEsyalari } from './durum';
import { useSecimler } from './secimler';
import {
  DURUSLAR,
  DURUS_ADI,
  DURUS_DOKTRINI,
  durusImzasi,
  durusAcikMi,
  durusHatti,
  durusParcaSayisi,
  durusRengi,
  durusUstaMi,
  type Durus,
} from './dovus';
import { HAT_UNVANI } from './kimlik';
import { Cip, DovuscuGlifi, SalonEkrani, SalonYazi, alfa, yazi } from './bilesenler/temel';
import { SalonIkon } from './bilesenler/ikon';
import { AksanIsigi } from './DojoKapisiEkrani';

export const DurusOdasiEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const esyalar = useSalonEsyalari().data ?? [];
  const kusanilan = useSecimler(s => s.durus);
  const yuklendi = useSecimler(s => s.yuklendi);
  const [odak, setOdak] = useState<Durus>(kusanilan);

  useEffect(() => {
    if (!useSecimler.getState().yuklendi) useSecimler.getState().yukle();
  }, []);
  // Görünüşte odak = kuşanılan duruş (iOS `onAppear`); depo geç yüklenirse bir kez hizalanır.
  useEffect(() => {
    if (yuklendi) setOdak(useSecimler.getState().durus);
  }, [yuklendi]);

  const vurgu = durusRengi(odak);
  const hat = durusHatti(odak);
  const acik = durusAcikMi(odak, esyalar);
  const kusanili = kusanilan === odak;
  const [sahip, toplam] = durusParcaSayisi(odak, esyalar);

  return (
    <SalonEkrani baslik={salonT('page.stanceChamber')} testID="salon-durus" sabit arkaPlan={<AksanIsigi vurgu={vurgu} oran={0.09} merkez="orta" yaricap={420} />}>
      <View style={styles.esnek} />
      <View style={styles.sahne}>
        <View style={[styles.golge, { shadowColor: vurgu }]}>
          <DovuscuGlifi vurgu={vurgu} en={96} boy={150} />
        </View>
        <View style={styles.satirOrta}>
          <Text testID="salon-durus-ad" style={[yazi('mono', 24, 900, 3), { color: vurgu }]}>{DURUS_ADI[odak]}</Text>
          {hat && durusUstaMi(odak, esyalar) ? <Cip metin={HAT_UNVANI[hat]} vurgu={r.brandGold} buyuk /> : null}
        </View>
        <SalonYazi rol="satir" renk={r.soluk}>{durusImzasi(odak)}</SalonYazi>
        <Text style={[yazi('inter', 12, 400), styles.doktrin, { color: r.solukIkincil }]}>{DURUS_DOKTRINI[odak]}</Text>
        <View style={styles.eylem}>
          {kusanili ? (
            <Cip testID="salon-durus-kusanili" metin={salonT('fight.stance.equipped')} vurgu={vurgu} buyuk />
          ) : acik ? (
            <Pressable
              testID="salon-durus-kusan"
              accessibilityRole="button"
              onPress={() => {
                if (useSecimler.getState().durusSec(odak, esyalar)) his('success'); // iOS: playEnhanced(…, haptic: .successPop)
              }}
              style={({ pressed }) => [styles.kusan, { backgroundColor: vurgu }, pressed && styles.basili]}
            >
              <SalonYazi rol="bolum" renk={r.inkOnGold}>{salonT('fight.stance.take')}</SalonYazi>
            </Pressable>
          ) : hat ? (
            <View testID="salon-durus-kilit" style={styles.kilitMetni}>
              <SalonYazi rol="satir" renk={r.solukIkincil}>{salonT('identity.opensWith', hat)}</SalonYazi>
              <Text style={[yazi('inter', 10, 400), styles.ortala, { color: r.solukIkincil }]}>
                {salonT('identity.piecesHeld', sahip, toplam)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={styles.esnek} />
      <View style={styles.ray}>
        {DURUSLAR.map(d => {
          const dAcik = durusAcikMi(d, esyalar);
          const odakli = d === odak;
          return (
            <Pressable
              key={d}
              testID={`salon-durus-kart-${d}`}
              accessibilityRole="button"
              accessibilityLabel={DURUS_ADI[d]}
              accessibilityState={{ selected: odakli }}
              onPress={() => {
                his('light');
                setOdak(d);
              }}
              style={[
                styles.kucukKart,
                {
                  backgroundColor: alfa(r.kart, odakli ? 1 : 0.55),
                  borderColor: odakli ? alfa(durusRengi(d), 0.5) : alfa(r.metin, 0.06),
                },
              ]}
            >
              <View style={dAcik ? null : styles.soluk}>
                <DovuscuGlifi vurgu={dAcik ? durusRengi(d) : alfa(r.metin, 0.2)} en={26} boy={40} />
              </View>
              <Text style={[yazi('mono', 8, 900, 1), { color: odakli ? durusRengi(d) : alfa(r.metin, dAcik ? 0.55 : 0.3) }]}>
                {DURUS_ADI[d]}
              </Text>
              {!dAcik ? <SalonIkon ad="kilit" boy={8} renk={r.solukIkincil} /> : null}
            </Pressable>
          );
        })}
      </View>
    </SalonEkrani>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1 },
  sahne: { alignItems: 'center', gap: 6 },
  golge: { shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, marginBottom: 6 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  doktrin: { textAlign: 'center', paddingHorizontal: 40, paddingTop: 2 },
  eylem: { paddingTop: 6, alignItems: 'center' },
  kusan: { borderRadius: 999, paddingHorizontal: 20, paddingVertical: 8, minHeight: 32, justifyContent: 'center' },
  kilitMetni: { alignItems: 'center', gap: 2 },
  ortala: { textAlign: 'center', paddingHorizontal: 48 },
  ray: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 32 },
  kucukKart: { flex: 1, alignItems: 'center', gap: 6, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  basili: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  soluk: { opacity: 0.55 },
});
