/**
 * TRAIN · P11 «Fees inside R» parçaları (R-11) — iOS `SKKalipTpSlTur` P11 parçaları (`p11MumSatiri` · `p11OnizlemeSatirlari` ·
 * `p11UcretR` · `p11Bileti` · `p11AyniUcret` · `p11VoidSatiri`) + `SKP11Karnesi` (P11-SAF: tur defteri kare 4, karne satırları
 * kare 5, bekleme satırı). Pilot P11-T130. Web W-11 (`patterns/tp-sl-tur/P11Parts.tsx`) yöntem emsali.
 *
 * HESAP YOK (KARAR 61): her sayı sunucunun — önizleme `GET /sefer/:id/onizleme?iv=&slAtr=` (plan · esik · ayniUcret), süren
 * turun `gorunurDurum`u (giris · tp · sl · plan · ucretOrani · iv), karne (`p11Karne`). Burada yalnız okuma, birim (P1X → $,
 * 0…1 oran → yüzde), biçim ve rol. Yoksa «—». iOS'un adlı iki istisnası: defterin kalan turu (`hedef − n`, pilot `N-n`) ve
 * süren turun geçen süresi (sunucunun giriş anı ↔ cihaz saati, P01 tuşunun kuralı).
 * Renk BASILAN değerden (X198): sente yuvarlanınca «$0.00» basan tutar yön rengi almaz.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { oranMetni, sayiDizesiMetni, seciliParaDili, yuzdeSabit } from '../../../../sayi/sayi';
import { metin as usdMetin } from '../../../../para/sanalDolar';
import { cogulTf, t, tf } from '../../dil';
import { aralik, para, pnl, pnlRolu } from '../../bicim';
import { gecen, oranYuzdesi, seviyeRolu } from '../../defter/sunum';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { SkSegmentSecici } from '../../parcalar/SkSegmentSecici';
import { SkOlcekCubugu } from '../../parcalar/SkOlcekCubugu';
import { gorunurOku } from '../../tipler/tp-sl-tur';
import type { KalipKarnesiProps } from '../../karne/kalipKarnesi';
import type { P11OnizlemeDto, TpSlGorunurDurum } from '../../sozlesme/sunucu';
import type { HamNesne, Tur } from '../../tipler';
import { ayniKat, basilirMi, gecenSaniye, onizlemeHali, tusMetni, type OnizlemeHali, type Tus } from './P01Parcalar';
import { fiyatMetni, katMetni, tamSayi } from './ortak';

// ═══ Saf katman (React yok) ═══════════════════════════════════════════════════

export const BOS = '—';
export type P11Rol = 'metin' | 'soluk' | 'veri' | 'zarar' | 'vurgu' | 'amber';
export type Hucre = { metin: string; rol: P11Rol };
export const BOS_HUCRE: Hucre = { metin: BOS, rol: 'soluk' };

const dil = () => seciliParaDili();
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const dize = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const nesne = (v: unknown): HamNesne => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : {});

/** Mum düğmesinin adı (iOS `p11MumAdi`): yalnız katalogdaki `train:p11.mum.<iv>`; başka aralık «—» (uydurma ad yok). */
export const p11MumAdi = (iv: string): string => (iv === '1m' ? t('sk.train.p11.mum.1m') : iv === '15m' ? t('sk.train.p11.mum.15m') : BOS);
/** Sunucunun 0…1 oranı → tam yüzde (iOS `oranMetni` = `SKSayi.bps(o × 10 000, hane 0)`): EN `90%` · TR `%90`. */
export const oranYazisi = (o: number): string => oranMetni(oranYuzdesi(o), dil(), 0);
/** Sunucunun yüzde birimli stop mesafesi (iOS `SKSayi.yuzdeIsaretsiz` hane 2): EN `0.02%` · TR `%0,02`. */
export const stopYazisi = (p: number): string => yuzdeSabit(p, dil(), 2);
/** İşaretli $ (P1X) + yön rolü BASILAN metinden: sente yuvarlanınca sıfır → işaretsiz «$0.00» soluk (iOS `SKTrainPara.renk`). */
export const paraHucresi = (p1x: number | null): Hucre => {
  if (p1x === null) return BOS_HUCRE;
  const rol = pnlRolu(p1x);
  return { metin: rol === 'soluk' ? para(0) : pnl(p1x), rol };
};
/** Ücret ($, işaretsiz) — `sk.train.etiket.ucret` etiketinin değeri. */
export const ucretYazisi = (p1x: number): string => para(p1x);

// ── Seçim ve önizleme (kare 2) ─────────────────────────────────────────────────

export type P11Secim = { iv: string; slAtr: number };

/**
 * Şu anki seçim (iOS `p11Secim`): süren turda turun kararı (`gorunurDurum.iv` · `karar.slAtr`), yoksa oyuncunun seçimi →
 * sabitlerin varsayılanı. Süren turun kararı okunmazsa `null` (önizleme sorulmaz).
 */
export const p11Secim = (o: {
  suren: { iv: string | null; slAtr: number | null } | null; iv: string | null; stopSira: number | null; varsayilanIv: string;
  stop: { degerler: number[]; varsayilan: number };
}): P11Secim | null => {
  if (o.suren) return o.suren.slAtr === null ? null : { iv: o.suren.iv ?? o.varsayilanIv, slAtr: o.suren.slAtr };
  const v = o.stop.degerler[o.stopSira ?? o.stop.varsayilan];
  return v === undefined ? null : { iv: o.iv ?? o.varsayilanIv, slAtr: v };
};

/** Seçimle aynı cevap (iOS `p11Gecerli`): aynı mum, aynı stop adımı; gelene dek eski seçimin sayısı çizilmez. */
export const p11Gecerli = (o: P11OnizlemeDto | null, s: P11Secim | null, adim: number): P11OnizlemeDto | null =>
  o && s && o.iv === s.iv && ayniKat(o.slAtr, s.slAtr, adim) ? o : null;

/** Tuş tablosunun girdisi (iOS `p11OnizlemeHali`): canlı yok → OFFLINE · ATR ya da plan yok → LOADING · canlı. */
export const p11OnizlemeHali = (gecerli: P11OnizlemeDto | null, ham: P11OnizlemeDto | null, hataTuru: string | null): OnizlemeHali => {
  if (gecerli) return gecerli.canli === null ? 'fiyatYok' : gecerli.atr === null || gecerli.plan === null ? 'bekleniyor' : 'canli';
  if (ham && ham.canli === null) return 'fiyatYok';
  return onizlemeHali(false, false, hataTuru);
};

export type OnizlemeSatirlari = {
  ucretR: Hucre;
  ucretOrani: number | null;
  tp: Hucre;
  sl: Hucre;
  ucret: string | null;
  esik: Hucre;
  /** Son cevapta canlı fiyat yok → tek OFFLINE satırı (zarar). */
  cevrimdisi: boolean;
};
/**
 * Kare 2 satırları (iOS `p11OnizlemeSatirlari`): ÜCRET ÷ R (TP rolü) + çubuğu · TP GELİRSE · SL GELİRSE (fiyat · net) · stop
 * çıkışının ücreti · NET TP İÇİN STOP ≥ ($ mesafe · ATR). `o` = seçimle aynı cevap, `ham` = son cevap.
 */
export const onizlemeSatirlari = (o: P11OnizlemeDto | null, ham: P11OnizlemeDto | null): OnizlemeSatirlari => {
  const p = o?.plan ?? null;
  const yan = (fiyat: number, net: number): Hucre => {
    const h = paraHucresi(net);
    return { metin: `${fiyatMetni(fiyat)} · ${h.metin}`, rol: h.rol };
  };
  const e = o?.esik ?? null;
  return {
    ucretR: { metin: p ? oranYazisi(p.ucretOrani) : BOS, rol: 'amber' },
    ucretOrani: p?.ucretOrani ?? null,
    tp: p ? yan(p.tp, p.hedefNetP1x) : BOS_HUCRE,
    sl: p ? yan(p.sl, p.stopNetP1x) : BOS_HUCRE,
    ucret: p ? ucretYazisi(p.ucretSlP1x) : null,
    // Eşik bir FİYAT değil, stop MESAFESİ ($ tutarı): pilot «$80.57» — iki haneli para biçimi (iOS `SKSanalDolar.metin`).
    esik: e ? { metin: `${usdMetin(e.d, dil())}${e.x === null ? '' : ` · ${katMetni(e.x)}`}`, rol: 'metin' } : BOS_HUCRE,
    cevrimdisi: ham !== null && ham.canli === null,
  };
};

export type AyniUcretSatiri = { mum: string; stop: string; ucretR: string; tpNet: Hucre };
/** «Aynı ücret, başka stop mesafeleri» (iOS `p11AyniUcret`): sunucunun satırları; yoksa `null` (başlık + «—»). */
export const ayniUcretSatirlari = (satirlar: P11OnizlemeDto['ayniUcret'] | null | undefined): AyniUcretSatiri[] | null =>
  satirlar
    ? satirlar.map(a => ({ mum: `${p11MumAdi(a.iv)} · ${katMetni(a.slAtr)}`, stop: stopYazisi(a.stopYuzde), ucretR: oranYazisi(a.ucretOrani), tpNet: paraHucresi(a.hedefNetP1x) }))
    : null;

// ── Tur bileti (kare 3) ───────────────────────────────────────────────────────

export type BiletSatirlari = {
  mumStop: string; giris: string; tp: string; sl: string; buyukluk: string; ucretR: Hucre; ucretOrani: number | null;
  odul: Hucre; risk: Hucre; ucret: string | null;
};
/** iOS `p11Bileti`: sunucunun `gorunurDurum`u + turun kararı (`karar.slAtr`); bilet donar. BREAK-EVEN çizilmez (Y1). */
export const biletSatirlari = (tur: Pick<Tur, 'karar' | 'dolumlar'>, g: TpSlGorunurDurum | null): BiletSatirlari => {
  const sl = sayi(tur.karar.slAtr);
  const d = tur.dolumlar[0] ?? null;
  return {
    mumStop: [g?.iv ? p11MumAdi(g.iv) : null, sl === null ? null : katMetni(sl)].map(x => x ?? BOS).join(' · '),
    giris: g?.giris != null ? fiyatMetni(g.giris) : BOS,
    tp: g?.tp != null ? fiyatMetni(g.tp) : BOS,
    sl: g?.sl != null ? fiyatMetni(g.sl) : BOS,
    buyukluk: d ? sayiDizesiMetni(d.adet, dil()) : BOS,
    ucretR: { metin: g?.ucretOrani != null ? oranYazisi(g.ucretOrani) : BOS, rol: 'amber' },
    ucretOrani: g?.ucretOrani ?? null,
    odul: g?.plan ? paraHucresi(g.plan.hedefNetP1x) : BOS_HUCRE,
    risk: g?.plan ? paraHucresi(g.plan.stopNetP1x) : BOS_HUCRE,
    ucret: d ? ucretYazisi(d.ucretP1x) : null,
  };
};

/** Ara hâl 6: son biten tp-sl turu (en büyük sıra) VOID ise sırası, değilse `null` (iOS `p11VoidSatiri`). */
export const sonVoid = (turlar: readonly Pick<Tur, 'kalip' | 'durum' | 'sira'>[]): number | null => {
  const son = turlar.filter(x => x.kalip === 'tp-sl-tur' && x.durum !== 'ACIK' && x.durum !== 'BEKLIYOR').sort((a, b) => b.sira - a.sira)[0];
  return son && son.durum === 'VOID' ? son.sira : null;
};

// ── Karne (iOS `SKP11KarneSunum`, P11-SAF) ─────────────────────────────────────

export type DefterSatiri = { hucreler: Hucre[]; acik: boolean };
export type AcikTur = { iv: string | null; ucretOrani: number | null; girisMs: number | null };
export type Kare4 = {
  rozet: string; defter: DefterSatiri[]; altSatir: string | null; tp: Hucre; kayip: Hucre; brut: Hucre; ucretEtiketi: string;
  ucret: Hucre; net: Hucre; ort1m: Hucre; ort15m: Hucre;
};
/** Defter bundan fazla satır çizmez (iOS `azamiSatir`; sunucudan aşırı hedef döngü kurmaz). */
export const AZAMI_SATIR = 100;
/** iOS `azamiSure` (sn): aşırı giriş anı tuzak kurmaz (~31 yıl). */
export const AZAMI_SURE = 1_000_000_000;
export const acikGecen = (girisMs: number, simdiMs: number): number => Math.min(gecenSaniye(girisMs, simdiMs), AZAMI_SURE);

/** Süren turun defter satırı (iOS `acikSirasi`): sunucunun kapanan sayısı `n` + 1 (`tur.sira` değil: VOID sıra harcar). */
export const acikSirasi = (n: number | null, kapanan: number, hedef: number | null): number | null => {
  const k = n !== null && n >= 0 && Number.isInteger(n) && n < AZAMI_SATIR ? n : kapanan;
  const sira = k + 1;
  if (hedef !== null && sira > Math.min(hedef, AZAMI_SATIR)) return null;
  return sira <= AZAMI_SATIR ? sira : null;
};

const hucre = (x: number | null, rol: P11Rol, f: (x: number) => string): Hucre => (x === null ? BOS_HUCRE : { metin: f(x), rol });

/** Kare 4 + kare 5 (iOS `SKP11KarneSunum.kare4`). `ucretOrani` = dersin `FEE`i (etiket). */
export const kare4 = (k: HamNesne, o: { hedef: number | null; acik: AcikTur | null; ucretOrani: number | null; simdiMs: number }): Kare4 => {
  const n = sayi(k.n);
  const turlar = new Map<number, HamNesne>();
  for (const v of Array.isArray(k.turlar) ? k.turlar : []) {
    const z = nesne(v);
    const i = sayi(z.i);
    if (i !== null && i >= 1 && i <= AZAMI_SATIR && Number.isInteger(i) && !turlar.has(i)) turlar.set(i, z);
  }
  const acikSira = o.acik ? acikSirasi(n, turlar.size, o.hedef) : null;
  const satirSayisi = o.hedef !== null ? Math.min(Math.max(o.hedef, 0), AZAMI_SATIR) : Math.max(0, ...turlar.keys(), acikSira ?? 0);
  const defter: DefterSatiri[] = Array.from({ length: satirSayisi }, (_, j) => {
    const i = j + 1;
    const no: Hucre = { metin: tamSayi(i), rol: 'soluk' };
    const z = turlar.get(i);
    if (z) {
      const res = dize(z.res);
      const cikisRolu = res === null ? null : seviyeRolu(res);
      const iv = dize(z.iv);
      return {
        acik: false,
        hucreler: [
          no,
          iv === null ? BOS_HUCRE : { metin: aralik(iv), rol: 'metin' },
          hucre(sayi(z.stopYuzde), 'metin', stopYazisi),
          hucre(sayi(z.ucretOrani), 'vurgu', oranYazisi),
          res !== null && cikisRolu ? { metin: res, rol: cikisRolu as P11Rol } : BOS_HUCRE,
          paraHucresi(sayi(z.brutP1x)),
          paraHucresi(sayi(z.netP1x)),
        ],
      };
    }
    if (o.acik && acikSira === i) {
      const a = o.acik;
      return {
        acik: true,
        hucreler: [
          no,
          a.iv === null ? BOS_HUCRE : { metin: aralik(a.iv), rol: 'metin' },
          // STOP %: süren turun görünür durumunda alan yok; istemci türetmez (iOS T1).
          BOS_HUCRE,
          hucre(a.ucretOrani, 'vurgu', oranYazisi),
          { metin: '…', rol: 'veri' },
          { metin: t('sk.train.durum.acik'), rol: 'veri' },
          { metin: a.girisMs === null ? BOS : gecen(acikGecen(a.girisMs, o.simdiMs)), rol: 'soluk' },
        ],
      };
    }
    return { acik: false, hucreler: [no, ...Array<Hucre>(6).fill(BOS_HUCRE)] };
  });
  const oynandi = (n ?? 0) > 0;
  const ucret = sayi(k.ucretP1x);
  const ort = (f: number | null, c: number | null): Hucre => (f === null || c === null || !(c > 0) ? BOS_HUCRE : { metin: `${oranYazisi(f)} · ${tamSayi(c)}`, rol: 'vurgu' });
  const tp = sayi(k.tp);
  const kayip = sayi(k.kayip);
  return {
    rozet: n === null ? BOS : o.hedef === null ? tamSayi(n) : `${tamSayi(n)} / ${tamSayi(o.hedef)}`,
    defter,
    altSatir: altSatir(n, o.hedef, sayi(k.void)),
    tp: oynandi && tp !== null ? { metin: `${tamSayi(tp)} / ${tamSayi(n ?? 0)}`, rol: 'metin' } : BOS_HUCRE,
    kayip: oynandi && kayip !== null ? { metin: tamSayi(kayip), rol: 'vurgu' } : BOS_HUCRE,
    brut: oynandi ? paraHucresi(sayi(k.brutP1x)) : BOS_HUCRE,
    ucretEtiketi: tf('sk.train.etiket.ucret', o.ucretOrani === null ? BOS : oranMetni(oranYuzdesi(o.ucretOrani), dil(), 2)),
    ucret: oynandi && ucret !== null ? ucretHucresi(ucret) : BOS_HUCRE,
    net: oynandi ? paraHucresi(sayi(k.netP1x)) : BOS_HUCRE,
    ort1m: ort(sayi(k.ort1m), sayi(k.n1m)),
    ort15m: ort(sayi(k.ort15m), sayi(k.n15m)),
  };
};

/**
 * Karnenin ÜCRET satırı: eksi işaretli toplam ücret. iOS rolü `ucret > 0 ? zarar : metin`; RN rengi BASILAN değerden okur
 * (X198): sente yuvarlanınca «$0.00» basan ücret zarar rengi almaz, metin kalır (iOS'tan bilinçli tek sapma).
 */
/** Ücret satırının rolü (yön rengi değil: ücret hep giderdir) — ödenmiş, basılan tutar sıfır değil → zarar; değilse metin. */
export const UCRET_ROLU: Readonly<Record<'odendi' | 'sifir', P11Rol>> = { odendi: 'zarar', sifir: 'metin' };
export const ucretHucresi = (ucretP1x: number): Hucre => {
  const h = paraHucresi(-ucretP1x);
  return { metin: h.metin, rol: UCRET_ROLU[ucretP1x > 0 && h.rol !== 'soluk' ? 'odendi' : 'sifir'] };
};

/** Pilot :669 «n rounds left. …» (çoğul) + «VOID: n» — iOS K5 hesap istisnası (`hedef − n`, sunucuda alan yok). */
export const altSatir = (n: number | null, hedef: number | null, voidSayisi: number | null): string | null => {
  const p: string[] = [];
  if (hedef !== null && n !== null && n >= 0 && n < hedef) {
    const kalan = hedef - n;
    p.push(cogulTf('sk.train.p11.kalan', kalan, tamSayi(kalan)));
  }
  if (voidSayisi !== null && voidSayisi > 0) p.push(tf('sk.train.p11.voidSayisi', tamSayi(voidSayisi)));
  return p.length ? p.join(' ') : null;
};

/** S2 · bekleme satırı (KARAR 141 `.karakter`): yalnız sefer sürerken ve sunucunun cümlesi yokken; iki satır (P01 sözleri). */
export const bekleme = (o: { seferAcik: boolean; karne: HamNesne | null; bitenTur: number; hedef: number | null }): [string, string] | null => {
  const dolu = Array.isArray(o.karne?.cumle) && (o.karne!.cumle as unknown[]).length > 0;
  if (!o.seferAcik || dolu || o.hedef === null) return null;
  const h = tamSayi(o.hedef);
  return [tf('sk.train.p01.karakter.bekliyor', h), tf('sk.train.p01.karakter.sayac', tamSayi(o.bitenTur), h)];
};

/** Defter başlığı (pilot `.dft`): # · MUM · STOP · Ü÷R · ⇥ · BRÜT · NET. */
export const defterBasligi = (): string[] => ['#', t('sk.train.p11.defter.mum'), t('sk.train.p11.sutun.stop'), t('sk.train.p11.ucretRKisa'), '⇥', t('sk.train.etiket.brutKisa'), t('sk.train.etiket.netKisa')];

/** Defterin açık turu (`gorunurDurum`: iv · ucretOrani · girisMs) — yalnız ACIK olan. */
export const acikTurOku = (turlar: readonly Tur[]): AcikTur | null => {
  const r = [...turlar].reverse().find(x => x.kalip === 'tp-sl-tur' && x.durum === 'ACIK');
  if (!r) return null;
  const g = gorunurOku(r.gorunurDurum);
  return { iv: g?.iv ?? null, ucretOrani: g?.ucretOrani ?? null, girisMs: g?.girisMs ?? null };
};

/** P11 tuşunun sözü: P01 tablosu aynen; ilk cevap beklenirken «LOADING» (iOS `bekleniyorMetni`, ara hâl 1). */
export const p11TusMetni = (t0: Tus, simdiMs = Date.now()): string => (t0.tur === 'baglaniyor' ? t('sk.train.p11.yukleniyor') : tusMetni(t0, simdiMs));

// ═══ Görünümler ═══════════════════════════════════════════════════════════════

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P11Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

/**
 * Saran dürüst satır (iOS `SKYuzeyDurumu` uzun cümleyi sarar; RN ortak `SkYuzeyDurumu` tek satır küçültür): P11'in
 * cümleleri («Locked. Only price closes this round. …») 375 dp'ye sığmaz.
 */
export const P11DurumSatiri: React.FC<{ metin: string; rol?: P11Rol; testID?: string }> = ({ metin, rol = 'soluk', testID }) => {
  const renk = useRenk();
  return <SkYazi testID={testID} rol="satirMetni" renk={renk(rol)}>{metin}</SkYazi>;
};

/** Kare 2 · MUM · sunucunun `IVLER` düğmeleri · TP = 2R (iOS `p11MumSatiri`). Açık turda kilitli. */
export const P11MumSatiri: React.FC<{ araliklar: readonly string[]; secili: string; acik: boolean; sec: (iv: string) => void }> = ({ araliklar, secili, acik, sec }) => {
  const renk = useRenk();
  return (
    <View testID="p11-mum" style={styles.satir} accessibilityLabel={t('sk.train.p11.mum')}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p11.mum')}</SkYazi>
      {/* Seçici kalan genişliği doldurur (iOS HStack: etiket · seçici · Spacer · TP = 2R); öğeler `flex: 1` olduğundan kutusuz taşar. */}
      <View style={styles.esnek}>
        <SkSegmentSecici testID="p11-mum-secici" ogeler={araliklar.map(iv => ({ deger: iv, ad: p11MumAdi(iv) }))} secili={secili} acik={acik} sec={sec} />
      </View>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p11.tp2r')}</SkYazi>
    </View>
  );
};

/** ÜCRET ÷ R (TP rolü) + R'nin ücrete giden payı çubuğu (iOS `p11UcretR`; genişlik sunucunun oranı). */
const UcretR: React.FC<{ hucre: Hucre; oran: number | null }> = ({ hucre: h, oran }) => (
  <>
    <KarneSatiri etiket={t('sk.train.p11.ucretR')} deger={h.metin} rol={h.rol} />
    <SkOlcekCubugu testID="p11-ucret-r-cubuk" oran={oran} rol="amber" boyut="orta" />
  </>
);

/** Kare 2 tur öncesi satırlar (iOS `p11OnizlemeSatirlari`) + tek OFFLINE satırı ya da hata satırı. */
export const P11OnizlemeSatirlari: React.FC<{ satirlar: OnizlemeSatirlari; hata: string | null }> = ({ satirlar: p, hata }) => (
  <View testID="p11-onizleme" style={styles.dikey4}>
    <UcretR hucre={p.ucretR} oran={p.ucretOrani} />
    <KarneSatiri etiket={t('sk.train.p11.tpGelirse')} deger={p.tp.metin} rol={p.tp.rol} />
    <KarneSatiri etiket={t('sk.train.p11.slGelirse')} deger={p.sl.metin} rol={p.sl.rol} />
    {p.ucret !== null ? <KarneSatiri etiket={tf('sk.train.etiket.ucret', p.ucret)} rol="metin" /> : null}
    <KarneSatiri etiket={t('sk.train.p11.esik')} deger={p.esik.metin} rol={p.esik.rol} />
    {p.cevrimdisi
      ? <P11DurumSatiri testID="p11-cevrimdisi" metin={t('sk.train.p11.cevrimdisi')} rol="zarar" />
      : hata !== null ? <P11DurumSatiri testID="p11-onizleme-hata" metin={hata} /> : null}
  </View>
);

/** Kare 3 · tur bileti (iOS `p11Bileti`): donuk; altında kilit satırı ve canlı sonuç. */
export const P11Bileti: React.FC<{ satirlar: BiletSatirlari; children?: React.ReactNode }> = ({ satirlar: b, children }) => {
  const renk = useRenk();
  return (
    <View testID="p11-bilet" style={styles.dikey4}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p11.bilet')}</SkYazi>
      <KarneSatiri etiket={t('sk.train.p11.mumStop')} deger={b.mumStop} rol="metin" />
      <KarneSatiri etiket={t('sk.train.p11.girisLong')} deger={b.giris} rol="veri" />
      <KarneSatiri etiket={t('sk.train.p11.karAl')} deger={b.tp} rol="amber" />
      <KarneSatiri etiket={t('sk.train.p11.zararDurdur')} deger={b.sl} rol="zarar" />
      <KarneSatiri etiket={t('sk.train.p11.buyukluk')} deger={b.buyukluk} rol="metin" />
      <UcretR hucre={b.ucretR} oran={b.ucretOrani} />
      <KarneSatiri etiket={t('sk.train.p11.odulTp')} deger={b.odul.metin} rol={b.odul.rol} />
      <KarneSatiri etiket={t('sk.train.p11.riskSl')} deger={b.risk.metin} rol={b.risk.rol} />
      {b.ucret !== null ? <KarneSatiri etiket={tf('sk.train.etiket.ucret', b.ucret)} rol="metin" /> : null}
      <P11DurumSatiri testID="p11-kilitli" metin={t('sk.train.p11.kilitli')} />
      {children}
    </View>
  );
};

/** Pilot `.kar` `1fr 52px 80px 72px` (sayılar sağa), iOS `p11AyniUcretSutunu`. */
const AYNI_UCRET_GENISLIK: ReadonlyArray<number | null> = [null, 52, 80, 72];
const AyniUcretHucresi: React.FC<{ i: number; metin: string; rol: P11Rol; baslik?: boolean }> = ({ i, metin, rol, baslik }) => {
  const renk = useRenk();
  const w = AYNI_UCRET_GENISLIK[i];
  return (
    <View style={w === null ? styles.esnek : { width: w }}>
      <SkYazi rol={baslik ? 'etiket' : 'satirMetni'} renk={renk(rol)} mono={!baslik} tekSatir style={i > 0 ? styles.sag : undefined}>{metin}</SkYazi>
    </View>
  );
};
/** «Aynı ücret, başka stop mesafeleri» (iOS `p11AyniUcret`): başlık satırı her zaman, sunucunun satırları ya da «—». */
export const P11AyniUcret: React.FC<{ satirlar: AyniUcretSatiri[] | null }> = ({ satirlar }) => {
  const renk = useRenk();
  const baslik = [t('sk.train.p11.mum'), t('sk.train.p11.sutun.stop'), t('sk.train.p11.ucretRKisa'), t('sk.train.p11.sutun.tpNet')];
  return (
    <View testID="p11-ayni-ucret" style={styles.dikey4}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p11.ayniUcret')}</SkYazi>
      <View style={styles.dikey2}>
        <View style={styles.tablo}>{baslik.map((b, i) => <AyniUcretHucresi key={i} i={i} metin={b} rol="soluk" baslik />)}</View>
        {satirlar ? satirlar.map((a, j) => (
          <View key={j} testID="p11-ayni-ucret-satir" style={styles.tablo} accessible accessibilityLabel={`${a.mum} ${a.stop} ${a.ucretR} ${a.tpNet.metin}`}>
            <AyniUcretHucresi i={0} metin={a.mum} rol="metin" />
            <AyniUcretHucresi i={1} metin={a.stop} rol="metin" />
            <AyniUcretHucresi i={2} metin={a.ucretR} rol="amber" />
            <AyniUcretHucresi i={3} metin={a.tpNet.metin} rol={a.tpNet.rol} />
          </View>
        )) : <SkYazi rol="satirMetni" renk={renk('soluk')}>{BOS}</SkYazi>}
      </View>
    </View>
  );
};

/** P11 tuşu (iOS `SKP01Tusu` + `bekleniyorMetni`): P01 tuş tablosu; süren turda geçen süre saniyede bir. */
export const P11Tusu: React.FC<{ tus: Tus; mesgul: boolean; bas: () => void }> = ({ tus: t0, mesgul, bas }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  const sayar = t0.tur === 'acik' && t0.girisMs !== null;
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  return <SkAksiyonTusu testID="p11-tus" etiket={p11TusMetni(t0, simdi)} renk={renk('veri')} asgariYukseklik={44} acik={basilirMi(t0) && !mesgul} basildi={bas} />;
};

// ── P11 karne bölümü (iOS `SKKalipKarnesi` › `SKP11Karnesi`): defterin TEK evi (S3), sefer sürerken de ──────────────
// Pilot `.dft` `16px 28px 50px 40px 22px 1fr 1fr`, gap 6; STOP · Ü÷R · BRÜT · NET sağa (iOS `genislikler` · `saga`).
const DEFTER_GENISLIK: ReadonlyArray<number | null> = [16, 28, 50, 40, 22, null, null];
const DEFTER_SAGA: ReadonlySet<number> = new Set([2, 3, 5, 6]);

const DefterSatiriGorunumu: React.FC<{ hucreler: Hucre[]; baslik?: boolean; testID?: string }> = ({ hucreler, baslik, testID }) => {
  const renk = useRenk();
  return (
    <View testID={testID} style={styles.defter} accessible accessibilityLabel={hucreler.map(h => h.metin).join(' ')}>
      {hucreler.map((h, i) => {
        const w = DEFTER_GENISLIK[i];
        return (
          <View key={i} style={w === null ? styles.esnek : { width: w }}>
            <SkYazi rol={baslik ? 'etiket' : 'satirMetni'} renk={renk(h.rol)} mono={!baslik} tekSatir style={DEFTER_SAGA.has(i) ? styles.sag : undefined}>{h.metin}</SkYazi>
          </View>
        );
      })}
    </View>
  );
};

export const P11KarneGovdesi: React.FC<{ k: Kare4; bekleme: [string, string] | null }> = ({ k, bekleme: b }) => {
  const renk = useRenk();
  const s = (testID: string, etiket: string, h: Hucre) => (
    <View testID={testID}><KarneSatiri etiket={etiket} deger={h.metin} rol={h.rol} /></View>
  );
  return (
    <View testID="p11-karne" style={styles.dikey8}>
      <View style={styles.dikey4}>
        <View style={styles.satir}>
          <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p01.defter')}</SkYazi>
          <View style={styles.esnek} />
          <SkRozet metin={k.rozet} rol="soluk" />
        </View>
        <DefterSatiriGorunumu hucreler={defterBasligi().map(x => ({ metin: x, rol: 'soluk' }))} baslik />
        {k.defter.map((d, i) => <DefterSatiriGorunumu key={i} testID={d.acik ? 'p11-defter-acik' : 'p11-defter-satir'} hucreler={d.hucreler} />)}
        {k.altSatir !== null ? <P11DurumSatiri testID="p11-defter-alt" metin={k.altSatir} /> : null}
      </View>
      <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />
      <View style={styles.dikey4}>
        {s('p11-k-tp', t('sk.train.p11.tpIsabeti'), k.tp)}
        {s('p11-k-kayip', t('sk.train.p11.ucretleEksi'), k.kayip)}
        {s('p11-k-brut', t('sk.train.etiket.brut'), k.brut)}
        {s('p11-k-ucret', k.ucretEtiketi, k.ucret)}
        {s('p11-k-net', t('sk.train.etiket.net'), k.net)}
        {s('p11-k-ort1m', t('sk.train.p11.ort.1m'), k.ort1m)}
        {s('p11-k-ort15m', t('sk.train.p11.ort.15m'), k.ort15m)}
      </View>
      {b ? <KarakterSatiri metin={b[0]} ikinci={b[1]} /> : null}
    </View>
  );
};

/** Karne bölümü: süren turun geçen süresi saniyede bir (P01 tuşunun ritmi); süren tur yoksa sayaç yok. */
export const P11Karnesi: React.FC<KalipKarnesiProps> = ({ ders, sefer, karne }) => {
  const fee = ders.sabitler?.FEE?.deger;
  const acik = acikTurOku(sefer.turlar);
  const sayar = acik?.girisMs != null;
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  const k = kare4(karne, { hedef: sefer.hedefTur, acik, ucretOrani: typeof fee === 'number' && Number.isFinite(fee) ? fee : null, simdiMs: simdi });
  return <P11KarneGovdesi k={k} bekleme={bekleme({ seferAcik: sefer.durum === 'ACIK', karne, bitenTur: sefer.bitenTur, hedef: sefer.hedefTur })} />;
};

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tablo: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  defter: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  esnek: { flex: 1, minWidth: 0 },
  sag: { textAlign: 'right' },
  dikey2: { gap: 2 },
  dikey4: { gap: 4 },
  dikey8: { gap: 8 },
  cizgi: { height: StyleSheet.hairlineWidth },
});
