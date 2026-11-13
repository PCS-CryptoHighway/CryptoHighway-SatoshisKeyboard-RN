/**
 * TRAIN · kalıp `tp-sl-tur` P12 kipi (R-12) — iOS `SKKalipTpSlTur` P12 bölümü (I-P12a; pilot P12-T067 «Loss mirror»).
 *
 * Kip YALNIZ sabitlerden (`SL_ATR` ∧ `TP_KAT` ∧ `ELLE_KAPANIS` = 1, öteki kiplerin ayırt edici adları yok; `kip.ts`). Oyuncu
 * turu SEÇİMSİZ açar (`{}`; stop 1 ATR, TP 2R sunucuda). Tur içinde tek karar: ŞİMDİ KAPAT (`POST /tur/:id/karar
 * {islem:'kapat'}`; sunucu kendi saatiyle `kapatIstegiMs` yazar, ondan sonraki ilk canlı işlemde doldurur) ya da TUT (istek
 * yok; aynı görünüm, aynı kilit — pilot D5-b). 409 ROUND_CLOSED yenileme sinyalidir (satır yok), 409 MARKET_OFFLINE OFFLINE.
 *  · Tur öncesi önizleme `GET /sefer/:id/onizleme` (boş sorgu) 5 sn'de bir, yalnız ekranda + öndeyken ve süren tur yokken;
 *    429 son cevabı tutar; kalıcı hata durur; öteki hata cevabı düşürür (bayat çizgi yok).
 *  · Grafik çizgileri yalnız sunucunun fiyatları: tur öncesi önizlemenin canlı fiyatı + planın TP/SL'si; süren tur `gorunurDurum`.
 *  · Ayna ve tur defteri burada ÇİZİLMEZ (tek evleri karne: `P12Karnesi`).
 * SES: ŞİMDİ KAPAT ve TUT basışta aynı `action` · `light` (iOS `basisSesi`); tur aç / kapandı sesleri oynatıcıda.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkAksiyonTusu, SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { dersBilgiKimligi } from '../../bicim';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../../servis';
import { gorunurOku, onizlemeEtiketle } from '../../tipler/tp-sl-tur';
import type { P12OnizlemeDto, TpSlGorunurDurum } from '../../sozlesme/sunucu';
import type { Tur } from '../../tipler';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi } from '../../grafik/sunum';
import { kisaAd } from '../../defter/sunum';
import { TrainToast, type TrainToastIcerigi } from '../../parcalar/TrainToast';
import { useTerminalBesleme } from '../../../../terminal/SkPazarListesi';
import type { KalipBaglami } from '../kayit';
import {
  P01TurIzi, basilirMi, grafikCizgisi, olayIzleri, olayMetni, onizlemeHali, seviyeCizgisi, tazeOlay, tostKimligi, tus, turIzi, tusMetni,
  type OlayIzi, type P01Rol, type SeviyeCizgisi, type Tus,
} from './P01Parcalar';
import { p01Beklemesi, surenTur } from './P01';
import { fiyatMetni, tamSayi } from './ortak';
import {
  P12AcikBileti, P12DurumSatiri, P12KapananBileti, P12KararCifti, P12OnizlemeSatirlari, P12SonTurKarti, acikBilet, acikHal,
  ciftAcik, elleT1, kapananBilet, kararCevabi, onizlemeNotu, onizlemeSatirlari, p12CevapHali, sonBiten, sonTur, sonTurSatiri,
  type AcikHal,
} from './P12Parcalar';

/** Grafik çizgileri (iOS `cizgiler`, P12 dalı): süren tur → `gorunurDurum` (yoksa dolum fiyatı); tur öncesi önizleme. */
export const p12Cizgileri = (o: { surenVar: boolean; gorunur: TpSlGorunurDurum | null; dolumFiyati: number | null; onizleme: P12OnizlemeDto | null }): SeviyeCizgisi[] => {
  const c: SeviyeCizgisi[] = [];
  if (o.surenVar) {
    const g = o.gorunur;
    if (g) {
      if (g.faz === 'birak') return c;
      if (g.giris !== null) c.push(seviyeCizgisi('giris', g.giris));
      if (g.tp !== null) c.push(seviyeCizgisi('tp', g.tp));
      if (g.sl !== null) c.push(seviyeCizgisi('sl', g.sl));
    } else if (o.dolumFiyati !== null) c.push(seviyeCizgisi('giris', o.dolumFiyati));
    return c;
  }
  const p = o.onizleme;
  if (!p) return c;
  if (p.canli) c.push(seviyeCizgisi('giris', p.canli.fiyat));
  if (p.plan) {
    c.push(seviyeCizgisi('tp', p.plan.tp));
    c.push(seviyeCizgisi('sl', p.plan.sl));
  }
  return c;
};

/** P12 tuşunun sözü: P01 tablosu aynen; ilk cevap beklenirken «LOADING» (iOS `bekleniyorMetni`, ara hâl 2). */
export const p12TusMetni = (t0: Tus, simdiMs = Date.now()): string => (t0.tur === 'baglaniyor' ? t('sk.train.p12.yukleniyor') : tusMetni(t0, simdiMs));

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P01Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

const P12Tusu: React.FC<{ tus: Tus; mesgul: boolean; bas: () => void }> = ({ tus: t0, mesgul, bas }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  const sayar = t0.tur === 'acik' && t0.girisMs !== null;
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  return <SkAksiyonTusu testID="p12-tus" etiket={p12TusMetni(t0, simdi)} renk={renk('veri')} asgariYukseklik={44} acik={basilirMi(t0) && !mesgul} basildi={bas} />;
};

/** Açık turun hâli (iOS `p12AcikHalOkuyucu`): sunucunun canlısı varsa doğrudan; yoksa istemcinin beslemesi ayırır. */
const AcikTur: React.FC<{ tur: Tur; g: TpSlGorunurDurum | null; offlineCevap: boolean; children: (hal: AcikHal, simdiMs: number) => React.ReactNode }> = ({ tur: x, g, offlineCevap, children }) => {
  const besleme = useTerminalBesleme(kisaAd(x.sembol));
  const canliVar = g?.canli != null;
  const hal = acikHal({ kapatIstegiMs: g?.kapatIstegiMs ?? null, canliVar, beslemeCanli: !canliVar && !offlineCevap && besleme.hal === 'canli', offlineCevap });
  const [simdi, setSimdi] = React.useState(Date.now());
  const sayar = g?.girisMs != null;
  React.useEffect(() => {
    if (!sayar) return;
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [sayar]);
  return <>{children(hal, simdi)}</>;
};

export const KalipP12: React.FC<{ baglam: KalipBaglami }> = ({ baglam }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [onizleme, setOnizleme] = React.useState<P12OnizlemeDto | null>(null);
  const [onizlemeHatasi, setOnizlemeHatasi] = React.useState<TrainHatasi | null>(null);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [offlineCevap, setOfflineCevap] = React.useState(false);
  const [mesgul, setMesgul] = React.useState(false);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);

  React.useEffect(() => {
    setOnizleme(null);
    setOnizlemeHatasi(null);
    setKararHatasi(null);
    setOfflineCevap(false);
    setToast(null);
  }, [sefer.id]);

  const suren = surenTur(sefer.turlar);
  const g = suren ? gorunurOku(suren.gorunurDurum) : null;
  const acik = sefer.durum === 'ACIK';
  const etkin = baglam.etkin && acik && suren === null;

  // Yeni canlı an 409 OFFLINE hâlini kaldırır (iOS `p12CanliAni`).
  const canliAni = g?.canli?.zamanMs ?? null;
  React.useEffect(() => { setOfflineCevap(false); }, [canliAni]);

  // Önizleme ritmi (iOS `p12OnizlemeDongusu` = P01 ritmi): 5 sn; 429 son cevabı tutar; öteki hata düşürür.
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!etkin) return;
    const bekleme = p01Beklemesi();
    return onizlemeRitmi<P12OnizlemeDto>({
      sor: () => onizlemeSor(v => {
        const e = onizlemeEtiketle('P12', v);
        return e && e.ders === 'P12' ? e.veri : null;
      }, {}),
      yaz: s => {
        if (s.hata) {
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
  }, [etkin, onizlemeSor, sefer.id]);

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

  const tusHali = tus({
    seferAcik: acik, bitenTur: sefer.bitenTur, hedefTur: sefer.hedefTur, acikTur: suren !== null, girisMs: g?.girisMs ?? null,
    onizleme: onizleme ? p12CevapHali(onizleme) : onizlemeHali(false, false, onizlemeHatasi?.tur ?? null),
  });
  const dolum = suren?.dolumlar[0] ? Number(suren.dolumlar[0].fiyat) : NaN;
  const cizgiler = p12Cizgileri({ surenVar: suren !== null, gorunur: g, dolumFiyati: Number.isFinite(dolum) ? dolum : null, onizleme: acik ? onizleme : null })
    .map(c => grafikCizgisi(c, r => renk(r)));
  const sembol = suren?.sembol ?? (typeof ders.sabitler.SEMBOL?.deger === 'string' ? (ders.sabitler.SEMBOL.deger as string) : null);
  const iv = typeof ders.sabitler.IV?.deger === 'string' ? (ders.sabitler.IV.deger as string) : null;
  const sabit = (ad: string) => (typeof ders.sabitler[ad]?.deger === 'number' && Number.isFinite(ders.sabitler[ad]!.deger) ? (ders.sabitler[ad]!.deger as number) : null);
  const canliFiyat = suren ? g?.canli?.fiyat ?? null : onizleme?.canli?.fiyat ?? null;
  const rozet = acik && suren
    ? g?.kapatIstegiMs != null
      ? <SkRozet metin={t('sk.train.p12.yol.kapaniyor')} rol="amber" nokta />
      : <SkRozet metin={t('sk.train.durum.acik')} rol="veri" nokta />
    : undefined;
  const iz = sefer.hedefTur === null ? [] : turIzi(
    sefer.hedefTur,
    sefer.turlar.filter(x => x.kalip === 'tp-sl-tur' && x.durum === 'KAPANDI').sort((a, b) => a.sira - b.sira).flatMap(x => (x.netP1x === null ? [] : [x.netP1x])),
    suren !== null,
  );
  const biten = sonBiten(sefer.turlar);
  const not = onizlemeNotu(onizleme);
  const karne = sefer.karne ?? (sefer as { araKarne?: unknown }).araKarne ?? null;
  const son = sonTurSatiri(sonTur((karne as { sonTur?: Record<string, unknown> } | null)?.sonTur ?? null, elleT1(sefer.turlar)));
  const hataSatiri = kararHatasi
    ? <SkYuzeyDurumu testID="p12-hata" metin={hataMetni(kararHatasi)} renk={kararReddiMi(kararHatasi) ? renk('zarar') : renk('soluk')} />
    : null;

  const ac = async () => {
    if (mesgul || suren) return;
    setMesgul(true);
    const h = await baglam.turAc({});
    setKararHatasi(h ? dersle(h, ders) : null);
    setMesgul(false);
  };
  // ŞİMDİ KAPAT: tek dokunuşa tek istek (meşgulken çift kilitli).
  const kapat = async (x: Tur) => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.kararVer(x.id, { islem: 'kapat' });
    const c = kararCevabi(h);
    setKararHatasi(c === 'hata' ? h : null);
    if (c === 'cevrimdisi') setOfflineCevap(true);
    setMesgul(false);
  };

  return (
    <View testID="kalip-p12" style={styles.dikey}>
      <SkYazi testID="p12-canli-fiyat" rol="buyukDeger" renk={renk(canliFiyat === null ? 'soluk' : 'metin')} mono tekSatir>
        {canliFiyat === null ? '—' : fiyatMetni(canliFiyat)}
      </SkYazi>
      {sembol ? (
        <View>
          <TrainGrafigi sembol={kisaAd(sembol)} aralik={grafikAraligi(iv)} cizgiler={cizgiler} />
          <View style={styles.tost} pointerEvents="box-none">
            <TrainToast icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      <SkYuzeyKarti testID="p12-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
        <View style={styles.dikey}>
          {iz.length ? <P01TurIzi izler={iz} nabiz={baglam.etkin} /> : null}
          {suren ? (
            <AcikTur tur={suren} g={g} offlineCevap={offlineCevap}>
              {(hal, simdi) => (
                <>
                  <P12AcikBileti bilet={acikBilet(g, suren.dolumlar[0] ?? null, hal, simdi)} />
                  {hataSatiri}
                  <P12Tusu tus={tusHali} mesgul={mesgul} bas={() => {}} />
                  <P12KararCifti acik={ciftAcik(true, hal, mesgul)} kapat={() => { kapat(suren); }} tut={() => {}} />
                </>
              )}
            </AcikTur>
          ) : (
            <>
              <P12OnizlemeSatirlari satirlar={onizlemeSatirlari(onizleme, sabit('FEE'), sabit('ATRN'))} />
              {not === 'fiyatYok'
                ? <P12DurumSatiri testID="p12-cevrimdisi" metin={hataMetni({ tur: 'fiyatYok' })} rol="zarar" />
                : not === 'baslat'
                  ? <P12DurumSatiri testID="p12-baslat-notu" metin={t('sk.train.p12.baslatNotu')} />
                  : onizleme === null && onizlemeHatasi ? <P12DurumSatiri testID="p12-onizleme-hata" metin={hataMetni(onizlemeHatasi)} /> : null}
              {biten && 'void' in biten ? <P12DurumSatiri testID="p12-void" metin={tf('sk.train.p12.turVoid', tamSayi(biten.void))} rol="vurgu" /> : null}
              {biten && 'tur' in biten ? <P12KapananBileti bilet={kapananBilet(biten.tur.sonuc!, biten.tur.netP1x!, biten.tur.dolumlar[0] ?? null)} /> : null}
              {sefer.hedefTur !== null && sefer.bitenTur >= sefer.hedefTur ? <P12DurumSatiri testID="p12-defter-dolu" metin={t('sk.train.p12.defterDolu')} /> : null}
              {hataSatiri}
              <P12Tusu tus={tusHali} mesgul={mesgul} bas={ac} />
            </>
          )}
        </View>
      </SkYuzeyKarti>
      <SkYuzeyKarti testID="p12-son-tur-kart">
        <P12SonTurKarti satir={son} />
      </SkYuzeyKarti>
    </View>
  );
};

const styles = StyleSheet.create({
  dikey: { gap: 12 },
  tost: { position: 'absolute', top: 12, left: 0, right: 0 },
});
