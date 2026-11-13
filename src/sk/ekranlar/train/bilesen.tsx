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
import { SkAksiyonTusu, SkParaCipi, SkRozet, SkSanalDolarRozeti, SkYuzeyDurumu, SkYuzeyKarti } from '../../ekran/SkYuzey';
import { SkYazi } from '../../kabuk/SkYazi';
import { rdl } from '../../kabuk/tema';
import type { SkRol } from '../../ekran/tema';
import { fiyatDolar, seciliParaDili } from '../../sayi/sayi';
import { t, tf } from './dil';
import {
  aralik, dersBilgiKimligi, kalanSure, para, pnl, pnlRolu, seferDurumRolu, seferDurumSozu, sureMetni,
  turAdi, turDurumRolu, turDurumSozu,
  guncelleSozu,
  oynanirMi,
} from './bicim';
import { hataMetni, kararReddiMi, type TrainHatasi } from './servis';
import { fx } from '../../fx/fx';
import type { DersKarti, Dolum, HamNesne, Sefer, Tur } from './tipler';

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
}> = ({ sefer, tur, hata, yenidenSor, sureDoldu }) => {
  const n = tur?.sira ?? sefer.bitenTur;
  const sayac = sefer.hedefTur !== null
    ? tf('sk.train.durum.turSayaci', String(n), String(sefer.hedefTur))
    : `${t('sk.train.etiket.tur')} ${n}`;
  const acik = sefer.durum === 'ACIK';
  const rozetMetni = !acik || !tur ? seferDurumSozu(sefer.durum) : turDurumSozu(tur.durum);
  const rozetRolu = !acik || !tur ? seferDurumRolu(sefer.durum) : turDurumRolu(tur.durum);
  const sebep = hata ? hataMetni(hata) : tur?.durum === 'VOID' || sefer.durum === 'VOID' ? t('sk.train.durum.void') : null;
  const bitis = acik && sefer.siradakiTur ? Date.parse(sefer.siradakiTur) : NaN;
  return (
    <SkYuzeyKarti yogun testID="train-tur-durumu">
      <View style={styles.satir}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{sayac}</SkYazi>
        {tur ? <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{`${tur.sembol} · ${aralik(tur.aralik)}`}</SkYazi> : null}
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

// ── Karne: brüt → ücret → net ────────────────────────────────────────────

const p1xAlani = (o: HamNesne | null | undefined, ad: string): number | null => {
  const v = o?.[ad];
  return typeof v === 'number' && Number.isInteger(v) ? v : null;
};

const KarneSatiri: React.FC<{ etiket: string; deger?: string; rol?: SkRol; buyuk?: boolean }> = ({ etiket, deger, rol = 'metin', buyuk }) => (
  <View style={styles.satir}>
    <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
    <View style={styles.esnek} />
    {deger !== undefined ? <SkYazi rol={buyuk ? 'buyukDeger' : 'satirMetni'} renk={renk(rol)} tekSatir>{deger}</SkYazi> : null}
  </View>
);

/**
 * İki katman, tek kart: son kapanan turun brüt (sunucu verdiyse) → ücret →
 * [funding] → net; altında sefer (KARAR 39: başlangıç 0 → bakiye satırı yok,
 * bakiye = NET). Brüt, net + ücretten GERİ TÜRETİLMEZ. Ödül yalnız `odul.gold`.
 */
export const TrainKarne: React.FC<{ sefer: Sefer; tur: Tur | null }> = ({ sefer, tur }) => {
  const brut = p1xAlani(tur?.sonuc, 'brutP1x');
  const funding = tur?.sonuc?.funding as HamNesne | undefined;
  const fNet = p1xAlani(funding, 'netP1x');
  const netYok = sefer.baslangicP1x === 0;
  const puan = sefer.karne?.puan;
  return (
    <SkYuzeyKarti testID="train-karne" baslik={t('sk.train.etiket.karne')} bilgi="train.lesson" rozet={<SkSanalDolarRozeti />}>
      {tur && tur.netP1x !== null ? (
        <>
          {brut !== null ? <KarneSatiri etiket={t('sk.train.etiket.brut')} deger={pnl(brut)} rol={pnlRolu(brut)} /> : null}
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(tur.ucretP1x))} />
          {fNet !== null ? <KarneSatiri etiket={t('sk.train.etiket.funding')} deger={pnl(fNet)} rol={pnlRolu(fNet)} /> : null}
          <KarneSatiri etiket={t('sk.train.etiket.net')} deger={pnl(tur.netP1x)} rol={pnlRolu(tur.netP1x)} buyuk />
          <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
        </>
      ) : null}
      <KarneSatiri
        etiket={netYok ? `${t('sk.train.etiket.sefer')} · ${t('sk.train.etiket.net')}` : t('sk.train.etiket.sefer')}
        deger={netYok ? pnl(sefer.bakiyeP1x) : para(sefer.bakiyeP1x)}
        rol={netYok ? pnlRolu(sefer.bakiyeP1x) : 'metin'}
        buyuk
      />
      {typeof puan === 'number' && Number.isFinite(puan) ? (
        <KarneSatiri etiket={t('sk.train.etiket.karne')} deger={String(Math.round(puan))} />
      ) : null}
      {typeof sefer.odul?.gold === 'number' ? (
        <View style={styles.satir}>
          <View style={styles.esnek} />
          <SkParaCipi deger={`+${sefer.odul.gold}`} birim="gold" />
        </View>
      ) : null}
    </SkYuzeyKarti>
  );
};

// ── Defter ───────────────────────────────────────────────────────────────

const DolumSatiri: React.FC<{ d: Dolum }> = ({ d }) => {
  const dil = seciliParaDili();
  const f = Number(d.fiyat);
  return (
    <View style={styles.satir}>
      <SkYazi rol="satirMetni" renk={renk(d.yon === 'BUY' ? 'veri' : 'zarar')} tekSatir>
        {t(d.yon === 'BUY' ? 'sk.m3.piyasa.emir.al' : 'sk.m3.piyasa.emir.sat')}
      </SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>
        {`${Number.isFinite(f) ? fiyatDolar(f, dil) : d.fiyat} × ${dil === 'tr' ? d.adet.replace('.', ',') : d.adet}`}
      </SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.etiket.ucret', para(d.ucretP1x))}</SkYazi>
    </View>
  );
};

/** Seferin akan defteri (KARAR 2), en yeni tur üstte; dolumlar satırın kanıtı. */
export const TrainDefter: React.FC<{ turlar: Tur[] }> = ({ turlar }) => {
  const sirali = [...turlar].sort((a, b) => b.sira - a.sira);
  return (
    <SkYuzeyKarti testID="train-defter" baslik={t('sk.train.etiket.defter')} bilgi="train.lesson">
      {sirali.length === 0 ? (
        <SkYuzeyDurumu metin={t('sk.m3.durum.bos')} />
      ) : (
        sirali.map((tur, i) => (
          <View key={tur.id} style={styles.defterTuru}>
            <View style={styles.satir}>
              <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{`${t('sk.train.etiket.tur')} ${tur.sira}`}</SkYazi>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{`${tur.sembol} · ${aralik(tur.aralik)}`}</SkYazi>
              <View style={styles.esnek} />
              {tur.netP1x !== null ? <SkYazi rol="satirMetni" renk={renk(pnlRolu(tur.netP1x))} tekSatir>{pnl(tur.netP1x)}</SkYazi> : null}
              <SkRozet metin={turDurumSozu(tur.durum)} rol={turDurumRolu(tur.durum)} />
            </View>
            {tur.dolumlar.map((d, j) => <DolumSatiri key={j} d={d} />)}
            {i < sirali.length - 1 ? <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} /> : null}
          </View>
        ))
      )}
    </SkYuzeyKarti>
  );
};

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
