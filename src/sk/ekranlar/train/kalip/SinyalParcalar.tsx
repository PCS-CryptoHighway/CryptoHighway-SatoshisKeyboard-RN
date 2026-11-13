/**
 * TRAIN · P02 parçaları (R-9, R3 I6 · Brif 548) — iOS `SKP02Parcalari.swift` eşi (02ef7a50).
 *
 * P02 «Riskini seç, 30 işleme dayan» dersinin üç görsel parçası (pilot `P02-T022` :460-494 `curve` · :626-632 `fillMini` ·
 * :650/:668 `k3seq`):
 *   · BAKİYE EĞRİSİ — karnede k4 96 (sefer sürerken) · k5 140 (biten sefer): gün ayraçları (soluk kesik), START çizgisi (soluk
 *     kesik), «½ END» (zarar kesik, sunucunun `iflasEsigiP1x`i), düşüş alanı (zarar .12), eğri (bakiye ≥ başlangıç veri, altı
 *     zarar; 2), noktalar (metin), EN DERİN DİP amber nokta + «+n% ↑» (n = sunucunun `geriCikisYuzde`si). Mini kipte (40) yalnız eğri.
 *   · MİNİ SEFER KARTI — bakiye · `degisimYuzde` · 40 eğri.
 *   · SON 5 SONUÇ DİZİSİ — son 5 kapanan P02 işleminin `netP1x` işareti: ✓ veri (> 0) / ✕ zarar (pilot `x.pnl>0?'W':'L'`).
 *
 * HESAP YOK (KARAR 61 · KARAR 146 «R3-PLAN (g)»): her sayı sunucunun karnesinden (Server `p02Karnesi`: `egri[]`,
 * `degisimYuzde`, `tepeIslem`/`dususIslem`/`dususTepeP1x`/`dususDipP1x`, `enDerinDususYuzde`, `geriCikisYuzde`, `iflasEsigiP1x`,
 * `bugun`). İstemci yalnız konum çizer (ölçek = çizim geometrisi) ve işareti okur. KARAR 39: başlangıç 0 → bakiye ve yüzde YOK.
 * SES yok (pilotta yok); eğri statik çizimdir.
 */
import React from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';
import { SkRozet, SkYuzeyEtiketi, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { sayiMetni, seciliParaDili, yuzdeMetni } from '../../../sayi/sayi';
import { verticalScale } from '../../../../utils/metrics';
import { t, tf } from '../dil';
import { para } from '../bicim';
import { yonRolu } from '../defter/sunum';
import { KarakterSatiri } from '../karne/OgretmenCumlesi';
import type { HamNesne, Sefer, Tur, TurDurumu } from '../tipler';

const dil = seciliParaDili;
const BOS = '—';
type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : null);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
/**
 * P1X sözleşmesi tamsayı cent (Server `dolardanP1x` + DB `Int`): kesirli değer sözleşme dışıdır; yuvarlayıp çizmek uydurma
 * konum olur → çizilmez (iOS denetim 548 K4).
 */
const tam = (v: unknown): number | null => {
  const n = sayi(v);
  return n !== null && Number.isInteger(n) ? n : null;
};
const sayi0 = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });

// ═══ SKP02Sunum (saf; iOS `P02-SAF:BAS…SON`) ═══════════════════════════════

export type Nokta = { islem: number; bakiyeP1x: number; zamanMs: number | null };
export type Dusus = { tepeIslem: number; dipIslem: number; tepeP1x: number; dipP1x: number };
export type Egri = {
  noktalar: Nokta[];
  baslangicP1x: number;
  /** «½ END»: sunucunun `iflasEsigiP1x`i; yoksa çizilmez. */
  esikP1x: number | null;
  /** Yatay eksen uzunluğu: max(ders `TOTAL`i, nokta sayısı − 1) (pilot `span`). */
  uzunluk: number;
  /** `null` → düşüş yok (sunucunun `enDerinDususYuzde`si 0 ya da yok). */
  dusus: Dusus | null;
  /** «+n% ↑»; sunucu `geriCikisYuzde` vermediyse `null`. */
  dipEtiketi: string | null;
  /** `i` ile `i+1`. işlem arasında UTC günü değişti (çizim `i + 0.5`). */
  gunAyraclari: number[];
  /** Son bakiye ≥ başlangıç → veri, altı → zarar. */
  rol: 'veri' | 'zarar';
  /** Dikey ölçek (P1X) — çizim geometrisi, oyun sayısı değil. */
  alt: number;
  ust: number;
  /** Alt köşe «n / TOTAL». */
  sayac: string;
};
/** 0…1 yatay konum. */
export const egriX = (e: Pick<Egri, 'uzunluk'>, i: number): number => (e.uzunluk > 0 ? i / e.uzunluk : 0);
/** 0…1 dikey konum (0 üst). */
export const egriY = (e: Pick<Egri, 'alt' | 'ust'>, p1x: number): number => (e.ust > e.alt ? (e.ust - p1x) / (e.ust - e.alt) : 0.5);

/** Pilot: `i && tr.day !== trades[i-1].day` → `x(i+.5)`. Gün = kapanış anının UTC günü; anı olmayan işlem ayraç kurmaz. */
export const gunAyraclari = (n: readonly Nokta[]): number[] => {
  const sonuc: number[] = [];
  for (let i = 2; i < n.length; i++) {
    const a = n[i - 1].zamanMs;
    const b = n[i].zamanMs;
    if (a === null || b === null) continue;
    if (Math.floor(a / 86_400_000) !== Math.floor(b / 86_400_000)) sonuc.push(i - 1);
  }
  return sonuc;
};

/** Karnenin (`karne ?? araKarne`) `egri[]`'sinden eğri; dizi yoksa ya da şekli tutmazsa `null`. */
export const egri = (k: unknown, toplam: number | null): Egri | null => {
  const kn = nesne(k);
  const ham = kn?.egri;
  if (!kn || !Array.isArray(ham) || ham.length === 0) return null;
  const noktalar: Nokta[] = [];
  for (const h of ham) {
    const o = nesne(h);
    const i = tam(o?.islem);
    const b = tam(o?.bakiyeP1x);
    if (i === null || b === null) return null;
    noktalar.push({ islem: i, bakiyeP1x: b, zamanMs: sayi(o?.zamanMs) });
  }
  if (!noktalar.every((x, i) => x.islem === i)) return null;
  const baslangic = noktalar[0].bakiyeP1x;
  const n = noktalar.length - 1;
  const uzunluk = Math.max(toplam ?? n, n);
  let dusus: Dusus | null = null;
  const d = sayi(kn.enDerinDususYuzde);
  const ti = tam(kn.tepeIslem);
  const di = tam(kn.dususIslem);
  const tp = tam(kn.dususTepeP1x);
  const dp = tam(kn.dususDipP1x);
  if (d !== null && d > 0 && ti !== null && di !== null && tp !== null && dp !== null && ti >= 0 && di <= n && ti <= di) {
    dusus = { tepeIslem: ti, dipIslem: di, tepeP1x: tp, dipP1x: dp };
  }
  const geri = sayi(kn.geriCikisYuzde);
  const dipEtiketi = dusus === null || geri === null ? null : `${yuzdeMetni(geri, dil(), 1)} ↑`;
  const esik = tam(kn.iflasEsigiP1x);
  const degerler = noktalar.map(x => x.bakiyeP1x);
  // Pilot `lo0 = min(start*BUST*.9, …bals)`: eşik ölçeğe .9 payla girer (çizim geometrisi; eşiğin kendisi sunucunun).
  const alt = Math.min(esik === null ? Infinity : esik * 0.9, Math.min(...degerler));
  const ust = Math.max(baslangic * 1.05, Math.max(...degerler));
  return {
    noktalar, baslangicP1x: baslangic, esikP1x: esik, uzunluk, dusus, dipEtiketi, gunAyraclari: gunAyraclari(noktalar),
    rol: noktalar[n].bakiyeP1x >= baslangic ? 'veri' : 'zarar', alt: alt === ust ? alt - 1 : alt, ust,
    sayac: `${sayi0(n)} / ${sayi0(uzunluk)}`,
  };
};

export type MiniKart = {
  /** KARAR 39: başlangıç 0 → `null` (bakiye satırı yok). */
  bakiye: string | null;
  /** Sunucunun `degisimYuzde`si; null / başlangıç 0 / işlem yok → «—». */
  degisim: string;
  degisimDegeri: number | null;
};
/** Pilot `fillMini`: büyük bakiye + `pct(s.chg)` (işlem yoksa «—»). */
export const miniKart = (k: unknown, baslangicP1x: number, bakiyeP1x: number): MiniKart => {
  if (baslangicP1x === 0) return { bakiye: null, degisim: BOS, degisimDegeri: null };
  const kn = nesne(k);
  const n = sayi(kn?.n) ?? 0;
  const d = n > 0 ? sayi(kn?.degisimYuzde) : null;
  return { bakiye: para(bakiyeP1x), degisim: d === null ? BOS : yuzdeMetni(d, dil(), 2), degisimDegeri: d };
};

/** Gün doldu: sunucunun açık karnedeki `bugun`i `girilen ≥ sinir` ise «n/n» (pilot `today>=PER_DAY`); yoksa `null`. */
export const gunDoldu = (k: unknown): string | null => {
  const b = nesne(nesne(k)?.bugun);
  const g = tam(b?.girilen);
  const s = tam(b?.sinir);
  return g === null || s === null || !(s > 0) || g < s ? null : `${sayi0(g)}/${sayi0(s)}`;
};

/** Dizi uzunluğu tavanı (pilot `slice(-5)`). */
export const DIZI_UZUNLUGU = 5;
export type Kapanan = { sira: number; netP1x: number };
/** Son 5 kapanan işlem, eskiden yeniye: `true` ✓ (net > 0) · `false` ✕ (pilot: 0 da ✕). */
export const sonucDizisi = (k: readonly Kapanan[]): boolean[] =>
  [...k].sort((a, b) => a.sira - b.sira).slice(-DIZI_UZUNLUGU).map(x => x.netP1x > 0);
/** Dizi boşken değer yerinin metni (pilot `seq.length ? … : '—'`); doluysa `null`. */
export const diziYokMetni = (s: readonly boolean[]): string | null => (s.length === 0 ? BOS : null);

export type SonSinyal = 'gecerli' | 'hata';
/** Pilot `lastEvent()` + `lm.miss`: son P02 olayı kaçırmaysa türü; değilse `null`. */
export const sonSinyal = (turlar: ReadonlyArray<{ sira: number; durum: TurDurumu | string }>): SonSinyal | null => {
  const son = turlar.reduce<{ sira: number; durum: string } | null>((m, x) => (m === null || x.sira > m.sira ? x : m), null);
  return son?.durum === 'KACIRILDI_GECERLI' ? 'gecerli' : son?.durum === 'KACIRILDI_HATA' ? 'hata' : null;
};

// ── Uygulama girdileri ───────────────────────────────────────────────────

/** Dersin `TOTAL` sabiti; yoksa `null` (eksen nokta sayısıyla). */
export const toplam = (sabitler: Readonly<Record<string, { deger: unknown } | undefined>>): number | null => tam(sabitler.TOTAL?.deger);
export const kapananlar = (turlar: readonly Pick<Tur, 'kalip' | 'durum' | 'netP1x' | 'sira'>[]): Kapanan[] =>
  turlar.flatMap(x => (x.kalip === 'sinyal-seferi' && x.durum === 'KAPANDI' && x.netP1x !== null ? [{ sira: x.sira, netP1x: x.netP1x }] : []));
export const sonSinyalTurlardan = (turlar: readonly Pick<Tur, 'kalip' | 'durum' | 'sira'>[]): SonSinyal | null =>
  sonSinyal(turlar.filter(x => x.kalip === 'sinyal-seferi').map(x => ({ sira: x.sira, durum: x.durum })));

// ═══ Görünüm ═══════════════════════════════════════════════════════════════

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** Bakiye eğrisi (pilot `curve`). Yükseklik pilot k4 96 · k5 140 · mini 40. */
export const BakiyeEgrisi: React.FC<{ egri: Egri; yukseklik: number; mini?: boolean; testID?: string }> = ({ egri: e, yukseklik, mini = false, testID }) => {
  const renk = useRenk();
  const [w, setW] = React.useState(0);
  const h = verticalScale(yukseklik);
  // Pilot `pad` (mini 4 · tam 14) ve sağ etiket sütunu `rw` (tam 40).
  const pay = mini ? 4 : 14;
  const sag = mini ? 0 : 40;
  const x = (i: number) => 6 + egriX(e, i) * (w - sag - 12);
  const y = (p: number) => pay + egriY(e, p) * (h - 2 * pay);
  const yatay = (p: number, rol: SkRol, alfa: number, dash: string, id: string) => (
    <Line testID={id} x1={x(0)} y1={y(p)} x2={x(e.uzunluk)} y2={y(p)} stroke={renk(rol, alfa)} strokeWidth={1} strokeDasharray={dash} />
  );
  const d = e.dusus;
  const etiket = (m: string, rol: SkRol, stil: object, id: string) => (
    <SkYazi testID={id} rol="bilgi" renk={renk(rol)} mono tekSatir style={[styles.etiket, stil]}>{m}</SkYazi>
  );
  return (
    <View
      testID={testID ?? (mini ? 'p02-egri-mini' : 'p02-egri')}
      style={{ height: h }}
      onLayout={(ev: LayoutChangeEvent) => setW(ev.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={e.sayac + (e.dipEtiketi ? ` · ${e.dipEtiketi}` : '')}
    >
      {w > 0 ? (
        <>
          <Svg width={w} height={h}>
            {!mini ? e.gunAyraclari.map(i => (
              <Line key={`g${i}`} testID="p02-egri-gun" x1={x(i + 0.5)} y1={pay} x2={x(i + 0.5)} y2={h - pay} stroke={renk('soluk', 0.25)} strokeWidth={1} strokeDasharray="2,3" />
            )) : null}
            {yatay(e.baslangicP1x, 'soluk', 0.7, '3,3', 'p02-egri-baslangic')}
            {e.esikP1x !== null ? yatay(e.esikP1x, 'zarar', 0.7, '2,4', 'p02-egri-esik') : null}
            {e.noktalar.length >= 2 && !mini && d ? (
              <Rect testID="p02-egri-dusus" x={x(d.tepeIslem)} y={y(d.tepeP1x)} width={x(d.dipIslem) - x(d.tepeIslem)} height={y(d.dipP1x) - y(d.tepeP1x)} fill={renk('zarar', 0.12)} />
            ) : null}
            {e.noktalar.length >= 2 ? (
              <Polyline
                testID="p02-egri-cizgi"
                points={e.noktalar.map(n => `${x(n.islem)},${y(n.bakiyeP1x)}`).join(' ')}
                fill="none"
                stroke={renk(e.rol)}
                strokeWidth={mini ? 1.5 : 2}
              />
            ) : null}
            {e.noktalar.length >= 2 && !mini ? e.noktalar.map(n => (
              <Circle key={`n${n.islem}`} cx={x(n.islem)} cy={y(n.bakiyeP1x)} r={1.6} fill={renk('metin')} />
            )) : null}
            {e.noktalar.length >= 2 && !mini && d ? <Circle testID="p02-egri-dip" cx={x(d.dipIslem)} cy={y(d.dipP1x)} r={3.5} fill={renk('amber')} /> : null}
          </Svg>
          {!mini ? (
            <>
              {etiket(t('sk.train.p02.egri.baslangic'), 'soluk', { right: 0, width: sag, top: y(e.baslangicP1x) - 7 }, 'p02-egri-baslangic-etiketi')}
              {e.esikP1x !== null ? etiket(t('sk.train.p02.egri.yariSon'), 'zarar', { right: 0, width: sag, top: y(e.esikP1x) - 7 }, 'p02-egri-esik-etiketi') : null}
              {d && e.dipEtiketi ? etiket(e.dipEtiketi, 'amber', { left: Math.min(x(d.dipIslem) + 4, w - sag - 52), top: Math.min(h - 13, y(d.dipP1x) + 5) }, 'p02-egri-dip-etiketi') : null}
              {etiket(e.sayac, 'soluk', { left: Math.max(0, x(e.uzunluk) - 34), bottom: 0 }, 'p02-egri-sayac')}
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
};

/** Pilot `fillMini` (:626-632): CAMPAIGN · büyük bakiye + değişim % · 40 eğri. */
export const MiniSeferKarti: React.FC<{ sefer: Pick<Sefer, 'karne' | 'araKarne' | 'baslangicP1x' | 'bakiyeP1x'>; toplam: number | null }> = ({ sefer, toplam: toplamSayi }) => {
  const renk = useRenk();
  const k = sefer.karne ?? sefer.araKarne ?? null;
  const m = miniKart(k, sefer.baslangicP1x, sefer.bakiyeP1x);
  const e = k ? egri(k, toplamSayi) : null;
  return (
    <SkYuzeyKarti testID="p02-mini">
      <View style={styles.dikey6}>
        <SkYuzeyEtiketi metin={t('sk.train.etiket.sefer')} bilgi="train.ders.p02" />
        {m.bakiye !== null ? (
          <View style={styles.satir8}>
            <SkYazi testID="p02-mini-bakiye" rol="buyukDeger" renk={renk('metin')} mono tekSatir>{m.bakiye}</SkYazi>
            <View style={styles.esnek} />
            <SkYazi testID="p02-mini-degisim" rol="satirMetni" renk={renk(m.degisimDegeri === null ? 'soluk' : yonRolu(m.degisimDegeri))} mono tekSatir>{m.degisim}</SkYazi>
          </View>
        ) : null}
        {e ? <BakiyeEgrisi egri={e} yukseklik={40} mini /> : null}
      </View>
    </SkYuzeyKarti>
  );
};

/** ✓ / ✕ rozeti: çerçeve rolün renginde, işaret çizgiyle (RDL: ham piktograf yok); erişim etiketi «Won»/«Lost». */
const SonucRozeti: React.FC<{ kazanc: boolean }> = ({ kazanc }) => {
  const renk = useRenk();
  const c = renk(kazanc ? 'veri' : 'zarar');
  return (
    <View
      testID={kazanc ? 'p02-sonuc-kazanc' : 'p02-sonuc-kayip'}
      accessible
      accessibilityLabel={t(kazanc ? 'sk.train.p02.sonuc.kazanc' : 'sk.train.p02.sonuc.kayip')}
      style={[styles.rozet, { borderColor: renk(kazanc ? 'veri' : 'zarar', 0.6) }]}
    >
      <Svg width={10} height={10}>
        {kazanc ? (
          <Polyline points="1.5,5.5 4,8 8.5,2" fill="none" stroke={c} strokeWidth={1.6} />
        ) : (
          <>
            <Line x1={2} y1={2} x2={8} y2={8} stroke={c} strokeWidth={1.6} />
            <Line x1={8} y1={2} x2={2} y2={8} stroke={c} strokeWidth={1.6} />
          </>
        )}
      </Svg>
    </View>
  );
};

/** Pilot k3 (:650/:668): «Last results» + son 5 kapanan işlemin ✓ / ✕ rozetleri; işlem yoksa «—». */
export const SonucDizisi: React.FC<{ sonuclar: readonly boolean[] }> = ({ sonuclar }) => {
  const renk = useRenk();
  const yok = diziYokMetni(sonuclar);
  return (
    <View testID="p02-sonuclar" style={styles.satir6}>
      <SkYuzeyEtiketi metin={t('sk.train.p02.sonSonuclar')} bilgi="train.ders.p02" />
      <View style={styles.esnek} />
      {yok !== null ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{yok}</SkYazi> : null}
      <View style={styles.satir4}>
        {sonuclar.map((k, i) => <SonucRozeti key={i} kazanc={k} />)}
      </View>
    </View>
  );
};

/** Pilot P02:600 «Day done · n/n» soluk rozet; yoksa son olay kaçırmaysa «Last signal: …» (hata zarar, geçerli soluk). */
export const GunVeSonSinyal: React.FC<{ araKarne: unknown; turlar: readonly Pick<Tur, 'kalip' | 'durum' | 'sira'>[] }> = ({ araKarne, turlar }) => {
  const renk = useRenk();
  const gun = gunDoldu(araKarne);
  if (gun !== null) return <View style={styles.satir8}><SkRozet testID="p02-gun-tamam" metin={tf('sk.train.p02.gunTamam', gun)} /></View>;
  const son = sonSinyalTurlardan(turlar);
  if (son === null) return null;
  return (
    <SkYazi testID="p02-son-sinyal" rol="satirMetni" renk={renk(son === 'hata' ? 'zarar' : 'soluk')} tekSatir>
      {tf('sk.train.p02.sonSinyal', t(son === 'hata' ? 'sk.train.durum.kacirildiHata' : 'sk.train.durum.kacirildiGecerli'))}
    </SkYazi>
  );
};

/** Karne bölümü (iOS `SKKalipKarnesi` › `SKP02Karnesi`): CAMPAIGN + iflas rozeti · eğri (açık 96 · biten 140) · açıkken cümle bekliyor. */
export const P02Karnesi: React.FC<{ karne: HamNesne; toplam: number | null }> = ({ karne, toplam: toplamSayi }) => {
  const renk = useRenk();
  const durum = typeof karne.durum === 'string' ? karne.durum : null;
  const e = egri(karne, toplamSayi);
  return (
    <View testID="p02-karne" style={styles.dikey6}>
      <View style={styles.satir6}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.etiket.sefer')}</SkYazi>
        <View style={styles.esnek} />
        {durum === 'IFLAS' ? <SkRozet testID="p02-karne-iflas" metin={t('sk.train.p02.seferBitti')} rol="zarar" /> : null}
      </View>
      {e ? <BakiyeEgrisi egri={e} yukseklik={durum === 'ACIK' ? 96 : 140} testID={durum === 'ACIK' ? 'p02-egri-k4' : 'p02-egri-k5'} /> : null}
      {/* Pilot k5 (:752): biten sefer yokken bekleyen `.karakter` satırı — cümle seferin sonunda gelir. */}
      {durum === 'ACIK' ? <KarakterSatiri metin={t('sk.train.p02.cumleBekliyor')} /> : null}
    </View>
  );
};
const styles = StyleSheet.create({
  satir4: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  satir6: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dikey6: { gap: 6 },
  esnek: { flex: 1 },
  etiket: { position: 'absolute', textAlign: 'center' },
  rozet: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 3 },
});
