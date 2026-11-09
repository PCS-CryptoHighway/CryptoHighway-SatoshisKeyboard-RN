/**
 * THE DAY LEDGER (GÜN DEFTERİ) — `dayLedger` yolunun Android ekranı (A-17;
 * iOS `Components/DayLedger/DayLedgerView.swift`).
 *
 * TEZ (iOS): dört saat döner, biri dönmez. Bugün harcadığın her hak dört
 * katmanda — GÜN · HAFTA · SEZON · KALICI. Dördüncünün saati YOKTUR: oynamadığın
 * bir gün onu düşüremez ve onu yükseltecek satılık hiçbir şey yoktur.
 *
 * iOS'tan taşınan kararlar (her biri orada ölçülmüş):
 *   · HİÇBİR SAYI BURADA HESAPLANMAZ — kararlar çekirdekte (`gunDefteri.cekirdek.ts`).
 *   · SUNUCU SUSUYORSA SATIR ÇİZİLMEZ; boş ritim BAŞLIK DA BASMAZ.
 *   · SESSİZ KAYIP SÖZE DÖKÜLÜR — her DOLAN satır KENDİ cümlesini yazar
 *     (`dayLedger.day.capFull`); HXP tesellisi yalnız bir HXP satırı dolunca.
 *   · SAHTE ACİLİYET YOK — saat cümlesi bir ROTASYON BEYANIDIR, geri sayım yok.
 *   · SATILMAZ — bu yüzeyde satın alınabilecek öge SIFIR.
 *   · ALTIN YALNIZ KALICI SAYIDA; dolan kota SÖNER (ödül rozeti değil).
 *   · AÇIKLAMA TEK — aynı anda en fazla bir satırın ⓘ açıklaması açık.
 *   · HAREKET tek atış satır varışı; azaltılmış harekette gecikme SIFIR.
 *
 * iOS'tan ayrılan yerler (gerekçeli):
 *   · OKUMA HATASI SÖYLENİR: iOS sezon/zincir/ilerleme okumaları sessiz düşer
 *     ve defter "boş" der. Burada düşen okuma kendi cümlesiyle basılır; "boş"
 *     yalnız üç okuma da YERLEŞİP hiçbiri düşmediyse söylenir (okunurken
 *     "bugün hiç yazılmadı" demek de bir yalandır).
 *   · KAYNAK İZİ KODU (`SKIzKodu("SZAYXQBK")`) ÇİZİLMEZ: iOS kuralı "sahne
 *     yoksa kod yok"; RN kabuğunda kaynak izi sahnesi henüz kurulmadı.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../../harf/Metin';
import { aileStili, useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { SkIkon } from '../../../kabuk/SkIkon';
import { his } from '../../../kabuk/his';
import { DefterEkrani, DefterKarti, SkMetin, Varis, YuzeyKarti } from '../ortak/DefterKabugu';
import { DEFTER_YAZI, mono } from '../ortak/stil';
import { dt, dtf } from '../ortak/metin';
import {
  RITIMLER,
  a11yAnahtari,
  cizilecekler,
  donerMi,
  doluMu,
  doluSayilari,
  girdiKur,
  hxpTesellisiGerekliMi,
  kotaCumlesiGerekliMi,
  ritimBaslikAnahtari,
  ritimSaatAnahtari,
  sayiMetni,
  sayiRengiRolu,
  type Cizilecek,
  type GunDefteriOkuma,
  type GunDefteriRitim,
} from './gunDefteri.cekirdek';
import { gunDefteriOkuIfStale, useIlerlemeDeposu, useSezonDeposu, useZincirDeposu } from './gunDefteri.servis';
import { WhatRemainsSerit } from './WhatRemainsSerit';

/** iOS `.monoOlcekli(12, weight: .black)` — sayı TEK RAKAM DİLİYLE. */
const SAYI_YAZISI = { ...mono(12, 700), ...aileStili('sfMono', 900) };

/**
 * VoiceOver/TalkBack cümlesi (iOS `a11yCumlesi`). Kota DOLDUĞUNDA ayrı cümle:
 * "doldu" tek başına "boşuna mı oynuyorum" dedirtir; ikinci yarı (koşular
 * sayılmaya devam ediyor) birincisi kadar önemlidir.
 */
export const a11yCumlesi = (ad: string, o: GunDefteriOkuma): string => {
  const anahtar = a11yAnahtari(o);
  if (!anahtar || o.tur === 'yok') return ad;
  if (o.tur === 'kotali') {
    if (o.kullanilan === 0) return dtf(anahtar, ad);
    return doluMu(o) ? dtf(anahtar, ad, o.tavan) : dtf(anahtar, ad, o.kullanilan, o.tavan);
  }
  return o.deger === 0 ? dtf(anahtar, ad) : dtf(anahtar, ad, `${o.deger}`);
};

// ── Başlık ───────────────────────────────────────────────────────────────

/** iOS `baslikBlogu` — başlık GÖVDEDE, kart içinde; mantra [K] çevrilmez, altın metin. */
const BaslikBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="gun-defteri-baslik" style={styles.kart6}>
      <SkMetin stil={DEFTER_YAZI.ekranBasligi} renk={r.metin} baslikRolu>{dt('dayLedger.title')}</SkMetin>
      <SkYazi rol="mantra" renk={r.altinMetin}>{dt('dayLedger.mantra')}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.62}>{dt('dayLedger.intro')}</SkMetin>
    </DefterKarti>
  );
};

// ── Satır ────────────────────────────────────────────────────────────────

const DefterSatiri: React.FC<{ c: Cizilecek; acik: boolean; degistir: () => void }> = ({ c, acik, degistir }) => {
  const r = useTema().renk;
  const ad = dt(c.satir.adAnahtari);
  const sayi = sayiMetni(c.okuma) ?? '';
  return (
    <View
      testID={`gun-defteri-satir-${c.id}`}
      accessible
      accessibilityLabel={a11yCumlesi(ad, c.okuma)}
      accessibilityHint={dt('dayLedger.a11y.rowInfo')}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={degistir}
      style={styles.satirKoku}
    >
      <View style={styles.satir}>
        <SkMetin stil={DEFTER_YAZI.satirDegeri} renk={r.metin} saydamlik={0.86} style={styles.esnek}>{ad}</SkMetin>
        <View style={styles.bosluk8} />
        {/* Sayı TEK RAKAM DİLİYLE: kısaltma yok, yuvarlama yok. */}
        <Text testID={`gun-defteri-sayi-${c.id}`} style={[SAYI_YAZISI, { color: r[sayiRengiRolu(c)] }]}>{sayi}</Text>
        {/* Salt okunur açıklama — düğme bir şey SATMAZ, açar. İzole ses YOK. */}
        <Pressable
          testID={`gun-defteri-bilgi-${c.id}`}
          accessibilityRole="button"
          accessibilityLabel={dt('dayLedger.a11y.rowInfo')}
          onPress={() => {
            his('light');
            degistir();
          }}
          style={styles.bilgiDugmesi}
        >
          <SkIkon ad="info.circle" boy={12} renk={r.soluk} />
        </Pressable>
      </View>
      {acik ? (
        <SkMetin testID={`gun-defteri-aciklama-${c.id}`} stil={DEFTER_YAZI.dipnot} renk={r.soluk}>
          {dt('dayLedger.info.source')}
        </SkMetin>
      ) : null}
    </View>
  );
};

// ── Katman (bir ritim) ───────────────────────────────────────────────────

const Katman: React.FC<{
  ritim: GunDefteriRitim;
  satirlar: Cizilecek[];
  acikAciklama: string | null;
  ac: (id: string) => void;
}> = ({ ritim, satirlar, acikAciklama, ac }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID={`gun-defteri-katman-${ritim}`}>
      <View style={styles.katmanBasligi}>
        <SkYazi testID={`gun-defteri-ritim-${ritim}`} rol="bolum" renk={donerMi(ritim) ? r.metin : r.brandGold}>
          {dt(ritimBaslikAnahtari(ritim))}
        </SkYazi>
        {/* Saat cümlesi bir BEYANDIR: ne kadar kaldığını değil, ne zaman döndüğünü söyler. */}
        <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt(ritimSaatAnahtari(ritim))}</SkMetin>
      </View>
      {satirlar.map((c, i) => (
        <Varis key={c.id} sira={i}>
          <DefterSatiri c={c} acik={acikAciklama === c.id} degistir={() => ac(c.id)} />
        </Varis>
      ))}
      {/* KALICI katmanın beyanı katmanın SONUNDA: önce sayılar, sonra neden düşmedikleri. */}
      {ritim === 'KALICI' ? (
        <>
          <View style={styles.ustPay6}>
            <WhatRemainsSerit />
          </View>
          <SkMetin testID="gun-defteri-kalici-beyan" stil={DEFTER_YAZI.kucuk} renk={r.altinMetin} saydamlik={0.78}>
            {dt('dayLedger.permanent.claim')}
          </SkMetin>
        </>
      ) : null}
    </DefterKarti>
  );
};

// ── Kota bloğu (sessiz kaybın sesi) ──────────────────────────────────────

const KotaBlogu: React.FC<{ dolanlar: Cizilecek[] }> = ({ dolanlar }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="gun-defteri-kota" style={styles.kart6}>
      {/* HER DOLAN SATIR KENDİ CÜMLESİNİ YAZAR — sabit cümle ekranın kendi sayısını yalanlıyordu. */}
      {dolanlar.map(c => {
        const s = doluSayilari(c.okuma);
        return s ? (
          <SkMetin key={c.id} testID={`gun-defteri-dolu-${c.id}`} stil={DEFTER_YAZI.kucukOrta} renk={r.solukIkincil}>
            {dtf('dayLedger.day.capFull', dt(c.satir.adAnahtari), s.kullanilan, s.tavan)}
          </SkMetin>
        ) : null;
      })}
      {/* TESELLİ AYRI CÜMLE, AYRI KAPSAM: yalnız bir HXP satırı dolduğunda doğru. */}
      {hxpTesellisiGerekliMi(dolanlar.map(c => c.satir.kimlik)) ? (
        <SkMetin testID="gun-defteri-teselli" stil={DEFTER_YAZI.kucukOrta} renk={r.solukIkincil}>
          {dt('dayLedger.day.capFull.hxp')}
        </SkMetin>
      ) : null}
      {/* Tavan OLAY sayar, puan değil — ×2 penceresinde de yerinde durur. */}
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt('dayLedger.cap.counts')}</SkMetin>
    </DefterKarti>
  );
};

// ── Boş durum (ZERO LAW) · lore ──────────────────────────────────────────

/** Boş defter bir HATA değildir: henüz yazılmamış bir sayfadır. Suçlamaz, satmaz. */
const BosDurum: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="gun-defteri-bos">
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.62}>{dt('dayLedger.empty')}</SkMetin>
    </DefterKarti>
  );
};

const LoreBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="gun-defteri-lore">
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('dayLedger.lore')}</SkMetin>
    </DefterKarti>
  );
};

// ── Ekran ────────────────────────────────────────────────────────────────

export const GunDefteriEkrani: React.FC = () => {
  const sezon = useSezonDeposu(s => s.veri);
  const sezonHata = useSezonDeposu(s => s.hata);
  const zincir = useZincirDeposu(s => s.veri);
  const zincirHata = useZincirDeposu(s => s.hata);
  const ilerleme = useIlerlemeDeposu(s => s.veri);
  const ilerlemeHata = useIlerlemeDeposu(s => s.hata);
  /** Açıklaması açık olan satırın kimliği — aynı anda EN FAZLA BİR tane. */
  const [acikAciklama, setAcikAciklama] = useState<string | null>(null);

  // Sayılar sunucudan okunur, telefonda hesaplanmaz.
  useEffect(gunDefteriOkuIfStale, []);

  const tumSatirlar = useMemo(() => cizilecekler(girdiKur(sezon, zincir, ilerleme)), [sezon, zincir, ilerleme]);
  const dolanlar = tumSatirlar.filter(c => doluMu(c.okuma));
  // Aynı ağ hatası üç okumada üç kez basılmaz.
  const hatalar = [...new Set([sezonHata, zincirHata, ilerlemeHata].filter((h): h is string => h !== undefined))];
  const yerlesti =
    (sezon !== undefined || sezonHata !== undefined) &&
    (zincir !== undefined || zincirHata !== undefined) &&
    (ilerleme !== undefined || ilerlemeHata !== undefined);
  const ac = (id: string) => setAcikAciklama(a => (a === id ? null : id));

  return (
    <DefterEkrani yol="dayLedger" testID="sk-defter-gun-defteri">
      <BaslikBlogu />
      {hatalar.map(h => (
        <YuzeyKarti key={h} testID="gun-defteri-hata" mesaj={h} />
      ))}
      {tumSatirlar.length === 0 ? (
        yerlesti && hatalar.length === 0 ? <BosDurum /> : null
      ) : (
        <>
          {RITIMLER.map(ritim => {
            const satirlar = tumSatirlar.filter(c => c.satir.ritim === ritim);
            return satirlar.length > 0 ? (
              <Katman key={ritim} ritim={ritim} satirlar={satirlar} acikAciklama={acikAciklama} ac={ac} />
            ) : null;
          })}
          {kotaCumlesiGerekliMi(tumSatirlar.map(c => c.okuma)) ? <KotaBlogu dolanlar={dolanlar} /> : null}
        </>
      )}
      <LoreBlogu />
    </DefterEkrani>
  );
};

const styles = StyleSheet.create({
  kart6: { gap: 6 },
  katmanBasligi: { gap: 2 },
  satirKoku: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  esnek: { flexShrink: 1 },
  bosluk8: { flex: 1, minWidth: 8 },
  bilgiDugmesi: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ustPay6: { marginTop: 6 },
});
