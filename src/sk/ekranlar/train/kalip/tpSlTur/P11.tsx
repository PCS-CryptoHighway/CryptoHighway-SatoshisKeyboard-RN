/**
 * TRAIN · kalıp `tp-sl-tur` P11 kipi (R-11) — iOS `SKKalipTpSlTur` P11 bölümü (I-P11a · S-P11-2; pilot P11-T130).
 *
 * Kip YALNIZ sabitlerden (`STOP_*` + `TP_KAT` + `IVLER`, `kip.ts`). Oyuncu turu AÇAR: mum (`IVLER`, varsayılan `IV`) ve stop
 * mesafesi ATR katı olarak sunucunun ızgarasında (`STOP_MIN…MAX`, `ADIM`), `POST /sefer/:id/tur {iv, slAtr}`. TP = `TP_KAT`
 * kere stop, sunucuda; istemci TP ve ATR göndermez. Tur içinde karar yok (bilet kilitli).
 *  · Önizleme `GET /sefer/:id/onizleme?iv=&slAtr=` 5 sn'de bir, YALNIZ sefer açık + ekranda + öndeyken (`baglam.etkin`) —
 *    süren turda da («aynı ücret» tablosu canlı, bilet donuk). Mum ya da stop değişince hemen bir istek. 429 → son cevap
 *    kalır (aynı turun sayıları), sıradaki tikte; kalıcı hata durur; öteki hata → cevap düşer, geri çekilme (≥ 5 sn).
 *  · Sayılar yalnız cevap seçimle aynıysa (aynı mum, aynı stop adımı) çizilir; değilse «—».
 *  · Tur öncesi grafikte seviye çizgisi YOK (iOS `cizgiler`: P11'de `secenekler.tp` yok); süren tur `gorunurDurum` çizgileri.
 *  · Bekleme satırı ve tur defteri burada ÇİZİLMEZ: tek evleri karne (`P11Karnesi`, S3).
 * SES: mum seçimi `light` (`SkSegmentSecici`), stop adımı `secim` (`SkAdimSatiri`); tur aç / kapandı sesleri oynatıcıda.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { dersBilgiKimligi } from '../../bicim';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../../servis';
import { gorunurOku, onizlemeEtiketle } from '../../tipler/tp-sl-tur';
import type { P11OnizlemeDto, TpSlGorunurDurum } from '../../sozlesme/sunucu';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../../grafik/sunum';
import { kisaAd } from '../../defter/sunum';
import { TrainToast, type TrainToastIcerigi } from '../../parcalar/TrainToast';
import { SkAdimSatiri } from '../../parcalar/SkKaydirici';
import type { KalipBaglami } from '../kayit';
import type { P11Kurulum } from './kip';
import { grafikCizgisi, olayIzleri, olayMetni, seviyeCizgisi, tazeOlay, tostKimligi, tus, type OlayIzi, type P01Rol, type SeviyeCizgisi } from './P01Parcalar';
import { p01Beklemesi, surenTur } from './P01';
import { TpSlCanliSonuc, katMetni, tamSayi } from './ortak';
import {
  P11AyniUcret, P11Bileti, P11DurumSatiri, P11MumSatiri, P11OnizlemeSatirlari, P11Tusu, ayniUcretSatirlari, biletSatirlari,
  onizlemeSatirlari, p11Gecerli, p11OnizlemeHali, p11Secim, sonVoid,
} from './P11Parcalar';

type Gorunur = TpSlGorunurDurum;

/**
 * Grafik çizgileri (iOS `cizgiler`, P11 dalı): süren tur → `gorunurDurum` (giriş · TP · SL); görünür durum okunmazsa
 * dolumun fiyatı (eski sunucu); tur öncesi çizgi yok. Yalnız sunucunun yazdığı fiyatlar.
 */
export const p11Cizgileri = (o: { surenVar: boolean; gorunur: Gorunur | null; dolumFiyati: number | null }): SeviyeCizgisi[] => {
  const c: SeviyeCizgisi[] = [];
  if (!o.surenVar) return c;
  const g = o.gorunur;
  if (g) {
    if (g.faz === 'birak') return c;
    if (g.giris !== null) c.push(seviyeCizgisi('giris', g.giris));
    if (g.tp !== null) c.push(seviyeCizgisi('tp', g.tp));
    if (g.sl !== null) c.push(seviyeCizgisi('sl', g.sl));
  } else if (o.dolumFiyati !== null) c.push(seviyeCizgisi('giris', o.dolumFiyati));
  return c;
};

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P01Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

export const KalipP11: React.FC<{ baglam: KalipBaglami; kurulum: P11Kurulum }> = ({ baglam, kurulum: k }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [iv, setIv] = React.useState<string | null>(null);
  const [stopSira, setStopSira] = React.useState<number | null>(null);
  const [onizleme, setOnizleme] = React.useState<P11OnizlemeDto | null>(null);
  const [onizlemeHatasi, setOnizlemeHatasi] = React.useState<TrainHatasi | null>(null);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);

  // Yerel seçim sefer kimliğine bağlı (iOS `onChange(sefer.id)`).
  React.useEffect(() => {
    setIv(null);
    setStopSira(null);
    setOnizleme(null);
    setOnizlemeHatasi(null);
    setKararHatasi(null);
    setToast(null);
  }, [sefer.id]);

  const suren = surenTur(sefer.turlar);
  const g = suren ? gorunurOku(suren.gorunurDurum) : null;
  const slKarar = suren && typeof suren.karar.slAtr === 'number' && Number.isFinite(suren.karar.slAtr) ? (suren.karar.slAtr as number) : null;
  const secim = p11Secim({ suren: suren ? { iv: g?.iv ?? null, slAtr: slKarar } : null, iv, stopSira, varsayilanIv: k.varsayilanIv, stop: k.stop });
  const acik = sefer.durum === 'ACIK';
  const etkin = baglam.etkin && acik && secim !== null;
  const sorIv = secim?.iv ?? null;
  const sorSl = secim?.slAtr ?? null;

  // Önizleme ritmi (iOS `p11OnizlemeDongusu`): 5 sn; mum ya da stop değişince yeniden kurulur → hemen bir istek.
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!etkin || sorIv === null || sorSl === null) return;
    const bekleme = p01Beklemesi();
    return onizlemeRitmi<P11OnizlemeDto>({
      sor: () => onizlemeSor(v => {
        const e = onizlemeEtiketle('P11', v);
        return e && e.ders === 'P11' ? e.veri : null;
      }, { iv: sorIv, slAtr: sorSl }),
      yaz: s => {
        if (s.hata) {
          // 429: son cevap ekranda kalır (sayılar aynı turun); öteki hata: bayat sayı yok.
          if (s.hata.tur !== 'sinirli') setOnizleme(null);
          setOnizlemeHatasi(s.hata);
        } else {
          setOnizleme(s.veri);
          setOnizlemeHatasi(null);
        }
      },
      bekle: () => bekleme.cevap(),
      hataBekle: h => bekleme.hata(h),
    });
  }, [etkin, onizlemeSor, sefer.id, sorIv, sorSl]);

  // X56 · tur olayı tostu (KARAR 143, P01 kuralı): yalnız taze olay; ses oynatıcının.
  const oncekiIz = React.useRef<OlayIzi[] | null>(null);
  const izler = olayIzleri(sefer.turlar, gorunurOku);
  const izAnahtari = JSON.stringify(izler.map(x => [x.turId, x.olay?.anahtar ?? null]));
  React.useEffect(() => {
    if (!baglam.etkin) { oncekiIz.current = null; return; }
    const taze = tazeOlay(oncekiIz.current, izler);
    oncekiIz.current = izler;
    const m = taze ? olayMetni(taze, ders.sonucCumleleri ?? {}) : null;
    if (taze && m) setToast({ id: tostKimligi(taze), metin: m });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [izAnahtari, baglam.etkin]);

  const gecerli = p11Gecerli(onizleme, secim, k.stop.adim);
  const tusHali = tus({
    seferAcik: acik, bitenTur: sefer.bitenTur, hedefTur: sefer.hedefTur, acikTur: suren !== null, girisMs: g?.girisMs ?? null,
    onizleme: p11OnizlemeHali(gecerli, onizleme, onizlemeHatasi?.tur ?? null),
  });
  const dolum = suren?.dolumlar[0] ? Number(suren.dolumlar[0].fiyat) : NaN;
  const cizgiler = p11Cizgileri({ surenVar: suren !== null, gorunur: g, dolumFiyati: Number.isFinite(dolum) ? dolum : null }).map(c => grafikCizgisi(c, r => renk(r)));
  const sembol = suren?.sembol ?? (typeof ders.sabitler.SEMBOL?.deger === 'string' ? (ders.sabitler.SEMBOL.deger as string) : null);
  const rozet = acik && suren
    ? suren.durum === 'BEKLIYOR'
      ? <SkRozet metin={t('sk.train.durum.bekliyor')} rol="amber" nokta />
      : <SkRozet metin={t('sk.train.durum.acik')} rol="veri" nokta />
    : undefined;
  const kilitli = suren !== null || mesgul;
  const voidSira = sonVoid(sefer.turlar);
  const onizlemeHataMetni = onizleme === null && onizlemeHatasi ? hataMetni(onizlemeHatasi) : null;

  const ac = async () => {
    if (mesgul || suren || !secim) return;
    setMesgul(true);
    const h = await baglam.turAc({ iv: secim.iv, slAtr: secim.slAtr });
    setKararHatasi(h ? dersle(h, ders) : null);
    setMesgul(false);
  };

  return (
    <View testID="kalip-p11" style={styles.dikey}>
      {sembol ? (
        <View>
          <TrainGrafigi sembol={kisaAd(sembol)} aralik={grafikAraligi(g?.iv ?? secim?.iv ?? k.varsayilanIv)} cizgiler={cizgiler} />
          <View style={styles.tost} pointerEvents="box-none">
            <TrainToast icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      <SkYuzeyKarti testID="p11-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
        <View style={styles.dikey}>
          <P11MumSatiri araliklar={k.araliklar} secili={secim?.iv ?? k.varsayilanIv} acik={!kilitli} sec={x => { setIv(x); setKararHatasi(null); }} />
          {suren ? (
            <P11Bileti satirlar={biletSatirlari(suren, g)}>{g ? <TpSlCanliSonuc g={g} sembol={suren.sembol} /> : null}</P11Bileti>
          ) : (
            <>
              <SkAdimSatiri
                testID="p11-stop" etiket={t('sk.train.p11.stopMesafesi')} degerMetni={katMetni(k.stop.degerler[stopSira ?? k.stop.varsayilan])}
                degerRengi={renk('zarar')} sira={stopSira ?? k.stop.varsayilan} adet={k.stop.degerler.length} kilitli={kilitli}
                sec={s => { setKararHatasi(null); setStopSira(s); }}
              />
              <P11OnizlemeSatirlari satirlar={onizlemeSatirlari(gecerli, onizleme)} hata={onizlemeHataMetni} />
              {voidSira !== null ? <P11DurumSatiri testID="p11-void" metin={tf('sk.train.p11.turVoid', tamSayi(voidSira))} /> : null}
            </>
          )}
          <P11AyniUcret satirlar={ayniUcretSatirlari((suren ? onizleme : gecerli)?.ayniUcret)} />
          {kararHatasi ? <SkYuzeyDurumu testID="p11-hata" metin={hataMetni(kararHatasi)} renk={kararReddiMi(kararHatasi) ? renk('zarar') : renk('soluk')} /> : null}
          <P11Tusu tus={tusHali} mesgul={mesgul} bas={ac} />
        </View>
      </SkYuzeyKarti>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey: { gap: 12 },
  tost: { position: 'absolute', top: 12, left: 0, right: 0 },
});
