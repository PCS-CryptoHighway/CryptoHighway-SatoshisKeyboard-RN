/**
 * TRAIN · Lessons kökü (Blok 519) — iOS `SKTrainKoku` (TI-1).
 *
 * Train dünyasının LESSONS pil tarafının KÖKÜ (`SkDunyaKoku` `(train,
 * lessons)`). Bölümler M0 sırasıyla (`M0/build/frags.js:64-72`): başlık ·
 * TODAY'S LESSON · PATHS · üçlü sayaç · TRUE MIND · PRACTICE · MASTERCLASS ·
 * HELP. Her sayı `GET /sk/train/home`dan; istemci hesap yapmaz. Her metin
 * katalogdan (`dil.ts`, iOS aynası); ders adı ve koşul sunucunun dilinde.
 *
 * DÜRÜSTLÜK: cevap gelene dek CONNECTING…, ulaşılamazsa OFFLINE, bayrak
 * kapalıysa (kodsuz 404) NOT OPEN ON THIS SERVER, yayında ders yoksa "No
 * lesson is open to play." — TODAY'S LESSON kartının tek satırında. Hata
 * gelince eski cevap SİLİNİR (bayat veri çizilmez). PRACTICE ve HELP her
 * hâlde çizilir: hedefleri gerçek ekranlardır.
 *
 * KÖPRÜLER: TODAY'S LESSON → LESSONS yolu (M0 `CONTINUE` → `train-lessons`;
 * oynatıcıyı kartın START'ı iter). PATHS → `trainYollar` yolu (RN'de bugün
 * dürüst boş kök). DŌJŌ → pil geçişi. TERMINAL → Fun kökü. ARCADE → yol.
 *
 * Tazeleme: açılış + odak + dünya tuşunun tekrar basışı + öne geliş. Döngü yok.
 */
import React from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SkAksiyonTusu, SkRozet, SkSanalDolarRozeti, SkYuzeyDegeri, SkYuzeyDurumu, SkYuzeyEtiketi, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { rdl } from '../../kabuk/tema';
import { his } from '../../kabuk/his';
import { useSkDurum } from '../../kabuk/durum';
import { useSkKaydirma } from '../../kabuk/kaydirma';
import { yolYurut } from '../../kabuk/yol';
import type { SkYol } from '../../kabuk/sozlesme';
import { skDunyayaGec } from '../../ekran/gezinme';
import { seciliParaDili, sayiMetni } from '../../sayi/sayi';
import { SifirYasasi } from '../../sifir/sifir';
import { buyukHarf } from '../../harf/harf';
import { useTmeEvi } from '../salon/durum';
import { floor1, sayiGosterilir, tamMi } from '../aktivite/trueMind';
import { t } from './dil';
import { guncelleSozu, oynanirMi, oyuncuDurumSozu, sureMetni, turAdi } from './bicim';
import { durumMetni, homeOku, kokDurumu, type KokDurumu } from './servis';
import type { DersKarti, TrainHome, Ustalik, Yol } from './tipler';
import { TrainSanalSatiri } from './bilesen';

export const useTrainHome = () => {
  const [durum, setDurum] = React.useState<KokDurumu>('soruluyor');
  const [home, setHome] = React.useState<TrainHome | null>(null);
  const yokla = React.useCallback(async () => {
    const s = await homeOku();
    if (s.hata) {
      setHome(null);
      setDurum(kokDurumu(s.hata));
      return;
    }
    setHome(s.veri);
    setDurum(s.veri.bugununDersi || s.veri.yollar.length > 0 ? 'acik' : 'bos');
  }, []);
  return { durum, home, yokla };
};

const tam = (n: number): string => sayiMetni(n, seciliParaDili(), { min: 0, max: 0 });

export const TrainKoku: React.FC<{ altPay: number }> = ({ altPay }) => {
  const r = rdl();
  const navigation = useNavigation();
  const kaydirma = useSkKaydirma('train');
  const tekrar = useSkDurum(s => s.tekrarBasis.train);
  const pilSec = useSkDurum(s => s.pilSec);
  const { durum, home, yokla } = useTrainHome();
  const tme = useTmeEvi();

  useFocusEffect(React.useCallback(() => { yokla(); }, [yokla]));
  React.useEffect(() => { if (tekrar > 0) yokla(); }, [tekrar, yokla]);
  React.useEffect(() => {
    const abone = AppState.addEventListener('change', s => { if (s === 'active') yokla(); });
    return () => abone.remove();
  }, [yokla]);

  const git = (yol: SkYol) => {
    his('light');
    yolYurut(yol, navigation as never);
  };

  return (
    <ScrollView
      testID="sk-train-koku"
      {...kaydirma}
      style={{ backgroundColor: r.zemin }}
      contentContainerStyle={[styles.govde, { paddingBottom: 12 + altPay }]}
    >
      <View style={styles.baslik}>
        <View style={styles.satir}>
          <SkYuzeyEtiketi metin={t('sk.cip.train')} bilgi="train.page" />
          <View style={styles.esnek} />
          <SkSanalDolarRozeti />
        </View>
        <TrainSanalSatiri />
      </View>

      <SkYuzeyKarti testID="train-bugun" baslik={t('sk.train.bolum.bugun')} bilgi="train.lesson">
        {home ? (
          home.bugununDersi ? <BugununDersi d={home.bugununDersi} git={() => git('trainDersler')} /> : <SkYuzeyDurumu metin={t('sk.train.kok.kapali')} />
        ) : (
          <SkYuzeyDurumu testID="train-kok-durum" metin={durumMetni(durum)} />
        )}
      </SkYuzeyKarti>

      {home && home.yollar.length > 0 ? <Yollar yollar={home.yollar} git={() => git('trainYollar')} /> : null}
      {home ? <Sayaclar s={home.sayaclar} /> : null}

      {tamMi(tme.data) ? (
        <SkYuzeyKarti
          testID="train-truemind"
                    bilgi="train.truemind"
          rozet={<SkRozet metin={buyukHarf(tme.data.league.name, 'kod')} rol={tme.data.league.slipping ? 'amber' : 'soluk'} bicim="ciplak" />}
        >
          <View style={styles.satir}>
            <SkYuzeyDegeri metin={floor1(tme.data.state.mindScore)} />
            <SkYazi rol="etiket" renk={r.soluk} tekSatir>
              {sayiGosterilir(tme.data.today.remaining) ? `${tam(tme.data.today.remaining)} ${t('tme.day.toGo')}` : t('tme.day.open')}
            </SkYazi>
            <View style={styles.esnek} />
            <Pressable accessibilityRole="button" onPress={() => git('trueMind')} style={styles.hedef}>
              <SkYazi rol="eylem" renk={r.vurgu} tekSatir>{`${t('sk.cip.true.mind')} ›`}</SkYazi>
            </Pressable>
          </View>
        </SkYuzeyKarti>
      ) : null}

      <SkYuzeyKarti testID="train-pratik" baslik={t('sk.train.bolum.pratik')} bilgi="train.practice">
        <View style={styles.satir}>
          <PratikTusu ad={t('sk.pil.dojo')} bas={() => pilSec('train', 'dojo')} />
          <PratikTusu ad={t('sk.cekmece.terminal')} bas={() => { pilSec('terminal', 'fun'); skDunyayaGec(navigation, 'terminal'); }} />
          <PratikTusu ad={t('sk.cip.arcade')} bas={() => yolYurut('arcade', navigation as never)} />
        </View>
      </SkYuzeyKarti>

      {home ? <UstalikKarti u={home.ustalik} git={() => git('trainUstalik')} /> : null}

      <SkYuzeyKarti testID="train-yardim" baslik={t('HELP')}>
        <YardimSatiri ad={t('sk.cip.tutorials')} bas={() => git('tutorials')} />
        <View style={[styles.cizgi, { backgroundColor: r.cizgi }]} />
        <YardimSatiri ad={t('sk.cip.lfa')} bas={() => git('lfa')} />
      </SkYuzeyKarti>
    </ScrollView>
  );
};

const BugununDersi: React.FC<{ d: DersKarti; git: () => void }> = ({ d, git }) => {
  const r = rdl();
  const sure = sureMetni(d.sure);
  const durum = oyuncuDurumSozu(d.oyuncuDurumu);
  return (
    <View style={styles.dikey}>
      <SkYazi rol="kartBasligi" renk={r.amber} tekSatir>{d.baslik}</SkYazi>
      <SkYuzeyDurumu metin={d.vaat} />
      <View style={styles.satir}>
        <SkRozet metin={turAdi(d.tur)} rol="amber" />
        {sure ? <SkYazi rol="etiket" renk={r.soluk} tekSatir>{sure}</SkYazi> : null}
        <View style={styles.esnek} />
        {durum ? <SkYazi rol="etiket" renk={r.soluk} tekSatir>{durum}</SkYazi> : null}
      </View>
      {d.kosul ? <SkYuzeyDurumu metin={d.kosul} /> : null}
      {d.oyuncuDurumu !== 'kilitli' ? (
        <SkAksiyonTusu
          testID="train-bugun-tus"
          etiket={!oynanirMi(d.kalip) ? guncelleSozu() : d.oyuncuDurumu === 'devam' ? t('daily.return.cta.continue') : t('sk.train.eylem.basla')}
          acik={oynanirMi(d.kalip)}
          renk={r.amber}
          bicim="birincil"
          asgariYukseklik={44}
          basildi={git}
        />
      ) : null}
    </View>
  );
};

const Yollar: React.FC<{ yollar: Yol[]; git: () => void }> = ({ yollar, git }) => {
  const r = rdl();
  return (
    <SkYuzeyKarti testID="train-yollar" baslik={t('sk.train.bolum.yollar')} bilgi="train.paths">
      {yollar.map(y => (
        <Pressable key={y.id} accessibilityRole="button" onPress={git} style={styles.dikey}>
          <View style={styles.satir}>
            <SkYazi rol="satirMetni" renk={y.kilitli ? r.soluk : r.metin} tekSatir>{y.ad}</SkYazi>
            <View style={styles.esnek} />
            <SkYazi rol="satirMetni" renk={r.soluk} tekSatir>{`${tam(y.biten)}/${tam(y.yayindaki)}`}</SkYazi>
          </View>
          {/* M0 `bar`: oran yalnız çubuğun geometrisi (biten / yayındaki). */}
          <View style={[styles.cubuk, { backgroundColor: r.cizgi }]}>
            <View style={[styles.cubukDolu, { backgroundColor: r.amber, transform: [{ scaleX: y.yayindaki > 0 ? y.biten / y.yayindaki : 0 }] }]} />
          </View>
          {y.kilitli && y.kosul ? <SkYuzeyDurumu metin={y.kosul} /> : null}
        </Pressable>
      ))}
    </SkYuzeyKarti>
  );
};

const Sayaclar: React.FC<{ s: TrainHome['sayaclar'] }> = ({ s }) => {
  const r = rdl();
  const kutu = (_etiket: string, anahtar: string, deger: string) => (
    <View style={styles.esnek} key={anahtar}>
      <SkYuzeyKarti yogun>
        <SkYuzeyEtiketi metin={t(anahtar)} />
        <SkYuzeyDegeri metin={deger} renk={r.amber} />
      </SkYuzeyKarti>
    </View>
  );
  return (
    <View testID="train-sayaclar" style={styles.satir}>
      {kutu('LESSONS', 'sk.train.bolum.dersler', tam(s.bitenDers))}
      {kutu('SCORECARD AVG', 'sk.train.etiket.karneOrtalama', s.karneOrtalamasi === null ? '—' : tam(Math.round(s.karneOrtalamasi)))}
      {kutu('Daily Streak', 'sk.train.etiket.seri', s.dailyStreak > 0 ? tam(s.dailyStreak) : SifirYasasi.dayOne)}
    </View>
  );
};

/** MASTERCLASS — yayında ders 0 iken ÇİZİLMEZ (D10). */
const UstalikKarti: React.FC<{ u: Ustalik; git: () => void }> = ({ u, git }) => {
  const r = rdl();
  if (u.yayindakiDers <= 0) return null;
  return (
    <SkYuzeyKarti testID="train-ustalik" baslik={t('sk.train.bolum.ustalik')} bilgi="train.masterclass">
      <Pressable accessibilityRole="button" onPress={git} style={styles.dikey}>
        <View style={styles.satir}>
          <SkYuzeyDegeri metin={tam(u.yayindakiDers)} renk={r.amber} />
          <View style={styles.esnek} />
          <SkYazi rol="eylem" renk={r.soluk}>›</SkYazi>
        </View>
        {!u.acik && u.kosul ? <SkYuzeyDurumu metin={u.kosul} /> : null}
      </Pressable>
    </SkYuzeyKarti>
  );
};

const PratikTusu: React.FC<{ ad: string; bas: () => void }> = ({ ad, bas }) => {
  const r = rdl();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => { his('light'); bas(); }}
      style={[styles.pratik, { borderColor: r.cizgi }]}
    >
      <SkYazi rol="etiket" renk={r.soluk} tekSatir>{ad}</SkYazi>
    </Pressable>
  );
};

const YardimSatiri: React.FC<{ ad: string; bas: () => void }> = ({ ad, bas }) => {
  const r = rdl();
  return (
    <Pressable accessibilityRole="button" onPress={() => { his('light'); bas(); }} style={[styles.satir, styles.yardim]}>
      <SkYazi rol="satirMetni" renk={r.metin} tekSatir>{ad}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="eylem" renk={r.soluk}>›</SkYazi>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  govde: { padding: 12, gap: 12 },
  baslik: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dikey: { gap: 6 },
  esnek: { flex: 1 },
  hedef: { minHeight: 44, justifyContent: 'center' },
  cubuk: { height: 3, overflow: 'hidden' },
  cubukDolu: { height: 3, width: '100%', transformOrigin: 'left' },
  cizgi: { height: 1 },
  pratik: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 6, paddingVertical: 8 },
  yardim: { minHeight: 44 },
});
