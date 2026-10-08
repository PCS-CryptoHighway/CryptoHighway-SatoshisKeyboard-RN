/**
 * A-15 · STATS — iOS `View/Main/Profile/ProfileSubViews/UserStats` (321 satır).
 *
 * `GET /statistics/:uid/:title` (yalnız `lfa`, iOS LFA-only lansman listesi).
 * Kariyer kartı (sıra + skor) · mühürler (kapanan dönem, mühür anı SUNUCUDAN;
 * yoksa MÜHÜR BEKLİYOR — tarih uydurulmaz) · günlük/haftalık/aylık en iyi üç.
 * SIFIR YASASI: sırasız kariyer "UNSEALED", skorsuz "UNMARKED"; geçmiş dönem
 * satırı "0" basmaz. Sayılar floor (EFFORT sınıfı asla yukarı yuvarlanmaz).
 * Oturum yoksa iOS'un cümlesi ("User not logged in"), istek atılmaz.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { getAuth } from '@react-native-firebase/auth';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { aT, aTf, ayarYereli } from './dil';
import { AyarEkrani, DurumSatiri, Yazi } from './bilesenler';
import { kelimeMi, kisaSayiMetin, kisaTarih, sayiYaDa, sira, SIFIR, tumZamanSkoru } from './kurallar';
import { seciliParaDili } from '../../sayi/sayi';
import { BASLIK_ADLARI, hataMetni, ISTATISTIK_BASLIKLARI, istatistikOku, type DonemEnIyi, type Istatistik as Veri, type Muhur } from './servis';

/**
 * iOS `Color.madalyaGumus` · `madalyaBronz` (`Extensions&Enums/Color.swift`) —
 * kimlik renkleri, temadan bağımsız (brandGold gibi). Tema modülü A-7'nin;
 * değer sözleşme testinde iOS kaynağına karşı kilitli.
 */
export const MADALYA = { gumus: '#C0C0C0', bronz: '#CD7F32' } as const;

const donemAdi = (tur: string) =>
  tur === 'DAILY' ? aT('stats.period.daily') : tur === 'WEEKLY' ? aT('stats.period.weekly') : tur === 'MONTHLY' ? aT('stats.period.monthly') : tur;

export const Istatistik: React.FC = () => {
  const t = useTema();
  const [baslik, setBaslik] = useState<string>(ISTATISTIK_BASLIKLARI[0]);
  const [veri, setVeri] = useState<Veri | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);

  const getir = useCallback(async (b: string) => {
    setBaslik(b);
    setYukleniyor(true);
    setHata(null);
    const uid = getAuth().currentUser?.uid;
    if (!uid) {
      setHata('User not logged in');
      setYukleniyor(false);
      return;
    }
    try {
      setVeri(await istatistikOku(uid, b));
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    getir(ISTATISTIK_BASLIKLARI[0]);
  }, [getir]);

  const yerel = ayarYereli();
  // iOS `rankColor`: 1 altın · 2 gümüş · 3 bronz · gerisi metin.
  const siraRengi = (n: number) =>
    n === 1 ? t.renk.brandGold : n === 2 ? MADALYA.gumus : n === 3 ? MADALYA.bronz : t.renk.metin;

  return (
    <AyarEkrani baslik={aT('page.statistics')} testID="ayar-istatistik">
      <View style={stil.ust}>
        <Yazi rol="bolum" renk="altinMetin">STATISTICS</Yazi>
        <Yazi rol="ekranDegeri">{aT('stats.careerPerformance')}</Yazi>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={stil.secici}>
        {ISTATISTIK_BASLIKLARI.map(b => {
          const secili = b === baslik;
          return (
            <Pressable
              key={b}
              testID={`ayar-istatistik-baslik-${b}`}
              accessibilityRole="button"
              accessibilityState={{ selected: secili }}
              onPress={() => {
                his('light');
                getir(b);
              }}
              style={[stil.secenek, { borderRadius: t.olcu.cipKosesi, backgroundColor: secili ? t.renk.vurgu : t.renk.vurgu10 }]}
            >
              <Yazi rol="rozet" renk={secili ? 'vurguUstu' : 'soluk'} tekSatir>{BASLIK_ADLARI[b] ?? b}</Yazi>
            </Pressable>
          );
        })}
      </ScrollView>

      {yukleniyor ? (
        <ActivityIndicator testID="ayar-istatistik-yukleniyor" color={t.renk.vurgu} style={stil.yukleniyor} />
      ) : veri ? (
        <View style={stil.kartlar}>
          <TumZamanKarti rank={veri.allTime.rank} skor={veri.allTime.score} />
          {veri.sealed && veri.sealed.length > 0 ? <MuhurKarti muhurler={veri.sealed} yerel={yerel} siraRengi={siraRengi} /> : null}
          <DonemKarti testID="ayar-istatistik-gunluk" baslik={aT('stats.dailyBest')} donem={veri.daily} yerel={yerel} siraRengi={siraRengi} />
          <DonemKarti testID="ayar-istatistik-haftalik" baslik={aT('stats.weeklyBest')} donem={veri.weekly} yerel={yerel} siraRengi={siraRengi} />
          <DonemKarti testID="ayar-istatistik-aylik" baslik={aT('stats.monthlyBest')} donem={veri.monthly} yerel={yerel} siraRengi={siraRengi} />
        </View>
      ) : hata ? (
        <DurumSatiri testID="ayar-istatistik-hata" metin={hata} hata />
      ) : null}
    </AyarEkrani>
  );
};

/** Sıra/skor: kelime ise (UNSEALED · UNMARKED · iOS'ta `#7` de) satır yüksekliği sabit, punto düşer. */
const BuyukDeger: React.FC<{ metin: string; testID: string; renk?: string; sag?: boolean; erisim?: string }> = ({ metin, testID, renk, sag, erisim }) => (
  <Yazi
    testID={testID}
    rol={kelimeMi(metin) ? 'kartBasligi' : 'ekranDegeri'}
    renk={renk}
    tekSatir
    accessibilityLabel={erisim}
    style={[stil.buyuk, sag ? stil.sag : null]}
  >
    {metin}
  </Yazi>
);

const TumZamanKarti: React.FC<{ rank: number | null; skor: string | null }> = ({ rank, skor }) => {
  const t = useTema();
  const siraMetni = sira(rank);
  const skorMetni = sayiYaDa(tumZamanSkoru(skor, seciliParaDili()), SIFIR.unmarked);
  return (
    <View testID="ayar-istatistik-kariyer" style={[t.rol.kart, stil.kart, { borderColor: t.renk.amber }]}>
      <View style={stil.satir}>
        <Yazi rol="rozet" renk="altinMetin">ALL-TIME</Yazi>
        <Yazi rol="kartBasligi" style={stil.esnek}>{aT('stats.careerBest')}</Yazi>
      </View>
      <View style={stil.satir}>
        <View style={stil.esnek}>
          <Yazi rol="etiket" renk="soluk">{aT('RANK')}</Yazi>
          <BuyukDeger
            testID="ayar-istatistik-sira"
            metin={siraMetni}
            erisim={rank != null && rank > 0 ? aTf('a11y.rank.has', '', rank) : aT('a11y.rank.zero')}
          />
        </View>
        <View style={[stil.esnek, stil.sagKutu]}>
          <Yazi rol="etiket" renk="soluk">{aT('SCORE')}</Yazi>
          <BuyukDeger testID="ayar-istatistik-skor" metin={skorMetni} renk={t.renk.altinMetin} sag />
        </View>
      </View>
    </View>
  );
};

const MuhurKarti: React.FC<{ muhurler: Muhur[]; yerel: string; siraRengi: (n: number) => string }> = ({ muhurler, yerel, siraRengi }) => {
  const t = useTema();
  return (
    <View testID="ayar-istatistik-muhurler" style={[t.rol.kart, stil.kart]}>
      <Yazi rol="bolum" renk="veri">{aT('stats.sealed.title')}</Yazi>
      {muhurler.map(m => (
        <View key={`${m.periodType}-${m.periodStart}`} style={stil.satir}>
          <Yazi rol="rozet" renk={siraRengi(m.rank)} style={stil.siraSutunu}>{`#${m.rank}`}</Yazi>
          <View style={stil.esnek}>
            <Yazi rol="satir" renk="soluk">{`${donemAdi(m.periodType)} · ${kisaTarih(m.periodStart, yerel)}`}</Yazi>
            <Yazi rol="satir" renk={m.sealedAt ? 'vurgu' : 'solukIkincil'}>
              {m.sealedAt ? aTf('stats.sealed.at', '', kisaTarih(m.sealedAt, yerel)) : aT('stats.sealed.pending')}
            </Yazi>
          </View>
          <Yazi rol="satirMetni" style={stil.mono}>{sayiYaDa(kisaSayiMetin(m.score, seciliParaDili()), SIFIR.unmarked)}</Yazi>
        </View>
      ))}
    </View>
  );
};

const DonemKarti: React.FC<{ testID: string; baslik: string; donem: DonemEnIyi; yerel: string; siraRengi: (n: number) => string }> = ({
  testID, baslik, donem, yerel, siraRengi,
}) => {
  const t = useTema();
  return (
    <View testID={testID} style={[t.rol.kart, stil.kart]}>
      <Yazi rol="bolum" renk="veri">{baslik}</Yazi>
      {donem.bestRanks.length === 0 ? (
        <Yazi testID={`${testID}-bos`} rol="satirMetni" renk="solukIkincil">{aT('stats.noRecords')}</Yazi>
      ) : (
        donem.bestRanks.map(e => (
          <View key={`${e.periodStart}-${e.rank}`} style={stil.satir}>
            <View style={[stil.daire, { borderColor: siraRengi(e.rank) }]}>
              <Yazi rol="rozet" renk={siraRengi(e.rank)} tekSatir>{`#${e.rank}`}</Yazi>
            </View>
            <View style={stil.esnek}>
              <Yazi rol="satir" renk="soluk">{kisaTarih(e.periodStart, yerel)}</Yazi>
              <Yazi rol="buyukDeger" tekSatir style={stil.mono}>{sayiYaDa(kisaSayiMetin(e.score, seciliParaDili()), SIFIR.unmarked)}</Yazi>
            </View>
          </View>
        ))
      )}
    </View>
  );
};

const stil = StyleSheet.create({
  ust: { alignItems: 'center', gap: 8, paddingTop: 12 },
  secici: { gap: 8, paddingVertical: 8 },
  secenek: { paddingHorizontal: 12, paddingVertical: 8 },
  yukleniyor: { marginTop: 40 },
  kartlar: { gap: 12 },
  kart: { gap: 8 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  sagKutu: { alignItems: 'flex-end' },
  buyuk: { height: 34, textAlignVertical: 'center', fontVariant: ['tabular-nums'] },
  sag: { textAlign: 'right' },
  mono: { fontVariant: ['tabular-nums'] },
  siraSutunu: { width: 40 },
  daire: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
