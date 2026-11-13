/**
 * TRAIN ortak parçaları (Blok 519) — iOS `SKDersKarti` · `SKTurDurumu` ·
 * `SKKarne` · `SKDefter`. Bileşen kuralı (`ekran/SkYuzey.tsx`): kart +
 * etiket + değer + tek satır durum; nesir ⓘ'de. Hesap yok: her sayı DTO'dan.
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { OLCU } from '../../kabuk/tema';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { rdl } from '../../kabuk/tema';
import type { SkRol } from '../../ekran/tema';
import { t, tf } from './dil';
import {
  dersBilgiKimligi, kalanSure, seferDurumRolu, seferDurumSozu, sureMetni,
  turAdi, turDurumRolu, turDurumSozu,
  guncelleSozu,
  oynanirMi,
} from './bicim';
import { hataMetni, kararReddiMi, type TrainHatasi } from './servis';
import { fx } from '../../fx/fx';
import type { DersKarti, Sefer, Tur } from './tipler';
import { turEtiketi } from './defter/sunum';
import { cift as ikiliCift, gorunurDurumu as ikiliGorunur, seritCifti, seritSayaci } from './kalip/ikili/sunum';

const renk = (rol: SkRol): string => (rdl() as unknown as Record<string, string>)[rol];

// ── Ders kartı (M0 `train-lessons` kartı) ────────────────────────────────

/**
 * Başlık + ⓘ + tür rozeti · vaat · süre + durum + START. Kilitliyse START
 * yok; sunucunun TEK satır koşulu (KARAR 15/61; "LOCKED" sözü yok).
 * Çizilmeyen: "9 min" · "quiz" · "+25 gold" (TRAIN notu §1.6).
 */
export const TrainDersKarti: React.FC<{ kart: DersKarti; ac: () => void }> = ({ kart, ac }) => {
  const sure = sureMetni(kart.sure);
  return (
    <SkYuzeyKarti
      testID={`train-ders-${kart.id}`}
      baslik={kart.baslik}
      bilgi={dersBilgiKimligi(kart.id)}
      rozet={<SkRozet metin={turAdi(kart.tur)} rol="amber" />}
    >
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{kart.vaat}</SkYazi>
      {kart.oyuncuDurumu === 'kilitli' ? (
        <SkYuzeyDurumu metin={kart.kosul ?? t('sk.train.hata.LESSON_LOCKED')} />
      ) : (
        <View style={styles.satir}>
          {sure ? <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{sure}</SkYazi> : null}
          {kart.oyuncuDurumu === 'bitti' ? <SkRozet metin={t('sk.train.durum.bitti')} bicim="ciplak" /> : null}
          {kart.oyuncuDurumu === 'devam' ? <SkRozet metin={t('sk.train.durum.acik')} rol="vurgu" nokta /> : null}
          <View style={styles.esnek} />
          {oynanirMi(kart.kalip) ? (
            <View style={styles.tus}>
              <SkAksiyonTusu testID={`train-basla-${kart.id}`} etiket={t('sk.train.eylem.basla')} bicim="birincil" basildi={ac} />
            </View>
          ) : null}
        </View>
      )}
      {/* X82 · iOS `SKDersKarti` I-P09c d2: uzun söz kendi satırında, tam genişlik (kartın dışına taşmaz). */}
      {kart.oyuncuDurumu !== 'kilitli' && !oynanirMi(kart.kalip) ? (
        <SkAksiyonTusu testID={`train-guncelle-${kart.id}`} etiket={guncelleSozu()} bicim="birincil" asgariYukseklik={44} acik={false} basildi={ac} />
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── Durum şeridi ─────────────────────────────────────────────────────────

/**
 * Tur sayacı · sembol · geri sayım · rozet · TEK satır sebep. Geri sayım
 * yalnız GÖSTERİMDİR: sıfıra varınca oynatıcı sunucuya yeniden sorar.
 */
export const TrainTurDurumu: React.FC<{
  sefer: Sefer;
  tur: Tur | null;
  hata: TrainHatasi | null;
  /** R-A (iOS `SKTurDurumu.yenidenSor`, Blok 535-a): okuma düştüyse satır dokunulur ve oynatıcı yeniden sorar. */
  yenidenSor?: () => void;
  sureDoldu: () => void;
  /**
   * P10 `ikili` dersinde ders sabiti `ROUND` (yoksa `null`); başka derste verilmez. iOS `SKTurDurumu`: ikili turda sayaç
   * kartıyla TEK kaynak (`seritSayaci`: sunucunun `sayac.olculen / boyu`; tur yoksa 0 / ROUND) ve etiket oynanan çift
   * (`seritCifti`, «BTC/PAXG»; turun yer tutucu sembolü «BTCUSDT · —» okunmaz).
   */
  ikiliTurBoyu?: number | null;
}> = ({ sefer, tur, hata, yenidenSor, sureDoldu, ikiliTurBoyu }) => {
  const n = tur?.sira ?? sefer.bitenTur;
  const ikili = tur ? tur.kalip === 'ikili' : ikiliTurBoyu !== undefined;
  const ig = tur && ikili ? ikiliGorunur(tur.gorunurDurum) : null;
  const is = ikili ? seritSayaci(ig, tur !== null, ikiliTurBoyu ?? null) : null;
  const sayac = ikili
    ? tf('sk.train.durum.turSayaci', is ? String(is.n) : '—', is ? String(is.boyu) : '—')
    : sefer.hedefTur !== null
      ? tf('sk.train.durum.turSayaci', String(n), String(sefer.hedefTur))
      : `${t('sk.train.etiket.tur')} ${n}`;
  const ic = ikili ? seritCifti(ig) : null;
  const etiket = !tur ? null : ikili ? (ic ? ikiliCift(ic.a, ic.b) : null) : turEtiketi(tur.kalip, tur.sembol, tur.aralik);
  const acik = sefer.durum === 'ACIK';
  const rozetMetni = !acik || !tur ? seferDurumSozu(sefer.durum) : turDurumSozu(tur.durum);
  const rozetRolu = !acik || !tur ? seferDurumRolu(sefer.durum) : turDurumRolu(tur.durum);
  const sebep = hata ? hataMetni(hata) : tur?.durum === 'VOID' || sefer.durum === 'VOID' ? t('sk.train.durum.void') : null;
  const bitis = acik && sefer.siradakiTur ? Date.parse(sefer.siradakiTur) : NaN;
  return (
    <SkYuzeyKarti yogun testID="train-tur-durumu">
      <View style={styles.satir}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{sayac}</SkYazi>
        {/* iOS X133-b: şerit sayacının yanı defter başlığıyla TEK kaynak (`turEtiketi`: kısa ad, okunur aralık). */}
        {etiket ? <SkYazi testID="train-tur-etiketi" rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi> : null}
        <View style={styles.esnek} />
        {Number.isFinite(bitis) ? <GeriSayim bitis={bitis} doldu={sureDoldu} /> : null}
        <SkRozet metin={rozetMetni} rol={rozetRolu} />
      </View>
      {sebep && yenidenSor ? (
        <Pressable testID="train-yeniden-sor" accessibilityRole="button" accessibilityHint={t('common.retry')} onPress={() => { fx.eylem('action', 'light'); yenidenSor(); }} style={styles.yenidenSor}>
          <SkYuzeyDurumu metin={sebep} renk={hata && kararReddiMi(hata) ? renk('zarar') : undefined} />
        </Pressable>
      ) : sebep ? <SkYuzeyDurumu metin={sebep} renk={hata && kararReddiMi(hata) ? renk('zarar') : undefined} /> : null}
    </SkYuzeyKarti>
  );
};

/** Saat yalnız bu satırda tıkar; ekrandan kalkınca durur. */
export const GeriSayim: React.FC<{ bitis: number; doldu?: () => void; rol?: 'satirMetni' | 'buyukDeger' }> = ({
  bitis, doldu, rol = 'satirMetni',
}) => {
  const [simdi, setSimdi] = React.useState(Date.now());
  const bildirildi = React.useRef(false);
  React.useEffect(() => {
    bildirildi.current = false;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitis]);
  const kalan = bitis - simdi;
  React.useEffect(() => {
    if (kalan <= 0 && !bildirildi.current) {
      bildirildi.current = true;
      doldu?.();
    }
  }, [kalan, doldu]);
  return (
    <SkYazi rol={rol} renk={kalan > 0 ? renk('amber') : renk('soluk')} tekSatir>
      {kalanSure(kalan)}
    </SkYazi>
  );
};

// ── Karne — R-D: `karne/TrainKarne.tsx` (iOS SKKarne · SKOgretmenCumlesi · SKKalipKarnesi) ──

export { TrainKarne } from './karne/TrainKarne';

// ── Defter — R-C: saf sunum `defter/sunum.ts`, çizim `defter/TrainDefter.tsx` (iOS SKDefterSunum · SKDefter) ──

export { TrainDefter } from './defter/TrainDefter';

/** Ekran altı tek satır — kök, liste, oynatıcı aynı rol (TI-K rol süpürmesi). */
export const TrainSanalSatiri: React.FC = () => <SkYuzeyDurumu metin={t('sk.train.kok.apple')} />;

/**
 * İtilen Train ekranının çerçevesi — geri + başlık (iOS `pageTitle`); kabuğun
 * itilen boş kökü (`SkBosKokEkrani`) ile aynı çubuk.
 */
export const TrainItilenEkran: React.FC<{ baslik: string; testID: string; children: React.ReactNode }> = ({ baslik, testID, children }) => {
  const r = rdl();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View testID={testID} style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi }]}>
        <Pressable
          testID={`${testID}-geri`}
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={styles.geri}
        >
          <SkYazi rol="bolum" renk={r.metin}>‹</SkYazi>
        </Pressable>
        <SkYazi rol="bolum" renk={r.metin} tekSatir style={styles.esnek}>{baslik}</SkYazi>
      </View>
      <ScrollView contentContainerStyle={[styles.govde, { paddingBottom: 12 + insets.bottom }]}>{children}</ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  baslikCubugu: { height: OLCU.hedef, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { width: OLCU.hedef - 12, height: OLCU.hedef, justifyContent: 'center' },
  govde: { padding: 12, gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  /** iOS `minHeight: 44` dokunma alanı; satırın görünümü aynı. */
  yenidenSor: { minHeight: 44, justifyContent: 'center' },
  tus: { flexShrink: 0 },
  cizgi: { height: 1, marginVertical: 4 },
  defterTuru: { gap: 4 },
});
