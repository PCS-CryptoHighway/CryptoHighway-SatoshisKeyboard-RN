/**
 * THE PROVING (SINANMA DEFTERİ) — `honestPart` yolunun Android ekranı (A-17;
 * iOS `Components/Proving/ProvingLedgerView.swift`).
 *
 * TEZ (iOS): "bana %25 dendi; kırk deneme yaptım, yedisi tuttu." Gösterilen
 * oran ile yaşanan oran yan yana durur. Şikâyet defteri değil: "kötü şans",
 * "telafi" yok.
 *
 * iOS'tan taşınan kararlar (her biri orada ölçülmüş):
 *   · OKUMA OLMASA DA EKRAN KONUŞUR — kapsam cümlesi ve mantralar veriden bağımsız.
 *   · KÜÇÜK N YÜZDE BASMAZ — kararı sunucu verir (`yuzdeGoster`), burada eşik yok.
 *   · İKİ ÖLÇEK TEK ORTALAMAYA GİRMEZ — oran ≠ fiyat eşiği (`proving.foot.scope`).
 *   · GEÇMİŞ UYDURULMAZ — `proving.opened.on`.
 *   · DÜŞÜŞ BANDI OKUMAYA BAĞLI DEĞİL — kendi kaynağı, kendi hatası.
 *   · ALTIN YALNIZ KANIT KADEMESİNDE (`kanitDili`); tutan deneme altın DEĞİL.
 *   · `proving.mantra.rate` yalnız başlıkta (iki kez basılmaz).
 */
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../../../tema';
import { DefterBasligi, DefterEkrani, DefterKarti, SkMetin, Varis, YuzeyKarti } from '../ortak/DefterKabugu';
import { DEFTER_YAZI } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import { gunYazisi, kesinPara } from '../ortak/bicim';
import {
  ilandanMesafe,
  provingOkuIfStale,
  sonucAnahtari,
  useDususDeposu,
  useProvingDeposu,
  type DususSatiri,
  type ProvingOkumasi,
} from './proving.servis';
import { sayiDizesiMetni, sayiMetni, seciliParaDili, type SayiDili } from '../../../sayi/sayi';

/** Ekranda çizilen EN FAZLA satır (iOS `SATIR_TAVANI`). Kırpma sessiz değildir. */
export const SATIR_TAVANI = 50;
/** `KUCUK_N_KANITI.ilanEdilenOran` (sunucu bildirimi) — cümlede geçen tek sayı. */
export const KUCUK_N_ORAN = 25;

/** Merdiven cümlesi SUNUCUNUN seçtiği kademeden (`kademe.kimlik`in son parçası). */
export const kademeCumlesi = (o: ProvingOkumasi): string => {
  const son = o.kademe.kimlik.split('.').pop() || 'ham';
  if (!o.yuzdeGoster || o.gosterilen === null || o.senin === null || o.bantPuan === null) {
    return dtf('proving.foot.ham', o.deneme, o.karsilik);
  }
  return dtf(`proving.foot.${son}`, Math.round(o.gosterilen), Math.round(o.senin), o.deneme, Math.round(o.bantPuan));
};

/**
 * Oran OLDUĞU GİBİ; yalnız kuyruk sıfırları kırpılır (98.9250 → 98.925 · 100.0000 → 100). Yuvarlama yok.
 * `%` yeri ve ayraç oyuncunun dili (KARAR 52 i): EN `98.925%` · TR `%98,925`.
 */
export const oranYazisi = (ham: string, dil: SayiDili): string => {
  let s = ham;
  if (s.includes('.')) {
    s = s.replace(/0+$/, '');
    if (s.endsWith('.')) s = s.slice(0, -1);
  }
  const g = sayiDizesiMetni(s, dil);
  return dil === 'tr' ? `%${g}` : `${g}%`;
};

const mesafeYazisi = (s: DususSatiri): string => {
  const m = ilandanMesafe(s);
  if (m === null) return '—';
  const g = sayiMetni(m * 100, seciliParaDili(), { min: 2, max: 2 });
  return dtf('proving.file.drift', seciliParaDili() === 'tr' ? `%${g}` : `${g}%`);
};

const AcilisBlogu: React.FC<{ o: ProvingOkumasi }> = ({ o }) => {
  const r = useTema().renk;
  if (!o.acilisTarihi) return null;
  return (
    <DefterKarti testID="proving-acilis">
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.soluk}>{dtf('proving.opened.on', gunYazisi(o.acilisTarihi))}</SkMetin>
    </DefterKarti>
  );
};

const AltToplam: React.FC<{ o: ProvingOkumasi }> = ({ o }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="proving-alt-toplam">
      {/* ALTIN YALNIZ KANIT KADEMESİNDE — kararı sunucu verir (`kanitDili`). */}
      <SkMetin testID="proving-alt-toplam-baslik" stil={DEFTER_YAZI.bantBasligi} renk={o.kanitDili ? r.brandGold : r.brandCyan}>
        {dt('proving.foot.title')}
      </SkMetin>
      <SkMetin testID="proving-kademe" stil={DEFTER_YAZI.govde} renk={r.metin}>{kademeCumlesi(o)}</SkMetin>
    </DefterKarti>
  );
};

const KapsamBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="proving-kapsam">
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.58}>{dt('proving.foot.scope')}</SkMetin>
    </DefterKarti>
  );
};

const KucukNBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="proving-kucuk-n">
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.soluk}>{dtf('proving.why.small', KUCUK_N_ORAN)}</SkMetin>
    </DefterKarti>
  );
};

const BosBlok: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="proving-bos">
      <SkMetin stil={DEFTER_YAZI.govde} renk={r.metin} saydamlik={0.8}>{dt('proving.empty.body')}</SkMetin>
    </DefterKarti>
  );
};

const SatirListesi: React.FC<{ o: ProvingOkumasi }> = ({ o }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="proving-satirlar" style={styles.satirlar}>
      {o.satirlar.slice(0, SATIR_TAVANI).map(s => (
        <View key={s.id} testID="proving-satir" style={styles.satir}>
          <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{gunYazisi(s.tarih)}</SkMetin>
          <SkMetin stil={DEFTER_YAZI.satirDegeri} renk={r.metin} saydamlik={0.85}>{oranYazisi(s.gosterilenOran, seciliParaDili())}</SkMetin>
          <View style={styles.bosluk} />
          {/* SONUÇ CÜMLEDİR; ALTIN YOK — tutan deneme bir sonuçtur, kazanım değil. */}
          <SkMetin stil={DEFTER_YAZI.kucukKalin} renk={s.tuttu ? r.brandCyan : r.soluk}>
            {dt(s.tuttu ? 'proving.result.answered' : 'proving.result.unanswered')}
          </SkMetin>
        </View>
      ))}
      {o.kirpildi ? (
        // SESSİZ KIRPMA SAYIYI YALAN YAPAR — kırpıldıysa söylenir.
        <SkMetin testID="proving-kirpildi" stil={DEFTER_YAZI.kucuk} renk={r.solukIkincil}>{dt('proving.mantra.line')}</SkMetin>
      ) : null}
    </DefterKarti>
  );
};

const DususBandi: React.FC = () => {
  const r = useTema().renk;
  const dususler = useDususDeposu(s => s.veri);
  const hata = useDususDeposu(s => s.hata);
  return (
    <DefterKarti testID="proving-dusus" style={styles.satirlar}>
      {/* ALTIN YOK: bir düşüş bir kazanım değildir. */}
      <SkMetin stil={DEFTER_YAZI.bantBasligi} renk={r.soluk}>{dt('proving.kind.fall')}</SkMetin>
      {hata !== undefined ? (
        // "Hiç düşüş yok" ile "okuyamadım" AYNI ŞEKLE sahip olamaz.
        <SkMetin testID="proving-dusus-hata" stil={DEFTER_YAZI.kucukOrta} renk={r.zarar}>{hata}</SkMetin>
      ) : !dususler || dususler.length === 0 ? (
        <SkMetin testID="proving-dusus-bos" stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('proving.empty.falls')}</SkMetin>
      ) : (
        dususler.slice(0, SATIR_TAVANI).map(s => (
          <View key={s.id} testID="proving-dusus-satir" style={styles.dususSatiri}>
            <SkMetin stil={DEFTER_YAZI.kucukKalin} renk={r.metin} saydamlik={0.8}>{s.symbol}</SkMetin>
            {/* GRAMER BİLDİRİMİN: tarih · EŞİK · KAPANIŞ · sonuç (yuvalar bildirimden). */}
            <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>
              {dtf(
                'proving.row.fall',
                gunYazisi(s.closedAt),
                kesinPara(s.declaredLevel, seciliParaDili()),
                kesinPara(s.closePrice, seciliParaDili()),
                dt(sonucAnahtari(s.outcome)),
              )}
            </SkMetin>
            {/* Mesafenin sıfır olmaması kusur değil: dolum seviyeyi GEÇEN tick'i alır. */}
            <SkMetin stil={DEFTER_YAZI.monoDipnot} renk={r.solukIkincil}>{mesafeYazisi(s)}</SkMetin>
          </View>
        ))
      )}
    </DefterKarti>
  );
};

const MantraBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <View testID="proving-mantra" style={styles.mantra}>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('proving.mantra.count')}</SkMetin>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('proving.mantra.line')}</SkMetin>
    </View>
  );
};

export const ProvingEkrani: React.FC = () => {
  const okuma = useProvingDeposu(s => s.veri);
  const hata = useProvingDeposu(s => s.hata);
  useEffect(provingOkuIfStale, []);
  return (
    <DefterEkrani yol="honestPart" testID="sk-defter-proving">
      <DefterBasligi baslik={dt('proving.title')} altBaslik={dt('proving.subtitle')} mantra={dt('proving.mantra.rate')} />
      {hata !== undefined ? <YuzeyKarti testID="proving-hata" mesaj={hata} /> : null}
      {!okuma ? <KapsamBlogu /> : null}
      {okuma ? (
        <>
          <Varis sira={0}><AcilisBlogu o={okuma} /></Varis>
          {okuma.deneme === 0 ? (
            <Varis sira={1}><BosBlok /></Varis>
          ) : (
            <>
              <Varis sira={1}><AltToplam o={okuma} /></Varis>
              <Varis sira={2}><KapsamBlogu /></Varis>
              {!okuma.yuzdeGoster ? <Varis sira={3}><KucukNBlogu /></Varis> : null}
              <Varis sira={4}><SatirListesi o={okuma} /></Varis>
            </>
          )}
        </>
      ) : null}
      <Varis sira={5}><DususBandi /></Varis>
      <Varis sira={6}><MantraBlogu /></Varis>
    </DefterEkrani>
  );
};

const styles = StyleSheet.create({
  satirlar: { gap: 6 },
  satir: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  bosluk: { flex: 1, minWidth: 4 },
  dususSatiri: { paddingVertical: 2 },
  mantra: { gap: 6, width: '100%' },
});
