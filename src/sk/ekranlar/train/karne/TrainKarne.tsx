/**
 * TRAIN · karne (R-D) — iOS `SKKarne` + `SKTurSonucu` + `SKKarneSatiri` eşi. İki katman, tek kart:
 *   1. TUR SONUCU — son kapanan tur: GROSS (sunucu `sonuc.brutP1x` verdiyse) → FEE → [funding net, P08] → NET.
 *   2. KALIP — dersin kendi sayıları (`kalipKarnesi.tsx` anahtarı; kalıp dilimleri doldurur).
 *   3. SEFER — bakiye ya da NET (KARAR 39: başlangıç 0 → bakiye satırı yok) · karne puanı (sunucu verdiyse) · gold.
 *   4. ÖĞRETMEN CÜMLESİ (`OgretmenCumlesi.tsx`, `.karakter` rolü).
 * Parasız kalıpta (P09 rejim · P10 ikili · P16 itki · P17 kabul-ret · P18 akış; iOS `rejim` bayrağı) VIRTUAL $ rozeti,
 * tur ve sefer para satırları yok. İstemci HESAP YAPMAZ (KARAR 61): brüt, net + ücretten geri türetilmez; funding ücret
 * değildir (KARAR 41). Satırlar saf işlevden (`turSonucuSatirlari` · `seferSatirlari`), bileşen yalnız çizer.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkParaCipi, SkSanalDolarRozeti, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { rdl } from '../../../kabuk/tema';
import type { SkRol } from '../../../ekran/tema';
import { sayiMetni } from '../../../sayi/sayi';
import { seciliParaDili } from '../../../para/sanalDolar';
import { para, pnl, pnlRolu } from '../bicim';
import { t, tf } from '../dil';
import type { DersDetay, DersKalibi, HamNesne, Sefer, Tur } from '../tipler';

/**
 * Karnenin okuduğu ders alanları (R-P sözleşmesi: `DersDetay` + `sonucCumleleri`). `sabitler` isteğe bağlı: kalıp
 * bölümü dersin `FEE` oranını okur (R-5 P06, iOS `SKKarne` › `ucretOrani: ders?.sabitler["FEE"]`).
 */
export type KarneDersi = Pick<DersDetay, 'id' | 'kalip' | 'sonucCumleleri'> & Partial<Pick<DersDetay, 'sabitler'>>;
import { KalipKarnesi, KalipTurBolumu, kalipKarnesiVarMi } from './kalipKarnesi';
import { cumleSatirlari, gelis, OgretmenCumlesi } from './OgretmenCumlesi';
import { BolgeKarnesi } from '../kalip/KalipBolge';
import { P07TurBolumu } from '../kalip/DefterMerdiveni';

/** P04 kapanan turun bölgeleri (iOS `SKKarne` › `SKBolgeKarnesi`, tur bölümünde). Çizimde çözülür: `KalipBolge` bu dosyayı içe alır. */
const BolgeTuru: React.FC<{ tur: Tur }> = ({ tur }) => <BolgeKarnesi tur={tur} />;
/** P07 kapanan turun defteri (iOS `SKKarne` › `SKP07TurDefteri`, tur bölümünde brüt/ücret/net'in üstünde). */
const P07Turu: React.FC<React.ComponentProps<typeof P07TurBolumu>> = p => <P07TurBolumu {...p} />;

// ── Saf satırlar ─────────────────────────────────────────────────────────

export type KarneSatiriVerisi = { etiket: string; deger?: string; rol: SkRol; buyuk?: true };

/** Parasız kalıp (iOS `SKKarne.rejim`): para rozeti ve para satırları yok. */
export const PARASIZ_KALIPLAR: ReadonlySet<string> = new Set(['rejim', 'ikili', 'itki', 'akis', 'kabul-ret']);
export const parasizMi = (k: DersKalibi | null | undefined): boolean => !!k && PARASIZ_KALIPLAR.has(k);

const nesne = (v: unknown): HamNesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : null);
/** Sunucunun tamsayı P1X alanı; değilse `null`. */
const p1xAlani = (o: HamNesne | null | undefined, ad: string): number | null => {
  const v = o?.[ad];
  return typeof v === 'number' && Number.isSafeInteger(v) ? v : null;
};

/** Bir turun brüt → ücret → (funding) → net sırası. P08 tasfiyesinde brüt ve ücret kartın kendi satırlarında, burada yok. */
export const turSonucuSatirlari = (tur: Pick<Tur, 'sonuc' | 'ucretP1x'>, net: number): KarneSatiriVerisi[] => {
  const s = nesne(tur.sonuc);
  const tasfiye = s?.kapanis === 'tasfiye';
  const satirlar: KarneSatiriVerisi[] = [];
  const brut = p1xAlani(s, 'brutP1x');
  if (brut !== null && !tasfiye) satirlar.push({ etiket: t('sk.train.etiket.brut'), deger: pnl(brut), rol: pnlRolu(brut) });
  if (!tasfiye) satirlar.push({ etiket: tf('sk.train.etiket.ucret', para(tur.ucretP1x)), rol: 'soluk' });
  const fNet = p1xAlani(nesne(s?.funding), 'netP1x');
  if (fNet !== null) satirlar.push({ etiket: t('sk.train.etiket.funding'), deger: pnl(fNet), rol: pnlRolu(fNet) });
  satirlar.push({ etiket: t('sk.train.etiket.net'), deger: pnl(net), rol: pnlRolu(net), buyuk: true });
  return satirlar;
};

/** Bitmiş seferde `karne`, sürende `araKarne` — sunucunun kurduğu tek karne. */
export const gecerliKarne = (s: Sefer): HamNesne | null => s.karne ?? s.araKarne ?? null;

/** Sefer bölümü: CAMPAIGN (başlangıç 0 → «CAMPAIGN · NET RESULT», işaretli) · SCORECARD puanı (sunucu verdiyse). */
export const seferSatirlari = (s: Sefer): KarneSatiriVerisi[] => {
  const netYok = s.baslangicP1x === 0;
  const satirlar: KarneSatiriVerisi[] = [{
    etiket: netYok ? `${t('sk.train.etiket.sefer')} · ${t('sk.train.etiket.net')}` : t('sk.train.etiket.sefer'),
    deger: netYok ? pnl(s.bakiyeP1x) : para(s.bakiyeP1x),
    rol: netYok ? pnlRolu(s.bakiyeP1x) : 'metin',
    buyuk: true,
  }];
  const puan = gecerliKarne(s)?.puan;
  if (typeof puan === 'number' && Number.isFinite(puan))
    satirlar.push({ etiket: t('sk.train.etiket.karne'), deger: sayiMetni(puan, seciliParaDili(), { min: 0, max: 0 }), rol: 'metin' });
  return satirlar;
};

// ── Görünüm ──────────────────────────────────────────────────────────────

const renk = (rol: SkRol): string => (rdl() as unknown as Record<string, string>)[rol];

/** Etiket solda (soluk), değer sağda; NET satırı büyük değer rolünde. */
export const KarneSatiri: React.FC<KarneSatiriVerisi> = ({ etiket, deger, rol, buyuk }) => (
  <View style={styles.satir}>
    <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
    <View style={styles.esnek} />
    {deger !== undefined ? <SkYazi rol={buyuk ? 'buyukDeger' : 'satirMetni'} renk={renk(rol)} mono tekSatir>{deger}</SkYazi> : null}
  </View>
);

const Cizgi: React.FC = () => <View style={[styles.cizgi, { backgroundColor: renk('cizgi') }]} />;

export const TrainKarne: React.FC<{ sefer: Sefer; tur: Tur | null; ders?: KarneDersi | null }> = ({ sefer, tur, ders }) => {
  const parasiz = parasizMi(ders?.kalip);
  const karne = gecerliKarne(sefer);
  const cumleler = ders ? cumleSatirlari(karne, ders.kalip) : [];
  return (
    <SkYuzeyKarti testID="train-karne" baslik={t('sk.train.etiket.karne')} bilgi="train.lesson" rozet={parasiz ? undefined : <SkSanalDolarRozeti />}>
      {tur && tur.netP1x !== null && tur.kalip === 'bolge' ? <BolgeTuru tur={tur} /> : null}
      {tur && tur.netP1x !== null && tur.kalip === 'likidite' ? <P07Turu tur={tur} sefer={sefer} sabitler={ders?.sabitler ?? {}} /> : null}
      {tur && tur.netP1x !== null && !parasiz ? (
        <>
          {ders ? <KalipTurBolumu ders={ders} tur={tur} /> : null}
          {turSonucuSatirlari(tur, tur.netP1x).map((s, i) => <KarneSatiri key={`t${i}`} {...s} />)}
          <Cizgi />
        </>
      ) : null}
      {ders && karne && kalipKarnesiVarMi(ders.id) ? (
        <>
          <KalipKarnesi ders={ders} sefer={sefer} karne={karne} />
          {!parasiz ? <Cizgi /> : null}
        </>
      ) : null}
      {!parasiz ? (
        <>
          {seferSatirlari(sefer).map((s, i) => <KarneSatiri key={`s${i}`} {...s} />)}
          {typeof sefer.odul?.gold === 'number' ? (
            <View style={styles.satir}>
              <View style={styles.esnek} />
              <SkParaCipi deger={`+${sefer.odul.gold}`} birim="gold" />
            </View>
          ) : null}
        </>
      ) : null}
      {ders && cumleler.length > 0 ? (
        <>
          <Cizgi />
          <OgretmenCumlesi satirlar={cumleler} sablonlar={ders.sonucCumleleri ?? {}} gelis={gelis(ders.kalip, sefer.id, sefer.durum === 'ACIK')} />
        </>
      ) : null}
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  cizgi: { height: 1, marginVertical: 4 },
});
