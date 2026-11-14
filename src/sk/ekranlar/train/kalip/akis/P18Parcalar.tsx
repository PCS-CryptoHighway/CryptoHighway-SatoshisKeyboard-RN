/**
 * TRAIN · P18 `akis` parçaları (R-18) — iOS `SKP18FarkSeridi` (`SKP18Parcalari.swift`) + `SKP18PiyasaTablosu` +
 * `SKP18Karnesi` eşi (X195 dalı 046485ac).
 *
 *   · ÜÇLÜ (X224, KARAR 158 b) — RANGE UNIT · PRICE · WINDOW VOL. (iOS `SKP18Uclusu` d2cb76cb).
 *   · FARK ŞERİDİ — birikimli fark, dakika başına bir nokta, pencere başında 0; delikte (`birikimli` null) ve dakika atlamasında
 *     çizgi kırılır; pencere başı yeni parça açar (nöbetin ardışık pencereleri bağlanmaz). «İtiş yok» bandı (sunucunun
 *     `farkAlt/Ust`u) soluk dolgu, sıfır çizgisi kesik. `react-native-svg` (A-5 KARARI: SVG + katman, Skia yok); animasyon yok.
 *   · PİYASA TABLOSU (kare 4) — `GET /sefer/:id/onizleme` (`piyasa` · `piyasaPayi`): okuma başına SAYIM (istemci okuma türetmez),
 *     PAY sunucunun oranı; okunamazsa bütün değerler «—». Açılışta, sonra her pencere kapanışından 20 sn sonra; hata → geri çekilme.
 *   · KARNE (kare 5) — HIT RATE · LAZY PICK · ROUND WON · okumaların ↔ piyasa · SEÇİLMEDİ · VOID dipnotları · SURESI_DOLDU.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { sayiMetni, seciliParaDili } from '../../../../sayi/sayi';
import { t, tf } from '../../dil';
import { onizlemeRitmi, type Sonuc } from '../../servis';
import { KarneSatiri } from '../../karne/TrainKarne';
import { cumleMetni } from '../../karne/OgretmenCumlesi';
import type { HamNesne } from '../../tipler';
import { karneOku } from '../../tipler/akis';
import * as A from './sunum';
import * as SecimKaydi from './secimKaydi';

const dil = () => seciliParaDili();
const tam = (n: number) => sayiMetni(n, dil(), { min: 0, max: 0 });
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

// ── Üçlü (X224 · pilot :118-124 · KARAR 158 b) ─────────────────────────────

/** RANGE UNIT (veri) · PRICE (metin) · WINDOW VOL. (veri), büyük değer — P16 üçlüsünün görünümü (aynı rol, `P16Uclusu`); değer
 * `sunum.uclu`dan (sunucunun `atr` / `pencere.hacim`, canlı tik), yoksa «—» soluk. */
export const P18Uclusu: React.FC<{ kolonlar: ReturnType<typeof A.uclu> }> = ({ kolonlar }) => {
  const renk = useRenk();
  return (
    <View testID="p18-uclu" style={styles.sira}>
      {kolonlar.map(k => (
        <View key={k.etiket} style={styles.kolon}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{k.etiket}</SkYazi>
          <SkYazi rol="buyukDeger" renk={renk(k.deger === null ? 'soluk' : k.rol)} mono tekSatir>{k.deger ?? '—'}</SkYazi>
        </View>
      ))}
    </View>
  );
};

// ── Fark şeridi ──────────────────────────────────────────────────────────

export const SERIT_YUKSEKLIGI = 64;
const PAY = 6;

/**
 * Şeridin geometrisi (saf; iOS `cizim`): yol (`M`/`L`, delik ve pencere başında yeni `M`), sıfır y'si, bant dikdörtgeni.
 * Ölçek: en büyük |değer| (bant ve 0 dahil) × 1,1 orta çizgiden; x ekseni `eksen` ya da noktaların kendi aralığı.
 */
export const seritGeometrisi = (o: {
  noktalar: readonly A.SeritNoktasi[]; bant: { alt: number; ust: number } | null; eksen: [number, number] | null; winMs: number | null;
  w: number; h: number;
}): { yol: string; sifirY: number; bant: { y: number; boy: number } | null; parca: number } => {
  const degerler = [...o.noktalar.flatMap(n => (n.birikimli == null ? [] : [n.birikimli])), ...(o.bant ? [o.bant.alt, o.bant.ust] : []), 0];
  const tavan = Math.max(Math.max(...degerler.map(Math.abs)), Number.MIN_VALUE) * 1.1;
  const anlar = o.noktalar.map(n => n.dakikaMs);
  const ilk = o.eksen?.[0] ?? (anlar.length ? Math.min(...anlar) : 0);
  const son = o.eksen?.[1] ?? (anlar.length ? Math.max(...anlar) : ilk);
  const genislik = Math.max(1, o.w - 2 * PAY);
  const x = (ms: number) => PAY + genislik * (son > ilk ? (ms - ilk) / (son - ilk) : 0);
  const y = (v: number) => o.h / 2 - (v / tavan) * (o.h / 2 - 4);
  let yol = '';
  let acik = false;
  let onceki: number | null = null;
  let parca = 0;
  for (const n of [...o.noktalar].sort((a, b) => a.dakikaMs - b.dakikaMs)) {
    if (n.birikimli == null) { acik = false; onceki = null; continue; }
    const pencereBasi = o.winMs != null && o.winMs > 0 && n.dakikaMs % o.winMs === 0;
    const bagla = acik && onceki !== null && n.dakikaMs - onceki <= 60_000 && !pencereBasi;
    if (!bagla) parca += 1;
    // SVG yol koordinatı (ekranda sayı değil): ham sayı, biçimleyicisiz (tek biçimleyici kuralı `sayi_bicim`).
    yol += `${bagla ? 'L' : 'M'}${x(n.dakikaMs)} ${y(n.birikimli)} `;
    acik = true;
    onceki = n.dakikaMs;
  }
  const bant = o.bant ? (() => { const u = y(Math.max(o.bant.alt, o.bant.ust)); const a = y(Math.min(o.bant.alt, o.bant.ust)); return { y: u, boy: Math.max(1, a - u) }; })() : null;
  return { yol: yol.trim(), sifirY: y(0), bant, parca };
};

/** CUM. DELTA şeridi (pilot kare 2–3). Sağ üst söz: DOLUYOR (pencere sürüyor) · KESİK (delik var) · yok. */
export const P18FarkSeridi: React.FC<{
  noktalar: readonly A.SeritNoktasi[]; bant: { alt: number; ust: number } | null; eksen: [number, number] | null; winMs: number | null; durum: string | null;
}> = ({ noktalar, bant, eksen, winMs, durum }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const kesik = noktalar.some(n => n.birikimli == null);
  const soz = durum ?? (kesik ? t('sk.train.p18.kesik') : null);
  const g = seritGeometrisi({ noktalar, bant, eksen, winMs, w, h: SERIT_YUKSEKLIGI });
  return (
    <View testID="p18-serit" style={styles.dikey4}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p18.birikimliFark')}</SkYazi>
        <View style={styles.esnek} />
        {soz ? <SkYazi testID="p18-serit-durum" rol="etiket" renk={renk('soluk')} tekSatir>{soz}</SkYazi> : null}
      </View>
      <View
        style={[styles.seritKutu, { backgroundColor: renk('girdi', 0.5) }]}
        onLayout={e => setW(e.nativeEvent.layout.width)}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        {w > 0 ? (
          <Svg width={w} height={SERIT_YUKSEKLIGI}>
            {g.bant ? <Rect testID="p18-serit-bant" x={0} y={g.bant.y} width={w} height={g.bant.boy} fill={renk('soluk', 0.12)} /> : null}
            <Line x1={0} y1={g.sifirY} x2={w} y2={g.sifirY} stroke={renk('cizgi')} strokeWidth={1} strokeDasharray="3,3" />
            {g.yol ? <Path testID="p18-serit-yol" d={g.yol} stroke={renk('vurgu')} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
          </Svg>
        ) : null}
      </View>
    </View>
  );
};

// ── Piyasa tablosu (kare 4) ──────────────────────────────────────────────

/** `sor` = `baglam.onizleme(akis okuyucusu)`; `etkin` değilken sorulmaz (Blok 527). */
export const P18PiyasaTablosu: React.FC<{ sor: () => Promise<Sonuc<A.Onizleme>>; winMs: number | null; etkin: boolean; seferId: string }> = ({ sor, winMs, etkin, seferId }) => {
  const renk = useRenk();
  const [o, setO] = React.useState<A.Onizleme | null>(null);
  const sorRef = React.useRef(sor);
  sorRef.current = sor;
  React.useEffect(() => {
    if (!etkin) return undefined;
    return onizlemeRitmi<A.Onizleme>({
      sor: () => sorRef.current(),
      yaz: s => setO(s.veri ?? null),
      bekle: () => (winMs !== null && winMs > 0 ? A.piyasaBekleMs(Date.now(), winMs) : null),
    });
  }, [etkin, seferId, winMs]);
  const sayim = A.piyasaSayimi(o?.piyasa);
  const hucre = (m: string, i: number, rol: SkRol, baslik: boolean) => (
    <View key={i} style={i === 0 ? styles.esnek : styles.sayiSutunu}>
      <SkYazi rol={baslik || i === 0 ? 'etiket' : 'satirMetni'} renk={renk(rol)} mono tekSatir>{m}</SkYazi>
    </View>
  );
  return (
    <View testID="p18-piyasa" style={styles.dikey6}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p18.defter.piyasa')}</SkYazi>
        <View style={styles.esnek} />
        <SkRozet testID="p18-piyasa-sayac" metin={sayim ? A.sayacSozu(sayim.tam, dil()) : '—'} rol="soluk" />
      </View>
      <View style={styles.satir}>{[t('sk.train.p18.tablo.okuma'), 'N', t('sk.train.p16.tablo.pay')].map((m, i) => hucre(m, i, 'soluk', true))}</View>
      {A.OKUMALAR.map(k => {
        const n = sayim ? sayim.okuma[k] : null;
        return (
          <View key={k} testID="p18-piyasa-satiri" style={styles.satir}>
            {[A.okumaAdi(k), n === null ? '—' : tam(n), A.payMetni(o?.piyasaPayi?.[k], dil())].map((m, i) =>
              hucre(m, i, i === 0 ? 'metin' : i === 1 ? ((n ?? 0) > 0 ? 'metin' : 'soluk') : 'soluk', false))}
          </View>
        );
      })}
      {sayim && sayim.kesik > 0 ? (
        <View testID="p18-piyasa-kesik" style={styles.satir}>
          {[t('sk.train.p18.kesik'), tam(sayim.kesik), '—'].map((m, i) => hucre(m, i, i === 0 ? 'vurgu' : i === 1 ? 'metin' : 'soluk', false))}
        </View>
      ) : null}
    </View>
  );
};

// ── Karne (kare 5) ───────────────────────────────────────────────────────

/** P18 karne bölümü (`KALIP_KARNELERI.P18`; iOS `SKP18Karnesi`). Şekil tutmazsa tek soluk «—». */
export const P18Karnesi: React.FC<{ karne: HamNesne; seferAcik: boolean; seferId?: string }> = ({ karne, seferAcik, seferId }) => {
  const renk = useRenk();
  // X210: sefer bitince oyuncu kalıbı değil karneyi görür → SIRADAKİ seçim kaydı burada da silinir.
  React.useEffect(() => { if (seferId) SecimKaydi.temizle(seferId, seferAcik).catch(() => undefined); }, [seferId, seferAcik]);
  const k = karneOku(karne);
  const d = dil();
  const metin = (m: string, id?: string) => <SkYazi testID={id} rol="satirMetni" renk={renk('soluk')}>{m}</SkYazi>;
  const etiket = (m: string) => <View style={styles.ustBosluk}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{m}</SkYazi></View>;
  if (!k) return <View testID="p18-karne">{metin('—', 'p18-karne-bozuk')}</View>;
  const x = k.tur;
  return (
    <View testID="p18-karne" style={styles.dikey6}>
      <View style={styles.satir}>
        <SkYazi rol="kartBasligi" renk={renk('metin')} tekSatir>{t('sk.train.p18.karne.baslik')}</SkYazi>
        <View style={styles.esnek} />
        {x.rozet === 'SURESI_DOLDU' ? <SkRozet testID="p18-karne-sure" metin={t('sk.train.durum.suresiDoldu')} rol="soluk" /> : null}
      </View>
      {x.sayilan === 0 && seferAcik ? metin(t('sk.train.p18.karne.bos'), 'p18-karne-bos') : null}
      {seferAcik ? metin(tf('sk.train.p18.karne.sayilan', tam(x.sayilan))) : null}
      <KarneSatiri etiket={t('sk.train.p18.isabetOrani')} deger={A.isabetSozu(x.isabet, x.sayilan, d)} rol="metin" />
      <KarneSatiri etiket={t('sk.train.p16.karne.tembelSecim')} deger={A.tembelSozu(x.tembel, d)} rol="metin" />
      {x.kazandi != null ? (
        <KarneSatiri etiket={t('sk.train.p10.karne.kazandi')} deger={t(x.kazandi ? 'sk.train.p10.karne.evet' : 'sk.train.p10.karne.hayir')} rol={x.kazandi ? 'kazanc' : 'soluk'} />
      ) : null}
      {etiket(t('sk.train.p18.defter.okuma'))}
      {A.OKUMALAR.map(o => <KarneSatiri key={`s${o}`} etiket={A.okumaAdi(o)} deger={A.secimSozu(x.secim[o], d)} rol={x.secim[o].n > 0 ? 'metin' : 'soluk'} />)}
      {etiket(t('sk.train.p18.defter.piyasa'))}
      {A.OKUMALAR.map(o => <KarneSatiri key={`p${o}`} etiket={A.okumaAdi(o)} deger={tam(x.piyasa[o])} rol={x.piyasa[o] > 0 ? 'metin' : 'soluk'} />)}
      <KarneSatiri etiket={t('sk.train.p03.secilmedi')} deger={tam(x.secilmedi)} rol="soluk" />
      <KarneSatiri etiket={t('sk.train.p12.void')} deger={tam(x.void.n)} rol="soluk" />
      {x.void.nodata > 0 ? metin(A.voidDipnotu('nodata'), 'p18-void-nodata') : null}
      {x.void.offline > 0 ? metin(A.voidDipnotu('offline'), 'p18-void-offline') : null}
      {x.sureSatiri ? (() => { const m = cumleMetni(x.sureSatiri, {}); return m ? metin(m, 'p18-sure-satiri') : null; })() : null}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  sira: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  kolon: { flex: 1, gap: 2 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  sayiSutunu: { width: 64, alignItems: 'flex-end' },
  seritKutu: { height: SERIT_YUKSEKLIGI, borderRadius: 6, overflow: 'hidden' },
  ustBosluk: { paddingTop: 4 },
});
