/**
 * TRAIN · kalıp `cagri` (P03) (R-3) — iOS `SKKalipCagri.swift` eşi (8c359da5).
 *
 * Server `kalip/cagri.ts`: çağrıyı OYUNCU AÇAMAZ — sunucu BTC/ETH/SOL canlı fiyatını izler, fiyat son N kapanmış mumun
 * aralığından çıkınca turu BEKLIYOR açar (`karar` = sembol · yön · üst · alt · seviye · ortHacim). Oyuncunun tek kararı son
 * karar anına kadar (`gorunurDurum.sonKararMs`) `POST /tur/:id/karar {secim: GIR | BEKLE | GEC}`.
 *
 * GÖRSEL (Brif 549 · KARAR 142/145/146): grafik izlemede de ayakta (mum + hacim şeridi); aralık bandı veri .09, sınırlar veri
 * kesik, kırılan seviye amber noktalı «LVL», olay mumu ▲/▼ amber. Üstte sembol sekmeleri + fiyat üçlüsü; çağrı yokken bekleme
 * gövdesi (sayılar sunucunun `p03Izleme`si). Çağrı kartı amber kenar + geri sayım çubuğu (kalan ÷ `CALL_S`). Puanlanan çağrı
 * ayrı kartta. Cümle gelene dek bekleyen karakter satırı.
 *
 * HESAP YOK (KARAR 61): aralık, seviye, ortalama hacim, n/5, şart, sonuç, «girseydin» neti sunucunun. Alan yoksa satır yok.
 * PENCEREYİ SUNUCU KAPATIR (Blok 530-d1): geri sayım yalnız gösterim (0:00'da kalır), tuşlar yerel saate göre KİLİTLENMEZ;
 * 409 `WINDOW_CLOSED` → o turda tuşların yerine tek satır.
 * İSTEK YOK: tek eylem `baglam.kararVer`; yeni çağrıyı oynatıcının sefer ritmi getirir (`sunucuAcar` → tur yokken de 15 sn).
 * OTURUM: yerel durum (meşgul, hata, kapanan tur, sekme) sefer kimliğine bağlı.
 * SES: karar `action` · 400 `error` oynatıcının `kararVer`inde; burada çalınmaz. Sekme sessiz.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { buyukHarf } from '../../../harf/harf';
import { fiyatDolar, sayiDizesiMetni, sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { t, tf } from '../dil';
import { cagriOynanirMi, dersBilgiKimligi, guncelleSozu, kalanSure, para, pnl, pnlRolu } from '../bicim';
import { dersle, hataMetni, kararReddiMi, type TrainHatasi } from '../servis';
import { turBittiMi, type Sefer, type Tur } from '../tipler';
import { gorunurOku, izlemeOku } from '../tipler/cagri';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../grafik/sunum';
import type { TrainBandi, TrainCizgisi, TrainIsareti } from '../grafik/kopru';
import { kisaAd, okunurAralik } from '../defter/sunum';
import { SkOlcekCubugu } from '../parcalar/SkOlcekCubugu';
import { KarneSatiri } from '../karne/TrainKarne';
import { KarakterSatiri } from '../karne/OgretmenCumlesi';
import { geriSayimRolu, YonRozeti } from './tpSlTur/ortak';
import { grafikCizgisi, seviyeCizgisi } from './tpSlTur/P01Parcalar';
import type { KalipBaglami } from './kayit';
import {
  P03BeklemeGovdesi, P03FiyatUclusu, P03HacimSatiri, P03SembolSekmeleri, beklemeBasiMs as beklemeBasi, bekliyorRolu,
  grafikSembolu as grafikSembolunuSec, isaret, kararBekliyorMu, satir, sayacOrani, secimMetni, seviyeAyri,
  type P03Satir, type P03Tur,
} from './P03Parcalar';

type CagriGorunur = NonNullable<ReturnType<typeof gorunurOku>>;

/** I-P15a-0: bu ekran YALNIZ P03'ün (karar tuşları sabit GIR/BEKLE/GEC); `cagri` kalıbıyla gelen başka ders dürüst iskelet. Tek ev `bicim`. */
export { cagriOynanirMi };

/** Server `CAGRI_SECIMLERI`. */
export const GIR = 'GIR';
export const BEKLE = 'BEKLE';
export const GEC = 'GEC';

const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const metinSabit = (d: { sabitler: Record<string, { deger: unknown } | undefined> }, ad: string): string | null => {
  const v = d.sabitler[ad]?.deger;
  return typeof v === 'string' ? v : null;
};
const sayiSabit = (d: { sabitler: Record<string, { deger: unknown } | undefined> }, ad: string): number | null => sayi(d.sabitler[ad]?.deger);
const anMs = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const x = Date.parse(iso);
  return Number.isFinite(x) ? x : null;
};

/** Sunucunun `gorunurDurum`u, sözleşmeden okunur; şekli tutmazsa `null` (alanlar yok sayılır). */
export const gorunur = (x: Pick<Tur, 'gorunurDurum'>): CagriGorunur | null => gorunurOku(x.gorunurDurum);
const secimi = (x: Tur): string | null => gorunur(x)?.secim ?? null;

/** Seferin bitmemiş çağrıları (BEKLIYOR · ACIK). */
export const surenler = (turlar: readonly Tur[]): Tur[] => turlar.filter(x => x.kalip === 'cagri' && !turBittiMi(x.durum));
/** Karar penceresi açık çağrı: BEKLIYOR ve sunucu seçim yazmamış — en son. */
export const kararBekleyen = (turlar: readonly Tur[]): Tur | null =>
  [...surenler(turlar)].reverse().find(x => kararBekliyorMu(x.durum === 'BEKLIYOR', secimi(x))) ?? null;
/** Seçimi verilmiş, puanlanan çağrı (BEKLE kapanış bekleyen dahil) — en son. */
export const puanlanan = (turlar: readonly Tur[]): Tur | null =>
  [...surenler(turlar)].reverse().find(x => !kararBekliyorMu(x.durum === 'BEKLIYOR', secimi(x))) ?? null;
/** Sunucunun yer verdiği (`turYeri`) çağrı sayısı (pilot `counted`). */
export const sayilan = (turlar: readonly Tur[]): number => turlar.filter(x => x.kalip === 'cagri' && gorunur(x)?.turYeri != null).length;
/** Sonucu yazılmış çağrılar (TUTTU / GERİ DÖNDÜ), en yeni üstte; VOID'in sonucu yok. */
export const bitenler = (turlar: readonly Tur[]): Tur[] =>
  turlar.filter(x => x.kalip === 'cagri' && typeof x.sonuc?.tuttu === 'boolean').sort((a, b) => b.sira - a.sira);
/** Kırılımın yönü — sunucunun `karar.yon`u (1 · −1); yoksa ya da 0 ise `null` (SHORT varsayılmaz). */
export const yonKodu = (x: Pick<Tur, 'karar'>): number | null => {
  const y = sayi(x.karar.yon);
  return y === null || y === 0 ? null : y > 0 ? 1 : -1;
};
/** Bekleme başı: karar bekleyen dışındaki çağrıların bitişi (karar anı, yoksa son karar anı) ya da seferin açılışı. */
export const beklemeBasiMs = (sefer: Pick<Sefer, 'turlar' | 'acildi'>, bekleyenId: string | null): number | null =>
  beklemeBasi(
    sefer.turlar.filter(x => x.kalip === 'cagri' && x.id !== bekleyenId).flatMap(x => {
      const b = anMs(x.kararAni) ?? gorunur(x)?.sonKararMs ?? null;
      return b === null ? [] : [b];
    }),
    anMs(sefer.acildi),
  );

/**
 * Grafik katmanları — yalnız sunucunun fiyatları. Aralık: karar bekleyen çağrıda kırılım anının `karar`ı, izlemede sunucunun
 * güncel `p03Izleme`si, o da yoksa sembolün süren çağrısı. Sınırlar veri kesik (KARAR 145) · LVL amber noktalı (ayrıysa) ·
 * giriş dolumu · bant veri .09 son N+1 mum · olay mumu ▲/▼ amber.
 */
export const p03Katmanlari = (o: {
  sembol: string; bekleyen: Tur | null; suren: Tur | null; satirlar: readonly P03Satir[] | null; aralikMumu: number | null;
  renk: (r: 'veri' | 'amber') => string;
}): { cizgiler: TrainCizgisi[]; bantlar: TrainBandi[]; isaretler: TrainIsareti[] } => {
  const k = (x: Tur | null, ad: string) => (x ? sayi(x.karar[ad]) : null);
  const s = o.satirlar?.find(x => x.sembol === o.sembol) ?? null;
  const a = o.bekleyen && o.bekleyen.sembol === o.sembol && k(o.bekleyen, 'ust') !== null && k(o.bekleyen, 'alt') !== null
    ? { ust: k(o.bekleyen, 'ust')!, alt: k(o.bekleyen, 'alt')! }
    : s ? { ust: s.ust, alt: s.alt }
      : k(o.suren, 'ust') !== null && k(o.suren, 'alt') !== null ? { ust: k(o.suren, 'ust')!, alt: k(o.suren, 'alt')! } : null;
  const cizgiler: TrainCizgisi[] = [];
  if (a) {
    cizgiler.push({ id: 'train.ust', fiyat: a.ust, renk: o.renk('veri'), stil: 'kesik', baslik: t('sk.train.p03.aralikTepe') });
    cizgiler.push({ id: 'train.alt', fiyat: a.alt, renk: o.renk('veri'), stil: 'kesik', baslik: t('sk.train.p03.aralikDip') });
  }
  const seviye = k(o.suren, 'seviye');
  if (seviye !== null && seviyeAyri(seviye, a?.ust ?? null, a?.alt ?? null)) {
    cizgiler.push({ id: 'train.seviye', fiyat: seviye, renk: o.renk('amber'), stil: 'noktali', baslik: t('sk.train.p03.seviyeKisa') });
  }
  const giris = o.suren?.dolumlar[0] ? Number(o.suren.dolumlar[0].fiyat) : NaN;
  if (Number.isFinite(giris)) cizgiler.push(grafikCizgisi(seviyeCizgisi('giris', giris), r => o.renk(r as 'veri')));
  const bantlar: TrainBandi[] = a
    ? [{ id: 'train.p03.aralik', ust: a.ust, alt: a.alt, renk: o.renk('veri'), dolguOpakligi: 0.09, sonMumSayisi: o.aralikMumu === null ? null : o.aralikMumu + 1 }]
    : [];
  const i = isaret(s?.olayMumuMs ?? null, o.suren ? yonKodu(o.suren) : null);
  const isaretler: TrainIsareti[] = i ? [{ id: `train.p03.olay.${o.sembol}`, zamanSn: i.zamanSn, yukari: i.yukari, renk: o.renk('amber') }] : [];
  return { cizgiler, bantlar, isaretler };
};

const dil = () => seciliParaDili();
const tam = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

export const KalipCagri: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) =>
  // Kalıp kaydının yedeğiyle aynı satır ve kimlik (`KalipIskeleti`; kayda döngüsel içe aktarım yok — tpSlTur emsali).
  cagriOynanirMi(baglam.ders.id) ? <P03Govdesi baglam={baglam} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;

const P03Govdesi: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  /** Sunucunun 409 `WINDOW_CLOSED` dediği tur (yerel saat değil). */
  const [kapananTur, setKapananTur] = React.useState<string | null>(null);
  const [secili, setSecili] = React.useState<string | null>(null);
  React.useEffect(() => {
    setMesgul(false);
    setKararHatasi(null);
    setKapananTur(null);
    setSecili(null);
  }, [sefer.id]);

  const bekleyen = kararBekleyen(sefer.turlar);
  const puanda = puanlanan(sefer.turlar);
  const izleme = sefer.p03Izleme;
  const satirlar: P03Satir[] | null = Array.isArray(izleme)
    ? izleme.map(x => izlemeOku(x)).filter((x): x is NonNullable<ReturnType<typeof izlemeOku>> => x !== null).map(satir)
    : null;
  const turlar: P03Tur[] = surenler(sefer.turlar).map(x => ({ sembol: x.sembol, yon: yonKodu(x), secim: secimi(x) }));
  const semboller = (metinSabit(ders, 'SYMS') ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const sembol = grafikSembolunuSec(bekleyen?.sembol ?? null, secili, satirlar ?? [], semboller);
  const turu = (s: string): Tur | null => [...surenler(sefer.turlar)].reverse().find(x => x.sembol === s) ?? null;
  const aralikMumu = sayiSabit(ders, 'N');
  const turBoyu = sayiSabit(ders, 'ROUND');
  const say = sayilan(sefer.turlar);
  const beklemeGovdesiVar = sefer.durum === 'ACIK' && baglam.okumaHatasi === null;
  const katman = sembol ? p03Katmanlari({ sembol, bekleyen, suren: turu(sembol), satirlar, aralikMumu, renk: r => renk(r) }) : null;
  const ortHacim = sembol ? sayi(turu(sembol)?.karar.ortHacim) : null;
  const karne = sefer.karne ?? sefer.araKarne ?? null;
  const cumle = (karne as { cumle?: unknown } | null)?.cumle;
  const biten = bitenler(sefer.turlar);

  const rozet = (x: Tur | null): React.ReactNode => {
    if (sefer.durum !== 'ACIK') return undefined;
    if (!x) return <SkRozet testID="p03-rozet-bekliyor" metin={t('sk.train.durum.bekliyor')} rol={bekliyorRolu(false)} />;
    if (x.durum !== 'BEKLIYOR') return <SkRozet testID="p03-rozet-acik" metin={t('sk.train.durum.acik')} rol="veri" nokta />;
    const karar = kararBekliyorMu(true, secimi(x));
    return <SkRozet testID={karar ? 'p03-rozet-karar' : 'p03-rozet-bekliyor'} metin={t('sk.train.durum.bekliyor')} rol={bekliyorRolu(karar)} nokta={karar} />;
  };

  const karar = async (x: Tur, secim: string) => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.kararVer(x.id, { secim });
    setKararHatasi(h ? dersle(h, ders) : null);
    if (h?.tur === 'pencereKapali') setKapananTur(x.id);
    setMesgul(false);
  };
  const hataSatiri = kararHatasi && kararHatasi.tur !== 'pencereKapali'
    ? <SkYuzeyDurumu testID="p03-hata" metin={hataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} />
    : null;

  return (
    <View testID="kalip-p03" style={styles.dikey12}>
      {sefer.durum === 'ACIK' && satirlar && satirlar.length ? (
        <>
          <P03SembolSekmeleri satirlar={satirlar} turlar={turlar} gosterilen={sembol} sec={setSecili} />
          <P03FiyatUclusu satir={satirlar.find(x => x.sembol === sembol) ?? null} />
        </>
      ) : null}
      {sembol && katman ? (
        <>
          <TrainGrafigi
            // X199 · iOS `SKKalipCagri.semboller` (`temizle`): grafiğe taban sembol; satır kimliği ham kalır.
            sembol={kisaAd(sembol)}
            aralik={grafikAraligi(metinSabit(ders, 'IV'))}
            cizgiler={katman.cizgiler}
            bantlar={katman.bantlar}
            isaretler={katman.isaretler}
            hacim
            ortalamaHacim={ortHacim}
          />
          <P03HacimSatiri sembol={sembol} ortHacim={ortHacim} mumSayisi={aralikMumu} />
        </>
      ) : null}
      {bekleyen ? (
        <SkYuzeyKarti testID="p03-cagri-karti" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet(bekleyen)} style={{ borderColor: renk('amber') }}>
          <CagriSatirlari
            tur={bekleyen}
            cagriSn={sayiSabit(ders, 'CALL_S')}
            aralikMumu={aralikMumu}
            sunucuKapadi={kapananTur === bekleyen.id}
            mesgul={mesgul}
            hataSatiri={hataSatiri}
            sec={s => { karar(bekleyen, s).catch(() => undefined); }}
          />
        </SkYuzeyKarti>
      ) : (
        <>
          <SkYuzeyKarti testID="p03-izleme-karti" bilgi={dersBilgiKimligi(ders.id)} rozet={beklemeGovdesiVar ? undefined : rozet(null)}>
            <View style={styles.dikey12}>
              {beklemeGovdesiVar ? (
                <P03BeklemeGovdesi
                  satirlar={satirlar}
                  turlar={turlar}
                  gosterilen={sembol}
                  beklemeBasiMs={beklemeBasiMs(sefer, null)}
                  sayilan={say}
                  turBoyu={turBoyu}
                />
              ) : (
                <View style={styles.dikey6}>
                  {baglam.okumaHatasi === null ? <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p03.izliyor')}</SkYazi> : null}
                  {semboller.length ? (
                    <SkYazi rol="satir" renk={renk('metin')} tekSatir>
                      {semboller.join(' · ') + ((x => (x ? ` · ${x}` : ''))(okunurAralik(metinSabit(ders, 'IV') ?? '')))}
                    </SkYazi>
                  ) : null}
                </View>
              )}
              {hataSatiri}
            </View>
          </SkYuzeyKarti>
          {puanda ? (
            <SkYuzeyKarti testID="p03-puan-karti" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet(puanda)}>
              <SecimSatirlari tur={puanda} aralikMumu={aralikMumu} />
            </SkYuzeyKarti>
          ) : null}
        </>
      )}
      {sefer.durum === 'ACIK' && !(Array.isArray(cumle) && cumle.length > 0) ? (
        <KarakterSatiri metin={t('sk.train.p03.karakter.bekliyor')} ikinci={tf('sk.train.p03.karakter.sayilan', tam(say))} />
      ) : null}
      {biten.length ? <AlmadiginKarti turlar={biten} bilgi={dersBilgiKimligi(ders.id)} /> : null}
    </View>
  );
};

/** Aralık tepesi · dibi · kırılan seviye · ortalama hacim — `karar` (sunucunun aralığı). */
const AralikSatirlari: React.FC<{ tur: Tur; aralikMumu: number | null }> = ({ tur: x, aralikMumu }) => {
  const k = (ad: string) => sayi(x.karar[ad]);
  const y = yonKodu(x);
  return (
    <>
      {k('seviye') !== null ? <KarneSatiri etiket={t('sk.train.p02.kural.seviye')} deger={fiyatDolar(k('seviye')!, dil())} rol={y === null ? 'metin' : y > 0 ? 'veri' : 'zarar'} /> : null}
      {k('ust') !== null ? <KarneSatiri etiket={t('sk.train.p03.aralikTepe')} deger={fiyatDolar(k('ust')!, dil())} rol="metin" /> : null}
      {k('alt') !== null ? <KarneSatiri etiket={t('sk.train.p03.aralikDip')} deger={fiyatDolar(k('alt')!, dil())} rol="metin" /> : null}
      {k('ortHacim') !== null && aralikMumu !== null ? (
        <KarneSatiri etiket={tf('sk.train.p03.ortHacim', tam(aralikMumu))} deger={sayiMetni(k('ortHacim')!, dil(), { min: 0, max: 2 })} rol="metin" />
      ) : null}
    </>
  );
};

const SembolBasi: React.FC<{ tur: Tur; sag?: React.ReactNode }> = ({ tur: x, sag }) => {
  const renk = useRenk();
  const y = yonKodu(x);
  return (
    <View style={styles.satir}>
      {y !== null ? <YonRozeti long={y > 0} /> : null}
      <SkYazi rol="satir" renk={renk('metin')} tekSatir>{kisaAd(x.sembol)}</SkYazi>
      <View style={styles.esnek} />
      {sag}
    </View>
  );
};

/** Karar penceresi: yön · sembol · GİRİŞ SINIRI geri sayımı · amber çubuk · aralık · üç tuş (ya da 409 satırı). */
const CagriSatirlari: React.FC<{
  tur: Tur; cagriSn: number | null; aralikMumu: number | null; sunucuKapadi: boolean; mesgul: boolean; hataSatiri: React.ReactNode; sec: (s: string) => void;
}> = ({ tur: x, cagriSn, aralikMumu, sunucuKapadi, mesgul, hataSatiri, sec }) => {
  const renk = useRenk();
  const bitis = gorunur(x)?.sonKararMs ?? null;
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitis]);
  const kalanMs = bitis === null ? null : bitis - simdi;
  const y = yonKodu(x);
  return (
    <View style={styles.dikey8}>
      <SembolBasi
        tur={x}
        sag={
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p02.kesme')}</SkYazi>
            <SkYazi testID="p03-geri-sayim" rol="buyukDeger" renk={renk(geriSayimRolu(kalanMs))} mono tekSatir>
              {kalanMs === null ? '—' : kalanSure(kalanMs)}
            </SkYazi>
          </>
        }
      />
      <SkOlcekCubugu testID="p03-sayac" oran={sayacOrani(kalanMs === null ? null : kalanMs / 1000, cagriSn)} rol="amber" boyut="ince" />
      <AralikSatirlari tur={x} aralikMumu={aralikMumu} />
      {sunucuKapadi ? (
        <SkYuzeyDurumu testID="p03-pencere-kapali" metin={hataMetni({ tur: 'pencereKapali' })} renk={renk('soluk')} />
      ) : (
        <>
          {hataSatiri}
          <View style={styles.dikey8}>
            <SkAksiyonTusu testID="p03-gir" etiket={t('sk.train.p03.gir')} renk={renk(y === null ? 'vurgu' : y > 0 ? 'veri' : 'zarar')} asgariYukseklik={44} acik={!mesgul} basildi={() => sec(GIR)} />
            <SkAksiyonTusu testID="p03-bekle" etiket={t('sk.train.p03.bekle')} renk={renk('amber')} asgariYukseklik={44} acik={!mesgul} basildi={() => sec(BEKLE)} />
            <SkAksiyonTusu testID="p03-gec" etiket={t('sk.train.p03.gec')} renk={renk('soluk')} asgariYukseklik={44} acik={!mesgul} basildi={() => sec(GEC)} />
          </View>
        </>
      )}
    </View>
  );
};

/** Seçim · aralık · giriş dolumu · kapanış + hacim şartı · puanlama n/5 — `gorunurDurum` + dolum. */
const SecimSatirlari: React.FC<{ tur: Tur; aralikMumu: number | null }> = ({ tur: x, aralikMumu }) => {
  const renk = useRenk();
  const g = gorunur(x);
  const d = x.dolumlar[0];
  return (
    <View testID="p03-secim" style={styles.dikey6}>
      <SembolBasi tur={x} />
      {g?.secim ? <KarneSatiri etiket={t('sk.train.p03.secim')} deger={secimMetni(g.secim)} rol={g.secim === 'YOK' ? 'soluk' : 'metin'} /> : null}
      <AralikSatirlari tur={x} aralikMumu={aralikMumu} />
      {d ? (
        <>
          <KarneSatiri etiket={t('sk.m3.piyasa.grafik.giris')} deger={Number.isFinite(Number(d.fiyat)) ? fiyatDolar(Number(d.fiyat), dil()) : d.fiyat} rol="veri" />
          <KarneSatiri etiket={buyukHarf(t('sk.terminal.k.size'), 'dil')} deger={sayiDizesiMetni(d.adet, dil())} rol="metin" />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(d.ucretP1x))} rol="metin" />
        </>
      ) : null}
      {g && g.dogrulandi !== null ? (
        <KarneSatiri etiket={t('sk.train.p03.sart')} deger={g.dogrulandi ? t('sk.train.p03.sart.evet') : t('sk.train.p03.sart.hayir')} rol={g.dogrulandi ? 'veri' : 'soluk'} />
      ) : null}
      {g ? (
        <SkYazi testID="p03-puan" rol="etiket" renk={renk('soluk')} mono tekSatir>{tf('sk.train.p03.puan', tam(g.puanlanan), tam(g.puanMumu))}</SkYazi>
      ) : null}
    </View>
  );
};

/** Biten her çağrı: sembol · seçim · TUTTU/GERİ DÖNDÜ · «kırılımda girseydin» neti (sunucunun `sonuc.karsiOlgu.netP1x`i). */
const AlmadiginKarti: React.FC<{ turlar: readonly Tur[]; bilgi: string }> = ({ turlar, bilgi }) => {
  const renk = useRenk();
  return (
    <SkYuzeyKarti testID="p03-almadigin" baslik={t('sk.train.p03.almadigin')} bilgi={bilgi}>
      <View style={styles.dikey6}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p03.girseydin')}</SkYazi>
        {turlar.map(x => {
          const s = x.sonuc ?? {};
          const tuttu = s.tuttu === true;
          const secim = typeof s.secim === 'string' ? secimMetni(s.secim) : null;
          const ko = s.karsiOlgu && typeof s.karsiOlgu === 'object' && !Array.isArray(s.karsiOlgu) ? sayi((s.karsiOlgu as Record<string, unknown>).netP1x) : null;
          return (
            <View key={x.id} testID="p03-almadigin-satiri" style={styles.satir}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir style={styles.kucul}>{[x.sembol, secim].filter((v): v is string => !!v).join(' · ')}</SkYazi>
              <View style={styles.esnek} />
              <SkYazi rol="satirMetni" renk={renk(tuttu ? 'veri' : 'zarar')} tekSatir>{tuttu ? t('sk.train.p03.tuttu') : t('sk.train.p03.geriDondu')}</SkYazi>
              <SkYazi rol="satirMetni" renk={renk(ko === null ? 'soluk' : pnlRolu(ko))} mono tekSatir>{ko === null ? '—' : pnl(ko)}</SkYazi>
            </View>
          );
        })}
      </View>
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  kucul: { flexShrink: 1 },
});
