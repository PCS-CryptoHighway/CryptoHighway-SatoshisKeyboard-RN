/**
 * KAYIT SALONU (THE RECORD HALL) — `recordHall` yolunun Android ekranı (A-17;
 * iOS `Components/RecordHall/RecordHallView.swift`).
 *
 * Üç katman, üçü de oyuncunun KENDİ satırlarından türer (iOS):
 *   ① DOSYA — her likidasyon bir dosya: nereye girdin, likidasyon çizgisi
 *              neredeydi, KENDİ çizgini koydun mu, ve seni alan tick.
 *   ② DESEN — yedi dosya bir desen yapar. Kilitli kapı "LOCKED" demez, KALAN
 *              MESAFEYİ söyler.
 *   ③ SEANS — desene karşı yazılan tek ödev. Mühür düşer ve GERİ ALINMAZ:
 *              bir yere yazılmaz, kapanmış satırların saf fonksiyonudur.
 *
 * ÖDÜL YOK, MAĞAZA YOK: ekranda satın alınabilecek hiçbir şey yoktur; mühür
 * "pays nothing" der ve ödeyecek alan yoktur. Zincir satırları (ROWS) çizilmez:
 * koşu geçmişi ucu yok (çekirdek ⑥).
 *
 * iOS'tan sapma (tek, gerekçeli): iOS okuma düşüşünü SÖYLEMEZ ("NO FALL YET" /
 * "0 OF 7 DAYS" basar). Burada okunamayan şey hata cümlesiyle söylenir,
 * okunmakta olan şey için sayı basılmaz (`kapiGorunumu`).
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { aileStili, useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { DefterEkrani, DefterKarti, SkMetin, Varis } from '../ortak/DefterKabugu';
import { DEFTER_YAZI, mono } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import { gunYazisi } from '../ortak/bicim';
import {
  atamaAni,
  desenAnahtari,
  dersOku,
  dususMu,
  kapiGorunumu,
  type Desen,
  type DersDurumu,
  type KayitPozisyonu,
} from './kayitSalonu.cekirdek';
import { kayitSalonuAcilis, useKayitDeposu, useSeriDeposu } from './kayitSalonu.servis';
import { kaldiracTamMetni, seciliParaDili } from '../../../sayi/sayi';

/** Ekranda çizilen EN FAZLA düşüş dosyası (iOS `dususler.prefix(12)`). */
export const DOSYA_TAVANI = 12;

/** iOS `.monoOlcekli(12, weight: .black).tracking(1)` — çift kodu. */
const SEMBOL_YAZISI: TextStyle = {
  ...aileStili('sfMono', 900),
  fontSize: 12,
  letterSpacing: 1,
  includeFontPadding: false,
};
/** iOS `.monoOlcekli(10, .regular)` — alan değeri. */
const DEGER_YAZISI = mono(10);

// ── Ortak parçalar ──────────────────────────────────────────────────────

const BolumBasligi: React.FC<{ baslik: string; alt: string }> = ({ baslik, alt }) => {
  const r = useTema().renk;
  return (
    <View style={styles.bolumBasligi}>
      <SkYazi rol="bolum" renk={r.metin}>{dt(baslik)}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt(alt)}</SkMetin>
    </View>
  );
};

/** ZERO LAW — boş durum bir hata değil, henüz yazılmamış bir sayfadır. Kilitli kapı kalan mesafeyi söyler. */
const BosDurum: React.FC<{ baslik: string; govde: string; sayac?: string; testID?: string }> = ({
  baslik,
  govde,
  sayac,
  testID,
}) => {
  const r = useTema().renk;
  return (
    <View testID={testID} style={styles.bosDurum}>
      <SkYazi rol="bolum" renk={r.metin} style={styles.saydam70}>{dt(baslik)}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt(govde)}</SkMetin>
      {sayac !== undefined ? <SkYazi testID={testID ? `${testID}-sayac` : undefined} rol="satir" renk={r.solukIkincil}>{sayac}</SkYazi> : null}
    </View>
  );
};

/** "Boş" ile "okuyamadım" AYNI ŞEKLE sahip olamaz (Proving düşüş bandıyla aynı rol). */
const OkumaHatasi: React.FC<{ mesaj: string; testID: string }> = ({ mesaj, testID }) => {
  const r = useTema().renk;
  return <SkMetin testID={testID} stil={DEFTER_YAZI.kucukOrta} renk={r.zarar}>{mesaj}</SkMetin>;
};

/** iOS `Image(systemName: "chevron.right")` — açıkken 90°. Yol koddur (yeni varlık yok). */
const Ok: React.FC<{ acik: boolean; renk: string }> = ({ acik, renk }) => (
  <View style={[styles.ok, acik ? styles.okAcik : null]}>
    <Svg width={11} height={11} viewBox="0 0 24 24">
      <Path d="M9 5l7 7-7 7" stroke={renk} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  </View>
);

// ── Başlık ───────────────────────────────────────────────────────────────

/**
 * Başlık GÖVDEDE (iOS: `.pageTitle` itilen yüzeyde çizilmiyordu). `recordhall.subtitle`
 * BASILMAZ: o cümle `recordhall.intro`nun ilk cümlesidir; ikisi üst üste aynı cümleyi okutuyordu.
 */
const BaslikBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="kayit-baslik" style={styles.baslik}>
      <SkMetin stil={DEFTER_YAZI.ekranBasligi} renk={r.metin} baslikRolu>{dt('recordhall.title')}</SkMetin>
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.62}>{dt('recordhall.intro')}</SkMetin>
    </DefterKarti>
  );
};

// ── ① Dosya ──────────────────────────────────────────────────────────────

/** iOS `sayi(_:)` — FACT SAYI KISALTILMAZ: çekirdeğin kanonik ondalığı aynen; yoksa `null` ("NONE SET"). */
const Alan: React.FC<{ anahtar: string; deger: string | null }> = ({ anahtar, deger }) => {
  const r = useTema().renk;
  return (
    <View testID="kayit-alan" style={styles.alan}>
      <SkYazi rol="satir" renk={r.soluk}>{dt(anahtar)}</SkYazi>
      <View style={styles.bosluk} />
      <SkMetin stil={DEGER_YAZISI} renk={deger === null ? r.solukIkincil : r.metin}>
        {deger ?? dt('recordhall.file.none')}
      </SkMetin>
    </View>
  );
};

const DosyaGovdesi: React.FC<{ d: KayitPozisyonu }> = ({ d }) => (
  <View testID="kayit-dosya-govde" style={styles.dosyaGovdesi}>
    <Alan anahtar="recordhall.file.entry" deger={d.entry} />
    <Alan anahtar="recordhall.file.liquidationLine" deger={d.liquidationLine} />
    <Alan anahtar="recordhall.file.yourLine" deger={d.stopLine} />
    <Alan anahtar="recordhall.file.yourTarget" deger={d.targetLine} />
    <Alan anahtar="recordhall.file.closingTick" deger={d.closePrice} />
    <Alan anahtar="recordhall.file.howItEnded" deger={dt('recordhall.file.ended.liquidation')} />
  </View>
);

const DosyaSatiri: React.FC<{ d: KayitPozisyonu; acik: boolean; degistir: () => void }> = ({ d, acik, degistir }) => {
  const r = useTema().renk;
  return (
    <View style={styles.dosya}>
      <Pressable
        testID="kayit-dosya-satir"
        accessibilityRole="button"
        accessibilityLabel={dtf('recordhall.a11y.file', d.symbol, d.power, dt('recordhall.file.ended.liquidation'))}
        onPress={() => {
          his('light');
          degistir();
        }}
        style={styles.dosyaSatiri}
      >
        <View style={styles.dosyaYazilari}>
          {/* ÖZEL AD — çift kodu çevrilmez. */}
          <SkMetin stil={SEMBOL_YAZISI} renk={r.metin}>{d.symbol}</SkMetin>
          <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{`${dt('recordhall.file.power')} ${kaldiracTamMetni(d.power, seciliParaDili())}`}</SkMetin>
          {/* HANGİ GÜN — tarihi olmayan yedi özdeş satır bir defter değil bir tekrardır. */}
          {d.closedAt ? <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{gunYazisi(d.closedAt)}</SkMetin> : null}
          <View style={styles.bosluk} />
          {/* Kendi çizgisini koymuş mu — dosyanın en ağır tek bilgisi. */}
          <SkYazi rol="satir" renk={r.solukIkincil}>
            {dt(d.stopLine === null ? 'recordhall.file.none' : 'recordhall.file.yourLine')}
          </SkYazi>
        </View>
        {/* AÇILIR OLDUĞUNU SÖYLEYEN İŞARET — dört alan satırın ARKASINDA. */}
        <Ok acik={acik} renk={r.solukIkincil} />
      </Pressable>
      {acik ? <DosyaGovdesi d={d} /> : null}
    </View>
  );
};

const DosyaBolumu: React.FC = () => {
  const r = useTema().renk;
  const sonuc = useKayitDeposu(s => s.veri);
  const hata = useKayitDeposu(s => s.hata);
  /** Açık olan dosyanın kimliği — aynı anda EN FAZLA BİR tane. */
  const [acikDosya, setAcikDosya] = useState<string | null>(null);
  const dususler = sonuc ? sonuc.dosyalar.filter(dususMu) : [];
  return (
    <DefterKarti testID="kayit-dosya-bolumu">
      <BolumBasligi baslik="recordhall.file.header" alt="recordhall.file.sub" />
      {hata !== undefined ? (
        <OkumaHatasi testID="kayit-dosya-hata" mesaj={hata} />
      ) : !sonuc ? null : dususler.length === 0 ? (
        <BosDurum testID="kayit-dosya-bos" baslik="recordhall.file.empty.title" govde="recordhall.file.empty.body" />
      ) : (
        <>
          {dususler.slice(0, DOSYA_TAVANI).map((d, indeks) => (
            <Varis key={d.id} sira={indeks}>
              <DosyaSatiri
                d={d}
                acik={acikDosya === d.id}
                degistir={() => setAcikDosya(acikDosya === d.id ? null : d.id)}
              />
            </Varis>
          ))}
          {/* DÜŞEN SATIR SESSİZ KALMAZ — ama oyuncunun ekranında da durmaz: teşhis
              yalnız geliştirme koşusunda (iOS `#if DEBUG`), yayında yok. */}
          {__DEV__ && sonuc.atlanan > 0 ? (
            <SkMetin testID="kayit-atlanan" stil={DEFTER_YAZI.monoDipnot} renk={r.solukIkincil}>
              {`DEBUG · ${sonuc.atlanan} satır çözülemedi`}
            </SkMetin>
          ) : null}
        </>
      )}
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt('recordhall.file.pricePath')}</SkMetin>
    </DefterKarti>
  );
};

// ── ② Desen + ③ Seans ────────────────────────────────────────────────────

/** Mühür ALTIN, açık seans nötr. Altın burada meşrudur: mühür kazanılmış bir kayıttır, satın alınamaz, geri alınamaz. */
const DersDurumuGorunumu: React.FC<{ durum: DersDurumu }> = ({ durum }) => {
  const r = useTema().renk;
  if (durum.tur === 'open') {
    return (
      <SkYazi testID="kayit-ders-acik" rol="eylem" renk={r.solukIkincil} accessibilityLabel={dt('recordhall.a11y.lesson.open')}>
        {durum.positionsSince > 0
          ? dtf('recordhall.lesson.open.since', durum.positionsSince)
          : dt('recordhall.lesson.open')}
      </SkYazi>
    );
  }
  return (
    <View testID="kayit-ders-alindi" style={styles.muhur} accessible accessibilityLabel={dt('recordhall.a11y.lesson.taken')}>
      <SkYazi testID="kayit-muhur-baslik" rol="bolum" renk={r.altinMetin}>{dt('recordhall.lesson.header')}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.monoDipnot} renk={r.altinMetin} saydamlik={0.7}>
        {dtf('recordhall.lesson.takenOn', durum.onAttempt)}
      </SkMetin>
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt('recordhall.lesson.body')}</SkMetin>
    </View>
  );
};

const DesenKarti: React.FC<{ desen: Desen; dosyalar: KayitPozisyonu[] }> = ({ desen, dosyalar }) => {
  const r = useTema().renk;
  const kok = desenAnahtari(desen);
  const atama = atamaAni(dosyalar);
  const ders = atama ? dersOku(desen, atama, dosyalar) : null;
  return (
    <View
      testID="kayit-desen-karti"
      style={styles.desenKarti}
      accessible
      accessibilityLabel={dtf('recordhall.a11y.pattern', dt(`${kok}.title`))}
    >
      <SkYazi rol="bolum" renk={r.metin}>{dt(`${kok}.title`)}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.metin} saydamlik={0.62}>{dt(`${kok}.body`)}</SkMetin>
      <SkYazi rol="satir" renk={r.soluk} style={styles.seansEtiketi}>{dt('recordhall.pattern.session')}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.kucukOrta} renk={r.metin} saydamlik={0.78}>{dt(`${kok}.session`)}</SkMetin>
      {ders ? <DersDurumuGorunumu durum={ders.durum} /> : null}
    </View>
  );
};

const DesenBolumu: React.FC = () => {
  const sonuc = useKayitDeposu(s => s.veri);
  const dosyaHatasi = useKayitDeposu(s => s.hata);
  const seri = useSeriDeposu(s => s.veri);
  const seriHatasi = useSeriDeposu(s => s.hata);
  const g = kapiGorunumu(sonuc?.dosyalar, dosyaHatasi, seri, seriHatasi);
  let icerik: React.ReactNode = null;
  if (g.tur === 'hata') {
    icerik = <OkumaHatasi testID="kayit-desen-hata" mesaj={g.mesaj} />;
  } else if (g.tur === 'kapi' && sonuc) {
    const k = g.kapi;
    if (k.tur === 'needFiles') {
      icerik = (
        <BosDurum
          testID="kayit-kapi-dosya"
          baslik="recordhall.pattern.empty.files.title"
          govde="recordhall.pattern.empty.files.body"
          sayac={dtf('recordhall.pattern.empty.files.count', k.have)}
        />
      );
    } else if (k.tur === 'needDays') {
      icerik = (
        <BosDurum
          testID="kayit-kapi-gun"
          baslik="recordhall.pattern.empty.days.title"
          govde="recordhall.pattern.empty.days.body"
          sayac={dtf('recordhall.pattern.empty.days.count', k.have)}
        />
      );
    } else if (k.desenler.length === 0) {
      icerik = <BosDurum testID="kayit-desen-yok" baslik="recordhall.pattern.none.title" govde="recordhall.pattern.none.body" />;
    } else {
      icerik = k.desenler.map((desen, indeks) => (
        <Varis key={desen.tur} sira={indeks}>
          <DesenKarti desen={desen} dosyalar={sonuc.dosyalar} />
        </Varis>
      ));
    }
  }
  return (
    <DefterKarti testID="kayit-desen-bolumu">
      <BolumBasligi baslik="recordhall.pattern.header" alt="recordhall.pattern.sub" />
      {icerik}
    </DefterKarti>
  );
};

const LoreBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="kayit-lore">
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('recordhall.lore')}</SkMetin>
    </DefterKarti>
  );
};

export const KayitSalonuEkrani: React.FC = () => {
  useEffect(kayitSalonuAcilis, []);
  return (
    <DefterEkrani yol="recordHall" testID="sk-defter-recordhall">
      <BaslikBlogu />
      <DosyaBolumu />
      <DesenBolumu />
      <LoreBlogu />
    </DefterEkrani>
  );
};

const styles = StyleSheet.create({
  baslik: { gap: 6 },
  bolumBasligi: { gap: 2, width: '100%' },
  bosDurum: { gap: 4, width: '100%' },
  saydam70: { opacity: 0.7 },
  dosya: { gap: 6, width: '100%' },
  dosyaSatiri: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8 },
  dosyaYazilari: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  bosluk: { flex: 1, minWidth: 6 },
  ok: { width: 11, height: 11 },
  okAcik: { transform: [{ rotate: '90deg' }] },
  dosyaGovdesi: { gap: 4, paddingLeft: 4 },
  alan: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  desenKarti: { gap: 4, width: '100%' },
  seansEtiketi: { marginTop: 2 },
  muhur: { gap: 2, marginTop: 2 },
});
