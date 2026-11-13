/**
 * TRAIN · P10 (kalıp `ikili`) parçaları (R-10) — iOS görünümleri (02ef7a50):
 *   · `P10Sayac`          — kare 1: LAST PAIR · LAST MEASURE · YOUR ROUND (`SKP10Sayac`, `gorunurDurum.sayac`).
 *   · `P10CiftSecici`     — kare 2: FIRST COIN · SECOND COIN (birinciyle aynı coin kapalı) + seçili çiftin TEK fiyat satırı.
 *   · `P10TahminSurgusu`  — kare 2: −1…+1 sürgü, adım ±1/STEP (Server `adimSiniri`); dokunulmadan «—».
 *   · `P10IkiCizgi`       — kare 2: iki normalleştirilmiş çizgi (ilk = 100, SUNUCU böler) + 15·30·90 pencere dikeyleri
 *                           (`SKTrainGrafigi.IkiCizgi`: Canvas, kendi kaynağı yok → burada `react-native-svg`; WebView yok).
 *   · `KorelasyonOlcegi`  — kare 3: −1…+1 ölçek, ±0,5 ve 0 çentik, bölge şeridi, ölçülen + tahmin işareti.
 *   · `P10OlcumAlani`     — kare 3: kilitten önce «The measure is closed», sonra 15/30/90/120/AVG · bölge · tahmin · fark.
 *   · `P10TahminSatiri`   — defter satırı: #n · çift · tahmin · rozet + bekleme/VOID/ölçüm alt satırı + kilit anı.
 *   · `P10BosListe`       — ortak boş-durum reçetesi (başlık · sebep · kapı «PICK A PAIR»).
 *   · `P10Karnesi`        — kare 4 (tablo + defter + oran) · kare 5 tur karnesi (`SKP10Karnesi`, `ikiliEki.karne`).
 * Hiçbir parça hesap yapmaz (KARAR 61); her sayı sunucunun, biçim `sunum.ts`. Yeni renk rolü yok (B serisi veri tonu, §4 S6).
 */
import React from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Line, Polyline } from 'react-native-svg';
import { SkAksiyonTusu, SkParaCipi, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { fiyatDolar } from '../../../../sayi/sayi';
import { seciliParaDili } from '../../../../para/sanalDolar';
import { t, tf } from '../../dil';
import { KarneSatiri } from '../../karne/TrainKarne';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import { SkSegmentSecici } from '../../parcalar/SkSegmentSecici';
import { SkKaydirici } from '../../parcalar/SkKaydirici';
import {
  BOS, adimSiniri, ondalik, bolgeAraligi, bolgeMetni, bolgeRolu, cift, defterGorunur, fiyatSatiri, kare4, kare5, olcekKonumu, pencereAraligi,
  pencereR, r, saatMetni, tahminAltMetni, tamMetni, tarih,
  type Bolge, type DefterSatiri, type Hucre, type KarneRolu, type Sayac, type Tahmin, type TabloSatiri,
} from './sunum';

export const useRenk = () => {
  const c = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => c(rol, '', alfa);
};
const KARNE_ROLU: Record<KarneRolu, SkRol> = { metin: 'metin', soluk: 'soluk', veri: 'veri', kazanc: 'kazanc', zarar: 'zarar', vurgu: 'vurgu' };

// ── Kare 1 · sayaç ───────────────────────────────────────────────────────

export const P10Sayac: React.FC<{ sayac: Sayac | null }> = ({ sayac }) => {
  const renk = useRenk();
  const hucreler: Array<[string, string, string]> = [
    ['sonCift', t('sk.train.p10.sayac.sonCift'), sayac?.sonCift ? cift(sayac.sonCift.a, sayac.sonCift.b) : BOS],
    ['sonOlcum', t('sk.train.p10.sayac.sonOlcum'), r(sayac?.sonOlcum ?? null)],
    ['tur', t('sk.train.p10.sayac.tur'), sayac ? `${tamMetni(sayac.olculen)}/${tamMetni(sayac.boyu)}` : BOS],
  ];
  return (
    <View testID="p10-sayac" style={styles.satir8Ust}>
      {hucreler.map(([k, etiket, deger]) => (
        <View key={k} style={styles.hucre}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
          <SkYazi testID={`p10-sayac-${k}`} rol="buyukDeger" renk={renk('metin')} mono tekSatir>{deger}</SkYazi>
        </View>
      ))}
    </View>
  );
};

// ── Kare 2 · çift seçici ─────────────────────────────────────────────────

export const P10CiftSecici: React.FC<{
  birinciler: readonly string[]; ikinciler: readonly string[]; a: string | null; b: string | null;
  fiyatlar: Readonly<Record<string, number>>; acik: boolean; secA: (c: string) => void; secB: (c: string) => void;
}> = ({ birinciler, ikinciler, a, b, fiyatlar, acik, secA, secB }) => {
  const renk = useRenk();
  // TF 2015 T3: fiyat düğme altında değil, seçili çiftin tek satırında (pilot :555).
  const satir = fiyatSatiri(a, b, fiyatlar, x => fiyatDolar(x, seciliParaDili()));
  return (
    <View testID="p10-cift" style={styles.dikey6}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p10.birinciCoin')}</SkYazi>
      <SkSegmentSecici testID="p10-a" ogeler={birinciler.map(c => ({ deger: c, ad: c }))} secili={a} acik={acik} sec={secA} />
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p10.ikinciCoin')}</SkYazi>
      <SkSegmentSecici testID="p10-b" ogeler={ikinciler.map(c => ({ deger: c, ad: c }))} secili={b} acik={acik} kapali={a === null ? [] : [a]} sec={secB} />
      {satir !== null ? <SkYazi testID="p10-fiyat" rol="satirMetni" renk={renk('metin')} mono tekSatir>{satir}</SkYazi> : null}
    </View>
  );
};

// ── Kare 2 · tahmin sürgüsü ──────────────────────────────────────────────

export const P10TahminSurgusu: React.FC<{ adim: number | null; step: number; acik: boolean; degisti: (a: number) => void }> = ({ adim, step, acik, degisti }) => {
  const renk = useRenk();
  // K19: ekrandaki etiket + değer sürgünün erişim adı/değeri (dokunulmadan «—», «0» değil).
  const etiket = t('sk.train.p10.tahminEtiketi');
  const deger = r(adim === null ? null : adim * step);
  const sinir = adimSiniri(step);
  return (
    <View testID="p10-surgu" style={styles.dikey4}>
      <View style={styles.satir8}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p10-tahmin" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{deger}</SkYazi>
      </View>
      <SkKaydirici testID="p10-kaydirici" deger={adim ?? 0} min={-sinir} max={sinir} adim={1} acik={acik && sinir > 0}
        erisimEtiketi={etiket} erisimDegeri={deger} degisiyor={degisti} birakildi={degisti} />
    </View>
  );
};

// ── Kare 2 · iki çizgi ───────────────────────────────────────────────────

export const IKI_CIZGI = { yukseklik: 240, etiketPayi: 16, kalinlik: 1.5, bAlfa: 0.5, soluk: 0.45, payOrani: 0.04, payTabani: 0.5 } as const;
/** Zaman → x (ilk..son bar), değer → y (iki serinin ortak min..max, %4 pay, en az 0,5). Biçim dönüşümü, hesap değil. */
export const ikiCizgiOlcegi = (s: { t: readonly number[]; a: readonly number[]; b: readonly number[] }, w: number, h: number) => {
  const t0 = s.t[0];
  const t1 = s.t[s.t.length - 1];
  if (!(s.t.length >= 2 && s.a.length === s.t.length && s.b.length === s.t.length) || !(t1 > t0) || !(w > 0) || !(h > 0)) return null;
  const hepsi = [...s.a, ...s.b];
  const mn = Math.min(...hepsi);
  const mx = Math.max(...hepsi);
  const pay = Math.max((mx - mn) * IKI_CIZGI.payOrani, IKI_CIZGI.payTabani);
  const v0 = mn - pay;
  const v1 = mx + pay;
  return { x: (z: number) => (w * (z - t0)) / (t1 - t0), y: (v: number) => h - (h * (v - v0)) / (v1 - v0) };
};

export const P10IkiCizgi: React.FC<{
  seri: { t: number[]; a: number[]; b: number[] }; dikeyler: ReadonlyArray<{ gun: number; zamanMs: number }>;
  baslikA: string; baslikB: string; cevrimdisi: boolean;
}> = ({ seri, dikeyler, baslikA, baslikB, cevrimdisi }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const h = IKI_CIZGI.yukseklik - IKI_CIZGI.etiketPayi - 20;
  const o = ikiCizgiOlcegi(seri, w, h);
  const nokta = (s: readonly number[]) => (o ? s.map((v, i) => `${o.x(seri.t[i])},${o.y(v)}`).join(' ') : '');
  const renkA = renk('veri');
  const renkB = renk('veri', IKI_CIZGI.bAlfa);
  return (
    <View testID="p10-iki-cizgi" accessible accessibilityLabel={`${baslikA} · ${baslikB}`} style={[styles.ikiCizgi, cevrimdisi && styles.soluk]}>
      <View style={styles.satir12}>
        {([[baslikA, renkA], [baslikB, renkB]] as const).map(([ad, c]) => (
          <View key={ad} style={styles.satir4}>
            <View style={[styles.lejant, { backgroundColor: c }]} />
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{ad}</SkYazi>
          </View>
        ))}
      </View>
      <View style={styles.esnek} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
        {o ? (
          <>
            <Svg width={w} height={h}>
              {dikeyler.map(d => (
                <Line key={d.gun} x1={o.x(d.zamanMs)} x2={o.x(d.zamanMs)} y1={0} y2={h} stroke={renk('soluk')} strokeWidth={1} strokeDasharray="3,3" />
              ))}
              <Polyline testID="p10-cizgi-a" points={nokta(seri.a)} fill="none" stroke={renkA} strokeWidth={IKI_CIZGI.kalinlik} />
              <Polyline testID="p10-cizgi-b" points={nokta(seri.b)} fill="none" stroke={renkB} strokeWidth={IKI_CIZGI.kalinlik} />
            </Svg>
            <View style={styles.dikeyEtiketleri}>
              {dikeyler.map(d => (
                <SkYazi key={d.gun} testID={`p10-dikey-${d.gun}`} rol="etiket" renk={renk('soluk')} tekSatir
                  style={[styles.dikeyEtiketi, { left: o.x(d.zamanMs) - 20 }]}>{tamMetni(d.gun)}</SkYazi>
              ))}
            </View>
          </>
        ) : null}
      </View>
    </View>
  );
};

// ── Kare 3 · ölçek ───────────────────────────────────────────────────────

export const KorelasyonOlcegi: React.FC<{ olculen: number | null; tahmin: number | null; bolge: Bolge | null }> = ({ olculen, tahmin, bolge }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const ar = bolge ? bolgeAraligi(bolge) : null;
  return (
    <View testID="p10-olcek" style={styles.olcek} importantForAccessibility="no-hide-descendants" onLayout={e => setW(e.nativeEvent.layout.width)}>
      <View style={[styles.olcekRay, styles.tamRay, { backgroundColor: renk('cizgi') }]} />
      {ar ? <View testID="p10-olcek-bolge" style={[styles.olcekRay, { left: w * ar[0], width: w * ar[1], backgroundColor: renk(bolgeRolu(bolge), 0.35) }]} /> : null}
      {[-0.5, 0, 0.5].map(c => <View key={c} style={[styles.centik, { left: w * olcekKonumu(c), backgroundColor: renk('soluk') }]} />)}
      {tahmin !== null ? <View testID="p10-olcek-tahmin" style={[styles.isaret, { left: w * olcekKonumu(tahmin) - 5, backgroundColor: renk('metin') }]} /> : null}
      {olculen !== null ? <View testID="p10-olcek-olculen" style={[styles.isaret, { left: w * olcekKonumu(olculen) - 5, backgroundColor: renk(bolgeRolu(bolge)) }]} /> : null}
    </View>
  );
};

// ── Kare 3 · ölçüm alanı ─────────────────────────────────────────────────

const Satir: React.FC<{ etiket: string; deger: string; rol?: SkRol; testID?: string }> = ({ etiket, deger, rol = 'metin', testID }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir8}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi testID={testID} rol="satirMetni" renk={renk(rol)} mono tekSatir>{deger}</SkYazi>
    </View>
  );
};

/** Pencere tarihi satırı «2026-07-08 → 2026-11-04 · 120 closed days» (sayılar sunucunun + ders sabitleri). */
export const pencereTarihiMetni = (pencereMs: number, nmax: number, ivms: number): string => {
  const p = pencereAraligi(pencereMs, nmax, ivms);
  return tf('sk.train.p10.pencereTarihi', tarih(p.basMs), tarih(p.sonMs), tamMetni(nmax));
};

export const P10OlcumAlani: React.FC<{ tahmin: Tahmin | null; pencereler: readonly number[]; nmax: number; ivms: number; simdiMs: number }> = ({
  tahmin: x, pencereler, nmax, ivms, simdiMs,
}) => {
  const renk = useRenk();
  const o = x?.olcum ?? null;
  return (
    <View testID="p10-olcum" style={styles.dikey8}>
      {x && o ? (
        <>
          <View style={styles.satir6}>
            {pencereler.map(w => (
              <View key={w} style={styles.olcumHucresi}>
                <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p10.gun', tamMetni(w))}</SkYazi>
                <SkYazi testID={`p10-r${w}`} rol="satirMetni" renk={renk('metin')} mono tekSatir>{r(pencereR(o, w))}</SkYazi>
              </View>
            ))}
            <View style={styles.olcumHucresi}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p10.ort')}</SkYazi>
              <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{r(o.ort)}</SkYazi>
            </View>
          </View>
          <Satir etiket={t('sk.train.p10.ortalama')} deger={r(o.ort)} testID="p10-ortalama" />
          <Satir etiket={t('sk.train.p10.bolgeEtiketi')} deger={bolgeMetni(x.bolge)} rol={bolgeRolu(x.bolge)} testID="p10-bolge" />
          <Satir etiket={t('sk.train.p10.tahminin')} deger={`${r(x.tahmin)} · ${bolgeMetni(x.tahminBolge)}`} testID="p10-tahminin" />
          <Satir etiket={t('sk.train.p10.fark')} deger={ondalik(x.fark)} testID="p10-fark" />
          <KorelasyonOlcegi olculen={o.ort} tahmin={x.tahmin} bolge={x.bolge} />
          <SkYazi testID="p10-sonuc" rol="rozet" renk={renk(x.isabet === true ? 'kazanc' : 'zarar')} tekSatir>
            {t(x.isabet === true ? 'sk.train.p10.isabet' : 'sk.train.p10.iska')}
          </SkYazi>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{pencereTarihiMetni(x.pencereMs, nmax, ivms)}</SkYazi>
          {/* K24: odak tahmin bugün kilitlenmediyse gün + saat (karne defteriyle tek biçim). */}
          <SkYazi testID="p10-kilitlendi" rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p10.kilitlendi', cift(x.a, x.b), saatMetni(x.kilitMs, simdiMs))}</SkYazi>
        </>
      ) : (
        <>
          <SkYazi testID="p10-olcum-kapali" rol="kartBasligi" renk={renk('metin')} tekSatir>{t('sk.train.p10.olcumKapali')}</SkYazi>
          <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p10.olcumKapaliAciklama')}</SkYazi>
        </>
      )}
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p10.kural')}</SkYazi>
    </View>
  );
};

// ── Tahmin defteri satırı ────────────────────────────────────────────────

export const P10TahminSatiri: React.FC<{ tahmin: Tahmin; denemeTavani: number | null; simdiMs: number }> = ({ tahmin: x, denemeTavani, simdiMs }) => {
  const renk = useRenk();
  const altRol: SkRol = x.st === 'bekliyor' ? 'amber' : 'soluk';
  return (
    <View testID={`p10-tahmin-${x.n}`} style={[styles.tahminSatiri, { borderBottomColor: renk('cizgi') }]}>
      <View style={styles.satir8}>
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{`#${tamMetni(x.n)} · ${cift(x.a, x.b)}`}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{r(x.tahmin)}</SkYazi>
        {x.st === 'olculdu' ? (
          <SkYazi testID={`p10-tahmin-${x.n}-rozet`} rol="rozet" renk={renk(x.isabet === true ? 'kazanc' : 'zarar')} tekSatir>
            {t(x.isabet === true ? 'sk.train.p10.isabet' : 'sk.train.p10.iska')}
          </SkYazi>
        ) : x.st === 'void' ? (
          <SkYazi testID={`p10-tahmin-${x.n}-rozet`} rol="rozet" renk={renk('soluk')} tekSatir>{t('sk.train.p10.void')}</SkYazi>
        ) : null}
      </View>
      {/* TF 2015 T2: her satır kilit anını taşır (karne defteriyle aynı yardımcı, K24). */}
      <View style={styles.satir8}>
        <SkYazi testID={`p10-tahmin-${x.n}-alt`} rol={x.st === 'olculdu' ? 'etiket' : 'satirMetni'} renk={renk(altRol)} tekSatir={x.st !== 'bekliyor'} style={styles.esnek}>
          {tahminAltMetni(x, denemeTavani)}
        </SkYazi>
        <SkYazi testID={`p10-tahmin-${x.n}-saat`} rol="satirMetni" renk={renk('soluk')} mono tekSatir>{saatMetni(x.kilitMs, simdiMs)}</SkYazi>
      </View>
    </View>
  );
};

/** Ortak boş-durum reçetesi (iOS `EmptyListView`): başlık · sebep · kapı (sefer açık ve çift yokken «PICK A PAIR»). */
export const P10BosListe: React.FC<{ kapi: (() => void) | null }> = ({ kapi }) => {
  const renk = useRenk();
  return (
    <View testID="p10-bos" style={[styles.bos, { borderColor: renk('cizgi') }]}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p10.tahminYok')}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('soluk')} style={styles.ortala}>{t('sk.train.p10.defter.bos')}</SkYazi>
      {kapi ? <SkAksiyonTusu testID="p10-bos-kapi" etiket={t('sk.train.p10.ciftSec')} asgariYukseklik={44} basildi={kapi} /> : null}
    </View>
  );
};

// ── Kare 4–5 · karne ─────────────────────────────────────────────────────

const hucreRolu = (h: Hucre): SkRol => KARNE_ROLU[h.rol];

const TabloSatirGorunumu: React.FC<{ cift: string; hucreler: readonly Hucre[]; baslik?: boolean }> = ({ cift: c, hucreler, baslik }) => {
  const renk = useRenk();
  const rol = baslik ? 'etiket' : 'satirMetni';
  return (
    <View style={styles.satir6} accessible>
      <SkYazi rol={rol} renk={renk(baslik ? 'soluk' : 'metin')} tekSatir style={styles.esnek}>{c}</SkYazi>
      {hucreler.map((h, i) => (
        <SkYazi key={i} rol={rol} renk={renk(hucreRolu(h))} mono tekSatir style={[styles.tabloHucresi, !baslik && h.rol === 'veri' ? styles.kalin : null]}>{h.metin}</SkYazi>
      ))}
    </View>
  );
};

export const P10Tablosu: React.FC<{ satirlar: readonly TabloSatiri[]; bos: string | null }> = ({ satirlar, bos }) => {
  const renk = useRenk();
  const basliklar: Hucre[] = ['15', '30', '90', '120', t('sk.train.p10.ort')].map(m => ({ metin: m, rol: 'soluk' }));
  return (
    <View testID="p10-tablo" style={styles.dikey4}>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p10.tablo.baslik')}</SkYazi>
      <TabloSatirGorunumu baslik cift={t('sk.train.p10.tablo.cift')} hucreler={basliklar} />
      {satirlar.map((s, i) => <TabloSatirGorunumu key={i} cift={s.cift} hucreler={s.degerler} />)}
      {bos !== null ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{bos}</SkYazi> : null}
    </View>
  );
};

const DefterSatirGorunumu: React.FC<{ satir: DefterSatiri }> = ({ satir: s }) => {
  const renk = useRenk();
  return (
    <View style={styles.satir8} accessible>
      <SkYazi rol="satirMetni" renk={renk('soluk')} mono tekSatir>{s.saat}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir style={styles.esnek}>{s.cift}</SkYazi>
      <SkYazi rol="satirMetni" renk={renk(hucreRolu(s.deger))} mono tekSatir>{s.deger.metin}</SkYazi>
      {s.sonuc.metin === BOS ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{BOS}</SkYazi> : <SkRozet metin={s.sonuc.metin} rol={hucreRolu(s.sonuc)} />}
    </View>
  );
};

const BuyukHucre: React.FC<{ etiket: string; h: Hucre; testID: string }> = ({ etiket, h, testID }) => {
  const renk = useRenk();
  return (
    <View style={styles.hucre} accessible>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      <SkYazi testID={testID} rol="buyukDeger" renk={renk(hucreRolu(h))} mono tekSatir>{h.metin}</SkYazi>
    </View>
  );
};

/** P10 karne bölümü (`kalipKarnesi` › P10): kare 4 tablo + defter (yalnız biten seferde, Z1) + oranlar · kare 5 tur karnesi. */
export const P10Karnesi: React.FC<KalipKarnesiProps & { simdiMs?: number }> = ({ sefer, karne, simdiMs }) => {
  const renk = useRenk();
  const simdi = simdiMs ?? Date.now();
  const k4 = kare4(karne, simdi);
  const k5 = kare5(karne);
  const gold = typeof sefer.odul?.gold === 'number' ? sefer.odul.gold : null;
  return (
    <View testID="p10-karne" style={styles.dikey8}>
      <P10Tablosu satirlar={k4.tablo} bos={k4.tabloBos} />
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View testID="p10-karne-defter" style={styles.dikey4}>
        {defterGorunur(sefer.durum === 'ACIK') ? (
          <>
            <View style={styles.satir6}>
              <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir style={styles.esnek}>{t('sk.train.p10.defter.baslik')}</SkYazi>
              <SkRozet testID="p10-karne-tur-rozeti" metin={k4.turRozeti} rol="soluk" />
            </View>
            {k4.defter.map((s, i) => <DefterSatirGorunumu key={i} satir={s} />)}
            {k4.defterBos !== null ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{k4.defterBos}</SkYazi> : null}
            {k4.voidNotu !== null ? <SkYazi testID="p10-karne-void-notu" rol="satirMetni" renk={renk('soluk')}>{k4.voidNotu}</SkYazi> : null}
          </>
        ) : null}
        <KarneSatiri etiket={t('sk.train.p10.isabetOrani')} deger={k4.isabetOrani.metin} rol={hucreRolu(k4.isabetOrani)} />
        <KarneSatiri etiket={t('sk.train.p10.ortalamaFark')} deger={k4.ortFark.metin} rol={hucreRolu(k4.ortFark)} />
        <KarneSatiri etiket={t('sk.train.p10.void')} deger={k4.void.metin} rol={hucreRolu(k4.void)} />
      </View>
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View testID="p10-karne-tur" style={styles.dikey4}>
        <View style={styles.satir6}>
          <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir style={styles.esnek}>{t('sk.train.p10.karne.baslik')}</SkYazi>
          {k5.rozet ? <SkRozet testID="p10-karne-rozet" metin={k5.rozet.metin} rol={hucreRolu(k5.rozet)} /> : null}
        </View>
        <View style={[styles.satir6Ust, styles.alt4]}>
          <BuyukHucre testID="p10-karne-puanlanan" etiket={t('sk.train.p10.karne.puanlanan')} h={k5.puanlanan} />
          <BuyukHucre testID="p10-karne-isabet" etiket={t('sk.train.p10.karne.isabetin')} h={k5.isabet} />
          <BuyukHucre testID="p10-karne-tembel" etiket={t('sk.train.p10.karne.tembel')} h={k5.tembel} />
        </View>
        <KarneSatiri etiket={t('sk.train.p10.ortalamaFark')} deger={k5.ortFark.metin} rol={hucreRolu(k5.ortFark)} />
        <KarneSatiri etiket={t('sk.train.p10.karne.kisaUzaklik')} deger={k5.kisaUzaklik.metin} rol={hucreRolu(k5.kisaUzaklik)} />
        {/* Pilot d1 `.genis`: ROUND WON değeri etiketin altında tam satır. */}
        <View style={styles.dikey2} accessible>
          <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir>{t('sk.train.p10.karne.kazandi')}</SkYazi>
          <SkYazi testID="p10-karne-kazandi" rol="satirMetni" renk={renk(k5.kazandi ? hucreRolu(k5.kazandi) : 'soluk')}>{k5.kazandi?.metin ?? BOS}</SkYazi>
        </View>
        {/* KARAR 148: ödül kazanılan ve kaybedilen turda aynı — yalnız sunucunun gerçek gold'u. */}
        {gold !== null ? <View style={styles.sag}><SkParaCipi deger={`+${gold}`} birim="gold" /></View> : null}
        {k5.satir !== null ? <SkYazi testID="p10-karne-satir" rol="satirMetni" renk={renk('soluk')}>{k5.satir}</SkYazi> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  satir4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir6Ust: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  satir8Ust: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  satir12: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dikey2: { gap: 2 },
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  esnek: { flex: 1 },
  sag: { alignItems: 'flex-end' },
  alt4: { paddingBottom: 4 },
  hucre: { flex: 1, gap: 4 },
  olcumHucresi: { flex: 1, gap: 2, alignItems: 'center' },
  ikiCizgi: { height: IKI_CIZGI.yukseklik, gap: 4 },
  soluk: { opacity: IKI_CIZGI.soluk },
  lejant: { width: 14, height: 3, borderRadius: 1.5 },
  dikeyEtiketleri: { height: IKI_CIZGI.etiketPayi },
  dikeyEtiketi: { position: 'absolute', width: 40, textAlign: 'center' },
  olcek: { height: 24 },
  olcekRay: { position: 'absolute', top: 10, height: 4, borderRadius: 2 },
  tamRay: { left: 0, right: 0 },
  centik: { position: 'absolute', top: 7, width: 1, height: 10 },
  isaret: { position: 'absolute', top: 7, width: 10, height: 10, borderRadius: 5 },
  tahminSatiri: { gap: 4, paddingVertical: 8, borderBottomWidth: 1 },
  tabloHucresi: { width: 44, textAlign: 'right' },
  kalin: { fontWeight: '600' },
  bos: { alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: OLCU.cipKosesi },
  ortala: { textAlign: 'center' },
  cizgi: { height: 1 },
});
