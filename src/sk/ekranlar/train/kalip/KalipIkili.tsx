/**
 * TRAIN · kalıp `ikili` (P10 «Correlation: moving together») (R-10) — iOS `SKKalipIkili.swift` eşi (02ef7a50; pilot
 * `P10-Y014-korelasyon.html` kare 1 sayaç + kare 2 çift seçici · iki çizgi · tahmin sürgüsü · kilit + kare 3 ölçüm alanı;
 * kare 4–5 karnede: `ikili/P10Parcalar › P10Karnesi`). Sefer = 1 tur = ROUND ölçülen tahmin.
 *
 * · Kilitten önce yalnız iki normalleştirilmiş çizgi (`GET /sefer/:id/onizleme?a=&b=`; ölçü yok, §4 S8). TAHMİNİ KİLİTLE →
 *   `POST /sefer/:id/tur {a, b, pencereMs, tahminAdim}` (tek kurucu `ikili/sunum › kilitGovdesi`). 409 PENCERE_ESKI → tek
 *   satır + önizleme tazelenir (sürgü korunur); 400 ret → sebep satırı (zarar). Kilitten sonra her şey `gorunurDurum`dan.
 * · İstemci hesaplamaz (KARAR 61) ve uydurmaz (KARAR 97): OFFLINE'da kilit kapalı, fiyat «—», açık taslak korunur.
 * · RİTİM (§3 ders 8 · T12): önizleme yalnız `baglam.etkin` (görünür + önde) iken; çift değişince, kilitten ve PENCERE_ESKI'den
 *   sonra, gün sınırı geçince (`pencereMs + IVMS` + 2 sn). BEKLIYOR tahmin varken `GET /sefer` ritmi oynatıcının.
 * · ARA HÂL 5 (K2): kilit gönderilince tuş kapalı ve sözü «LOCKING…» (Server kataloğu `p10.kilitleniyor`).
 * · OLAY (KARAR 143): bekliyor → ölçüldü / VOID geçişi bir kez tost + ses (isabet win · ıska loss · VOID dismiss); turu
 *   kapatan sonuçta ses oynatıcının tur sesine bırakılır. Açılışta iz kurulur, eski olay çalmaz.
 */
import React from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkYuzeyDurumu } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { OLCU } from '../../../ekran/tema';
import { fx } from '../../../fx/fx';
import { t, tf } from '../dil';
import { guncelleSozu } from '../bicim';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../servis';
import { turBittiMi } from '../tipler';
import { TrainToast, type TrainToastIcerigi } from '../parcalar/TrainToast';
import { cumleMetni } from '../karne/OgretmenCumlesi';
import type { KalipBaglami } from './kayit';
import * as S from './ikili/sunum';
import {
  P10BosListe, P10CiftSecici, P10IkiCizgi, P10OlcumAlani, P10Sayac, P10TahminSatiri, P10TahminSurgusu, pencereTarihiMetni, useRenk,
} from './ikili/P10Parcalar';

type Sabitler = KalipBaglami['ders']['sabitler'];
const sabitMetin = (s: Sabitler, k: string): string | null => {
  const v = s[k]?.deger;
  return typeof v === 'string' && v !== '' ? v : null;
};
const sabitSayi = (s: Sabitler, k: string): number | null => {
  const v = s[k]?.deger;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};
const sabitTam = (s: Sabitler, k: string): number | null => {
  const v = sabitSayi(s, k);
  return v !== null && Number.isInteger(v) ? v : null;
};

/** Dersin kurulumu (iOS `body`): STEP · NMAX · IVMS ve iki coin listesi yoksa iskelet. */
export type IkiliKurulumu = {
  birinciler: string[]; ikinciler: string[]; pencereler: number[]; step: number; nmax: number; ivms: number;
  denemeTavani: number | null; round: number | null;
};
export const ikiliKurulumu = (s: Sabitler): IkiliKurulumu | null => {
  const step = sabitSayi(s, 'STEP');
  const nmax = sabitTam(s, 'NMAX');
  const ivms = sabitSayi(s, 'IVMS');
  const birinciler = S.liste(sabitMetin(s, 'A_SYMS'));
  const ikinciler = S.liste(sabitMetin(s, 'B_SYMS'));
  if (step === null || nmax === null || ivms === null || birinciler.length === 0 || ikinciler.length === 0) return null;
  return {
    birinciler, ikinciler, pencereler: S.pencereler(sabitMetin(s, 'PENCERELER')), step, nmax, ivms,
    denemeTavani: sabitTam(s, 'DENEME_TAVANI'), round: sabitTam(s, 'ROUND'),
  };
};

/** Önizlemenin sunucu satırı (iOS `SunucuHatasi.metin`: katalogdan, servisin satırlarıyla tek kaynak). */
export const sunucuSatiri = (s: S.SunucuHatasi): string => hataMetni({ tur: s });

/** Gün sınırında pencere döner: bir sonraki sınırdan 2 sn sonra bir kez yeniden sorulur (en az 5 sn). */
export const tazelemeMs = (pencereMs: number, ivms: number, simdiMs: number): number => Math.max(5, (pencereMs + ivms - simdiMs) / 1_000 + 2) * 1_000;

/** Olay sesinin TEK noktası (iOS `olaylariSoyle`: win successPop · loss warning · dismiss light). */
export const cal = (s: S.Ses): void => {
  if (s === 'kazanc') fx.eylem('win', 'success');
  else if (s === 'kayip') fx.eylem('loss', 'uyari');
  else fx.sistem('dismiss', 'light');
};

export const KalipIkili: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const k = ikiliKurulumu(baglam.ders.sabitler);
  // Kayda döngüsel içe aktarım yok (tpSlTur emsali): iskelet satırı burada.
  return k ? <Ikili baglam={baglam} k={k} /> : <SkYuzeyDurumu testID="train-kalip-iskelet" metin={guncelleSozu()} />;
};

const Ikili: React.FC<{ baglam: KalipBaglami; k: IkiliKurulumu }> = ({ baglam, k }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [a, setA] = React.useState<string | null>(null);
  const [b, setB] = React.useState<string | null>(null);
  const [adim, setAdim] = React.useState<number | null>(null);
  const [dokunuldu, setDokunuldu] = React.useState(false);
  const [oniz, setOniz] = React.useState<S.OnizlemeHali>(S.BOS_ONIZLEME);
  const [fiyatlar, setFiyatlar] = React.useState<Record<string, number>>({});
  const [tik, setTik] = React.useState(0);
  const [mesgul, setMesgul] = React.useState(false);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  const oncekiIz = React.useRef<Record<string, S.Durum> | null>(null);

  // Başka sefer: seçim, önizleme ve satırlar düşer.
  React.useEffect(() => {
    setA(null); setB(null); setAdim(null); setDokunuldu(false); setOniz(S.BOS_ONIZLEME); setMesgul(false); setKararHatasi(null); setToast(null);
    oncekiIz.current = null;
  }, [sefer.id]);

  const g = baglam.tur ? S.gorunurDurumu(baglam.tur.gorunurDurum) : null;
  const ts = g?.tahminler ?? [];
  const seferAcik = sefer.durum === 'ACIK';
  const cevrimdisi = oniz.okunamadi || oniz.veri?.neden === 'OFFLINE';
  const sebep = S.sebep({ a, b, onizleme: oniz.veri, okunamadi: oniz.okunamadi, bekleyenVar: ts.some(x => x.st === 'bekliyor'), dokunuldu });

  // Önizleme ritmi: sefer açık + ekranda + önde + iki ayrı coin; çift değişince ve kilitten sonra baştan (`tik`).
  const onizlemeSor = React.useRef(baglam.onizleme);
  onizlemeSor.current = baglam.onizleme;
  const etkin = seferAcik && baglam.etkin && a !== null && b !== null && a !== b;
  React.useEffect(() => {
    if (!etkin || a === null || b === null) return;
    return onizlemeRitmi<S.Onizleme>({
      sor: () => onizlemeSor.current(v => S.onizlemeDurumu(v), S.onizlemeSorgusu(a, b)),
      yaz: s => {
        setOniz(o => S.onizlemeHali(o, s));
        const o = s.veri;
        if (o) {
          setFiyatlar(f => ({
            ...f,
            ...(o.canli.a ? { [o.a]: o.canli.a.fiyat } : {}),
            ...(o.canli.b ? { [o.b]: o.canli.b.fiyat } : {}),
          }));
        }
      },
      bekle: o => tazelemeMs(o.pencereMs, k.ivms, Date.now()),
    });
  }, [etkin, sefer.id, a, b, tik, k.ivms]);

  // Arka plana geçiş = yeniden açılış: önceki iz ve tost düşer (dönüşteki ilk okuma yalnız izi kurar).
  React.useEffect(() => {
    const s = AppState.addEventListener('change', d => { if (d !== 'active') { oncekiIz.current = null; setToast(null); } });
    return () => s.remove();
  }, []);

  // Olay (KARAR 143): bekliyor → ölçüldü / VOID bir kez; açılışta iz kurulur, eski olay çalmaz.
  const izAnahtari = JSON.stringify(S.iz(ts));
  React.useEffect(() => {
    const yeni = g ? S.iz(ts) : null;
    const son = baglam.etkin ? S.sonOlay(S.yeniSonuclar(oncekiIz.current, ts)) : null;
    oncekiIz.current = yeni;
    if (!son) return;
    const m = son.olay ? cumleMetni(son.olay, ders.sonucCumleleri ?? {}) : null;
    if (m) setToast({ id: S.tostKimligi(son), metin: m });
    // Turu kapatan sonuçta ses oynatıcının tur sesine bırakılır (çift ses yok, P04 kuralı).
    if (baglam.tur && turBittiMi(baglam.tur.durum)) return;
    cal(S.ses(son));
  }, [izAnahtari]); // eslint-disable-line react-hooks/exhaustive-deps -- yalnız sunucunun izi değişince

  const cifteGec = (yA: string | null, yB: string | null) => {
    if (yA === a && yB === b) return;
    setA(yA);
    setB(yB);
    setKararHatasi(null);
  };

  const kilitle = async () => {
    const govde = S.kilitGovdesi({ a, b, onizleme: oniz.veri, adim, sebep });
    if (mesgul || !govde) return;
    setMesgul(true);
    let h: TrainHatasi | null = null;
    try {
      const c = await baglam.turAc(govde);
      h = c ? dersle(c, ders) : null;
      setKararHatasi(h);
    } finally {
      setMesgul(false);
      // Kabul edildiyse yeni tahmin yeni dokunuş ister; PENCERE_ESKI'de sürgü korunur (yeni pencereyle yeniden kilit).
      if (h === null) setDokunuldu(false);
      // S-P10-2 Z1: 409 CAMPAIGN_CLOSED → sefer bitmiştir, oynatıcı `GET /sefer` ile tazeler.
      if (h?.tur === 'seferKapali') baglam.yenidenSor();
      setTik(x => x + 1);
    }
  };

  const simdiMs = Date.now();
  // Sefer AÇIK, tur yok (ilk kilitten önce) → sıfır dürüst sayıdır (pilot 0/5); sefer yoksa «—».
  const sayac = g?.sayac ?? (seferAcik && baglam.tur === null ? { olculen: 0, boyu: k.round ?? 0, isabet: 0, sonCift: null, sonOlcum: null } : null);
  const o = oniz.veri;
  const seri = o && o.a === a && o.b === b ? o.seri : null;
  const kilitAcik = sebep === null && oniz.sunucu === null && !mesgul;

  return (
    <View testID="kalip-p10" style={styles.dikey12}>
      <P10Sayac sayac={sayac} />
      {seferAcik ? (
        <>
          <P10CiftSecici
            birinciler={k.birinciler} ikinciler={k.ikinciler} a={a} b={b} fiyatlar={fiyatlar} acik={!mesgul}
            secA={c => cifteGec(c, b)} secB={c => cifteGec(a, c)}
          />
          <View testID="p10-grafik" style={styles.dikey6}>
            <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p10.grafik', S.tamMetni(k.nmax))}</SkYazi>
            {o && seri ? (
              <>
                <P10IkiCizgi seri={seri} dikeyler={S.dikeyler(seri.t, k.pencereler)} baslikA={o.a} baslikB={o.b} cevrimdisi={cevrimdisi} />
                <SkYazi testID="p10-pencere-tarihi" rol="etiket" renk={renk('soluk')} tekSatir>{pencereTarihiMetni(o.pencereMs, k.nmax, k.ivms)}</SkYazi>
                <SkYazi testID="p10-acildi" rol="etiket" renk={renk('soluk')} tekSatir>{tf('sk.train.p10.acildi', S.cift(o.a, o.b), S.saat(o.okunduMs))}</SkYazi>
              </>
            ) : (
              // Ara hâl 1 · 2 · OFFLINE: grafik yok, dürüst satır (uydurma çizgi yok).
              <View style={styles.grafikYok}>
                <SkYazi testID="p10-grafik-satiri" rol="satirMetni" renk={renk(cevrimdisi && a !== null && b !== null ? 'amber' : 'soluk')} style={styles.ortala}>
                  {a === null || b === null ? t('sk.train.p10.ciftSec') : cevrimdisi ? t('sk.train.p10.offline') : t('sk.train.p10.yukleniyor')}
                </SkYazi>
              </View>
            )}
            <View pointerEvents="none" style={styles.tostKap}>
              <TrainToast testID="p10-toast" icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
            </View>
          </View>
          <View testID="p10-kilit" style={[styles.kart, { backgroundColor: renk('kart') }]}>
            <P10TahminSurgusu adim={dokunuldu ? adim : null} step={k.step} acik={!mesgul && !cevrimdisi}
              degisti={x => { setAdim(x); setDokunuldu(true); }} />
            {oniz.sunucu !== null ? (
              <SkYazi testID="p10-sunucu" rol="satirMetni" renk={renk('amber')}>{sunucuSatiri(oniz.sunucu)}</SkYazi>
            ) : sebep !== null && S.sebepMetni(sebep) !== null ? (
              <SkYazi testID="p10-sebep" rol="satirMetni" renk={renk(S.sebepRolu(sebep))}>{S.sebepMetni(sebep)}</SkYazi>
            ) : null}
            {/* 554 · rol 5: karar cevabı tuşun ÜSTÜNDE. */}
            {kararHatasi ? (
              <SkYuzeyDurumu testID="p10-hata" metin={hataMetni(kararHatasi)} renk={renk(kararReddiMi(kararHatasi) ? 'zarar' : 'soluk')} />
            ) : null}
            <SkAksiyonTusu
              testID="p10-kilitle" bicim="birincil" acik={kilitAcik}
              etiket={t(mesgul ? 'sk.train.p10.kilitleniyor' : 'sk.train.p10.kilitle')}
              basildi={() => { kilitle().catch(() => undefined); }}
            />
          </View>
        </>
      ) : null}
      <P10OlcumAlani tahmin={S.odak(ts)} pencereler={k.pencereler} nmax={k.nmax} ivms={k.ivms} simdiMs={simdiMs} />
      <View testID="p10-defter">
        <SkYazi rol="kartBasligi" renk={renk('metin')} tekSatir>{t('sk.train.p10.defter.baslik')}</SkYazi>
        {ts.length === 0 ? (
          // Kapı ÇİFT SEÇ: sefer açıkken birinci listenin ilk coinini seçili getirir (ikinci coin yine oyuncunun).
          <P10BosListe kapi={seferAcik && a === null ? () => cifteGec(k.birinciler[0] ?? null, b) : null} />
        ) : (
          [...ts].sort((x, y) => y.n - x.n).map(x => <P10TahminSatiri key={x.id} tahmin={x} denemeTavani={k.denemeTavani} simdiMs={simdiMs} />)
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey6: { gap: 6 },
  dikey12: { gap: 12 },
  kart: { gap: 8, padding: 12, borderRadius: OLCU.cipKosesi },
  grafikYok: { minHeight: 120, justifyContent: 'center' },
  ortala: { textAlign: 'center' },
  tostKap: { position: 'absolute', top: 12, left: 0, right: 0 },
});
