/**
 * TRAIN · kalıp `tp-sl-tur` P05 kipi (R-2) — iOS `SKKalipTpSlTur` P05 bölümü (21609578; TI-3a · Brif 546; pilot P05-T030
 * «geç giriş»). Kip yalnız `FLAG_MS` sabitinden (`kip.ts`, KARAR 149).
 *
 * Turu SUNUCU açar: üç sembolden biri kapanmış mumda `TH` ATR hareket edince canlı işaret (BEKLIYOR). Oyuncunun tek kararı
 * pencere içinde `{secim: 'gir' | 'birak'}` (`POST /tur/:id/karar`, Server `P05OyuncuKarariSemasi`). Pencere sonu
 * `gorunurDurum.pencereBitisMs` (Server 528; istemci işaret anına süre eklemez); pozisyon/bırakış sonu `bitisMs`.
 * HESAP YOK (§3.11 · KARAR 61): stop, boyut, ücret, R, «şimdi girersen» sunucunun (`canli.simdiGirersen`); ölçerler sunucunun
 * oranı (`SeferDto.p05Olcer`, son KAPANMIŞ mum); iz sunucunun fiyatlarını yerleştirir.
 * GÖRÜLDÜ (KARAR 42 d): `GET /sefer/:id` penceredeki işareti görüldü damgalar — oynatıcının okuma ritmi (yalnız ekranda +
 * önde, `baglam.etkin`). Bu kipte önizleme isteği yok.
 * SES: GİR / BIRAK oynatıcının karar sesi (`kararVer`: `action` · işlem açıldıysa `tradeOpen` · 400 `error`); burada çalmaz.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { buyukHarf } from '../../../../harf/harf';
import { t, tf } from '../../dil';
import { dersBilgiKimligi } from '../../bicim';
import { kalanSure } from '../../bicim';
import { hataMetni, kararReddiMi, type TrainHatasi } from '../../servis';
import { turBittiMi, type HamNesne, type Sefer, type Tur } from '../../tipler';
import { gorunurOku, izlemeOku } from '../../tipler/tp-sl-tur';
import type { TpSlGorunurDurum } from '../../sozlesme/sunucu';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi, aralikSaniye } from '../../grafik/sunum';
import type { TrainCizgisi, TrainDikeyi } from '../../grafik/kopru';
import { TrainToast, type TrainToastIcerigi } from '../../parcalar/TrainToast';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { kisaAd } from '../../defter/sunum';
import type { KalipBaglami } from '../kayit';
import { surenTur } from './P01';
import { olayIzleri, olayMetni, seviyeCizgisi, tazeOlay, tostKimligi, type OlayIzi } from './P01Parcalar';
import { AcikTurSatirlari, YonRozeti, fiyatMetni, geriSayimRolu, isaretOku, tamSayi } from './ortak';
import {
  GirisGecikmesiSatirlari, P05Izi, P05KilitliTus, P05Olcerleri, P05RozetGorunumu, P05Tekrar, P05TekrarBos, canliIz,
  cevrimdisi, faz as fazOku, olcerler as olcerSatirlari, rozet as rozetSec, tus as tusSec, type Faz, type OlcerGirdisi, type P05Rol,
} from './P05Parcalar';

/** P05 karar değerleri (Server `P05OyuncuKarariSemasi = z.object({ secim: z.enum(['gir', 'birak']) })`). */
export const GIR = 'gir';
export const BIRAK = 'birak';

type Gorunur = TpSlGorunurDurum;
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const sabitSayi = (s: Record<string, { deger: unknown } | undefined>, ad: string) => sayi(s[ad]?.deger);
const sabitMetin = (s: Record<string, { deger: unknown } | undefined>, ad: string) => (typeof s[ad]?.deger === 'string' ? (s[ad]!.deger as string) : null);

/** Faz (iOS `p05Hali`): sunucunun `faz`ı; eski sunucu yazmıyorsa turun durumu (BEKLIYOR = işaret penceresi). */
export const turFazi = (x: Tur | null, g: Gorunur | null): Faz | null =>
  x ? fazOku(g?.faz) ?? (x.durum === 'BEKLIYOR' ? 'isaret' : 'pozisyon') : null;

/** I-P09c d1 (D2): tanınmayan yön «long» sayılmaz — işaretin yönüne düşer; o da yoksa long. */
export const p05Long = (g: Gorunur | null, i: HamNesne | null): boolean =>
  g && (g.yon === 'LONG' || g.yon === 'SHORT') ? g.yon === 'LONG' : i ? (sayi(i.dir) ?? 0) > 0 : true;

/** Sunucunun ölçer satırları (`SeferDto.p05Olcer`, üretilmiş okuyucuyla): null / yok → OFFLINE (Server 542: bir sembolün tiki bayatsa hepsi null). */
export const olcerGirdileri = (s: Pick<Sefer, 'p05Olcer'>): OlcerGirdisi[] | null => {
  const ham = s.p05Olcer;
  if (!Array.isArray(ham)) return null;
  return ham.flatMap(v => {
    const r = izlemeOku(v);
    return r ? [{ sembol: kisaAd(r.sembol), hareketAtr: r.hareketAtr, oran: r.oran, esikteMi: r.esikteMi, ust: r.ust }] : [];
  });
};

/** Ölçer sembolleri: dersin `SYMS` sırası; yoksa sunucunun satırları. */
export const olcerSembolleri = (sabitler: Record<string, { deger: unknown } | undefined>, girdiler: OlcerGirdisi[] | null): string[] => {
  const syms = sabitMetin(sabitler, 'SYMS');
  return syms !== null ? syms.split(',').map(x => kisaAd(x.trim())) : (girdiler ?? []).map(x => x.sembol);
};

/** Son kapanan P05 turu (tekrar + statik iz): `sonuc` `originT` ve `exitT` taşır. */
export const sonKapananP05 = (turlar: readonly Tur[]): Tur | null => {
  for (let i = turlar.length - 1; i >= 0; i--) {
    const x = turlar[i];
    if (x.kalip === 'tp-sl-tur' && turBittiMi(x.durum) && x.sonuc?.ders === 'P05' && sayi(x.sonuc.originT) !== null && sayi(x.sonuc.exitT) !== null) return x;
  }
  return null;
};

export type P05Seviye = { id: string; fiyat: number; rol: P05Rol; stil: 'duz' | 'kesik' | 'noktali'; baslik: string };
/**
 * Çizgiler (iOS `SKTrainRolSunum.tpSlCizgileri` + `cizgiler`'in süren tur dalı): bırakış → yalnız BIRAK çizgisi · öteki
 * ENTRY · TP · SL, işaret fazında işaret kapanışı (amber kesik) + girince SL'nin konacağı yer (zarar noktalı). Eski sunucu
 * (`gorunurDurum` yok): dolum, o da yoksa işaret fiyatı. Yalnız sunucunun fiyatları.
 */
export const p05Cizgileri = (x: Tur | null, g: Gorunur | null): P05Seviye[] => {
  if (!x) return [];
  const flag = sayi(isaretOku(x)?.flagP);
  const seviye = (s: 'giris' | 'tp' | 'sl', f: number): P05Seviye => {
    const c = seviyeCizgisi(s, f);
    return { id: c.id, fiyat: c.fiyat, rol: c.rol as P05Rol, stil: c.stil, baslik: s === 'giris' ? t('sk.m3.piyasa.grafik.giris') : s === 'tp' ? 'TP' : 'SL' };
  };
  const isaretCizgileri = (fz: string | null, giris: number | null, tp: number | null, sl: number | null, birak: number | null, isaret: number | null, baslangic: number | null) => {
    if (fz === 'birak') return birak === null ? [] : [{ id: 'train.birak', fiyat: birak, rol: 'soluk' as const, stil: 'noktali' as const, baslik: t('sk.train.p05.birak') }];
    const c: P05Seviye[] = [];
    if (giris !== null) c.push(seviye('giris', giris));
    if (tp !== null) c.push(seviye('tp', tp));
    if (sl !== null) c.push(seviye('sl', sl));
    if (fz === 'isaret') {
      if (isaret !== null) c.push({ id: 'train.flag', fiyat: isaret, rol: 'amber', stil: 'kesik', baslik: t('sk.train.p02.kural.kapanis') });
      if (baslangic !== null) c.push({ id: 'train.baslangic', fiyat: baslangic, rol: 'zarar', stil: 'noktali', baslik: 'SL' });
    }
    return c;
  };
  if (g) return isaretCizgileri(g.faz, g.giris, g.tp, g.sl, g.iz?.decP ?? null, flag, g.baslangic);
  const d = x.dolumlar[0];
  if (d && Number.isFinite(Number(d.fiyat))) return [seviye('giris', Number(d.fiyat))];
  return flag !== null ? isaretCizgileri('isaret', null, null, null, null, flag, null) : [];
};

/** 5.3 · süren P05 turunda işaret anı (amber) ve karar anı (veri + karar fiyatı noktası) — iOS `SKTrainDikeyi.p05`. */
export const p05Dikeyleri = (g: Gorunur | null, aralikSn: number | null, renk: (r: P05Rol) => string): TrainDikeyi[] => {
  if (!g?.iz || aralikSn === null) return [];
  const d: TrainDikeyi[] = [{ id: 'p05.isaret', zamanSn: g.iz.flagT / 1000, aralikSn, renk: renk('amber') }];
  if (g.iz.decT !== null) d.push({ id: 'p05.karar', zamanSn: g.iz.decT / 1000, aralikSn, renk: renk('veri'), noktaFiyati: g.iz.decP });
  return d;
};

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P05Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

/** Sunucunun anına geri sayım (iOS `CountdownSchedule` + `SKTrainRolSunum.geriSayimRengi`: son dakika amber, öncesi metin). */
const Sayac: React.FC<{ bitisMs: number; rol?: 'satirMetni' | 'buyukDeger' }> = ({ bitisMs, rol = 'satirMetni' }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitisMs]);
  const kalan = bitisMs - simdi;
  return <SkYazi testID="p05-sayac" rol={rol} renk={renk(geriSayimRolu(kalan))} mono tekSatir>{kalanSure(kalan)}</SkYazi>;
};

export const KalipP05: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  // Yerel hâl sefer kimliğine bağlı: başka sefer (hesap) gelince düşer.
  React.useEffect(() => {
    setKararHatasi(null);
    setToast(null);
  }, [sefer.id]);

  const suren = surenTur(sefer.turlar);
  const g = suren ? gorunurOku(suren.gorunurDurum) : null;
  const isaret = suren ? isaretOku(suren) : null;
  const f = turFazi(suren, g);
  const girdiler = olcerGirdileri(sefer);
  const cd = cevrimdisi(f, girdiler !== null, g?.canli != null);
  const acik = sefer.durum === 'ACIK';
  const long = p05Long(g, isaret);
  const rozet = rozetSec(acik, f, cd, long, suren?.sembol ?? '');
  const tus = tusSec(acik, f, cd, g?.bitisMs ?? null);
  const iv = grafikAraligi(sabitMetin(ders.sabitler, 'IV'));
  const aralikSn = iv ? aralikSaniye(iv) : null;
  const atrN = sabitSayi(ders.sabitler, 'ATRN');
  const need = sabitSayi(ders.sabitler, 'NEED');

  // X56 · tur olayı tostu (P01 ile aynı kural): ilk görünüşte iz kurulur; arka plana geçince düşer.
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

  const cizgiler: TrainCizgisi[] = p05Cizgileri(suren, g).map(c => ({ id: c.id, fiyat: c.fiyat, renk: renk(c.rol), stil: c.stil, baslik: c.baslik }));
  const dikeyler = p05Dikeyleri(g, aralikSn, r => renk(r));
  const iz = g?.iz && (g.yon === 'LONG' || g.yon === 'SHORT')
    ? canliIz({
      long: g.yon === 'LONG', origin: g.iz.origin, flagP: g.iz.flagP, simdi: g.canli?.fiyat ?? null, decP: g.iz.decP, enIyiP: g.iz.enIyiP,
      isaretteAtr: g.canli?.simdiGirersen?.stopIsaretteAtr ?? null, simdiAtr: g.canli?.simdiGirersen?.stopATR ?? null,
    })
    : null;
  const karne = sefer.karne ?? sefer.araKarne ?? null;
  const cumleYok = !Array.isArray((karne as { cumle?: unknown } | null)?.cumle) || (karne as { cumle: unknown[] }).cumle.length === 0;
  const tekrar = sonKapananP05(sefer.turlar);

  const karar = async (x: Tur, secim: string) => {
    if (mesgul) return;
    setMesgul(true);
    setKararHatasi(await baglam.kararVer(x.id, { secim }));
    setMesgul(false);
  };

  return (
    <View testID="kalip-p05" style={styles.dikey12}>
      {suren ? (
        <View>
          <TrainGrafigi sembol={kisaAd(suren.sembol)} aralik={iv} cizgiler={cizgiler} dikeyler={dikeyler} />
          <View style={styles.tost} pointerEvents="box-none">
            <TrainToast icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      <SkYuzeyKarti testID="p05-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={<P05RozetGorunumu rozet={rozet} />}>
        <View style={styles.dikey12}>
          {suren && suren.durum === 'BEKLIYOR' && isaret ? (
            <IsaretPenceresi tur={suren} isaret={isaret} gorunur={g} atrN={atrN} kilitli={cd} mesgul={mesgul} long={long} karar={s => { karar(suren, s); }} />
          ) : suren ? (
            <AcikTurSatirlari tur={suren} atrN={atrN} />
          ) : (
            <>
              <View style={styles.satir}>
                <SkRozet metin={t('sk.train.durum.bekliyor')} />
                <View style={styles.esnek} />
                {sefer.siradakiTur && Number.isFinite(Date.parse(sefer.siradakiTur)) ? <Sayac bitisMs={Date.parse(sefer.siradakiTur)} /> : null}
              </View>
              <P05Olcerleri olcerler={olcerSatirlari(olcerSembolleri(ders.sabitler, girdiler), girdiler)} aralik={iv} />
            </>
          )}
          {iz ? <P05Izi iz={iz} /> : null}
          {/* 554 · rol 5: karar cevabı tuşun ÜSTÜNDE. */}
          {kararHatasi ? <SkYuzeyDurumu testID="p05-hata" metin={hataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} /> : null}
          {tus && tus.tur !== 'karar' ? <P05KilitliTus tus={tus} /> : null}
        </View>
      </SkYuzeyKarti>
      {/* Pilot P05-T030:693: sunucunun cümlesi gelene dek bekleyen karakter satırı (KARAR 141 tek bileşen). */}
      {acik && cumleYok && need !== null ? (
        <KarakterSatiri metin={tf(need === 1 ? 'sk.train.p05.karakter.bekliyorBir' : 'sk.train.p05.karakter.bekliyor', tamSayi(need))} />
      ) : null}
      {tekrar ? <P05Tekrar tur={tekrar} aralik={iv} /> : acik ? <P05TekrarBos /> : null}
    </View>
  );
};

/**
 * İşaret penceresi (iOS `isaretSatirlari`): yön · sembol · ENTRY LIMIT + geri sayım (`pencereBitisMs`) · SIGNAL CLOSE · ATR ·
 * şimdi girersen · GİR (OPEN LONG / SHORT) ve BIRAK (SKIP). Taze fiyat yoksa tuşlar yerine kilitli «OFFLINE · PAUSED».
 */
export const IsaretPenceresi: React.FC<{
  tur: Tur; isaret: HamNesne; gorunur: Gorunur | null; atrN: number | null; kilitli: boolean; mesgul: boolean; long: boolean;
  karar: (secim: string) => void;
}> = ({ tur: x, isaret: i, gorunur: g, atrN, kilitli, mesgul, long, karar }) => {
  const renk = useRenk();
  const flagP = sayi(i.flagP);
  const atr = sayi(i.atr);
  return (
    <View testID="p05-isaret" style={styles.dikey8}>
      <View style={styles.satir}>
        <YonRozeti long={long} />
        <SkYazi rol="satir" renk={renk('metin')} tekSatir style={styles.kucul}>{kisaAd(x.sembol)}</SkYazi>
        <View style={styles.esnek} />
        {g?.pencereBitisMs != null ? (
          <>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p02.kesme')}</SkYazi>
            <Sayac bitisMs={g.pencereBitisMs} rol="buyukDeger" />
          </>
        ) : null}
      </View>
      {flagP !== null ? <KarneSatiri etiket={t('sk.train.p02.kural.kapanis')} deger={fiyatMetni(flagP)} rol="metin" /> : null}
      {atr !== null && atrN !== null ? <KarneSatiri etiket={tf('sk.train.p02.kural.atr', tamSayi(atrN))} deger={fiyatMetni(atr)} rol="metin" /> : null}
      {/* Blok 534-c · şimdi girersen (sunucunun ölçüsü); taze fiyat yoksa OFFLINE. */}
      {g && (g.canli == null || g.canli.simdiGirersen != null) ? <GirisGecikmesiSatirlari simdi={g.canli?.simdiGirersen ?? null} /> : null}
      {!kilitli ? (
        <View style={styles.satir}>
          <View style={styles.esnek}>
            <SkAksiyonTusu testID="p05-gir" etiket={`${long ? '↑' : '↓'} ${t(long ? 'sk.m3.piyasa.bilet.longAc' : 'sk.m3.piyasa.bilet.shortAc')}`} renk={renk(long ? 'veri' : 'zarar')} acik={!mesgul} asgariYukseklik={44} basildi={() => karar(GIR)} />
          </View>
          <View style={styles.esnek}>
            <SkAksiyonTusu testID="p05-birak" etiket={buyukHarf(t('common.skip'), 'dil')} renk={renk('soluk')} acik={!mesgul} asgariYukseklik={44} basildi={() => karar(BIRAK)} />
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey8: { gap: 8 },
  dikey12: { gap: 12 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  kucul: { flexShrink: 1 },
  tost: { position: 'absolute', top: 12, left: 0, right: 0 },
});
