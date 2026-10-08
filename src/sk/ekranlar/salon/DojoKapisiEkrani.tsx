/**
 * DŌJŌ KAPISI (A-21) — iOS `DojoGateView`. SKYol `fightArena` (Pro › FIGHT ARENA).
 *
 * Classic RN bu yolda `LockScreen` (1.3 kilitli modül) gösteriyordu; iOS'ta
 * kapı + kata merdiveni. Kapı artık iOS'unki:
 *   · duruş şeridi → Stance Chamber
 *   · günlük ödül slotları (baskısız: tavandan sonra "antrenman akar")
 *   · kata merdiveni (numaralı, şeffaf, sürprizsiz; kilit sunucudan)
 *   · SABİT ödül tablosu bout ÖNCESİ (kuşaklar sunucunun anahtarlarından)
 * Bout tam ekran (`Modal`) — iOS `fullScreenCover` gibi kapının durumundan açılır.
 *
 * Dürüst üç hâl (iOS'tan bilinçli fark: iOS ev okunamayınca sessiz iskelette kalır):
 *   okunuyor → tek satır iskelet · okunamadı → OFFLINE · `available:false` → NOT OPEN.
 */
import React, { useEffect } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { skT } from '../../kabuk/dil';
import { yolYurut } from '../../kabuk/yol';
import { SIFIR, salonT } from './dil';
import { useArena, useSalonEsyalari } from './durum';
import { useSecimler } from './secimler';
import {
  DURUS_ADI,
  DURUS_IMZASI,
  durusHatti,
  durusRengi,
  durusUstaMi,
  kusakRengi,
  kusakSatirlari,
  slotDurumAnahtari,
  slotHucreleri,
} from './dovus';
import { HAT_UNVANI } from './kimlik';
import type { ArenaEvi, EvKatasi } from './tipler';
import { Cip, DovuscuGlifi, SalonEkrani, SalonYazi, alfa, yazi } from './bilesenler/temel';
import { SalonIkon } from './bilesenler/ikon';
import { DovusSahnesi } from './DovusSahnesi';

/** Duruş aksanının zemindeki %5 ışığı (iOS `RadialGradient` · üstten 380 pt). */
export const AksanIsigi: React.FC<{ vurgu: string; oran?: number; merkez?: 'ust' | 'orta'; yaricap?: number }> = ({
  vurgu,
  oran = 0.05,
  merkez = 'ust',
  yaricap = 380,
}) => (
  <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
    <Defs>
      <RadialGradient id="salonIsik" cx="50%" cy={merkez === 'ust' ? '0%' : '50%'} r={yaricap} gradientUnits="userSpaceOnUse">
        <Stop offset="0" stopColor={vurgu} stopOpacity={oran} />
        <Stop offset="1" stopColor={vurgu} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Rect x="0" y="0" width="100%" height="100%" fill="url(#salonIsik)" />
  </Svg>
);

const DurusSeridi: React.FC<{ git: () => void }> = ({ git }) => {
  const r = useTema().renk;
  const durus = useSecimler(s => s.durus);
  const esyalar = useSalonEsyalari().data ?? [];
  const vurgu = durusRengi(durus);
  const hat = durusHatti(durus);
  return (
    <Pressable
      testID="salon-kapi-durus"
      accessibilityRole="button"
      onPress={() => {
        his('light');
        git();
      }}
      style={({ pressed }) => [styles.durusSeridi, { backgroundColor: r.kart, borderColor: alfa(vurgu, 0.25) }, pressed && styles.basili]}
    >
      <DovuscuGlifi vurgu={vurgu} en={30} boy={44} />
      <View style={styles.esnek}>
        <View style={styles.satirOrta}>
          <Text style={[yazi('mono', 13, 900, 2), { color: vurgu }]}>{DURUS_ADI[durus]}</Text>
          {hat && durusUstaMi(durus, esyalar) ? <Cip metin={HAT_UNVANI[hat]} vurgu={r.brandGold} /> : null}
        </View>
        <SalonYazi rol="satir" renk={r.solukIkincil}>{DURUS_IMZASI[durus]}</SalonYazi>
      </View>
      <View style={styles.satirOrta}>
        <SalonYazi rol="satir" renk={r.solukIkincil}>{salonT('fight.gate.stanceChamber')}</SalonYazi>
        <Text style={[yazi('mono', 8, 900), { color: r.solukIkincil }]}>›</Text>
      </View>
    </Pressable>
  );
};

const SlotKarti: React.FC<{ ev: ArenaEvi }> = ({ ev }) => {
  const r = useTema().renk;
  const g = ev.daily;
  if (!g) return null;
  return (
    <View testID="salon-kapi-slotlar" style={[styles.kart12, { backgroundColor: r.kart }]}>
      <View style={styles.ustSatir}>
        <SalonYazi rol="satir" renk={r.soluk}>{salonT('fight.gate.rewardSlots')}</SalonYazi>
        <Text style={[yazi('mono', 9, 700), { color: g.nextRewardPercent > 0 ? r.brandGold : alfa(r.metin, 0.4) }]}>
          {salonT(slotDurumAnahtari(g))}
        </Text>
      </View>
      <View style={styles.slotSirasi}>
        {slotHucreleri(g).map((h, i) => (
          <View
            key={i}
            testID={`salon-slot-${i}-${h.kullanildi ? 'dolu' : 'bos'}`}
            style={[
              styles.slot,
              h.tam ? styles.slotTam : styles.slotYarim,
              { backgroundColor: h.kullanildi ? alfa(r.brandGold, h.tam ? 0.85 : 0.5) : alfa(r.metin, h.tam ? 0.14 : 0.08) },
            ]}
          />
        ))}
      </View>
      {g.nextRewardPercent === 0 ? (
        <Text style={[yazi('inter', 10, 400), { color: r.solukIkincil }]}>{salonT('fight.dojo.slotsSettled')}</Text>
      ) : null}
    </View>
  );
};

const KataSatiri: React.FC<{ kata: EvKatasi; vurgu: string }> = ({ kata, vurgu }) => {
  const r = useTema().renk;
  const baslayan = useArena(s => s.baslayanKata);
  const kilitli = kata.locked;
  return (
    <Pressable
      testID={`salon-kata-${kata.id}`}
      accessibilityRole="button"
      accessibilityState={{ disabled: kilitli }}
      disabled={kilitli}
      onPress={() => {
        if (kilitli || baslayan) return;
        his('light');
        useArena.getState().boutBaslat(kata.id);
      }}
      style={({ pressed }) => [
        styles.kataSatiri,
        {
          backgroundColor: kilitli ? alfa(r.kart, 0.5) : r.kart,
          borderColor: kilitli ? 'transparent' : alfa(vurgu, 0.14),
        },
        pressed && !kilitli && styles.basili,
      ]}
    >
      <View
        style={[
          styles.plaka,
          {
            backgroundColor: kilitli ? alfa(r.metin, 0.05) : alfa(vurgu, 0.1),
            borderColor: kilitli ? alfa(r.metin, 0.1) : alfa(vurgu, 0.35),
          },
        ]}
      >
        <Text style={[yazi('mono', 13, 900), { color: kilitli ? alfa(r.metin, 0.3) : vurgu }]}>
          {String(kata.index).padStart(2, '0')}
        </Text>
      </View>
      <View style={styles.esnek}>
        <Text style={[yazi('mono', 12, 900, 1.5), { color: kilitli ? alfa(r.metin, 0.35) : r.metin }]}>{kata.title}</Text>
        <Text style={[yazi('inter', 10, 400), { color: r.solukIkincil }]} numberOfLines={1}>
          {kilitli ? salonT('fight.kata.locked') : kata.line}
        </Text>
      </View>
      {kilitli ? (
        <SalonIkon ad="kilit" boy={12} renk={r.solukIkincil} />
      ) : baslayan === kata.id ? (
        <ActivityIndicator testID={`salon-kata-${kata.id}-basliyor`} color={vurgu} size="small" />
      ) : (
        <View style={styles.sagHiza}>
          {kata.bestBand ? (
            <Text style={[yazi('mono', 14, 900), { color: kusakRengi(kata.bestBand, r) }]}>{kata.bestBand}</Text>
          ) : (
            <SalonYazi rol="satir" renk={r.solukIkincil} tekSatir>{SIFIR.isaretlenmedi}</SalonYazi>
          )}
          <Text style={[yazi('mono', 7, 700, 0.5), { color: r.solukIkincil }]}>
            {salonT('fight.dojo.kataLine', kata.eventCount, Math.floor(kata.durationMs / 1000))}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

/** Ev yokken üç dürüst hâlden biri; ev varsa merdiven. */
const Merdiven: React.FC<{ vurgu: string }> = ({ vurgu }) => {
  const r = useTema().renk;
  const ev = useArena(s => s.ev);
  const evHatasi = useArena(s => s.evHatasi);
  const baslatmaHatasi = useArena(s => s.baslatmaHatasi);
  let govde: React.ReactNode;
  if (ev?.katas) {
    govde = ev.katas.map(k => <KataSatiri key={k.id} kata={k} vurgu={vurgu} />);
  } else if (ev && !ev.available) {
    govde = (
      <SalonYazi testID="salon-kapi-kapali" rol="satirMetni" renk={r.soluk}>
        {skT('sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER')}
      </SalonYazi>
    );
  } else if (evHatasi) {
    govde = (
      <SalonYazi testID="salon-kapi-offline" rol="satirMetni" renk={r.soluk}>
        {skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED')}
      </SalonYazi>
    );
  } else {
    govde = <View testID="salon-kapi-iskelet" style={[styles.iskelet, { backgroundColor: alfa(r.kart, 0.6) }]} />;
  }
  return (
    <View style={styles.merdiven}>
      <SalonYazi rol="satir" renk={r.soluk} style={styles.kenar2}>{salonT('fight.gate.kataLadder')}</SalonYazi>
      {govde}
      {baslatmaHatasi && baslatmaHatasi.status === undefined ? (
        <SalonYazi testID="salon-kapi-baslatma-offline" rol="satirMetni" renk={r.soluk}>
          {skT('sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED')}
        </SalonYazi>
      ) : null}
    </View>
  );
};

const OdulTablosu: React.FC<{ ev: ArenaEvi | undefined }> = ({ ev }) => {
  const r = useTema().renk;
  const satirlar = kusakSatirlari(ev?.rewardTable);
  if (satirlar.length === 0) return null;
  return (
    <View testID="salon-kapi-odul" style={[styles.kart12, { backgroundColor: r.kart }]}>
      <SalonYazi rol="satir" renk={r.soluk}>{salonT('fight.gate.rewardTable')}</SalonYazi>
      <View style={styles.kusakSirasi}>
        {satirlar.map(k => (
          <View key={k.ad} testID={`salon-kusak-${k.ad}`} style={[styles.kusak, { backgroundColor: alfa(r.metin, 0.04) }]}>
            <Text style={[yazi('mono', 14, 900), { color: kusakRengi(k.ad, r) }]}>{k.ad}</Text>
            <Text style={[yazi('mono', 10, 700), { color: alfa(r.altinMetin, 0.8) }]}>{`${k.altin}g`}</Text>
          </View>
        ))}
      </View>
      <Text style={[yazi('inter', 10, 400), { color: r.solukIkincil }]}>{salonT('fight.dojo.slotRule')}</Text>
    </View>
  );
};

export const DojoKapisiEkrani: React.FC = () => {
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const ev = useArena(s => s.ev);
  const aktifBout = useArena(s => s.aktifBout);
  const durus = useSecimler(s => s.durus);
  const vurgu = durusRengi(durus);

  useEffect(() => {
    useArena.getState().bayatsaGetir();
    if (!useSecimler.getState().yuklendi) useSecimler.getState().yukle();
  }, []);

  return (
    <SalonEkrani baslik={salonT('page.dojo')} testID="salon-kapi" arkaPlan={<AksanIsigi vurgu={vurgu} />}>
      <DurusSeridi git={() => yolYurut('stanceChamber', navigation)} />
      {ev ? <SlotKarti ev={ev} /> : null}
      <Merdiven vurgu={vurgu} />
      <OdulTablosu ev={ev} />
      <Modal
        visible={!!aktifBout}
        animationType="fade"
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={() => useArena.getState().boutKapat()}
      >
        {/* `key`: her koşu taze sahne — bir önceki bout'un bandı/saati taşınmaz. */}
        {aktifBout ? <DovusSahnesi key={aktifBout.runId} bout={aktifBout} /> : null}
      </Modal>
    </SalonEkrani>
  );
};

const styles = StyleSheet.create({
  esnek: { flex: 1, gap: 2 },
  satirOrta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ustSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  durusSeridi: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1 },
  kart12: { padding: 12, borderRadius: 12, gap: 8 },
  slotSirasi: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  slot: { flex: 1, borderRadius: 2 },
  slotTam: { height: 8 },
  slotYarim: { height: 6 },
  merdiven: { gap: 8 },
  kenar2: { paddingHorizontal: 2 },
  kataSatiri: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  plaka: { width: 38, height: 38, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sagHiza: { alignItems: 'flex-end', gap: 2 },
  iskelet: { height: 64, borderRadius: 12 },
  kusakSirasi: { flexDirection: 'row', gap: 8 },
  kusak: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 8, borderRadius: 8 },
  basili: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
