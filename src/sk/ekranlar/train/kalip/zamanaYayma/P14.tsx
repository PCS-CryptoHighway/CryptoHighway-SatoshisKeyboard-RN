/**
 * TRAIN · kalıp `zamana-yayma` P14 kipi «Valuation pace» (R-14) — iOS `SKKalipZamanaYaymaP14` + `SKP14KurulumYuzeyi`
 * (kare 2) ve `SKP14KosuYuzeyi` (`SKP14Kosu`, kare 3) eşi (02ef7a50; pilot P14-Y032 «değerleme hızı»). Web ikizi
 * `patterns/zamana-yayma/P14.tsx` (W-14). Karne (kare 4) `P14Parcalar.tsx › P14Karnesi`.
 *
 * KARE 2 · kurulum: segmentler YALNIZ ders sabitlerinden (`SEMBOLLER` · `TUTARLAR` · `ADIMLAR` · `ARALIKLAR` ·
 * `BASLANGICLAR`, varsayılan `CFG_*`); SEÇİM (DÜZ/HIZLI) varsayılansız, seçilmeden START kilitli (pilot :551). Gösterge ·
 * düz adım tutarı · ücret · bitiş · canlı fiyat YALNIZ sunucunun önizlemesinden (`GET /sefer/:id/onizleme`, S-P14-2a; yalnız
 * ekranda + öndeyken `baglam.etkin`; seçim değişince 400 ms sonra, sonra 15 sn'de bir). START → `POST /sefer/:id/tur
 * {sembol, tutar, adim, aralik, baslangic, secim}` (iOS `SKTrainP14Istek.turKarari`; `gunler` istemciden YOK).
 * KARE 3 · koşan sefer: sunucunun `gorunurDurum`u (S-P14-1) — başlık + STEP k/n · sayaç kartı + LIVE + son adım satırı ·
 * kısa gösterge şeridi · iki plan tablosu (PICK) · PACED VS FLAT · NET · SINCE START · FILL LOG · LEAVE (çift dokunuş →
 * `{eylem:'birak'}`, sunucu VOID).
 * HESAP YOK (T1 · KARAR 61): sayılar sunucunun; bu dosya seçer, biçimler (`p14Sunum.ts`), çizer.
 * Sunucuda P14 `denetimli` (K3): START kapısı (`bicim.dersOynanirMi` › `zamanaYaymaOynanirMi`) P14'ü yayına girene dek açmaz.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { useTerminalBesleme } from '../../../../terminal/SkPazarListesi';
import { t, tf } from '../../dil';
import { aralik as kisaAralik, dersBilgiKimligi } from '../../bicim';
import { dersle, hataMetni, onizlemeRitmi, type TrainHatasi } from '../../servis';
import type { Tur } from '../../tipler';
import { gorunurOku, onizlemeEtiketle } from '../../tipler/zamana-yayma';
import type { P14GorunurDurum, P14OnizlemeDto } from '../../sozlesme/sunucu';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../../grafik/sunum';
import type { TrainCizgisi, TrainNoktasi } from '../../grafik/kopru';
import { kisaAd } from '../../defter/sunum';
import { SkSegmentSecici } from '../../parcalar/SkSegmentSecici';
import { SkIkiDokunusTusu } from '../../parcalar/SkIkiDokunusTusu';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { geriSayimRolu } from '../tpSlTur/ortak';
import type { KalipBaglami } from '../kayit';
import { IkiPlanTablosu } from './IkiPlanTablosu';
import { ONIZLEME_ARALIGI_MS, ONIZLEME_ERTELEMESI_MS, onizlemeHataBeklemesi } from './P06';
import { P14Defter, P14GostergeSeridi, P14Kart } from './P14Parcalar';
import { BOS, HUCRE_ROLU, farkHucresi, sure, usd } from './sunum';
import {
  P14_PLANLAR, P14_PLAN_ROLU, adimRozeti, baslangicAdi, bitisSatiri, canliFiyatMetni, cevrimdisiSatiri, coinFiyati,
  eslesenOnizleme, kararSatiri, kilitSebebi, kosuBasligi, kosuSatirlari, kurulumRozeti, ozetSatirlari, p14Basliklari,
  p14PlanAdi, satirMetni, sayacEvresi, sayacMetni, secimSutunu, type P14Kurulumu, type P14Plan, type P14PlanAnahtari,
} from './p14Sunum';

/** Koşan P14 turu: ACIK ya da BEKLIYOR ve sunucunun görünür durumu P14 olarak okunuyor (iOS `body`). */
export const kosanP14 = (tur: Tur | null): { tur: Tur; g: P14GorunurDurum } | null => {
  if (!tur || (tur.durum !== 'ACIK' && tur.durum !== 'BEKLIYOR')) return null;
  const g = gorunurOku.P14(tur.gorunurDurum);
  return g ? { tur, g } : null;
};
const suruyorMu = (tur: Tur | null): boolean => !!tur && (tur.durum === 'ACIK' || tur.durum === 'BEKLIYOR');

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

export const KalipP14: React.FC<{ baglam: KalipBaglami; kurulum: P14Kurulumu }> = ({ baglam, kurulum }) => {
  const k = kosanP14(baglam.tur);
  return k
    ? <P14CanliSefer baglam={baglam} tur={k.tur} g={k.g} alimBolgesi={kurulum.alimBolgesi} />
    : <P14KurulumEkrani baglam={baglam} k={kurulum} />;
};

const Alan: React.FC<{ etiket: string; children: React.ReactNode; esnek?: boolean }> = ({ etiket, children, esnek }) => {
  const renk = useRenk();
  return (
    <View style={[styles.alan, esnek ? styles.esnek : null]}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi>
      {children}
    </View>
  );
};

// ── Kare 2 · kurulum ───────────────────────────────────────────────────────

const P14KurulumEkrani: React.FC<{ baglam: KalipBaglami; k: P14Kurulumu }> = ({ baglam, k }) => {
  const { ders, sefer } = baglam;
  const renk = useRenk();
  const [sembol, setSembol] = React.useState<string | null>(null);
  const [tutar, setTutar] = React.useState<number | null>(null);
  const [adim, setAdim] = React.useState<number | null>(null);
  const [aralik, setAralik] = React.useState<string | null>(null);
  const [baslangic, setBaslangic] = React.useState<string | null>(null);
  const [secim, setSecim] = React.useState<P14PlanAnahtari | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [onizleme, setOnizleme] = React.useState<P14OnizlemeDto | null>(null);
  /** Son önizleme isteği hata verdi → kilit OFFLINE der, «gösterge yok» DEMEZ (iOS denetim I-P14a E1). */
  const [onizlemeHatali, setOnizlemeHatali] = React.useState(false);

  // Başka sefer: eski seçim ve önizleme düşer.
  React.useEffect(() => {
    setSembol(null); setTutar(null); setAdim(null); setAralik(null); setBaslangic(null); setSecim(null);
    setKararHatasi(null); setOnizleme(null); setOnizlemeHatali(false);
  }, [sefer.id]);

  const plan: P14Plan = {
    sembol: sembol ?? k.varsayilanSembol,
    tutar: tutar ?? k.varsayilanTutar,
    adim: adim ?? k.varsayilanAdim,
    aralik: aralik ?? k.varsayilanAralik,
    baslangic: baslangic ?? k.baslangiclar[0] ?? '',
  };
  const planAnahtari = `${plan.sembol}|${plan.tutar}|${plan.adim}|${plan.aralik}|${plan.baslangic}`;
  const planRef = React.useRef(plan);
  planRef.current = plan;
  const suruyor = suruyorMu(baglam.tur);

  // Önizleme: sefer açık · süren tur yok · ekranda + önde; seçim değişince ertelemeyle bir kez, sonra 15 sn'de bir.
  const etkin = baglam.etkin && sefer.durum === 'ACIK' && !suruyor;
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!etkin) return;
    let deneme = 0;
    let durdur: (() => void) | null = null;
    const z = setTimeout(() => {
      durdur = onizlemeRitmi<P14OnizlemeDto>({
        sor: () => {
          const p = planRef.current;
          return onizlemeSor(v => {
            const e = onizlemeEtiketle('P14', v);
            return e && e.ders === 'P14' ? e.veri : null;
          }, { sembol: p.sembol, tutar: p.tutar, adim: p.adim, aralik: p.aralik, baslangic: p.baslangic });
        },
        yaz: s => {
          // Hata: önizleme düşer (bayat gösterge yok), kilit OFFLINE.
          setOnizleme(s.hata ? null : s.veri);
          setOnizlemeHatali(!!s.hata);
          if (!s.hata) deneme = 0;
        },
        bekle: () => ONIZLEME_ARALIGI_MS,
        hataBekle: h => {
          deneme = h.tur === 'sinirli' ? 0 : deneme + 1;
          return onizlemeHataBeklemesi(h, deneme, Math.random());
        },
      });
    }, ONIZLEME_ERTELEMESI_MS);
    return () => { clearTimeout(z); durdur?.(); };
  }, [etkin, onizlemeSor, sefer.id, planAnahtari]);

  const besleme = useTerminalBesleme(kisaAd(plan.sembol));
  const beslemeCanli = besleme.hal === 'canli';
  const o = eslesenOnizleme(onizleme, plan);
  const sebep = kilitSebebi({ suruyor, beslemeCanli, onizlemeHatali, o, sembol: plan.sembol, secim });
  const acik = !suruyor;

  const baslat = async () => {
    if (mesgul || secim === null || sebep !== null) return;
    setMesgul(true);
    const h = await baglam.turAc({
      sembol: plan.sembol, tutar: plan.tutar, adim: plan.adim, aralik: plan.aralik, baslangic: plan.baslangic, secim,
    });
    setKararHatasi(h);
    setMesgul(false);
  };

  const rozet = suruyor
    ? <SkRozet metin={t('sk.train.yayma.suruyor')} rol="veri" />
    : <SkRozet metin={kurulumRozeti(plan)} rol="soluk" />;
  const durumSatiri = mesgul
    ? { testID: 'p14-aliniyor', metin: t('sk.train.p14.kur.aliniyor'), rol: 'soluk' as SkRol }
    : kararHatasi
      ? { testID: 'p14-hata', metin: kararSatiri(kararHatasi, h => hataMetni(dersle(h, ders))), rol: 'zarar' as SkRol }
      : { testID: 'p14-bilinmez', metin: t('sk.train.yayma.bilinmez'), rol: 'soluk' as SkRol };
  return (
    <SkYuzeyKarti testID="p14-kurulum" baslik={t('sk.train.yayma.kur')} bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
      <View style={styles.govde}>
        <Alan etiket={t('sk.train.yayma.coin')}>
          <SkSegmentSecici
            testID="p14-coin"
            ogeler={k.semboller.map(y => ({ deger: y, ad: kisaAd(y), alt: beslemeCanli ? coinFiyati(onizleme?.canli ?? null, y) : BOS }))}
            secili={plan.sembol}
            acik={acik}
            sec={setSembol}
          />
        </Alan>
        <P14GostergeSeridi
          baslik={t('sk.train.p14.gosterge.baslik')}
          gosterge={o?.gosterge ?? null}
          alimBolgesi={k.alimBolgesi}
          baslangic={plan.baslangic}
        />
        <Alan etiket={t('sk.train.p14.nakit')}>
          <SkSegmentSecici testID="p14-tutar" ogeler={k.tutarlar.map(x => ({ deger: x, ad: usd(x) }))} secili={plan.tutar} acik={acik} sec={setTutar} />
        </Alan>
        <View style={[styles.yatay, styles.ustHiza]}>
          <Alan etiket={t('sk.train.p14.adim')} esnek>
            <SkSegmentSecici testID="p14-adim" ogeler={k.adimlar.map(x => ({ deger: x, ad: String(x) }))} secili={plan.adim} acik={acik} sec={setAdim} />
          </Alan>
          <Alan etiket={t('sk.train.yayma.aralik')} esnek>
            <SkSegmentSecici testID="p14-aralik" ogeler={k.araliklar.map(x => ({ deger: x, ad: kisaAralik(x) }))} secili={plan.aralik} acik={acik} sec={setAralik} />
          </Alan>
        </View>
        <Alan etiket={t('sk.train.p14.baslangic')}>
          <SkSegmentSecici testID="p14-baslangic" ogeler={k.baslangiclar.map(x => ({ deger: x, ad: baslangicAdi(x) }))} secili={plan.baslangic} acik={acik} sec={setBaslangic} />
        </Alan>
        <View testID="p14-ozet" style={[styles.ozet, { backgroundColor: renk('kart') }]}>
          {ozetSatirlari(o).map(s => (
            <View key={s.etiket} style={styles.yatay}>
              <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi></View>
              <SkYazi rol="satirMetni" renk={renk(s.deger === BOS ? 'soluk' : 'metin')} mono tekSatir>{s.deger}</SkYazi>
            </View>
          ))}
        </View>
        <Alan etiket={t('sk.train.yayma.secim')}>
          <SkSegmentSecici testID="p14-secim" ogeler={P14_PLANLAR.map(p => ({ deger: p, ad: p14PlanAdi(p) ?? p }))} secili={secim} acik={acik} sec={setSecim} />
        </Alan>
        <SkAksiyonTusu testID="p14-baslat" bicim="birincil" etiket={t('sk.train.yayma.baslat')} acik={sebep === null && !mesgul} basildi={baslat} />
        {sebep !== null ? (
          <SkYuzeyDurumu testID="p14-kilit" metin={sebep} renk={renk('soluk')} />
        ) : (
          <SkYuzeyDurumu testID={durumSatiri.testID} metin={durumSatiri.metin} renk={renk(durumSatiri.rol)} />
        )}
      </View>
    </SkYuzeyKarti>
  );
};

// ── Kare 3 · koşan sefer ───────────────────────────────────────────────────

const P14CanliSefer: React.FC<{ baglam: KalipBaglami; tur: Tur; g: P14GorunurDurum; alimBolgesi: number }> = ({ baglam, tur, g, alimBolgesi }) => {
  const { ders } = baglam;
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  // P06 d1 D2 (KARAR 97): sunucu canlı fiyat vermediyse ya da istemci son okumayı alamadıysa canlı hücreler «—» soluk.
  const canliVar = g.canli !== null && baglam.okumaHatasi === null;
  const oran = ders.sabitler.FEE?.deger;
  const ucretOrani = typeof oran === 'number' && Number.isFinite(oran) ? oran : null;
  const sembol = kisaAd(g.plan.sembol);
  const sy = sayacMetni(sayacEvresi(g, simdi), canliVar, sure);
  const fark = farkHucresi(g, canliVar);
  const sonSatir = cevrimdisiSatiri(g.cevrimdisiSatirMs, simdi, canliVar)
    ? t('sk.train.p14.kosu.cevrimdisiAdim')
    : g.adimlar.length > 0 ? satirMetni(g.adimlar[g.adimlar.length - 1], true) : BOS;
  const birak = async () => {
    if (mesgul) return;
    setMesgul(true);
    setKararHatasi(await baglam.kararVer(tur.id, { eylem: 'birak' }));
    setMesgul(false);
  };
  const cizgiler: TrainCizgisi[] = [];
  if (g.planlar.flat.ort !== null) cizgiler.push({ id: 'p14.duz', fiyat: g.planlar.flat.ort, renk: renk(P14_PLAN_ROLU.flat), stil: 'duz', baslik: t('sk.train.p14.plan.duz') });
  if (g.planlar.paced.ort !== null) cizgiler.push({ id: 'p14.hizli', fiyat: g.planlar.paced.ort, renk: renk(P14_PLAN_ROLU.paced), stil: 'kesik', baslik: t('sk.train.p14.plan.hizli') });
  const noktalar: TrainNoktasi[] = g.adimlar.flatMap(a => (a.bP1x > 0 && a.fiyat !== null
    ? [{ id: `p14.hizli.${a.k}`, zamanSn: (a.zamanMs ?? a.planMs) / 1000, fiyat: a.fiyat, renk: renk(P14_PLAN_ROLU.paced) }]
    : []));
  return (
    <SkYuzeyKarti testID="p14-kosu" bilgi={dersBilgiKimligi(ders.id)} rozet={<SkRozet testID="p14-adim-nn" metin={adimRozeti(g)} rol="veri" />}>
      <View style={styles.govde}>
        <SkYazi testID="p14-kosu-basligi" rol="etiket" renk={renk('soluk')} tekSatir>{kosuBasligi(g)}</SkYazi>
        <P14Kart testID="p14-sayac-karti">
          <View style={[styles.yatay, styles.ustHiza]}>
            <View style={[styles.alan, styles.esnek]}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{sy.etiket}</SkYazi>
              <SkYazi testID="p14-sayac" rol="buyukDeger" renk={renk(geriSayimRolu(sy.kalanMs))} mono tekSatir>{sy.deger}</SkYazi>
            </View>
            <View style={[styles.alan, styles.sag]}>
              <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.ikiplan.canli', sembol)}</SkYazi>
              <SkYazi testID="p14-canli" rol="buyukDeger" renk={renk(canliVar ? 'veri' : 'soluk')} mono tekSatir>{canliFiyatMetni(g, canliVar)}</SkYazi>
            </View>
          </View>
          <SkYazi testID="p14-son-satir" rol="satirMetni" renk={renk('soluk')} mono tekSatir>{sonSatir}</SkYazi>
        </P14Kart>
        <P14GostergeSeridi
          testID="p14-kosu-gosterge"
          baslik={t('sk.train.p14.gosterge.kisa')}
          gosterge={g.gosterge}
          alimBolgesi={alimBolgesi}
          baslangic={g.plan.baslangic}
          etiketler={false}
        />
        <P14Kart>
          <IkiPlanTablosu
            testID="p14-tablo"
            satirlar={kosuSatirlari(g, canliVar, ucretOrani)}
            basliklar={p14Basliklari()}
            secimSutunu={secimSutunu(g.plan.secim)}
            secimRozeti={t('sk.train.p14.secimRozet')}
            basliktanSonraCizgi
          />
        </P14Kart>
        <P14Kart>
          <View style={styles.yatay}>
            <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p14.kosu.fark')}</SkYazi></View>
            <SkYazi testID="p14-fark" rol="buyukDeger" renk={renk(HUCRE_ROLU[fark.rol])} mono tekSatir>{fark.metin}</SkYazi>
          </View>
        </P14Kart>
        <View style={styles.alan}>
          <View style={styles.yatay}>
            <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.ikiplan.bastanBeri')}</SkYazi></View>
            {P14_PLANLAR.map(p => (
              <View key={p} style={styles.lejant}>
                <View style={[styles.nokta, { backgroundColor: renk(P14_PLAN_ROLU[p]) }]} />
                <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{p14PlanAdi(p)}</SkYazi>
              </View>
            ))}
          </View>
          <TrainGrafigi
            sembol={sembol}
            aralik={grafikAraligi(g.grafik.aralik)}
            seri="cizgi"
            mumSayisi={500}
            baslangicMs={g.grafik.baslangicMs}
            cizgiler={cizgiler}
            noktalar={noktalar}
          />
        </View>
        <P14Defter g={g} />
        {kararHatasi ? <SkYuzeyDurumu testID="p14-kosu-hata" metin={hataMetni(dersle(kararHatasi, ders))} renk={renk('zarar')} /> : null}
        <View style={styles.yatay}>
          <View style={styles.esnek}>
            <SkYazi testID="p14-bitis" rol="satirMetni" renk={renk('soluk')} tekSatir>{bitisSatiri(g)}</SkYazi>
          </View>
          <SkIkiDokunusTusu
            testID="p14-birak"
            etiket={t('sk.train.ikiplan.birak')}
            onayEtiketi={t('sk.train.ikiplan.tekrarBas')}
            rol="zarar"
            yukleniyor={mesgul}
            yurut={birak}
          />
        </View>
        <KarakterSatiri metin={t('sk.train.ikiplan.bekleyenCumle')} />
      </View>
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  govde: { gap: 12 },
  alan: { gap: 4 },
  esnek: { flex: 1 },
  sag: { alignItems: 'flex-end', flexShrink: 1 },
  yatay: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ustHiza: { alignItems: 'flex-start' },
  ozet: { gap: 4, padding: 12, borderRadius: OLCU.cipKosesi },
  lejant: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
});
