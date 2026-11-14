/**
 * TRAIN · kalıp `akis` (P18 «Delta reading») (R-18) — iOS `SKKalipAkis.swift` eşi (X195 dalı `sk-x195` 046485ac).
 *
 * Server `kalip/akis.ts` kart durum makinesi: PENCERE → KAYIT → CAGRI → KILITLI · SECILMEDI · VOID (nodata · offline). Motor
 * turu `ACIK` tutar; kartlar `gorunurDurum.kartlar` defterinde. İki eylem de `POST /sefer/:id/tur` (`baglam.turAc`): kart aç
 * `{islem:'kart', sym}` · seç `{islem:'sec', okuma}` (gövdeler `akis/sunum` tek kurucudan).
 *
 * X200 (KARAR 155): sembol çipi HER AN dokunulur, seçim bir sonraki kendiliğinden kartın sembolüdür; kart varken farklı seçim
 * çerçeve + «NEXT» (Onay 280 · KARAR 155); grafik / şerit / «This window» kartın sembolünde kalır; çağrıda seçim geri çekilmez.
 * KENDİLİĞİNDEN KART (pilot H:558-570 · d1 E2): ekran açık, sefer açık, etkin kart yok ve bu pencerenin kartı yokken görünüm
 * seçili sembole kartı kendisi açar; W'yi sunucu seçer. 409 `PENCERE_KULLANILDI` · `KART_ACIK` yinelenmez (tek soluk satır);
 * X194 / 566: geçici sonuç (`servis.yinelenirMi`) aynı pencerede 2 · 4 · 8 sn geri çekilerek en çok 4 deneme. İstek effect
 * temizliğiyle kesilmez (cevabı yazılır). X193: bu açılış SESSİZ — oynatıcı `kartSessizMi` ile basış ve kabul sesini atlar.
 * ŞERİT (X195): kart PENCERE'deyken kartın sembolünün nöbet şeridi pencereye süzülür; «This window» satırı kart yokken ve
 * PENCERE iken görünür. ÖLÇÜ (X196 → X224): BOUGHT / SOLD kısa adet çifti (hane çiftin büyüğünden).
 * X224 (KARAR 158, iOS d2cb76cb): çip 2. satırı (`dX` 0 hane · çağrı açık coinde CALL / ÇAĞRI) · grafiğin üstünde RANGE UNIT · PRICE
 * (canlı tik) · WINDOW VOL. · «This window» üç satır; kaynak Server X223 `pencere`, yalnız `pencere.W` şimdiki pencereyse.
 * ARA HÂLLER (plan §3, on üç): yükleniyor · ÇEVRİMDIŞI · seri yetersiz · nöbet kartsız · pencere sürüyor · kayıt bekleniyor ·
 * çağrı açık · kilitlendi (+ İSABET/ISKA) · SEÇİLMEDİ · VOID nodata · VOID offline · ret · sefer bitti (karne oynatıcıda).
 * HESAP YOK (KARAR 61 · 146): ölçü, okuma, isabet, deneme, bantlar sunucudan; geri sayım yalnız gösterim, tuşları yerel saat
 * kilitlemez — pencereyi sunucu kapatır (409 `WINDOW_CLOSED` → o kartta tuşların yerine tek satır). Ritim (2 sn kısa ritim)
 * oynatıcının `ritimMs`indedir (`akis/sunum.ritim`).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';
import { sayiMetni, seciliParaDili } from '../../../sayi/sayi';
import { t, tf } from '../dil';
import { dersBilgiKimligi, kalanSure } from '../bicim';
import { hataMetni, kararReddiMi, yinelenirMi, type TrainHatasi } from '../servis';
import { gorunurOku, izlemeOku, onizlemeEtiketle } from '../tipler/akis';
import type { P18IzlemeSatiri } from '../sozlesme/sunucu';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import type { TrainBandi, TrainDikeyi } from '../grafik/kopru';
import { SkOlcekCubugu } from '../parcalar/SkOlcekCubugu';
import { SkSecimCipi } from '../parcalar/SkSecimCipi';
import { KarneSatiri } from '../karne/TrainKarne';
import { geriSayimRolu } from './tpSlTur/ortak';
import type { KalipBaglami } from './kayit';
import * as A from './akis/sunum';
import { P18FarkSeridi, P18PiyasaTablosu, P18Uclusu } from './akis/P18Parcalar';
import { fiyatDeposu } from '../../../../providers/Price/fiyatDeposu';
import * as SecimKaydi from './akis/secimKaydi';

const dil = () => seciliParaDili();
const tam = (n: number) => sayiMetni(n, dil(), { min: 0, max: 0 });
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};
type Sabitli = { sabitler: Readonly<Record<string, { deger: unknown } | undefined>> };
const sabitSayi = (d: Sabitli, k: string): number | null => {
  const v = d.sabitler[k]?.deger;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
/** Ders sabiti `SYMS` (sunucunun biçimi, `BTCUSDT,ETHUSDT,SOLUSDT`). */
export const semboller = (d: Sabitli): string[] => {
  const v = d.sabitler.SYMS?.deger;
  return typeof v === 'string' ? v.split(',').map(s => s.trim()).filter(Boolean) : [];
};
/** Seferin nöbeti (`SeferDto.p18Izleme`, üretilmiş okuyucudan); alan yoksa / okunamazsa `null` (yükleniyor). */
export const izleme = (sefer: object): P18IzlemeSatiri[] | null => izlemeOku((sefer as { p18Izleme?: unknown }).p18Izleme ?? null);
export const izlemeSatiri = (iz: readonly P18IzlemeSatiri[] | null, sembol: string | null): P18IzlemeSatiri | null =>
  !iz || !sembol ? null : iz.find(s => A.kisaSembol(s.sembol) === A.kisaSembol(sembol)) ?? null;

/** X224: PRICE hücresinin canlı tiki — grafikle aynı kaynak (`fiyatDeposu`, iOS `RealTimeCenter.marketPriceUpdates`), 0,25 sn'de bir
 * son değer (iOS `throttle(0.25, latest)`); LIVE değilse `null` («—», bayat fiyat yazılmaz). */
export const FIYAT_TIK_MS = 250;
export const useCanliFiyat = (sembol: string | null): number | null => {
  const [fiyat, setFiyat] = React.useState<number | null>(() => (sembol ? fiyatDeposu.oku(sembol).fiyat : null));
  React.useEffect(() => {
    if (!sembol) { setFiyat(null); return undefined; }
    setFiyat(fiyatDeposu.oku(sembol).fiyat);
    let id: ReturnType<typeof setTimeout> | null = null;
    let son: number | null = null;
    const birak = fiyatDeposu.abone(sembol, a => {
      son = a.durum === 'LIVE' && a.fiyat !== null && a.fiyat > 0 ? a.fiyat : null;
      if (id !== null) return;
      id = setTimeout(() => { id = null; setFiyat(son); }, FIYAT_TIK_MS);
    });
    return () => { birak(); if (id !== null) clearTimeout(id); };
  }, [sembol]);
  return fiyat;
};

export const KalipAkis: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [mesgul, setMesgul] = React.useState(false);
  const mesgulRef = React.useRef(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [acmaHatasi, setAcmaHatasi] = React.useState<TrainHatasi | null>(null);
  const denenen = React.useRef(new Set<number>());
  const denemeler = React.useRef(new Map<number, number>());
  const [yeniden, setYeniden] = React.useState(0);
  const [kapananW, setKapananW] = React.useState<number | null>(null);
  const [secili, setSecili] = React.useState<string | null>(null);
  /** X210: bu seferin SIRADAKİ kaydı okunana dek kendiliğinden kart açılmaz (iOS ilk karttan önce eşzamanlı okur). */
  const [kayitOkundu, setKayitOkundu] = React.useState(false);
  const [pencere, setPencere] = React.useState(0);
  const [simdi, setSimdi] = React.useState(Date.now());
  const yasiyor = React.useRef(true);
  React.useEffect(() => () => { yasiyor.current = false; }, []);

  const seferAcik = sefer.durum === 'ACIK';
  const g = baglam.tur ? gorunurOku(baglam.tur.gorunurDurum) : null;
  const etkin = g?.etkinKart ?? null;
  const kartlarW = (g?.kartlar ?? []).map(k => k.W);
  const iz = izleme(sefer);
  const syms = semboller(ders);
  const winMs = sabitSayi(ders, 'WIN_MS');
  // X200 (KARAR 155): grafik etkin kartın sembolünde; kendiliğinden kart oyuncunun seçiminde açılır.
  const grafikSembolu = A.grafikSembolu(etkin?.sym ?? null, secili, syms[0] ?? null);
  const acmaSembolu = A.acmaSembolu(secili, syms[0] ?? null);
  const satir = izlemeSatiri(iz, grafikSembolu);
  // X224 (KARAR 158): oluşan pencere ölçüsü yalnız şimdiki pencereninse · çağrı açık coin · canlı fiyat (grafikle aynı depo).
  const bp = A.gecerliPencere(satir, pencere);
  const cagriSym = etkin?.durum === 'CAGRI' ? etkin.sym : null;
  const canliFiyat = useCanliFiyat(grafikSembolu ? A.kisaSembol(grafikSembolu) : null);
  const sayilan = (g?.kartlar ?? []).filter(k => k.durum === 'KILITLI').length;
  const okumaDustu = baglam.okumaHatasi !== null;

  // Sefer değişince yerel durum düşer.
  const seferRef = React.useRef(sefer.id);
  React.useEffect(() => {
    if (seferRef.current === sefer.id) return;
    seferRef.current = sefer.id;
    setMesgul(false); mesgulRef.current = false;
    setKararHatasi(null); setAcmaHatasi(null);
    denenen.current = new Set(); denemeler.current = new Map();
    setKapananW(null); setSecili(null);
  }, [sefer.id]);
  // X210: açılışta (ve sefer değişince) bu seferin kayıtlı SIRADAKİ seçimi; sefer kapanmışsa kayıt silinir.
  React.useEffect(() => {
    let canli = true;
    setKayitOkundu(false);
    SecimKaydi.temizle(sefer.id, seferAcik).catch(() => undefined);
    SecimKaydi.oku(sefer.id, seferAcik, syms).then(s => {
      if (!canli) return;
      if (s) setSecili(s);
      setKayitOkundu(true);
    }).catch(() => { if (canli) setKayitOkundu(true); });
    return () => { canli = false; };
  }, [sefer.id, seferAcik]); // eslint-disable-line react-hooks/exhaustive-deps -- semboller dersin sabiti
  // Pencere saati: pencere dönünce açma kapısı yeniden bakar (bir sonraki pencere başına uyur; en çok 60 sn).
  React.useEffect(() => {
    if (winMs === null || !(winMs > 0)) return undefined;
    let id: ReturnType<typeof setTimeout> | undefined;
    const tur = () => {
      const s = Date.now();
      const p = A.pencereBasi(s, winMs);
      setPencere(p);
      id = setTimeout(tur, Math.min(60, Math.max(1, (p + winMs - s) / 1000 + 0.5)) * 1000);
    };
    tur();
    return () => { if (id) clearTimeout(id); };
  }, [winMs, sefer.id]);
  // Geri sayım (yalnız gösterim): etkin kartın bir bitişi varken saniyede bir.
  const bitis = etkin?.durum === 'PENCERE' && winMs !== null ? etkin.W + winMs : etkin?.durum === 'CAGRI' ? etkin.sonKararMs : null;
  React.useEffect(() => {
    if (bitis == null) return undefined;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitis]);

  // Kendiliğinden kart (iOS `kendiligindenKart`): kapı effect'in KENDİ anahtarından okunur; istek temizlikle kesilmez.
  const anahtar = JSON.stringify([sefer.id, seferAcik, okumaDustu, etkin !== null, kartlarW, pencere, acmaSembolu, yeniden, kayitOkundu]);
  const turAcRef = React.useRef(baglam.turAc);
  turAcRef.current = baglam.turAc;
  const yenidenSorRef = React.useRef(baglam.yenidenSor);
  yenidenSorRef.current = baglam.yenidenSor;
  React.useEffect(() => {
    const sym = acmaSembolu;
    const govde = sym ? A.kartGovdesi(sym) : null;
    if (!kayitOkundu || !govde || mesgulRef.current || !A.kartAcilir({ seferAcik, okumaDustu, etkinVar: etkin !== null, kartlarW, pencere, denenen: denenen.current })) return undefined;
    const w = pencere;
    denenen.current.add(w);
    mesgulRef.current = true;
    setMesgul(true);
    (async () => {
      const h = await turAcRef.current(govde);
      mesgulRef.current = false;
      if (!yasiyor.current) return;
      setMesgul(false);
      setAcmaHatasi(h);
      if (h?.tur === 'seferKapali') yenidenSorRef.current();
      const n = (denemeler.current.get(w) ?? 0) + 1;
      denemeler.current.set(w, n);
      const bekle = A.kartGeriCekilme(h !== null && yinelenirMi(h), n);
      if (bekle === null) return;
      setTimeout(() => {
        if (!yasiyor.current) return;
        denenen.current.delete(w);
        setYeniden(x => x + 1);
      }, bekle * 1000);
    })().catch(() => undefined);
    return undefined;
    // Zamanlayıcı yalnız bileşen ölünce düşer (`yasiyor`): anahtar değişince süren geri çekilme iptal edilmez (iOS görev ayrı).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnız açma anahtarı değişince
  }, [anahtar]);

  const sec = async (W: number, o: string) => {
    const govde = A.secGovdesi(o);
    if (mesgulRef.current || !govde) return;
    mesgulRef.current = true;
    setMesgul(true);
    const h = await baglam.turAc(govde);
    mesgulRef.current = false;
    if (!yasiyor.current) return;
    setMesgul(false);
    setKararHatasi(h);
    if (h?.tur === 'pencereKapali') setKapananW(W);
    if (h?.tur === 'seferKapali') baglam.yenidenSor();
  };

  const noktalar = grafikSembolu
    ? A.seritNoktalari(etkin ? { W: etkin.W, durum: String(etkin.durum), seri: etkin.seri } : null, winMs, satir?.serit ?? [], satir?.olusan ?? null)
    : [];
  const fiyatBandi: TrainBandi[] = etkin?.bant
    ? [{ id: 'train.p18.fiyatBandi', ust: Math.max(etkin.bant.fiyatAlt, etkin.bant.fiyatUst), alt: Math.min(etkin.bant.fiyatAlt, etkin.bant.fiyatUst), renk: renk('soluk'), dolguOpakligi: 0.1, etiket: null }]
    : [];
  const pencereCizgisi: TrainDikeyi[] = etkin && winMs !== null
    ? [{ id: 'train.p18.pencereBasi', zamanSn: etkin.W / 1000, aralikSn: 60, renk: renk('soluk') }, { id: 'train.p18.pencereSonu', zamanSn: (etkin.W + winMs) / 1000, aralikSn: 60, renk: renk('soluk') }]
    : [];
  const son = g?.son ?? null;
  const kartlar = [...(g?.kartlar ?? [])].sort((a, b) => b.W - a.W).slice(0, 6);
  const voidNedenleri = [...new Set(kartlar.filter(k => k.durum === 'VOID').map(k => String(k.voidNeden ?? '')))].sort();

  return (
    <View testID="kalip-p18" style={styles.dikey12}>
      <View style={styles.satir}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p18.nobet')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p18-sayac" rol="etiket" renk={renk('soluk')} mono tekSatir>{A.sayacSozu(sayilan, dil())}</SkYazi>
      </View>
      {seferAcik ? (
        <View style={styles.satir}>
          {syms.map(s => (
            <SkSecimCipi
              key={s} testID={`p18-sembol-${A.kisaSembol(s)}`} metin={A.kisaSembol(s)}
              secili={A.cipHali(s, etkin?.sym ?? null, secili, syms[0] ?? null) === 'secili'}
              siradaki={A.cipHali(s, etkin?.sym ?? null, secili, syms[0] ?? null) === 'siradaki' ? t('sk.train.p18.siradaki') : undefined}
              altSatir={A.cipAltSozu(A.cipAlti(s, cagriSym, A.gecerliPencere(izlemeSatiri(iz, s), pencere)?.dX), dil())}
              sec={() => { const x = A.cipDokunusu(s); setSecili(x); if (seferAcik) SecimKaydi.yaz(sefer.id, x); }}
            />
          ))}
        </View>
      ) : null}
      {grafikSembolu ? (
        <>
          <P18Uclusu kolonlar={A.uclu(satir?.atr, canliFiyat, bp?.hacim, dil())} />
          <TrainGrafigi sembol={A.kisaSembol(grafikSembolu)} aralik="1m" bantlar={fiyatBandi} dikeyler={pencereCizgisi} mumSayisi={60} />
          <P18FarkSeridi
            noktalar={noktalar}
            bant={etkin?.bant ? { alt: etkin.bant.farkAlt, ust: etkin.bant.farkUst } : null}
            eksen={etkin ? A.seritEkseni(etkin.W, winMs) : null}
            winMs={winMs}
            durum={etkin?.durum === 'PENCERE' ? t('sk.train.p18.doluyor') : null}
          />
          {A.buPencereGorunur(etkin ? String(etkin.durum) : null) && seferAcik ? (
            // X224 (KARAR 158 d · pilot bekleme kartı :127-133): pilot sırasıyla FİYAT · BİRİM · FARK · PAY · ALINAN / SATILAN; ölçü
            // yalnız şimdiki pencereninse (`gecerliPencere`), yoksa her satır «—» (uydurma sayı yok).
            <View testID="p18-bu-pencere" style={styles.dikey4}>
              <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{t('sk.train.p18.buPencere')}</SkYazi>
              <View testID="p18-bu-pencere-fiyat"><KarneSatiri etiket={t('sk.train.p18.olcu.fiyat')} deger={A.fiyatBirimi(bp?.pX, dil())} rol="metin" /></View>
              <View testID="p18-bu-pencere-fark"><KarneSatiri etiket={t('sk.train.p18.olcu.fark')} deger={bp ? A.farkPayi(bp.dX, dil()) : '—'} rol="metin" /></View>
              <View testID="p18-bu-pencere-alinan"><KarneSatiri etiket={t('sk.train.p18.olcu.alinanSatilan')} deger={bp ? A.alinanSatilan(bp.alinan, bp.satilan, dil()) : '—'} rol="metin" /></View>
            </View>
          ) : null}
        </>
      ) : null}
      {seferAcik ? (
        <>
          {okumaDustu ? (
            <SkYuzeyKarti testID="p18-cevrimdisi" bilgi={dersBilgiKimligi(ders.id)} rozet={<SkRozet metin={t('sk.rozet.cevrimdisi')} rol="vurgu" />}>
              <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p18.cevrimdisi')}</SkYazi>
            </SkYuzeyKarti>
          ) : etkin ? (
            <EtkinKart
              k={etkin} ders={ders} winMs={winMs} simdi={simdi} mesgul={mesgul} kapananW={kapananW} kararHatasi={kararHatasi}
              sec={(W, o) => { sec(W, o).catch(() => undefined); }}
            />
          ) : iz === null ? (
            <SkYuzeyKarti testID="p18-yukleniyor" baslik={t('sk.train.p18.yukleniyor')} bilgi={dersBilgiKimligi(ders.id)}>
              <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p18.farkNotu')}</SkYazi>
            </SkYuzeyKarti>
          ) : satir?.atr == null ? (
            <SkYuzeyDurumu testID="p18-pencere-yok" metin={t('sk.train.p18.pencereYok')} renk={renk('soluk')} />
          ) : son === null ? (
            <SkYuzeyDurumu testID="p18-cagri-yok" metin={t('sk.train.p18.cagriYok')} renk={renk('soluk')} />
          ) : null}
          {acmaHatasi ? <SkYuzeyDurumu testID="p18-acma-hatasi" metin={hataMetni(acmaHatasi)} renk={renk('soluk')} /> : null}
        </>
      ) : null}
      {son && (etkin === null || etkin.W !== son.W) ? <SonKart s={son} ders={ders} /> : null}
      {kartlar.length > 0 ? (
        <View testID="p18-defter" style={styles.dikey6}>
          <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p18.sonPencereler')}</SkYazi>
          {kartlar.map(k => { const s = A.defterSozu(k); return <KarneSatiri key={k.W} etiket={A.pencereSozu(k.W, k.sym)} deger={s.metin} rol={s.rol} />; })}
          {voidNedenleri.map(n => <SkYazi key={n} testID="p18-void-dipnot" rol="satirMetni" renk={renk('soluk')}>{A.voidDipnotu(n || null)}</SkYazi>)}
        </View>
      ) : null}
      <P18PiyasaTablosu
        seferId={sefer.id} winMs={winMs} etkin={baglam.etkin}
        sor={() => baglam.onizleme(v => onizlemeEtiketle(ders.id, v)?.veri ?? null)}
      />
    </View>
  );
};

/** (5) pencere sürüyor · (6) kayıt bekleniyor · (7) çağrı açık. */
const EtkinKart: React.FC<{
  k: A.EtkinKart; ders: KalipBaglami['ders']; winMs: number | null; simdi: number; mesgul: boolean; kapananW: number | null; kararHatasi: TrainHatasi | null;
  sec: (W: number, o: string) => void;
}> = ({ k, ders, winMs, simdi, mesgul, kapananW, kararHatasi, sec }) => {
  const renk = useRenk();
  const bitis = k.durum === 'PENCERE' && winMs !== null ? k.W + winMs : k.durum === 'CAGRI' ? k.sonKararMs : null;
  const kalan = bitis == null ? null : bitis - simdi;
  const r = A.rozetSozu(String(k.durum));
  const bant = A.bantSozu(sabitSayi(ders, 'P_FLAT'), sabitSayi(ders, 'D_FLAT'), dil());
  return (
    <SkYuzeyKarti testID={`p18-kart-${k.durum}`} bilgi={dersBilgiKimligi(ders.id)} rozet={r ? <SkRozet metin={t(r.anahtar)} rol={r.rol} nokta={r.nokta} /> : undefined}>
      <View style={styles.dikey8}>
        <View style={styles.satir}>
          <SkYazi rol="satir" renk={renk('metin')} tekSatir>{k.durum === 'CAGRI' ? t('sk.train.p18.cagri.baslik') : A.pencereSozu(k.W, k.sym)}</SkYazi>
          <View style={styles.esnek} />
          {kalan !== null ? <SkYazi testID="p18-kalan" rol="buyukDeger" renk={renk(geriSayimRolu(kalan))} mono tekSatir>{kalanSure(kalan)}</SkYazi> : null}
        </View>
        {k.durum === 'PENCERE' ? <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p18.olcuNotu')}</SkYazi> : null}
        {k.durum === 'KAYIT' && k.deneme ? <SkYazi testID="p18-deneme" rol="satirMetni" renk={renk('soluk')}>{tf('sk.train.p18.deneme', tam(k.deneme.n), tam(k.deneme.tavan))}</SkYazi> : null}
        {k.durum === 'CAGRI' ? (
          <>
            <SkYazi rol="satirMetni" renk={renk('metin')}>{A.pencereSozu(k.W, k.sym)}</SkYazi>
            <SkOlcekCubugu testID="p18-cagri-sayac" oran={A.sayacOrani(kalan === null ? null : kalan / 1000, sabitSayi(ders, 'CALL_S'))} rol="amber" boyut="ince" />
            <SkYazi rol="satirMetni" renk={renk('metin')}>{t('sk.train.p18.cagriSoru')}</SkYazi>
            {bant ? <SkYazi testID="p18-bant" rol="satirMetni" renk={renk('soluk')}>{bant}</SkYazi> : null}
            {kapananW === k.W ? (
              <SkYuzeyDurumu testID="p18-pencere-kapali" metin={hataMetni({ tur: 'pencereKapali' })} renk={renk('soluk')} />
            ) : (
              <>
                {kararHatasi && kararHatasi.tur !== 'pencereKapali' ? (
                  <SkYuzeyDurumu testID="p18-karar-hatasi" metin={hataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} />
                ) : null}
                {A.OKUMALAR.map(o => (
                  <SkAksiyonTusu key={o} testID={`p18-tus-${o}`} etiket={A.okumaAdi(o)} acik={!mesgul} asgariYukseklik={44} basildi={() => sec(k.W, o)} />
                ))}
              </>
            )}
            <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p18.secTalimat')}</SkYazi>
          </>
        ) : null}
      </View>
    </SkYuzeyKarti>
  );
};

/** (8) Son kilitli kart: seçim · piyasanın okuması · ölçüler (X196) · ATR(14). */
const SonKart: React.FC<{ s: NonNullable<A.Gorunur['son']>; ders: KalipBaglami['ders'] }> = ({ s, ders }) => {
  const renk = useRenk();
  const o = A.olcuSatirlari(s.ol, dil());
  return (
    <SkYuzeyKarti
      testID="p18-son"
      bilgi={dersBilgiKimligi(ders.id)}
      rozet={<SkRozet testID="p18-son-isabet" metin={t(s.isabet ? 'sk.train.p10.isabet' : 'sk.train.p10.iska')} rol={s.isabet ? 'kazanc' : 'zarar'} bicim="dolgu" />}
    >
      <View style={styles.dikey6}>
        <SkYazi rol="satir" renk={renk('metin')} tekSatir>{A.pencereSozu(s.W, s.sym)}</SkYazi>
        <KarneSatiri etiket={t('sk.train.p18.defter.okuma')} deger={A.okumaAdi(s.secim)} rol="metin" />
        <KarneSatiri etiket={t('sk.train.p18.tablo.okuma')} deger={A.okumaAdi(s.ol.okuma)} rol="metin" />
        <KarneSatiri etiket={t('sk.train.p18.olcu.fiyat')} deger={o.fiyat} rol="metin" />
        <KarneSatiri etiket={t('sk.train.p18.olcu.fark')} deger={o.fark} rol="metin" />
        <View testID="p18-alinan-satilan"><KarneSatiri etiket={t('sk.train.p18.olcu.alinanSatilan')} deger={o.alinanSatilan} rol="metin" /></View>
        <SkYazi rol="satirMetni" renk={renk('soluk')}>{tf('sk.train.p17.atrBaslik', o.atr)}</SkYazi>
      </View>
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
});
