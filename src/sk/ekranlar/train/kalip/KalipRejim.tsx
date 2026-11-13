/**
 * TRAIN · kalıp `rejim` (P09 «Trend or Range») (R-8) — iOS `SKKalipRejim.swift` eşi (02ef7a50).
 *
 * Pilot `P09-T012-trend-yatay.html` kare 1 sayaç + kare 2 (canlı tur) + kare 3 (okuman ve pencere); kare 4–5 karnede
 * (`rejim/P09Parcalar › P09Karnesi`). Sefer = 1 tur = MAXO okuma. Kilitten önce kutu SUNUCUNUN önizlemesinden
 * (`GET /sefer/:id/onizleme`: son 16 kapanmış 15m mumun kenarları · ATR · bar zamanları · kilit kapısı); TREND / RANGE →
 * `POST /sefer/:id/tur {rejim, kutuSonMumMs}` (görülen kutu = kilitlenen kutu, S7). 409 BOX_CHANGED (KAPANIS · OTURUYOR) →
 * tek satır + önizleme tazelenir; 400 ret (MAXO · SPACE · HAZIR_DEGIL · TUR_DOLU) → sebep satırı. Kilitten sonra her şey
 * `gorunurDurum`dan: kutu, ATR, eşikler, ölçüler, `k`/`pencereMum`, konum, sonuç, olay. İstemci hesaplamaz (KARAR 61) ve
 * uydurmaz (KARAR 97): OFFLINE'da kilit kapalı, fiyat «—».
 *
 * RİTİM (§3 ders 6 · T12): önizleme yalnız `baglam.etkin` (ekranda + önde) iken — açılışta, her `sonrakiKapanisMs`de bir
 * kez, kilitten ve BOX_CHANGED'den sonra (`servis.onizlemeRitmi`). `GET /sefer` ritmi oynatıcının. Geri sayımlar yalnız
 * gösterim, istek atmaz. OLAY (KARAR 143): süren → sonuç geçişi tost (sunucunun `olay` cümlesi) + katalog sesi; açılışta
 * eski olay çalmaz, arka plana geçiş izi düşürür, turu kapatan sonuçta ses oynatıcının tur sesine bırakılır.
 *
 * Bilinçli farklar (ortak RN dosyaları, liste dışı): üst canlı rozeti (`SKKalipCanliDurumu`) RN oynatıcısında yok ·
 * `servis.hataSinifla` 5xx'i `ulasilamadi` sayar → önizlemenin 5xx'i RN'de OFFLINE satırıdır (iOS «sunucu hatası») ·
 * taslak kutunun bant İÇİ «LAST 4H» etiketi (web X176) `grafik/sayfa.ts` ister — yalnız ekran dışı kenar etiketi çizilir.
 */
import React from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { OLCU } from '../../../ekran/tema';
import { fx } from '../../../fx/fx';
import { t } from '../dil';
import { guncelleSozu } from '../bicim';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../servis';
import { turBittiMi } from '../tipler';
import { TrainGrafigi } from '../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../grafik/sunum';
import type { TrainBandi, TrainCizgisi } from '../grafik/kopru';
import { SkSegmentSecici } from '../parcalar/SkSegmentSecici';
import { TrainToast, type TrainToastIcerigi } from '../parcalar/TrainToast';
import { cumleMetni } from '../karne/OgretmenCumlesi';
import { kisaAd } from '../defter/sunum';
import type { KalipBaglami } from './kayit';
import * as S from './rejim/sunum';
import { P09BosListe, P09KuralAnahtari, P09OkumaAyrintisi, P09OkumaSatiri, P09Sayac, useRenk } from './rejim/P09Parcalar';

const sabitMetin = (d: { sabitler: Record<string, { deger: unknown } | undefined> }, k: string): string | null => {
  const v = d.sabitler[k]?.deger;
  return typeof v === 'string' && v !== '' ? v : null;
};

/** Önizleme isteğinin sonucu: veri · OFFLINE (ulaşılamadı) · sunucu cevap verdi ama okunamadı (429 · 4xx). */
export type OnizlemeHali = { veri: S.Onizleme | null; okunamadi: boolean; sunucu: S.SunucuHatasi | null };
export const BOS_ONIZLEME: OnizlemeHali = { veri: null, okunamadi: false, sunucu: null };
/** iOS `onizlemeDongusu` hata dalı: kalıcı hata (modül · hesap · kayıt · sefer) durumu değiştirmez; 429/4xx sunucu satırı; gerisi OFFLINE. */
export const onizlemeHali = (onceki: OnizlemeHali, s: { veri?: S.Onizleme; hata?: TrainHatasi }): OnizlemeHali => {
  if (s.veri) return { veri: s.veri, okunamadi: false, sunucu: null };
  const h = s.hata;
  if (!h || h.tur === 'modulKapali' || h.tur === 'hesapGerekli' || h.tur === 'bulunamadi' || h.tur === 'seferKapali') return onceki;
  if (h.tur === 'sinirli') return { veri: null, okunamadi: false, sunucu: 'sinirli' };
  if (h.tur === 'istekReddi') return { veri: null, okunamadi: false, sunucu: 'istekReddi' };
  return { veri: null, okunamadi: true, sunucu: null };
};
/** Önizlemenin sunucu satırı (iOS `SunucuHatasi.metin`: katalogdan, servisin satırlarıyla tek kaynak). */
export const sunucuSatiri = (s: S.SunucuHatasi): string =>
  hataMetni(s === 'sinirli' ? { tur: 'sinirli' } : s === 'istekReddi' ? { tur: 'istekReddi' } : { tur: 'ulasilamadi' });

/** Kilit cevabının satırı: SPACE çoğul cümlesi `details.kalanMum`la (iOS `SKTrainHatasi.metin`); öteki servisin satırı. */
export const p09HataMetni = (h: TrainHatasi): string =>
  h.tur === 'rejimReddi' && h.neden === 'SPACE' && h.kalanMum !== undefined
    ? S.sebepMetni({ tur: 'kapi', neden: 'SPACE', kalanMum: h.kalanMum, sonrakiKilitMs: null }) ?? hataMetni(h)
    : hataMetni(h);

/** Grafik katmanları: bantlar (taslak .09 «LAST 4H» · kilitli .16, veri rolü) + odak süren okumanın TREND eşikleri (kesik, soluk). */
export const p09Katmanlari = (o: {
  onizleme: S.Onizleme | null; okumalar: readonly S.Okuma[]; aralik: string; cevrimdisi: boolean; renk: (r: 'veri' | 'soluk') => string;
}): { bantlar: TrainBandi[]; cizgiler: TrainCizgisi[] } => {
  const bantlar = S.bantlar(o.onizleme, o.okumalar, o.aralik, o.cevrimdisi).map((b): TrainBandi => ({
    id: b.id, ust: b.ust, alt: b.alt, renk: o.renk('veri'), dolguOpakligi: S.bantOpakligi(b),
    etiket: b.taslak ? t('sk.train.p09.kutuEtiketi') : null, baslangicSn: b.baslangicSn,
  }));
  const z = S.odak(o.okumalar);
  const cizgiler: TrainCizgisi[] = z && S.suruyor(z) ? [
    { id: 'train.p09.trendUst', fiyat: z.trendUst, renk: o.renk('soluk'), stil: 'kesik', baslik: t('sk.train.p09.trendUst') },
    { id: 'train.p09.trendAlt', fiyat: z.trendAlt, renk: o.renk('soluk'), stil: 'kesik', baslik: t('sk.train.p09.trendAlt') },
  ] : [];
  return { bantlar, cizgiler };
};

/** Olay sesinin TEK noktası (katalog; iOS `olaylariSoyle`: win successPop · loss warning · dismiss light). */
export const cal = (s: S.Ses): void => {
  if (s === 'kazanc') fx.eylem('win', 'success');
  else if (s === 'kayip') fx.eylem('loss', 'uyari');
  else fx.sistem('dismiss', 'light');
};

export const KalipRejim: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) =>
  sabitMetin(baglam.ders, 'SYM') ? <P09Govdesi baglam={baglam} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;

const P09Govdesi: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const sembol = sabitMetin(ders, 'SYM')!;
  const maxo = S.maxoOku(ders.sabitler);
  const g = baglam.tur ? S.gorunurDurumu(baglam.tur.gorunurDurum) : null;
  const zs = g?.okumalar ?? [];
  const seferAcik = sefer.durum === 'ACIK';
  const [aralik, setAralik] = React.useState<S.Aralik>('15m');
  const [oniz, setOniz] = React.useState<OnizlemeHali>(BOS_ONIZLEME);
  const [tik, setTik] = React.useState(0);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  const oncekiIz = React.useRef<Record<string, S.Durum> | null>(null);
  const cevrimdisi = oniz.okunamadi || oniz.veri?.neden === 'OFFLINE';

  // Sefer değişince yerel durum düşer.
  React.useEffect(() => {
    setOniz(BOS_ONIZLEME);
    setMesgul(false);
    setKararHatasi(null);
    setToast(null);
    oncekiIz.current = null;
  }, [sefer.id]);

  // Önizleme ritmi: yalnız sefer açık + ekranda + önde; kilitten ve BOX_CHANGED'den sonra baştan (`tik`).
  const onizlemeSor = React.useRef(baglam.onizleme);
  onizlemeSor.current = baglam.onizleme;
  const etkin = seferAcik && baglam.etkin;
  React.useEffect(() => {
    if (!etkin) return;
    return onizlemeRitmi<S.Onizleme>({
      sor: () => onizlemeSor.current(v => S.onizlemeDurumu(v)),
      yaz: s => setOniz(o => onizlemeHali(o, s)),
      bekle: o => S.tazelemeBeklemesi(o.sonrakiKapanisMs, Date.now(), 0) * 1000,
    });
  }, [etkin, sefer.id, tik]);

  // Arka plana geçiş = yeniden açılış: önceki iz ve tost düşer (dönüşteki ilk okuma yalnız izi kurar).
  React.useEffect(() => {
    const a = AppState.addEventListener('change', s => { if (s !== 'active') { oncekiIz.current = null; setToast(null); } });
    return () => a.remove();
  }, []);

  // Olay (KARAR 143): süren → sonuç geçişi bir kez; açılışta iz kurulur, eski olay çalmaz.
  const izAnahtari = JSON.stringify(S.iz(zs));
  React.useEffect(() => {
    const yeni = S.iz(zs);
    const son = baglam.etkin ? S.sonOlay(S.yeniSonuclar(oncekiIz.current, zs)) : null;
    oncekiIz.current = yeni;
    if (!son) return;
    const m = son.olay ? cumleMetni(son.olay, ders.sonucCumleleri ?? {}) : null;
    if (m) setToast({ id: `${son.id}·${son.st}`, metin: m });
    // Turu kapatan sonuçta ses oynatıcının tur sesine bırakılır (çift ses yok, P04 kuralı).
    if (baglam.tur && turBittiMi(baglam.tur.durum)) return;
    cal(S.ses(son));
  }, [izAnahtari]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız sunucunun izi değişince

  const kilitle = async (r: S.Karar) => {
    const govde = S.kilitGovdesi(r, oniz.veri);
    if (mesgul || !govde) return;
    setMesgul(true);
    try {
      const h = await baglam.turAc(govde);
      setKararHatasi(h ? dersle(h, ders) : null);
    } finally {
      setMesgul(false);
      // Kilitten ve BOX_CHANGED'den sonra kapı/kutu yeniden okunur (SPACE · MAXO · yeni kutu).
      setTik(x => x + 1);
    }
  };

  const katman = p09Katmanlari({ onizleme: oniz.veri, okumalar: zs, aralik, cevrimdisi, renk: r => renk(r) });
  const odak = S.odak(zs);
  // d1 Z5: sefer AÇIK ama tur yok (ilk kilitten önce) → sıfır okuma dürüst sayıdır (pilot 0/3); sefer yoksa «—».
  const sayac = g?.sayac ?? (seferAcik && baglam.tur === null ? { acik: 0, puanlanan: 0, dogru: 0 } : null);

  return (
    <View testID="kalip-p09" style={styles.dikey12}>
      <P09Sayac sayac={sayac} maxo={maxo} />
      <SkSegmentSecici
        testID="p09-aralik"
        ogeler={[{ deger: '15m' as const, ad: t('sk.train.p09.segment.15m') }, { deger: '1h' as const, ad: t('sk.train.p09.segment.1h') }]}
        secili={aralik}
        sec={setAralik}
      />
      <View>
        {/* iOS `SKTerminalBeslemeSaati.temizle(SYM)`: ham «BTCUSDT» Server `/market/klines` enum'unda 400 (555 ölçümü). */}
        <TrainGrafigi sembol={kisaAd(sembol)} aralik={grafikAraligi(aralik)} cizgiler={katman.cizgiler} bantlar={katman.bantlar} />
        <View pointerEvents="none" style={styles.tostKap}>
          <TrainToast testID="p09-toast" icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
        </View>
      </View>
      {seferAcik ? (
        <KilitPaneli
          g={g}
          oniz={oniz}
          cevrimdisi={cevrimdisi}
          maxo={maxo}
          mesgul={mesgul}
          kararHatasi={kararHatasi}
          kilitle={r => { kilitle(r).catch(() => undefined); }}
        />
      ) : null}
      <View testID="p09-liste">
        <SkYazi rol="kartBasligi" renk={renk('metin')} tekSatir>{t('sk.train.p09.okumalarin')}</SkYazi>
        {zs.length === 0 ? <P09BosListe /> : S.liste(zs).map(z => (
          <P09OkumaSatiri key={z.id} okuma={z} kayitBekleniyor={g?.bekliyor === 'KAYIT_BEKLENIYOR'} />
        ))}
      </View>
      {odak ? <P09OkumaAyrintisi okuma={odak} bekliyor={g?.bekliyor ?? null} /> : (
        <SkYazi testID="p09-ipucu" rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p09.ipucu')}</SkYazi>
      )}
      <SkYazi rol="satirMetni" renk={renk('soluk')}>{t('sk.train.p09.kuralOzet')}</SkYazi>
    </View>
  );
};

/** Kare 2 · kilit paneli: KAYIT BEKLENİYOR · BOX + yuva · LAST 4H + ATR · sebep / sunucu / OFFLINE korunur · kural · karar satırı · iki tuş. */
const KilitPaneli: React.FC<{
  g: S.Gorunur | null; oniz: OnizlemeHali; cevrimdisi: boolean; maxo: number | null; mesgul: boolean; kararHatasi: TrainHatasi | null;
  kilitle: (r: S.Karar) => void;
}> = ({ g, oniz, cevrimdisi, maxo, mesgul, kararHatasi, kilitle }) => {
  const renk = useRenk();
  const o = oniz.veri;
  const sebep = oniz.sunucu === null ? S.sebep(o, oniz.okunamadi) : { tur: 'bekliyor' as const };
  const yuva = S.yuvaMetni(g?.sayac.serbest ?? null, maxo);
  const korunur = sebep?.tur === 'kapi' && sebep.neden === 'OFFLINE' && (g?.okumalar.some(S.suruyor) ?? false);
  const acik = sebep === null && !mesgul && !cevrimdisi;
  return (
    <View testID="p09-kilit" style={[styles.kart, { backgroundColor: renk('kart') }]}>
      {g?.bekliyor === 'KAYIT_BEKLENIYOR' ? (
        <SkYuzeyDurumu testID="p09-kayit-bekleniyor" metin={t('sk.train.p09.kayitBekleniyor')} renk={renk('amber')} />
      ) : null}
      <View style={styles.satir8}>
        <SkYazi rol="rozet" renk={renk('veri')} tekSatir>{t('sk.train.p09.kutu')}</SkYazi>
        <SkYazi testID="p09-kutu" rol="satirMetni" renk={renk('metin')} mono tekSatir>{o?.kutu ? S.kutuMetni(o.kutu.ust, o.kutu.alt) : S.BOS}</SkYazi>
        <View style={styles.esnek} />
        {yuva !== null ? <SkYazi testID="p09-yuva" rol="etiket" renk={renk('soluk')} tekSatir>{yuva}</SkYazi> : null}
      </View>
      <View style={styles.satir8}>
        <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.p09.kutuEtiketi')}</SkYazi>
        <View style={styles.esnek} />
        <SkYazi testID="p09-atr" rol="etiket" renk={renk('soluk')} mono tekSatir>{`ATR ${o?.atr === null || o?.atr === undefined ? S.BOS : S.fiyatMetni(o.atr)}`}</SkYazi>
      </View>
      {oniz.sunucu !== null ? (
        <SkYazi testID="p09-sunucu" rol="satirMetni" renk={renk('amber')}>{sunucuSatiri(oniz.sunucu)}</SkYazi>
      ) : korunur ? (
        // d1 Z9: kilitli okuma varken OFFLINE — okuma puanını korur (katalogun kendi satırı).
        <SkYazi testID="p09-offline-korunur" rol="satirMetni" renk={renk('amber')}>{t('sk.train.p09.kilit.offlineKorunur')}</SkYazi>
      ) : <SebepSatiri sebep={sebep} />}
      <P09KuralAnahtari />
      {/* 554 · rol 5: karar cevabı tuşların ÜSTÜNDE. */}
      {kararHatasi ? (
        <SkYuzeyDurumu testID="p09-hata" metin={p09HataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} />
      ) : null}
      <View style={styles.satir8}>
        {S.KARARLAR.map(r => (
          <View key={r} style={styles.esnek}>
            <SkAksiyonTusu
              testID={`p09-${r}`}
              bicim="birincil"
              etiket={mesgul ? t('sk.train.p09.kilitleniyor') : S.kararMetni(r)}
              acik={acik}
              basildi={() => kilitle(r)}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

/** Ara hâl 2: kilit kapalı + sebep (SPACE'te sunucunun `sonrakiKilitMs`ine geri sayım); kapı açıksa soru satırı. */
const SebepSatiri: React.FC<{ sebep: S.Sebep | null }> = ({ sebep }) => {
  const renk = useRenk();
  const hedef = S.spaceHedefi(sebep);
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    if (hedef === null) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [hedef]);
  if (sebep === null) return <SkYazi testID="p09-soru" rol="satirMetni" renk={renk('metin')}>{t('sk.train.p09.soru')}</SkYazi>;
  const m = S.sebepMetni(sebep);
  return (
    <>
      {m !== null ? <SkYazi testID="p09-sebep" rol="satirMetni" renk={renk('amber')}>{m}</SkYazi> : null}
      {hedef !== null ? <SkYazi testID="p09-geri-sayim" rol="buyukDeger" renk={renk('amber')} mono tekSatir>{S.kalanMetni(hedef, simdi)}</SkYazi> : null}
    </>
  );
};

const styles = StyleSheet.create({
  dikey12: { gap: 12 },
  satir8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  kart: { gap: 8, padding: 12, borderRadius: OLCU.cipKosesi },
  tostKap: { position: 'absolute', top: 12, left: 0, right: 0 },
});
