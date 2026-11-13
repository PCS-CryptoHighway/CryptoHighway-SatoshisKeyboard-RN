/**
 * TRAIN · kalıp `zamana-yayma` P06 kipi (R-5) — iOS `SKKalipZamanaYayma` eşi (8c359da5; pilot P06-Y012 «zamana yay»).
 * Web ikizi `patterns/zamana-yayma/P06.tsx` (W-5).
 *
 * KARE 2 · kurulum: segmentler YALNIZ ders sabitlerinden (`SEMBOLLER` · `TUTARLAR` · `PARCALAR` · `ARALIKLAR`, varsayılan
 * `CFG_*`, kurulum grafiği `KUR_MUM_IV`/`_N`); oyuncu bağlanacağı planı SEÇMEK zorunda (varsayılan yok). START →
 * `POST /sefer/:id/tur {sembol, tutar, parca, aralik, secim}` İKİ planı birden açar. Besleme canlı değilse ya da sunucunun
 * önizlemesi seçili coinin canlı fiyatı yok derse START bekler (KARAR 97). Özet değerleri ve coin altındaki canlı fiyat
 * sunucunun önizlemesinden (`GET /sefer/:id/onizleme`, yalnız ekranda + öndeyken: `baglam.etkin`; seçim değişince 400 ms
 * sonra, sonra 15 sn'de bir).
 * KARE 3 · koşan sefer: sunucunun `gorunurDurum`u (S-P06) — SLICE n/N · sayaç · LIVE fiyat · iki plan tablosu · SPREAD VS
 * ALL NOW · BAŞTAN BERİ (çizgi grafiği + iki ortalama + parça noktaları) · LEAVE CAMPAIGN (çift dokunuş →
 * `POST /tur/:id/karar {eylem: 'birak'}`, sunucu VOID). Kare 4 karnenin (`IkiPlanTablosu.tsx › P06Karnesi`).
 * HESAP YOK (KARAR 61): sayılar sunucunun; bu dosya seçer, biçimler (`sunum.ts`), çizer.
 * SES: tur açma / karar sesi oynatıcının `turAc`/`kararVer`inde; segment dokunuşu hafif haptik (`SkSegmentSecici`).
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
import type { ZamanaYaymaGorunurDurum, ZamanaYaymaOnizlemeDto } from '../../sozlesme/sunucu';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi, gecikme } from '../../grafik/sunum';
import type { TrainCizgisi, TrainNoktasi } from '../../grafik/kopru';
import { kisaAd } from '../../defter/sunum';
import { SkSegmentSecici } from '../../parcalar/SkSegmentSecici';
import { SkIkiDokunusTusu } from '../../parcalar/SkIkiDokunusTusu';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { geriSayimRolu } from '../tpSlTur/ortak';
import type { KalipBaglami } from '../kayit';
import type { YaymaKurulumu } from './kip';
import { IkiPlanTablosu } from './IkiPlanTablosu';
import {
  BOS, HUCRE_ROLU, PLANLAR, anMetni, canliFiyatMetni, canliSatirlar, coinFiyati, farkHucresi, kilitMetni, kilitSebebi,
  kosuBasligi, onizlemeCevrimdisi, ozetSatirlari, planAdi, sayac, sayacMetni, ucretEtiketi, usd, type PlanAnahtari, type Plan,
} from './sunum';

/** Önizleme ritmi (iOS `onizlemeAraligi` 15 sn · `onizlemeErtelemesi` 400 ms). */
export const ONIZLEME_ARALIGI_MS = 15_000;
export const ONIZLEME_ERTELEMESI_MS = 400;
/** Kurulum: hata sürdükçe en az önizleme aralığı, üstü geri çekilme (iOS: `max(onizlemeAraligi, IstekGeriCekilme.gecikme)`; 429 tek tik). */
export const onizlemeHataBeklemesi = (h: TrainHatasi, deneme: number, rastgele: number): number =>
  h.tur === 'sinirli' ? ONIZLEME_ARALIGI_MS : Math.max(ONIZLEME_ARALIGI_MS, gecikme(deneme, false, rastgele) * 1000);

/** Koşan P06 turu: ACIK ya da BEKLIYOR ve sunucunun görünür durumu okunuyor (iOS `body`). */
export const kosanTur = (tur: Tur | null): { tur: Tur; g: ZamanaYaymaGorunurDurum } | null => {
  if (!tur || (tur.durum !== 'ACIK' && tur.durum !== 'BEKLIYOR')) return null;
  const g = gorunurOku.P06(tur.gorunurDurum);
  return g ? { tur, g } : null;
};
export const suruyorMu = (tur: Tur | null): boolean => !!tur && (tur.durum === 'ACIK' || tur.durum === 'BEKLIYOR');

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

export const KalipP06: React.FC<{ baglam: KalipBaglami; kurulum: YaymaKurulumu }> = ({ baglam, kurulum }) => {
  const k = kosanTur(baglam.tur);
  return k ? <CanliSefer baglam={baglam} tur={k.tur} g={k.g} /> : <Kurulum baglam={baglam} k={kurulum} />;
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

// ── Kare 2 · plan kurulumu ──────────────────────────────────────────────────

const Kurulum: React.FC<{ baglam: KalipBaglami; k: YaymaKurulumu }> = ({ baglam, k }) => {
  const { ders, sefer } = baglam;
  const renk = useRenk();
  const [sembol, setSembol] = React.useState<string | null>(null);
  const [tutar, setTutar] = React.useState<number | null>(null);
  const [parca, setParca] = React.useState<number | null>(null);
  const [aralik, setAralik] = React.useState<string | null>(null);
  const [secim, setSecim] = React.useState<PlanAnahtari | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [onizleme, setOnizleme] = React.useState<ZamanaYaymaOnizlemeDto | null>(null);

  // Başka sefer: eski seçim ve önizleme düşer.
  React.useEffect(() => {
    setSembol(null); setTutar(null); setParca(null); setAralik(null); setSecim(null);
    setKararHatasi(null); setOnizleme(null);
  }, [sefer.id]);

  const plan: Plan = { sembol: sembol ?? k.varsayilanSembol, tutar: tutar ?? k.varsayilanTutar, parca: parca ?? k.varsayilanParca, aralik: aralik ?? k.varsayilanAralik };
  const planAnahtari = `${plan.sembol}|${plan.tutar}|${plan.parca}|${plan.aralik}`;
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
      durdur = onizlemeRitmi<ZamanaYaymaOnizlemeDto>({
        sor: () => {
          const p = planRef.current;
          return onizlemeSor(v => {
            const e = onizlemeEtiketle('P06', v);
            return e && e.ders === 'P06' ? e.veri : null;
          }, { sembol: p.sembol, tutar: p.tutar, parca: p.parca, aralik: p.aralik });
        },
        yaz: s => {
          // Hata: önizleme düşer (bayat özet yok).
          setOnizleme(s.hata ? null : s.veri);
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
  const kilit = kilitSebebi(suruyor, beslemeCanli, onizlemeCevrimdisi(onizleme, plan.sembol), secim);
  const acik = !suruyor;

  const baslat = async () => {
    if (mesgul || secim === null || kilit !== null) return;
    setMesgul(true);
    const h = await baglam.turAc({ sembol: plan.sembol, tutar: plan.tutar, parca: plan.parca, aralik: plan.aralik, secim });
    setKararHatasi(h);
    setMesgul(false);
  };

  const rozet = suruyor
    ? <SkRozet metin={t('sk.train.yayma.suruyor')} rol="veri" />
    : <SkRozet metin={`${plan.parca} × ${kisaAralik(plan.aralik)}`} rol="soluk" />;
  return (
    <SkYuzeyKarti testID="p06-kurulum" baslik={t('sk.train.yayma.kur')} bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
      <View style={styles.govde}>
        <Alan etiket={t('sk.train.yayma.coin')}>
          <SkSegmentSecici
            testID="p06-coin"
            ogeler={k.semboller.map(y => ({ deger: y, ad: kisaAd(y), alt: beslemeCanli ? coinFiyati(onizleme, y) : BOS }))}
            secili={plan.sembol}
            acik={acik}
            sec={setSembol}
          />
        </Alan>
        <Alan etiket={t('sk.train.yayma.mum24')}>
          <TrainGrafigi sembol={kisaAd(plan.sembol)} aralik={grafikAraligi(k.kurulumAraligi)} mumSayisi={k.kurulumMumSayisi} />
        </Alan>
        <Alan etiket={t('sk.train.yayma.tutar')}>
          <SkSegmentSecici testID="p06-tutar" ogeler={k.tutarlar.map(x => ({ deger: x, ad: usd(x) }))} secili={plan.tutar} acik={acik} sec={setTutar} />
        </Alan>
        <View style={styles.yatay}>
          <Alan etiket={t('sk.train.yayma.parca')} esnek>
            <SkSegmentSecici testID="p06-parca" ogeler={k.parcalar.map(x => ({ deger: x, ad: String(x) }))} secili={plan.parca} acik={acik} sec={setParca} />
          </Alan>
          <Alan etiket={t('sk.train.yayma.aralik')} esnek>
            <SkSegmentSecici testID="p06-aralik" ogeler={k.araliklar.map(x => ({ deger: x, ad: kisaAralik(x) }))} secili={plan.aralik} acik={acik} sec={setAralik} />
          </Alan>
        </View>
        <View testID="p06-ozet" style={[styles.ozet, { backgroundColor: renk('kart') }]}>
          {ozetSatirlari(onizleme, plan).map(s => (
            <View key={s.etiket} style={styles.yatay}>
              <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{s.etiket}</SkYazi></View>
              <SkYazi rol="satirMetni" renk={renk(s.deger === BOS ? 'soluk' : 'metin')} mono tekSatir>{s.deger}</SkYazi>
            </View>
          ))}
        </View>
        <Alan etiket={t('sk.train.yayma.secim')}>
          <SkSegmentSecici testID="p06-secim" ogeler={PLANLAR.map(p => ({ deger: p, ad: planAdi(p) ?? p }))} secili={secim} acik={acik} sec={setSecim} />
        </Alan>
        <SkAksiyonTusu testID="p06-baslat" bicim="birincil" etiket={t('sk.train.yayma.baslat')} acik={kilit === null && !mesgul} basildi={baslat} />
        {kilit !== null ? (
          <SkYuzeyDurumu testID="p06-kilit" metin={kilitMetni(kilit)} renk={renk('soluk')} />
        ) : (
          <SkYuzeyDurumu
            testID={kararHatasi ? 'p06-hata' : 'p06-bilinmez'}
            metin={kararHatasi ? hataMetni(dersle(kararHatasi, ders)) : t('sk.train.yayma.bilinmez')}
            renk={renk(kararHatasi ? 'zarar' : 'soluk')}
          />
        )}
      </View>
    </SkYuzeyKarti>
  );
};

// ── Kare 3 · koşan sefer ───────────────────────────────────────────────────

/** Sunucunun plan anahtarı (`plan.secim`, hoşgörülü) → PICK sütunu. */
const secimSutunu = (s: string): PlanAnahtari | null => (s === 'now' || s === 'spread' ? s : null);

const CanliSefer: React.FC<{ baglam: KalipBaglami; tur: Tur; g: ZamanaYaymaGorunurDurum }> = ({ baglam, tur, g }) => {
  const { ders } = baglam;
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  // d1 D2 (KARAR 97): sunucu canlı fiyat vermediyse ya da istemci son okumayı alamadıysa canlı hücreler «—» soluk.
  const canliVar = g.canli !== null && baglam.okumaHatasi === null;
  const oran = ders.sabitler.FEE?.deger;
  const ucretSozu = ucretEtiketi(typeof oran === 'number' && Number.isFinite(oran) ? oran : null);
  const sembol = kisaAd(g.plan.sembol);
  const sy = sayac(g);
  const kalanMs = sy.hedefMs - simdi;
  const fark = farkHucresi(g, canliVar);
  const birak = async () => {
    if (mesgul) return;
    setMesgul(true);
    setKararHatasi(await baglam.kararVer(tur.id, { eylem: 'birak' }));
    setMesgul(false);
  };
  const cizgiler: TrainCizgisi[] = [
    { id: 'ikiplan.simdi', fiyat: g.planlar.now.ort, renk: renk(HUCRE_ROLU.simdi), stil: 'duz', baslik: t('sk.train.ikiplan.simdi') },
    { id: 'ikiplan.parcali', fiyat: g.planlar.spread.ort, renk: renk(HUCRE_ROLU.parcali), stil: 'kesik', baslik: t('sk.train.ikiplan.parcaliOrt') },
  ];
  const noktalar: TrainNoktasi[] = g.dolumlar.spread.map((d, i) => ({ id: `ikiplan.parca.${i}`, zamanSn: d.zamanMs / 1000, fiyat: d.fiyat, renk: renk('veri') }));
  return (
    <SkYuzeyKarti
      testID="p06-kosu"
      bilgi={dersBilgiKimligi(ders.id)}
      rozet={<SkRozet testID="p06-parca-nn" metin={tf('sk.train.ikiplan.parcaNN', String(g.parca), String(g.toplamParca))} rol="veri" />}
    >
      <View style={styles.govde}>
        <SkYazi testID="p06-kosu-basligi" rol="etiket" renk={renk('soluk')} tekSatir>{kosuBasligi(g)}</SkYazi>
        <View style={[styles.yatay, styles.ustHiza]}>
          <View style={[styles.alan, styles.esnek]}>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{sy.etiket}</SkYazi>
            <SkYazi testID="p06-sayac" rol="buyukDeger" renk={renk(geriSayimRolu(kalanMs))} mono tekSatir>{sayacMetni(g, simdi)}</SkYazi>
          </View>
          <View style={[styles.alan, styles.sag]}>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.ikiplan.canli', sembol)}</SkYazi>
            <SkYazi testID="p06-canli" rol="buyukDeger" renk={renk(canliVar ? 'veri' : 'soluk')} mono tekSatir>{canliFiyatMetni(g, canliVar)}</SkYazi>
          </View>
        </View>
        <IkiPlanTablosu satirlar={canliSatirlar(g, canliVar, ucretSozu)} secim={secimSutunu(g.plan.secim)} />
        <View style={styles.yatay}>
          <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.ikiplan.fark')}</SkYazi></View>
          <SkYazi testID="p06-fark" rol="buyukDeger" renk={renk(HUCRE_ROLU[fark.rol])} mono tekSatir>{fark.metin}</SkYazi>
        </View>
        <Alan etiket={t('sk.train.ikiplan.bastanBeri')}>
          <TrainGrafigi
            sembol={sembol}
            aralik={grafikAraligi(g.grafik.aralik)}
            seri="cizgi"
            mumSayisi={500}
            baslangicMs={g.grafik.baslangicMs}
            cizgiler={cizgiler}
            noktalar={noktalar}
          />
        </Alan>
        {/* 554 · rol 5: karar cevabı tuşun ÜSTÜNDE. */}
        {kararHatasi ? <SkYuzeyDurumu testID="p06-hata" metin={hataMetni(dersle(kararHatasi, ders))} renk={renk('zarar')} /> : null}
        <View style={styles.yatay}>
          <View style={styles.esnek}>
            <SkYazi rol="satirMetni" renk={renk('soluk')} tekSatir>{tf('sk.train.ikiplan.biter', anMetni(g.planBitisMs))}</SkYazi>
          </View>
          <SkIkiDokunusTusu
            testID="p06-birak"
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
});
