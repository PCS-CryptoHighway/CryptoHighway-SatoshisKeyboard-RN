/**
 * GAME MODULES (A-21) — iOS `GamesHubView`. SKYol `games` (Pro › GAMES).
 *
 * Kart tablosu `oyunlar.ts`te (saf, testli). Bu dosya yalnız çizer:
 *   · DŌJŌ   — sunucu `available` derse; günlük satır ZERO LAW (sıfırken "hepsi açık")
 *   · canlı  — `clashCard`/`riftCard` grameri; M4 kartları çipin kendi adıyla.
 *              Android'de ekranı yoksa `yolYurut` dürüst boş köke götürür;
 *              LIVE çipi yalnız Android'de GERÇEK ekran varken basılır.
 *   · IN FORGING — sessiz, dokunulmaz, tarih vaadi yok.
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { skT } from '../../kabuk/dil';
import { yolAdi } from '../../kabuk/sozlesme';
import { bosKok, yolEkraniVarMi, yolYurut } from '../../kabuk/yol';
import { SkBilgiDugmesi } from '../../bilgi/SkBilgiDugmesi';
import { useFlagsStore, bayrakAcikMi } from '../../../store/flagsStore';
import { salonT } from './dil';
import { useArena } from './durum';
import { gunlukSatir } from './dovus';
import { salonKartlari, type SalonKarti } from './oyunlar';
import { Cip, GirisSatiri, SalonEkrani, SalonYazi, alfa, yazi } from './bilesenler/temel';
import { SalonIkon } from './bilesenler/ikon';

const DojoKarti: React.FC<{ git: () => void }> = ({ git }) => {
  const t = useTema();
  const r = t.renk;
  const gunluk = useArena(s => s.ev?.daily);
  const satir = gunluk ? gunlukSatir(gunluk) : null;
  return (
    <Pressable
      testID="salon-kart-dojo"
      accessibilityRole="button"
      onPress={() => {
        his('light');
        git();
      }}
      style={({ pressed }) => [
        styles.dojoKart,
        { backgroundColor: r.kart, borderColor: alfa(r.brandCyan, 0.25) },
        pressed && styles.basili,
      ]}
    >
      <View style={styles.ustSatir}>
        <SalonYazi rol="bolum" renk={alfa(r.brandCyan, 0.7)}>{salonT('games.hub.fightArena')}</SalonYazi>
        <Cip metin="LIVE" vurgu={r.brandCyan} />
      </View>
      <Text style={[yazi('mono', 32, 900, 3), { color: r.metin }]}>DŌJŌ</Text>
      <Text style={[yazi('inter', 12, 400), { color: r.solukIkincil }]}>{salonT('gamesHub.sub')}</Text>
      <View style={styles.altSatir}>
        {satir ? (
          <SalonYazi testID="salon-dojo-gunluk" rol="satir" renk={r.soluk} tekSatir style={styles.esnek}>
            {salonT(satir.anahtar, ...satir.argumanlar)}
          </SalonYazi>
        ) : (
          <View style={styles.esnek} />
        )}
        <GirisSatiri renk={r.brandCyan} />
      </View>
    </Pressable>
  );
};

const CanliKart: React.FC<{ kart: Extract<SalonKarti, { tur: 'canli' }>; git: () => void }> = ({ kart, git }) => {
  const t = useTema();
  const r = t.renk;
  const ad = yolAdi(kart.yol);
  const baslik = kart.baslik ?? (ad ? skT(ad.dilAnahtari, ad.ad) : kart.yol);
  const ekranVar = yolEkraniVarMi(kart.yol);
  const bilgi = kart.ust ? undefined : bosKok(kart.yol)?.bilgi;
  return (
    <Pressable
      testID={`salon-kart-${kart.kimlik}`}
      accessibilityRole="button"
      accessibilityLabel={baslik}
      onPress={() => {
        his('light');
        git();
      }}
      style={({ pressed }) => [
        styles.canliKart,
        { backgroundColor: r.kart, borderColor: alfa(r.brandCyan, 0.35) },
        pressed && styles.basili,
      ]}
    >
      <View style={styles.ustSatir}>
        {kart.ust ? (
          <SalonYazi rol="bolum" renk={alfa(r.brandCyan, 0.7)}>{salonT(kart.ust)}</SalonYazi>
        ) : (
          <View style={styles.esnek}>{bilgi ? <SkBilgiDugmesi kimlik={bilgi} /> : null}</View>
        )}
        {ekranVar ? <Cip testID={`salon-kart-${kart.kimlik}-canli`} metin="LIVE" vurgu={r.brandCyan} /> : null}
      </View>
      <Text style={[yazi('mono', 32, 900, 3), { color: r.metin }]} numberOfLines={1} adjustsFontSizeToFit>
        {baslik}
      </Text>
      {kart.alt ? <Text style={[yazi('inter', 12, 400), { color: r.solukIkincil }]}>{salonT(kart.alt)}</Text> : null}
      <GirisSatiri renk={r.brandCyan} />
    </Pressable>
  );
};

const DovuluyorKarti: React.FC<{ kart: Extract<SalonKarti, { tur: 'dovuluyor' }> }> = ({ kart }) => {
  const t = useTema();
  const r = t.renk;
  return (
    <View testID={`salon-kart-${kart.kimlik}`} style={[styles.dovuluyor, { backgroundColor: r.kart, borderColor: r.cizgi }]}>
      <View style={styles.ikonKutu}>
        <SalonIkon ad={kart.ikon} boy={16} renk={r.solukIkincil} />
      </View>
      <View style={styles.esnek}>
        <Text style={[yazi('mono', 13, 900, 2), { color: r.solukIkincil }]}>{kart.baslik}</Text>
        <Text style={[yazi('inter', 11, 400), { color: r.solukIkincil }]}>{salonT(kart.alt)}</Text>
      </View>
      <SalonYazi rol="satir" renk={r.solukIkincil}>{salonT('games.hub.inForging')}</SalonYazi>
    </View>
  );
};

export const OyunSalonuEkrani: React.FC = () => {
  const t = useTema();
  const r = t.renk;
  const navigation = useNavigation<NavigationProp<Record<string, object | undefined>>>();
  const arenaAcik = useArena(s => s.ev?.available === true);
  const userFlags = useFlagsStore(s => s.userFlags);
  const globalFlags = useFlagsStore(s => s.globalFlags);
  const kartlar = salonKartlari({ arenaAcik, bayrak: k => bayrakAcikMi({ userFlags, globalFlags }, k) });

  useEffect(() => {
    useArena.getState().bayatsaGetir();
  }, []);

  return (
    <SalonEkrani baslik={salonT('page.games')} testID="salon-oyunlar">
      <View style={styles.giris}>
        <SalonYazi rol="bolum" renk={r.soluk}>{salonT('games.hub.title')}</SalonYazi>
        <Text style={[yazi('inter', 12, 400), styles.ortaMetin, { color: r.solukIkincil }]}>{salonT('games.hub.subtitle')}</Text>
      </View>
      {kartlar.map(k =>
        k.tur === 'dojo' ? (
          <DojoKarti key="dojo" git={() => yolYurut('fightArena', navigation)} />
        ) : k.tur === 'canli' ? (
          <CanliKart key={k.kimlik} kart={k} git={() => yolYurut(k.yol, navigation)} />
        ) : (
          <DovuluyorKarti key={k.kimlik} kart={k} />
        ),
      )}
    </SalonEkrani>
  );
};

const styles = StyleSheet.create({
  giris: { alignItems: 'center', gap: 4, paddingTop: 4, paddingBottom: 6 },
  ortaMetin: { textAlign: 'center' },
  dojoKart: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 8 },
  canliKart: { padding: 12, borderRadius: 12, borderWidth: 1, gap: 8 },
  dovuluyor: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1 },
  ikonKutu: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  ustSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  altSatir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  basili: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
