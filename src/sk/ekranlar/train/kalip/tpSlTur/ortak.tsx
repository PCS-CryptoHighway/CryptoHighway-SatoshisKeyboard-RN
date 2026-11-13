/**
 * TRAIN · `tp-sl-tur` kiplerinin ORTAK parçaları (R-1; P05 · P11 · P12 dilimleri de çağırır) — iOS `SKKalipTpSlTur`
 * `acikTurSatirlari` + `tpSlCanliSonuc` + `yonRozeti` · `SKTrainCanliSatirlari` (`SKTrainCanliYok` · `SKTrainCanliSonucSatirlari`
 * · `SKTrainPlanSatirlari`). Tek ev: kip dosyası bunları yeniden yazmaz (K1).
 *
 * HESAP YOK (KARAR 61): her sayı sunucunun (`karar` · `dolumlar` · `gorunurDurum`); burada yalnız birim/biçim.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu } from '../../../../ekran/SkYuzey';
import { SkYazi } from '../../../../kabuk/SkYazi';
import { renkCozucu, useSkTemaAdi, type SkRol } from '../../../../ekran/tema';
import { carpanMetni, fiyatDolar, sayiDizesiMetni, sayiMetni, seciliParaDili } from '../../../../sayi/sayi';
import { buyukHarf } from '../../../../harf/harf';
import { t, tf } from '../../dil';
import { kalanSure, para, pnl, pnlRolu } from '../../bicim';
import { basaBasMetni, kisaAd } from '../../defter/sunum';
import { KarneSatiri } from '../../karne/TrainKarne';
import { gorunurOku } from '../../tipler/tp-sl-tur';
import { useTerminalBesleme } from '../../../../terminal/SkPazarListesi';
import type { HamNesne, Tur } from '../../tipler';
import type { TpSlGorunurDurum } from '../../sozlesme/sunucu';

const dil = () => seciliParaDili();
const useRenk = () => {
  const r = renkCozucu(useSkTemaAdi());
  return (rol: SkRol, alfa?: number) => r(rol, '', alfa);
};

/** ATR katı — EN «1.25x ATR» · TR «1,25x ATR» (KARAR 62). */
export const katMetni = (k: number): string => `${carpanMetni(k, dil())} ATR`;
export const fiyatMetni = (f: number): string => fiyatDolar(f, dil());
export const tamSayi = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
/** R:R — `1 : 2.00` (iOS `SKTrainPlanSatirlari.rr`, hane 2). */
export const rrMetni = (x: number): string => `1 : ${sayiMetni(x, dil(), { min: 2, max: 2 })}`;
/** Yön rolü (iOS `skParaYonRengi`): artı kazanç · eksi zarar · sıfır metin. */
const yonRolu = (x: number): SkRol => (x > 0 ? 'kazanc' : x < 0 ? 'zarar' : 'metin');

/** iOS `SKTrainRolSunum.geriSayimEsigi` (sn): son dakikada amber, öncesi gövde. */
export const GERI_SAYIM_ESIGI_SN = 60;
export const geriSayimRolu = (kalanMs: number | null): SkRol => (kalanMs !== null && kalanMs <= GERI_SAYIM_ESIGI_SN * 1000 ? 'amber' : 'metin');

/** P05 işareti — sunucunun kurduğu karar (`karar.isaret`); yoksa `null`. */
export const isaretOku = (t0: Pick<Tur, 'karar'>): HamNesne | null => {
  const i = t0.karar.isaret;
  return i && typeof i === 'object' && !Array.isArray(i) ? (i as HamNesne) : null;
};
/** Yön: P05 işaretin `dir`i (> 0 long); öteki kiplerde long (iOS `?? true`). */
export const longMu = (t0: Pick<Tur, 'karar'>): boolean => {
  const d = isaretOku(t0)?.dir;
  return typeof d === 'number' ? d > 0 : true;
};

/** iOS `SKTrainCanliYok`. */
export const CanliYok: React.FC = () => <SkYuzeyDurumu testID="tpsl-canli-yok" metin={t('sk.terminal.grafik.canliYok')} />;

type AcikSonuc = NonNullable<NonNullable<TpSlGorunurDurum['canli']>['acik']>;

/** iOS `SKTrainCanliSonucSatirlari`: sunucunun açık sonucu (brüt · ücret · net · R); yoksa OFFLINE. */
export const CanliSonucSatirlari: React.FC<{ acik: AcikSonuc | null | undefined }> = ({ acik }) => {
  const renk = useRenk();
  return (
    <View testID="p01-canli-sonuc" style={styles.dikey4}>
      <SkYazi rol="etiket" renk={renk('soluk')} tekSatir>{t('sk.train.etiket.canliSonuc')}</SkYazi>
      {acik ? (
        <>
          <KarneSatiri etiket={t('sk.train.etiket.brut')} deger={pnl(acik.brutP1x)} rol={pnlRolu(acik.brutP1x)} />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(acik.ucretP1x))} rol="metin" />
          <KarneSatiri etiket={t('sk.train.etiket.net')} deger={pnl(acik.netP1x)} rol={pnlRolu(acik.netP1x)} />
          {acik.R !== null ? <KarneSatiri etiket="R" deger={sayiMetni(acik.R, dil(), { min: 2, max: 2 }, true)} rol={yonRolu(acik.R)} /> : null}
        </>
      ) : <CanliYok />}
    </View>
  );
};

/** iOS `SKTrainPlanSatirlari`: R:R brüt · net · başa baş hareketi. */
export const PlanSatirlari: React.FC<{ rrBrut: number; rrNet: number | null; basaBas: { d: number; p: number; x: number | null } }> = ({ rrBrut, rrNet, basaBas }) => (
  <View testID="p01-plan" style={styles.dikey4}>
    <KarneSatiri etiket={t('sk.train.p01.rr')} deger={rrMetni(rrBrut)} rol="metin" />
    <KarneSatiri etiket={t('sk.train.p01.rrNet')} deger={rrNet === null ? '—' : rrMetni(rrNet)} rol="metin" />
    <KarneSatiri etiket={buyukHarf(t('sk.terminal.karne.basaBas'), 'dil')} deger={basaBasMetni(basaBas.d, basaBas.p, basaBas.x)} rol="veri" />
  </View>
);

/** Yön rozeti (iOS `yonRozeti`, dolgu). */
export const YonRozeti: React.FC<{ long: boolean }> = ({ long }) => (
  <SkRozet metin={long ? t('sk.terminal.long') : t('sk.terminal.short')} rol={long ? 'veri' : 'zarar'} bicim="dolgu" />
);

/**
 * Açık turun CANLI SONUÇ'u (P01 · P11; iOS `tpSlCanliSonuc`): sunucunun `canli`sı varsa K/Z; yoksa istemcinin beslemesi
 * ayırır — besleme canlı → «Kaçan işlemler kayıttan okunuyor.» (sayısız); değil → OFFLINE + «tur bekler».
 */
export const TpSlCanliSonuc: React.FC<{ g: TpSlGorunurDurum; sembol: string }> = ({ g, sembol }) => {
  const besleme = useTerminalBesleme(kisaAd(sembol));
  if (g.canli) return g.canli.acik ? <CanliSonucSatirlari acik={g.canli.acik} /> : null;
  if (besleme.hal === 'canli') return <SkYuzeyDurumu testID="tpsl-kayit-okunuyor" metin={t('sk.train.p11.kayitOkunuyor')} />;
  return (
    <>
      <CanliSonucSatirlari acik={null} />
      <SkYuzeyDurumu testID="tpsl-tur-bekler" metin={t('sk.train.p11.turBekler')} />
    </>
  );
};

/** P05 pozisyon/bırak süre sonu (sunucunun `bitisMs`i): saniyede bir, son dakikada amber (iOS `CountdownSchedule`). */
const BitisSayaci: React.FC<{ bitisMs: number }> = ({ bitisMs }) => {
  const renk = useRenk();
  const [simdi, setSimdi] = React.useState(Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, [bitisMs]);
  const kalan = bitisMs - simdi;
  return <SkYazi testID="tpsl-bitis" rol="satirMetni" renk={renk(geriSayimRolu(kalan))} mono tekSatir>{kalanSure(kalan)}</SkYazi>;
};

/**
 * Açık tur (iOS `acikTurSatirlari`): yön · sembol · (P05) süre sonu · seçilen katlar (`karar`) · ATR · giriş dolumu
 * (fiyat · adet · ücret) · kilitli plan · CANLI SONUÇ · (P05 bırak) «AFTER YOU LET GO» — hepsi sunucunun sayısı.
 */
export const AcikTurSatirlari: React.FC<{ tur: Tur; atrN: number | null }> = ({ tur: x, atrN }) => {
  const renk = useRenk();
  const g = gorunurOku(x.gorunurDurum);
  const k = (ad: string) => (typeof x.karar[ad] === 'number' && Number.isFinite(x.karar[ad]) ? (x.karar[ad] as number) : null);
  const isaretAtr = isaretOku(x)?.atr;
  const atr = k('atr') ?? (typeof isaretAtr === 'number' && Number.isFinite(isaretAtr) ? isaretAtr : null);
  const giris = x.dolumlar[0];
  const birak = g?.faz === 'birak' ? g.canli?.birakSonrasiAtr ?? null : null;
  return (
    <View testID="p01-acik-tur" style={styles.dikey6}>
      <View style={styles.satir}>
        <YonRozeti long={longMu(x)} />
        <SkYazi rol="satirMetni" renk={renk('metin')} tekSatir>{kisaAd(x.sembol)}</SkYazi>
        <View style={styles.esnek} />
        {g?.bitisMs != null ? <BitisSayaci bitisMs={g.bitisMs} /> : null}
      </View>
      {k('tpAtr') !== null ? <KarneSatiri etiket={t('sk.terminal.tp')} deger={katMetni(k('tpAtr')!)} rol="amber" /> : null}
      {k('slAtr') !== null ? <KarneSatiri etiket={t('sk.terminal.sl')} deger={katMetni(k('slAtr')!)} rol="zarar" /> : null}
      {atr !== null && atrN !== null ? <KarneSatiri etiket={tf('sk.train.p02.kural.atr', tamSayi(atrN))} deger={fiyatMetni(atr)} rol="metin" /> : null}
      {giris ? (
        <>
          <KarneSatiri etiket={t('sk.m3.piyasa.grafik.giris')} deger={Number.isFinite(Number(giris.fiyat)) ? fiyatMetni(Number(giris.fiyat)) : giris.fiyat} rol="veri" />
          <KarneSatiri etiket={buyukHarf(t('sk.terminal.k.size'), 'dil')} deger={sayiDizesiMetni(giris.adet, dil())} rol="metin" />
          <KarneSatiri etiket={tf('sk.train.etiket.ucret', para(giris.ucretP1x))} rol="metin" />
        </>
      ) : null}
      {g?.plan ? <PlanSatirlari rrBrut={g.plan.rrBrut} rrNet={g.plan.rrNet} basaBas={g.plan.basaBas} /> : null}
      {g ? (
        g.ders === 'P05'
          ? (g.canli === null || g.canli.acik !== null ? <CanliSonucSatirlari acik={g.canli?.acik} /> : null)
          : <TpSlCanliSonuc g={g} sembol={x.sembol} />
      ) : null}
      {birak !== null ? (
        <KarneSatiri etiket={t('sk.train.p05.birakSonrasi')} deger={`${carpanMetni(birak, dil(), { min: 2, max: 2 })} ATR`} rol={yonRolu(birak)} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  dikey4: { gap: 4 },
  dikey6: { gap: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
});
