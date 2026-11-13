/**
 * TRAIN · kalıp `itki` (P16 «Impulse: four paths») (R-16) — iOS `SKKalipItki.swift` eşi (02ef7a50; pilot P16-T106).
 *
 * Server `kalip/itki.ts`: çağrıyı OYUNCU AÇAMAZ — sunucu BTC/ETH/SOL 15m kapanışında itki mumunu ölçer (aralık ≥ RANGE_K birim ·
 * hacim > ortalama · gövde ≥ %70) ve tek karar bekleyen çağrıyı açar. Oyuncunun tek kararı son karar anına kadar
 * (`gorunurDurum.sonKararMs`) `POST /tur/:id/karar {yol}`: DOĞRUDAN · GERİ TEST · DİNLENME · BAŞARISIZ. Seçimsiz dolan çağrı
 * `YOK`. Sonraki en çok 12 kapanmış mum yolu yazar (`sonuc.yol` · `isabet` · `j`).
 *
 * GÖRSEL (pilot kare 2–3): sembol sekmeleri · üçlü (ARALIK BİRİMİ · FİYAT · ORT. HACİM) · grafik (15m mum + hacim; itki mumu
 * amber ▲/▼, itki aralığı tepe/dip veri kesik). Kip (`sunum.kipSec`): ÇEVRİMDIŞI · ısınma · bu mum · çağrı kartı (amber kenar,
 * geri sayım, sayaç çubuğu, dört yol alt alta). Karar bekleyen yokken puanlanan ya da son biten kart donmuş kart olarak kalır.
 *
 * HESAP YOK (KARAR 61 · T1): itki ölçüsü, yol, isabet, mum sayısı, kayıt beklemesi sunucunun. Geri sayım `sonKararMs`ten, yalnız
 * gösterim (0:00'da kalır); tuşları yerel saat KİLİTLEMEZ — pencereyi sunucu kapatır (409 `WINDOW_CLOSED` → tek satır).
 * İSTEK YOK: tek eylem `baglam.kararVer`; yeni çağrıyı oynatıcının sefer ritmi getirir (`sunucuAcar` → 15 sn).
 * SES: karar sesi oynatıcının `kararVer`inde; tuş basış haptiği oynatıcıda (iOS `basisHaptigi: false`).
 * Sunucuda P16 `denetimli` (K3): `kayit.tsx` + `RN_OYNANAN_KALIPLAR` satırı ders yayına girince eklenir (DURUM notu).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { t, tf } from '../dil';
import { dersBilgiKimligi, kalanSure } from '../bicim';
import { hataMetni, kararReddiMi, type TrainHatasi } from '../servis';
import { turBittiMi, type Tur } from '../tipler';
import { gorunurOku, izlemeOku, sonucOku } from '../tipler/itki';
import type { ItkiGorunurDurum, ItkiOlcu, P16IzlemeSatiri } from '../sozlesme/sunucu';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../grafik/sunum';
import type { TrainCizgisi, TrainIsareti } from '../grafik/kopru';
import { kisaAd } from '../defter/sunum';
import { SkOlcekCubugu } from '../parcalar/SkOlcekCubugu';
import { geriSayimRolu } from './tpSlTur/ortak';
import type { KalipBaglami } from './kayit';
import { P16BuMumGovdesi, P16SembolSekmeleri, P16Uclusu } from './itki/P16Parcalar';
import {
  BOS, YOLLAR, alt, altRolu, altSozu, cagriOlculeri, cagriSatiri, itkiOku, kap, kapSozu, kipSec, ok, sayacOrani, sonItkiler,
  tusRengi, tusRolu, yolTam, type Kart, type Yol,
} from './itki/sunum';

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export const gorunur = (x: Pick<Tur, 'gorunurDurum'>): ItkiGorunurDurum | null => gorunurOku(x.gorunurDurum);
const sonuc = (x: Pick<Tur, 'sonuc'>) => (x.sonuc ? sonucOku(x.sonuc) : null);
/** Seferin bitmemiş itki kartları. */
export const surenler = (turlar: readonly Tur[]): Tur[] => turlar.filter(x => x.kalip === 'itki' && !turBittiMi(x.durum));
/** Karar penceresi açık çağrı (sunucu aynı anda en çok bir tane açar): seçim yok. */
export const kararBekleyen = (turlar: readonly Tur[]): Tur | null =>
  [...surenler(turlar)].reverse().find(x => { const g = gorunur(x); return g !== null && g.yol === null; }) ?? null;
/** Donmuş kart (pilot kare 3): seçimi yazılmış süren kart; yoksa en son biten kart. */
export const donmus = (turlar: readonly Tur[], bekleyenId: string | null): Tur | null => {
  const p = [...surenler(turlar)].reverse().find(x => x.id !== bekleyenId && gorunur(x)?.yol != null);
  if (p) return p;
  const biten = turlar.filter(x => x.kalip === 'itki' && turBittiMi(x.durum));
  return biten.reduce<Tur | null>((a, x) => (a === null || x.sira > a.sira ? x : a), null);
};
/** Sunucunun itki fiyatı — `tur.karar` (açılışta yazılır), yoksa `sonuc`. */
const fiyat = (x: Tur, alan: string): number | null => sayi(x.karar[alan]) ?? sayi(x.sonuc?.[alan]);
const voidSebebi = (x: Tur): string | null => (typeof x.sonuc?.void === 'string' ? x.sonuc.void : null);

export const KalipItki: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  /** Sunucunun 409 `WINDOW_CLOSED` dediği tur (yerel saat değil). */
  const [kapananTur, setKapananTur] = React.useState<string | null>(null);
  const [secili, setSecili] = React.useState<string | null>(null);
  React.useEffect(() => {
    setMesgul(false); setKararHatasi(null); setKapananTur(null); setSecili(null);
  }, [sefer.id]);

  const bekleyen = kararBekleyen(sefer.turlar);
  const don = donmus(sefer.turlar, bekleyen?.id ?? null);
  const izlemeHam = (sefer as { p16Izleme?: unknown }).p16Izleme;
  const izleme: P16IzlemeSatiri[] | null = izlemeHam == null ? null : izlemeOku(izlemeHam);
  const izlemeSatiri = (s: string | null): P16IzlemeSatiri | null => (s === null ? null : izleme?.find(x => kisaAd(x.sembol) === s) ?? null);
  const symsHam = ders.sabitler.SYMS?.deger;
  const semboller = typeof symsHam === 'string' ? symsHam.split(',').map(s => kisaAd(s.trim())).filter(Boolean) : [];
  const mHam = sayi(ders.sabitler.M?.deger);
  const m = mHam === null ? 0 : Math.trunc(mHam);
  const bg = bekleyen ? gorunur(bekleyen) : null;
  const grafikSembolu = bg ? kisaAd(bg.sym) : secili ?? semboller[0] ?? null;
  const kartlar: Kart[] = surenler(sefer.turlar).flatMap(x => {
    const g = gorunur(x);
    return g ? [{ sembol: kisaAd(g.sym), yon: g.yon, secim: g.yol, mumSayisi: g.mumSayisi, kayitBekleniyor: g.kayitBekleniyor }] : [];
  });
  const olculer: Record<string, ItkiOlcu> = {};
  for (const s of izleme ?? []) if (s.buMum) olculer[kisaAd(s.sembol)] = s.buMum;
  const sonlar = sonItkiler((izleme ?? []).map(s => s.sonItkiler.map(itkiOku)));
  const kip = kipSec({ okumaDustu: baglam.okumaHatasi !== null, izlemeVar: izleme !== null, seciliSatirVar: izlemeSatiri(grafikSembolu) !== null, cagriVar: bekleyen !== null });
  const acik = sefer.durum === 'ACIK';

  // Grafiğin itki kartı: karar bekleyen, yoksa donmuş kart (aynı sembolde).
  const grafikTuru = grafikSembolu === null ? null : [bekleyen, don].find(x => x && gorunur(x) && kisaAd(gorunur(x)!.sym) === grafikSembolu) ?? null;
  const gg = grafikTuru ? gorunur(grafikTuru) : null;
  const cizgiler: TrainCizgisi[] = [];
  const isaretler: TrainIsareti[] = [];
  if (grafikTuru && gg) {
    const ust = sayi(grafikTuru.karar.ust);
    const alt0 = sayi(grafikTuru.karar.alt);
    if (ust !== null) cizgiler.push({ id: 'train.p16.ust', fiyat: ust, renk: renk('veri'), stil: 'kesik', baslik: '' });
    if (alt0 !== null) cizgiler.push({ id: 'train.p16.alt', fiyat: alt0, renk: renk('veri'), stil: 'kesik', baslik: '' });
    isaretler.push({ id: `train.p16.itki.${grafikSembolu}`, zamanSn: gg.itkiMumMs / 1000, yukari: gg.yon > 0, renk: renk('amber') });
  }

  const karar = async (x: Tur, yol: Yol) => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.kararVer(x.id, { yol });
    setKararHatasi(h);
    // 409 WINDOW_CLOSED: sunucunun sözü — o turda tuşların yerine tek satır.
    if (h?.tur === 'pencereKapali') setKapananTur(x.id);
    setMesgul(false);
  };
  /** Kart rozeti (P03 rolü): karar bekleniyor amber ● · seçimi yazılmış soluk WAITING · biten kartın rozeti yok. */
  const rozet = (x: Tur): React.ReactNode => {
    if (!acik || turBittiMi(x.durum)) return undefined;
    const k = gorunur(x)?.yol == null;
    return <SkRozet testID={k ? 'p16-rozet-karar' : 'p16-rozet-bekliyor'} metin={t('sk.train.durum.bekliyor')} rol={k ? 'amber' : 'soluk'} nokta={k} />;
  };
  const hataSatiri = kararHatasi && kararHatasi.tur !== 'pencereKapali'
    ? <SkYuzeyDurumu testID="p16-hata" metin={hataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} />
    : null;

  return (
    <View testID="kalip-p16" style={styles.dikey12}>
      <View style={styles.satir}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.nobet')}</SkYazi></View>
        <SkYazi testID="p16-piyasa" rol="etiket" renk={renk('soluk')} tekSatir>{(grafikSembolu ?? '') + t('sk.train.p16.piyasa')}</SkYazi>
      </View>
      {acik ? (
        <>
          <P16SembolSekmeleri semboller={semboller} kartlar={kartlar} olculer={olculer} m={m} gosterilen={grafikSembolu} sec={setSecili} />
          <P16Uclusu satir={izlemeSatiri(grafikSembolu)} />
        </>
      ) : null}
      {grafikSembolu ? (
        <TrainGrafigi
          sembol={grafikSembolu}
          aralik={grafikAraligi(typeof ders.sabitler.IV?.deger === 'string' ? ders.sabitler.IV.deger : null)}
          cizgiler={cizgiler}
          isaretler={isaretler}
          hacim
          ortalamaHacim={izlemeSatiri(grafikSembolu)?.ortHacim ?? null}
        />
      ) : null}
      {acik && kip === 'cevrimdisi' ? (
        <SkYuzeyKarti testID="p16-cevrimdisi" bilgi={dersBilgiKimligi(ders.id)} rozet={<SkRozet metin={t('sk.rozet.cevrimdisi')} rol="vurgu" />}>
          <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p16.cevrimdisi')}</SkYazi>
        </SkYuzeyKarti>
      ) : null}
      {acik && kip === 'isinma' ? (
        <SkYuzeyKarti testID="p16-isinma" baslik={t('sk.train.p16.yukleniyor')} bilgi={dersBilgiKimligi(ders.id)}>
          <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p16.aralikNotu')}</SkYazi>
        </SkYuzeyKarti>
      ) : null}
      {acik && kip === 'bekleme' ? (
        <SkYuzeyKarti testID="p16-bekleme" baslik={t('sk.train.p16.buMum')} bilgi={dersBilgiKimligi(ders.id)}>
          <P16BuMumGovdesi olcu={izlemeSatiri(grafikSembolu)?.buMum ?? null} sabitler={ders.sabitler} sonItkiler={sonlar} />
        </SkYuzeyKarti>
      ) : null}
      {acik && kip === 'cagri' && bekleyen ? (
        // Pilot `.cagri` amber kenar (P03 çağrı kartıyla aynı rol).
        <SkYuzeyKarti testID="p16-cagri-karti" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet(bekleyen)} style={{ borderColor: renk('amber') }}>
          <CagriGovdesi
            tur={bekleyen} canli m={m} cagriSn={sayi(ders.sabitler.CALL_S?.deger)} sunucuKapadi={kapananTur === bekleyen.id}
            mesgul={mesgul} hataSatiri={hataSatiri} sec={y => { karar(bekleyen, y).catch(() => undefined); }}
          />
        </SkYuzeyKarti>
      ) : null}
      {don ? (
        <SkYuzeyKarti testID="p16-donmus-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet(don)}>
          <CagriGovdesi tur={don} canli={false} m={m} cagriSn={null} sunucuKapadi={false} mesgul={false} hataSatiri={null} sec={() => undefined} />
        </SkYuzeyKarti>
      ) : !bekleyen && acik ? (
        <SkYuzeyDurumu testID="p16-cagri-yok" metin={t('sk.train.p16.cagriYok')} renk={renk('soluk')} />
      ) : null}
    </View>
  );
};

/** Çağrı kartı (pilot `tpl-cagri` :329-351 · `fillCall` :665-687): canlıda geri sayım + çubuk + dört tuş; donmuşta tuşlar kapalı. */
const CagriGovdesi: React.FC<{
  tur: Tur; canli: boolean; m: number; cagriSn: number | null; sunucuKapadi: boolean; mesgul: boolean; hataSatiri: React.ReactNode; sec: (y: Yol) => void;
}> = ({ tur: x, canli, m, cagriSn, sunucuKapadi, mesgul, hataSatiri, sec }) => {
  const renk = useRenk();
  const g = gorunur(x);
  const s = sonuc(x);
  const bitis = g?.sonKararMs ?? null;
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (!canli) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [canli, bitis]);
  const kalanMs = bitis === null ? null : bitis - simdi;
  const secim = g?.yol ?? s?.secim ?? null;
  const voidMu = x.durum === 'VOID';
  const a = alt({ secim, voidMu, voidSebep: voidSebebi(x), sonucYol: s?.yol ?? null, isabet: s?.isabet ?? null, mumSayisi: g?.mumSayisi ?? 0, kayitBekleniyor: g?.kayitBekleniyor ?? false });
  const k = kap({ secim, voidMu, voidSebep: voidSebebi(x), sonucYol: s?.yol ?? null, j: s?.j ?? null, mumSayisi: g?.mumSayisi ?? 0, kayitBekleniyor: g?.kayitBekleniyor ?? false, m });
  const acikTus = canli && !mesgul && (g?.yol ?? null) === null;
  return (
    <View testID={canli ? 'p16-cagri' : 'p16-donmus'} style={styles.dikey8}>
      <View style={styles.satir}>
        <View style={styles.esnek}>
          <SkYazi testID="p16-cagri-basligi" rol="satir" renk={renk('metin')} tekSatir>
            {tf('sk.train.p16.itki', g ? `${ok(g.yon)} ${kisaAd(g.sym)}` : BOS)}
          </SkYazi>
        </View>
        {canli ? (
          <SkYazi testID="p16-geri-sayim" rol="buyukDeger" renk={renk(geriSayimRolu(kalanMs))} mono tekSatir>
            {kalanMs === null ? BOS : kalanSure(kalanMs)}
          </SkYazi>
        ) : null}
      </View>
      {g ? (
        <SkYazi testID="p16-cagri-satiri" rol="satirMetni" renk={renk('metin')}>
          {cagriSatiri({ itkiMumMs: g.itkiMumMs, yon: g.yon, kapanis: fiyat(x, 'kapanis'), alt: fiyat(x, 'alt'), ust: fiyat(x, 'ust') })}
        </SkYazi>
      ) : null}
      {canli ? <SkOlcekCubugu testID="p16-sayac" oran={sayacOrani(kalanMs === null ? null : kalanMs / 1000, cagriSn)} rol="amber" boyut="ince" /> : null}
      {g ? <OlcuBlogu g={g} kapMetni={kapSozu(k, m)} /> : null}
      {canli && sunucuKapadi ? (
        <SkYuzeyDurumu testID="p16-pencere-kapali" metin={hataMetni({ tur: 'pencereKapali' })} renk={renk('soluk')} />
      ) : (
        <>
          {canli ? hataSatiri : null}
          <View style={styles.dikey8}>
            {YOLLAR.map(y => (
              <SkAksiyonTusu
                key={y}
                testID={`p16-yol-${y}`}
                etiket={yolTam(y)}
                renk={renk(tusRengi(tusRolu(y, secim, s?.yol ?? null)))}
                asgariYukseklik={44}
                acik={acikTus}
                basildi={() => sec(y)}
              />
            ))}
          </View>
        </>
      )}
      <SkYazi testID="p16-alt" rol="satirMetni" renk={renk(altRolu(a))}>{altSozu(a, m)}</SkYazi>
    </View>
  );
};

/** «IMPULSE · 3 OF 3» + UP/DOWN rozeti · üç ölçü (sunucunun `ol`u, ✓'siz) · kapanış satırı. */
const OlcuBlogu: React.FC<{ g: ItkiGorunurDurum; kapMetni: string }> = ({ g, kapMetni }) => {
  const renk = useRenk();
  const o = cagriOlculeri(g.ol);
  const yukari = g.yon > 0;
  const satir = (etiket: string, deger: string) => (
    <View style={styles.satir}>
      <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{etiket}</SkYazi></View>
      <SkYazi rol="satirMetni" renk={renk('metin')} mono tekSatir>{deger}</SkYazi>
    </View>
  );
  return (
    <View testID="p16-olcu" style={styles.dikey6}>
      <View style={styles.satir}>
        <View style={styles.esnek}><SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p16.cagri.olcu')}</SkYazi></View>
        {/* Yön veri/zarar (yukarı/aşağı) — P03 yön rozetiyle aynı rol. */}
        <SkRozet testID="p16-yon" metin={yukari ? t('sk.train.p16.yukari') : t('sk.train.p16.asagi')} rol={yukari ? 'veri' : 'zarar'} bicim="dolgu" />
      </View>
      {satir(t('sk.train.p16.olcu.aralik'), o.aralik)}
      {satir(t('sk.train.p16.olcu.hacim'), o.hacim)}
      {satir(t('sk.train.p16.olcu.govde'), o.govde)}
      <SkYazi testID="p16-kap" rol="satirMetni" renk={renk('soluk')} tekSatir>{kapMetni}</SkYazi>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
});
