/**
 * TRAIN · kalıp `tp-sl-tur` P01 kipi (R-1) — iOS `SKKalipTpSlTur` P01 bölümü (21609578).
 *
 * Oyuncu turu AÇAR: TP ve SL mesafesini ATR katı olarak seçer (ızgara sunucunun sabiti), `POST /sefer/:id/tur
 * {tpAtr, slAtr}`. ATR'yi istemci göndermez; TP/SL fiyatı, boyut, ücret, net sunucunun (KARAR 61).
 *  · Tur yokken `GET /sefer/:id/onizleme?tpAtr=&slAtr=` YALNIZ ekranda + öndeyken (`baglam.etkin`), süren tur yokken ve
 *    sefer açıkken; 5 sn'de bir. 429 → tek satır, sıradaki tik (5 sn); kalıcı (hesap · modül · kayıt · sefer kapalı) → durur;
 *    öteki hata → geri çekilme, en az 5 sn. Düşen önizlemenin eski fiyatı ekranda kalmaz.
 *  · −/+ basışı istek atmaz: çizgi ve bilet o an `secenekler`den kat eşitliğiyle SEÇİLİR. Plan satırları yalnız cevabın
 *    `tpAtr/slAtr`ı seçimle aynıysa.
 *  · Süren turda `gorunurDurum` (`giris` · `tp` · `sl` · `canli`).
 * SES: kat seçimi `secim` haptiği (`SkAdimSatiri`); tur aç `action`/`tradeOpen`, KAPANDI `win`/`loss` oynatıcıda.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { dersBilgiKimligi, para, pnl } from '../../bicim';
import { buyukHarf } from '../../../../harf/harf';
import { sayiDizesiMetni, seciliParaDili } from '../../../../sayi/sayi';
import { dersle, hataMetni, kararReddiMi, onizlemeRitmi, type TrainHatasi } from '../../servis';
import { turBittiMi, type Tur } from '../../tipler';
import { gorunurOku, onizlemeEtiketle, type Onizleme } from '../../tipler/tp-sl-tur';
import { TrainGrafigi } from '../../grafik/TrainGrafigi';
import { aralik as grafikAraligi, gecikme } from '../../grafik/sunum';
import { TrainToast, type TrainToastIcerigi } from '../../parcalar/TrainToast';
import { SkAdimSatiri } from '../../parcalar/SkKaydirici';
import { KarneSatiri } from '../../karne/TrainKarne';
import { KarakterSatiri } from '../../karne/OgretmenCumlesi';
import { kisaAd } from '../../defter/sunum';
import { useTerminalBesleme } from '../../../../terminal/SkPazarListesi';
import type { KalipBaglami } from '../kayit';
import type { Izgara } from './kip';
import {
  ONIZLEME_ARALIGI_SN, P01BiletCubugu, P01TurIzi, P01Tusu, PlanSatirlari, CanliSonucSatirlari, YonRozeti,
  ayniKat, bilet, fiyatMetni, grafikCizgisi, katMetni, olayIzleri, olayMetni, onizlemeHali, seviyeCizgisi, tamSayi,
  tazeOlay, tostKimligi, turIzi, tus, type OlayIzi, type P01Rol, type SeviyeCizgisi,
} from './P01Parcalar';

type P01Onizleme = Extract<Onizleme, { ders: 'P01' }>['veri'];
type Gorunur = NonNullable<ReturnType<typeof gorunurOku>>;

/** Sunucuda süren tp-sl turu (BEKLIYOR · ACIK) — en çok bir. */
export const surenTur = (turlar: readonly Tur[]): Tur | null => {
  for (let i = turlar.length - 1; i >= 0; i--) if (turlar[i].kalip === 'tp-sl-tur' && !turBittiMi(turlar[i].durum)) return turlar[i];
  return null;
};

/** Seçili katın sunucu fiyatı (`secenekler`'den kat eşitliğiyle; hesap yok). */
export const secenekFiyati = (liste: ReadonlyArray<{ kat: number; fiyat: number }> | undefined, kat: number, adim: number): number | null =>
  liste?.find(x => ayniKat(x.kat, kat, adim))?.fiyat ?? null;

/** Grafik çizgileri — yalnız sunucunun yazdığı fiyatlar (iOS `cizgiler`, P01 dalı). */
export const p01Cizgileri = (o: { gorunur: Gorunur | null; surenVar: boolean; onizleme: P01Onizleme | null; tpKat: number; slKat: number; adim: number }): SeviyeCizgisi[] => {
  const c: SeviyeCizgisi[] = [];
  if (o.surenVar) {
    const g = o.gorunur;
    if (!g || g.faz === 'birak') return c;
    if (g.giris !== null) c.push(seviyeCizgisi('giris', g.giris));
    if (g.tp !== null) c.push(seviyeCizgisi('tp', g.tp));
    if (g.sl !== null) c.push(seviyeCizgisi('sl', g.sl));
    return c;
  }
  const p = o.onizleme;
  if (!p) return c;
  if (p.canli) c.push(seviyeCizgisi('giris', p.canli.fiyat));
  const tp = secenekFiyati(p.secenekler?.tp, o.tpKat, o.adim);
  const sl = secenekFiyati(p.secenekler?.sl, o.slKat, o.adim);
  if (tp !== null) c.push(seviyeCizgisi('tp', tp));
  if (sl !== null) c.push(seviyeCizgisi('sl', sl));
  return c;
};

/**
 * Önizleme ritmi bekleme kuralı (iOS `onizlemeDongusu`): cevap → 5 sn · 429 → 5 sn ve deneme sıfırlanır · öteki hata →
 * en az 5 sn, geri çekilme (deneme sayılır). Kapalı hâl `kos` sayacını taşır.
 */
export const p01Beklemesi = (rastgele: () => number = Math.random) => {
  let deneme = 0;
  return {
    cevap: (): number => { deneme = 0; return ONIZLEME_ARALIGI_SN * 1000; },
    hata: (h: TrainHatasi): number => {
      if (h.tur === 'sinirli') { deneme = 0; return ONIZLEME_ARALIGI_SN * 1000; }
      deneme += 1;
      return Math.max(ONIZLEME_ARALIGI_SN, gecikme(deneme, false, rastgele())) * 1000;
    },
  };
};

const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol | P01Rol, alfa?: number) => r(rol as SkRol, '', alfa);
};

export const KalipP01: React.FC<{ baglam: KalipBaglami; izgara: Izgara }> = ({ baglam, izgara }) => {
  const renk = useRenk();
  const { ders, sefer } = baglam;
  const [tpSira, setTpSira] = React.useState<number | null>(null);
  const [slSira, setSlSira] = React.useState<number | null>(null);
  const [onizleme, setOnizleme] = React.useState<P01Onizleme | null>(null);
  const [onizlemeHatasi, setOnizlemeHatasi] = React.useState<TrainHatasi | null>(null);
  const [kararHatasi, setKararHatasi] = React.useState<TrainHatasi | null>(null);
  const [mesgul, setMesgul] = React.useState(false);
  const [toast, setToast] = React.useState<TrainToastIcerigi | null>(null);
  const tpKat = izgara.degerler[tpSira ?? izgara.varsayilan];
  const slKat = izgara.degerler[slSira ?? izgara.varsayilan];
  const katlar = React.useRef({ tpKat, slKat });
  katlar.current = { tpKat, slKat };

  // Yerel seçim sefer kimliğine bağlı: başka sefer (hesap) gelince düşer.
  React.useEffect(() => {
    setTpSira(null);
    setSlSira(null);
    setOnizleme(null);
    setOnizlemeHatasi(null);
    setKararHatasi(null);
    setToast(null);
  }, [sefer.id]);

  const suren = surenTur(sefer.turlar);
  const gorunur = suren ? gorunurOku(suren.gorunurDurum) : null;
  const onizlemeEtkin = baglam.etkin && suren === null && sefer.durum === 'ACIK';

  // Önizleme ritmi: yalnız etkin iken; sorgu her turda o anki seçimden.
  const onizlemeSor = baglam.onizleme;
  React.useEffect(() => {
    if (!onizlemeEtkin) return;
    const bekleme = p01Beklemesi();
    return onizlemeRitmi<P01Onizleme>({
      sor: () => onizlemeSor(v => {
        const e = onizlemeEtiketle('P01', v);
        return e && e.ders === 'P01' ? e.veri : null;
      }, { tpAtr: katlar.current.tpKat, slAtr: katlar.current.slKat }),
      yaz: s => {
        if (s.hata) {
          setOnizleme(null); // bayat çizgi yok
          setOnizlemeHatasi(s.hata);
        } else {
          setOnizleme(s.veri);
          setOnizlemeHatasi(null);
        }
      },
      bekle: () => bekleme.cevap(),
      hataBekle: h => bekleme.hata(h),
    });
  }, [onizlemeEtkin, onizlemeSor, sefer.id]);

  // X56 · tur olayı tostu: ilk görünüşte iz kurulur; arka plana geçince düşer (dönüşteki ilk okuma yalnız kurar).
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

  const adim = izgara.adim;
  const cizgiler = p01Cizgileri({ gorunur, surenVar: suren !== null, onizleme, tpKat, slKat, adim }).map(c => grafikCizgisi(c, r => renk(r)));
  const iz = sefer.hedefTur === null ? [] : turIzi(
    sefer.hedefTur,
    sefer.turlar.filter(x => x.kalip === 'tp-sl-tur' && x.durum === 'KAPANDI').sort((a, b) => a.sira - b.sira).flatMap(x => (x.netP1x === null ? [] : [x.netP1x])),
    suren !== null,
  );
  const biletVerisi = (() => {
    if (suren) return bilet(gorunur?.giris, gorunur?.tp, gorunur?.sl, gorunur?.canli?.fiyat);
    if (sefer.durum === 'ACIK' && onizleme) {
      return bilet(onizleme.canli?.fiyat, secenekFiyati(onizleme.secenekler?.tp, tpKat, adim), secenekFiyati(onizleme.secenekler?.sl, slKat, adim), null);
    }
    const son = [...sefer.turlar].reverse().find(x => x.kalip === 'tp-sl-tur' && x.durum === 'KAPANDI')?.sonuc;
    const s = (k: string) => (typeof son?.[k] === 'number' ? (son[k] as number) : null);
    return son ? bilet(s('entry'), s('tp'), s('sl'), s('cikis')) : null;
  })();
  const tusHali = tus({
    seferAcik: sefer.durum === 'ACIK', bitenTur: sefer.bitenTur, hedefTur: sefer.hedefTur, acikTur: suren !== null,
    girisMs: gorunur?.girisMs ?? null,
    onizleme: onizlemeHali(onizleme !== null, onizleme?.canli != null && onizleme?.atr != null, onizlemeHatasi?.tur ?? null),
  });
  const canliFiyat = suren ? gorunur?.canli?.fiyat ?? null : onizleme?.canli?.fiyat ?? null;
  const rozet = sefer.durum === 'ACIK' && suren
    ? suren.durum === 'BEKLIYOR'
      ? <SkRozet metin={t('sk.train.durum.bekliyor')} rol="amber" nokta />
      : <SkRozet metin={t('sk.train.durum.acik')} rol="veri" nokta />
    : undefined;
  const karne = sefer.karne ?? (sefer as { araKarne?: unknown }).araKarne ?? null;
  const cumleYok = !Array.isArray((karne as { cumle?: unknown } | null)?.cumle) || ((karne as { cumle: unknown[] }).cumle.length === 0);
  const sembol = suren?.sembol ?? (typeof ders.sabitler.SEMBOL?.deger === 'string' ? (ders.sabitler.SEMBOL.deger as string) : null);
  const iv = typeof ders.sabitler.IV?.deger === 'string' ? (ders.sabitler.IV.deger as string) : null;

  const ac = async () => {
    if (mesgul) return;
    setMesgul(true);
    const h = await baglam.turAc({ tpAtr: tpKat, slAtr: slKat });
    setKararHatasi(h ? dersle(h, ders) : null);
    setMesgul(false);
  };
  const sec = (yaz: (s: number) => void) => (s: number) => { setKararHatasi(null); yaz(s); };

  return (
    <View testID="kalip-p01" style={styles.dikey}>
      <SkYazi testID="p01-canli-fiyat" rol="buyukDeger" renk={renk(canliFiyat === null ? 'soluk' : 'metin')} mono tekSatir>
        {canliFiyat === null ? '—' : fiyatMetni(canliFiyat)}
      </SkYazi>
      {sembol ? (
        <View>
          <TrainGrafigi sembol={sembol} aralik={grafikAraligi(iv)} cizgiler={cizgiler} />
          <View style={styles.tost} pointerEvents="box-none">
            <TrainToast icerik={toast} kapandi={id => setToast(x => (x?.id === id ? null : x))} />
          </View>
        </View>
      ) : null}
      <SkYuzeyKarti testID="p01-kart" bilgi={dersBilgiKimligi(ders.id)} rozet={rozet}>
        <View style={styles.dikey12}>
          {iz.length ? <P01TurIzi izler={iz} nabiz={baglam.etkin} /> : null}
          {suren ? (
            <>
              <AcikTurSatirlari tur={suren} gorunur={gorunur} atrN={typeof ders.sabitler.ATRN?.deger === 'number' ? (ders.sabitler.ATRN.deger as number) : null} />
              {biletVerisi ? <P01BiletCubugu bilet={biletVerisi} /> : null}
            </>
          ) : (
            <>
              <SkAdimSatiri testID="p01-tp" etiket={t('sk.terminal.tp')} degerMetni={katMetni(tpKat)} degerRengi={renk('amber')} sira={tpSira ?? izgara.varsayilan} adet={izgara.degerler.length} kilitli={mesgul} sec={sec(setTpSira)} />
              <SkAdimSatiri testID="p01-sl" etiket={t('sk.terminal.sl')} degerMetni={katMetni(slKat)} degerRengi={renk('zarar')} sira={slSira ?? izgara.varsayilan} adet={izgara.degerler.length} kilitli={mesgul} sec={sec(setSlSira)} />
              <OnizlemeSatirlari onizleme={onizleme} hata={onizlemeHatasi} tpKat={tpKat} slKat={slKat} adim={adim} atrN={typeof ders.sabitler.ATRN?.deger === 'number' ? (ders.sabitler.ATRN.deger as number) : null} />
              {biletVerisi ? <P01BiletCubugu bilet={biletVerisi} /> : null}
            </>
          )}
          {kararHatasi ? <SkYuzeyDurumu testID="p01-hata" metin={hataMetni(kararHatasi)} renk={kararReddiMi(kararHatasi) ? renk('zarar') : renk('soluk')} /> : null}
          <P01Tusu tus={tusHali} mesgul={mesgul} bas={ac} />
        </View>
      </SkYuzeyKarti>
      {sefer.durum === 'ACIK' && cumleYok && sefer.hedefTur !== null ? (
        <KarakterSatiri
          metin={tf('sk.train.p01.karakter.bekliyor', tamSayi(sefer.hedefTur))}
          ikinci={tf(sefer.hedefTur === 1 ? 'sk.train.p01.karakter.sayacBir' : 'sk.train.p01.karakter.sayac', tamSayi(sefer.bitenTur), tamSayi(sefer.hedefTur))}
        />
      ) : null}
    </View>
  );
};

/** Önizlemenin sunucu sayıları: stop · hedef (fiyat + net) · iki ücret · plan · ATR. `canli`/`atr` yok → OFFLINE satırı. */
const OnizlemeSatirlari: React.FC<{ onizleme: P01Onizleme | null; hata: TrainHatasi | null; tpKat: number; slKat: number; adim: number; atrN: number | null }> = ({
  onizleme: o, hata, tpKat, slKat, adim, atrN,
}) => {
  const renk = useRenk();
  if (!o) return hata ? <SkYuzeyDurumu testID="p01-onizleme-hata" metin={hataMetni(hata)} renk={renk('soluk')} /> : null;
  const p = o.plan;
  return (
    <View testID="p01-onizleme" style={styles.dikey4}>
      {p ? (
        ayniKat(o.tpAtr, tpKat, adim) && ayniKat(o.slAtr, slKat, adim) ? (
          <>
            <KarneSatiri etiket={t('sk.terminal.sl')} deger={`${fiyatMetni(p.sl)} · ${pnl(p.stopNetP1x)}`} rol="zarar" />
            <KarneSatiri etiket={t('sk.terminal.tp')} deger={`${fiyatMetni(p.tp)} · ${pnl(p.hedefNetP1x)}`} rol="amber" />
            <KarneSatiri etiket={`${tf('sk.train.etiket.ucret', para(p.ucretSlP1x))} · ${t('sk.terminal.sl')}`} rol="metin" />
            <KarneSatiri etiket={`${tf('sk.train.etiket.ucret', para(p.ucretTpP1x))} · ${t('sk.terminal.tp')}`} rol="metin" />
            <PlanSatirlari rrBrut={p.rrBrut} rrNet={p.rrNet} basaBas={p.basaBas} />
          </>
        ) : null
      ) : <SkYuzeyDurumu testID="p01-fiyat-yok" metin={hataMetni({ tur: 'fiyatYok' })} renk={renk('zarar')} />}
      {o.atr && atrN !== null ? <KarneSatiri etiket={tf('sk.train.p02.kural.atr', tamSayi(atrN))} deger={fiyatMetni(o.atr.deger)} rol="metin" /> : null}
    </View>
  );
};

/** Açık tur: yön · sembol · seçilen katlar (`karar`) · ATR · giriş dolumu · plan · CANLI SONUÇ — hepsi sunucunun sayısı. */
const AcikTurSatirlari: React.FC<{ tur: Tur; gorunur: Gorunur | null; atrN: number | null }> = ({ tur: x, gorunur: g, atrN }) => {
  const renk = useRenk();
  const k = (ad: string) => (typeof x.karar[ad] === 'number' ? (x.karar[ad] as number) : null);
  const giris = x.dolumlar[0];
  const besleme = useTerminalBesleme(kisaAd(x.sembol));
  const atr = k('atr');
  return (
    <View testID="p01-acik-tur" style={styles.dikey6}>
      <View style={styles.satir}>
        <YonRozeti long={g?.yon !== 'SHORT'} />
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{kisaAd(x.sembol)}</SkYazi>
      </View>
      {k('tpAtr') !== null ? <KarneSatiri etiket={t('sk.terminal.tp')} deger={katMetni(k('tpAtr')!)} rol="amber" /> : null}
      {k('slAtr') !== null ? <KarneSatiri etiket={t('sk.terminal.sl')} deger={katMetni(k('slAtr')!)} rol="zarar" /> : null}
      {atr !== null && atrN !== null ? <KarneSatiri etiket={tf('sk.train.p02.kural.atr', tamSayi(atrN))} deger={fiyatMetni(atr)} rol="metin" /> : null}
      {giris ? (
        <>
          <KarneSatiri etiket={t('sk.m3.piyasa.grafik.giris')} deger={Number.isFinite(Number(giris.fiyat)) ? fiyatMetni(Number(giris.fiyat)) : giris.fiyat} rol="veri" />
          <KarneSatiri etiket={buyukHarf(t('sk.terminal.k.size'), 'dil')} deger={sayiDizesiMetni(giris.adet, seciliParaDili())} rol="metin" />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(giris.ucretP1x))} rol="metin" />
        </>
      ) : null}
      {g?.plan ? <PlanSatirlari rrBrut={g.plan.rrBrut} rrNet={g.plan.rrNet} basaBas={g.plan.basaBas} /> : null}
      {g ? (
        g.canli ? (
          g.canli.acik ? <CanliSonucSatirlari acik={g.canli.acik} /> : null
        ) : besleme.hal === 'canli' ? (
          <SkYuzeyDurumu metin={t('sk.train.p11.kayitOkunuyor')} />
        ) : (
          <>
            <CanliSonucSatirlari acik={null} />
            <SkYuzeyDurumu metin={t('sk.train.p11.turBekler')} />
          </>
        )
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey: { gap: 12 },
  dikey12: { gap: 12 },
  dikey6: { gap: 6 },
  dikey4: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tost: { position: 'absolute', top: 12, left: 0, right: 0 },
});
