/**
 * THE PROOF LOCKER (KAZANIM DOLABI) — `kazanimDolabi` yolunun Android ekranı
 * (A-17; iOS `Components/Locker/KazanimDolabiView.swift`).
 *
 * Üç ray, tek sıra — hepsi KAZANIMLA açılır:
 *   · NÖBET   — kırılmayan gün. Hiçbir şey kırılmış bir zinciri geri getirmez.
 *   · KAVŞAK  — sezon kademeleri. Ücretsiz şerit GÜNLE ödenir, parayla asla.
 *   · MÜHÜR   — haftayı bir Order alır, bir oyuncu değil. Katkı yoksa mühür yok.
 *
 * iOS'tan taşınan kararlar:
 *   · HER KAPI CAMDAN — kilitli karo soluk çizilmez, gizlenmez, "devre dışı"
 *     demez: tam çizilir, ANAHTARINI yazar, DÜĞMEDİR ve onu kazandıracak
 *     ekrana götürür (mağazaya DEĞİL).
 *   · SIFIRDA KAZANILMIŞ-GÖRÜNÜM YOK — boş durum rakam değil CÜMLE (ZERO LAW).
 *   · ALTIN YALNIZ KANITTA — satın alınan `kervanAltini`, kilitli `brandMuted`;
 *     başlıktaki sayaç YALNIZ kanıtı sayar.
 *   · Tek atış varış + kademe (`Varis`); azaltılmış harekette kayma sıfır.
 *
 * Sapma (bağlayıcı kural): okunamayan kaynak varsayılana DÜŞMEZ — kendi hata
 * cümlesini söyler, karoları çizilmez; sayaç ve boş durum üç kaynak da
 * okunmadan basılmaz (`dolap.servis.ts › dolapGorunumu`).
 */
import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTema, type Rdl } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { yolYurut } from '../../../kabuk/yol';
import { DefterEkrani, DefterKarti, SkMetin, Varis, YuzeyKarti } from '../ortak/DefterKabugu';
import { DEFTER_YAZI } from '../ortak/stil';
import { dt, dtf, iosBicim } from '../ortak/metin';
import {
  DOLAP_RAYLARI,
  HEDEF_ALANI_PT,
  RAY_VARIS_YOLU,
  anahtarArgumanlari,
  halAnahtari,
  kuralAnahtari,
  varisAnahtari,
  type DolapKarosu,
  type DolapRayi,
  type KaroHali,
} from './dolap.cekirdek';
import {
  dolapGorunumu,
  dolapOkuIfStale,
  useDolapOrderDeposu,
  useDolapSezonDeposu,
  useDolapSinyalDeposu,
} from './dolap.servis';

/** Reçete cümlesi — argümanları ÇEKİRDEK verir, görünüm uydurmaz (iOS `anahtarCumlesi`). */
export const anahtarCumlesi = (karo: DolapKarosu): string => {
  const args = anahtarArgumanlari(karo);
  return args.length === 0 ? dt(karo.anahtarAnahtari) : iosBicim(dt(karo.anahtarAnahtari), args);
};

/** iOS `locker.a11y.tile` — hâl, varış, anahtar. */
export const karoErisimEtiketi = (karo: DolapKarosu): string =>
  dtf('locker.a11y.tile', dt(halAnahtari(karo)), dt(varisAnahtari(karo)), anahtarCumlesi(karo));

/**
 * Karo rengi — çekirdeğin token kararının aynası (iOS `karoRengi`).
 * ⚠ `kervanAltini` RN temasında HENÜZ YOK (iOS `Color.kervanAltini`). Tema
 *   eklenene dek satın alınan karo nötr METİN rengini alır — ASLA `brandGold`
 *   (kazanılmış dili) ve asla yaklaşık bir sarı (iOS: "yaklaşık eşleme yapılmaz").
 */
export const karoRengi = (hal: KaroHali, r: Rdl): string => {
  switch (hal) {
    case 'kazanilmis':
      return r.brandGold;
    case 'satinAlinmis':
      return (r as Rdl & { kervanAltini?: string }).kervanAltini ?? r.metin;
    case 'kilitli':
      return r.soluk;
  }
};

const BaslikBlogu: React.FC<{ sayac: { kazanilmis: number; toplam: number } | null }> = ({ sayac }) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="dolap-baslik" style={styles.dar}>
      {/* X89 · iOS X74: ekranın adı gövdede. Çubuktaki `sk.cekmece.locker` çekmece satırının adıdır. */}
      <SkMetin testID="dolap-ekran-basligi" stil={DEFTER_YAZI.ekranBasligi} renk={r.metin} baslikRolu>
        {dt('locker.title')}
      </SkMetin>
      {/* Sayaç YALNIZ kanıtı sayar — satın alınan aynı paydaya girmez. */}
      {sayac ? (
        <SkYazi testID="dolap-sayac" rol="satir" renk={r.altinMetin}>
          {dtf('locker.counter', sayac.kazanilmis, sayac.toplam)}
        </SkYazi>
      ) : null}
      <SkMetin stil={DEFTER_YAZI.altBaslik} renk={r.metin} saydamlik={0.62}>{dt('locker.subtitle')}</SkMetin>
    </DefterKarti>
  );
};

/** ZERO LAW — rakam değil KELİME. */
const BosDurum: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="dolap-bos" style={styles.dar}>
      <SkYazi rol="bolum" renk={r.metin} style={styles.bosBaslik}>{dt('locker.empty.title')}</SkYazi>
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('locker.empty.body')}</SkMetin>
    </DefterKarti>
  );
};

/** Kilitli karo da DÜĞMEDİR: dokunulur ve kazandıran ekrana götürür. */
const KaroSatiri: React.FC<{ karo: DolapKarosu; git: (ray: DolapRayi) => void }> = ({ karo, git }) => {
  const r = useTema().renk;
  return (
    <Pressable
      testID={`dolap-karo-${karo.id}`}
      accessibilityRole="button"
      accessibilityLabel={karoErisimEtiketi(karo)}
      accessibilityHint={dt('locker.a11y.hint')}
      onPress={() => {
        his('light');
        git(karo.ray);
      }}
      style={styles.karo}
    >
      <View style={styles.karoUst}>
        <SkYazi testID="dolap-karo-hal" rol="satir" renk={karoRengi(karo.hal, r)}>{dt(halAnahtari(karo))}</SkYazi>
        <View style={styles.ara} />
        <SkMetin stil={DEFTER_YAZI.monoDipnot} renk={r.solukIkincil}>{dt(varisAnahtari(karo))}</SkMetin>
      </View>
      {/* ANAHTAR — kilitli karo da bunu taşır; hedef GİZLENMEZ. */}
      <SkMetin testID="dolap-karo-anahtar" stil={DEFTER_YAZI.kucuk} renk={r.metin} saydamlik={0.72}>
        {anahtarCumlesi(karo)}
      </SkMetin>
    </Pressable>
  );
};

const RayBolumu: React.FC<{ ray: DolapRayi; karolar: DolapKarosu[]; git: (ray: DolapRayi) => void }> = ({
  ray,
  karolar,
  git,
}) => {
  const r = useTema().renk;
  return (
    <DefterKarti testID={`dolap-ray-${ray}`}>
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{dt(kuralAnahtari(ray))}</SkMetin>
      {karolar.map((karo, indeks) => (
        <Varis key={karo.id} sira={indeks}>
          <KaroSatiri karo={karo} git={git} />
        </Varis>
      ))}
    </DefterKarti>
  );
};

const LoreBlogu: React.FC = () => {
  const r = useTema().renk;
  return (
    <DefterKarti testID="dolap-lore">
      <SkMetin stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{dt('locker.lore')}</SkMetin>
    </DefterKarti>
  );
};

export const DolapEkrani: React.FC = () => {
  const navigation = useNavigation();
  const sinyal = useDolapSinyalDeposu(s => s.veri);
  const sinyalHata = useDolapSinyalDeposu(s => s.hata);
  const sezon = useDolapSezonDeposu(s => s.veri);
  const sezonHata = useDolapSezonDeposu(s => s.hata);
  const order = useDolapOrderDeposu(s => s.veri);
  const orderHata = useDolapOrderDeposu(s => s.hata);
  useEffect(() => dolapOkuIfStale(), []);

  const gorunum = useMemo(() => dolapGorunumu({ sinyal, sezon, order }), [sinyal, sezon, order]);
  const hatalar: Record<DolapRayi, string | undefined> = { nobet: sinyalHata, kavsak: sezonHata, muhur: orderHata };

  /** iOS `varisaGit(_:)` — `SKYol` adıyla (kabuğun `yolYurut`u). */
  const git = (ray: DolapRayi) => {
    yolYurut(RAY_VARIS_YOLU[ray], navigation as never);
  };

  return (
    <DefterEkrani yol="kazanimDolabi" testID="sk-defter-dolap">
      <BaslikBlogu sayac={gorunum.sayac} />
      {gorunum.bos ? <BosDurum /> : null}
      {DOLAP_RAYLARI.map(ray => {
        const rayKarolari = gorunum.karolar.filter(k => k.ray === ray);
        const hata = hatalar[ray];
        return (
          <React.Fragment key={ray}>
            {/* "Okuyamadım" ile "boş" AYNI ŞEKLE sahip olamaz — kaynağın kendi cümlesi. */}
            {hata !== undefined ? <YuzeyKarti testID={`dolap-hata-${ray}`} mesaj={hata} /> : null}
            {rayKarolari.length > 0 ? <RayBolumu ray={ray} karolar={rayKarolari} git={git} /> : null}
          </React.Fragment>
        );
      })}
      <LoreBlogu />
    </DefterEkrani>
  );
};

const styles = StyleSheet.create({
  /** iOS `VStack(spacing: 4)` — başlık ve boş durum. */
  dar: { gap: 4 },
  bosBaslik: { opacity: 0.72 },
  /** iOS `.frame(maxWidth: .infinity, minHeight: 44)` + `VStack(spacing: 4)`. */
  karo: { width: '100%', minHeight: HEDEF_ALANI_PT, gap: 4, justifyContent: 'center' },
  /** iOS `HStack(alignment: .firstTextBaseline, spacing: 8)`. */
  karoUst: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  /** iOS `Spacer(minLength: 6)`. */
  ara: { flex: 1, minWidth: 6 },
});
