/**
 * `useTema()` — SK ekranlarının tek tema kapısı (A-7, 2026-10-01).
 *
 * Çekirdeğin TARİFİNİ (hex + alfa, aile adı, punto) RN stiline çevirir ve
 * etkin tema + yazı seçimi başına BİR KEZ kurar (önbellek): aynı tema aynı
 * nesnedir, `temaStili` üreticisi kimliğe göre önbellekler.
 *
 * Etkin tema sırası: yerel zorlama (`SkTemaKapsami`) → Classic kapsamı (Pro,
 * Classic paleti sabit) → oyuncunun seçimi → Default.
 *
 * Yazı stili RENK KOYMAZ (iOS `rdlYazi` gibi: aksan çağıranda); `rol` ise §0.3
 * rol tablosunun hazır stilidir — rengi tablonun söylediği rolden.
 */
import React, { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import { useFlagsStore } from '../../store/flagsStore';
import {
  BILESEN_ROLLERI,
  HAREKET_IOS,
  KIMLIK_RENKLERI,
  PALETLER,
  TEMA_ADLARI,
  VARSAYILAN_TEMA,
  YAZI_ROLLERI,
  acikMi,
  etkinTema,
  olcuTarifi,
  presetAdi,
  renkDizesi,
  renkSemasi,
  renkTarifi,
  ortuTarifi,
  cukurTarifi,
  golgeTarifi,
  kazimaTarifi,
  rolAilesi,
  yay,
  yaziPreseti,
  type HexAlfa,
  type OlcuTarifi,
  type RenkTarifi,
  type SkPalet,
  type SkTemaAdi,
  type SkYaziPreseti,
  type SkYaziRolu,
  type SkYaziSecimi,
} from './cekirdek';
import { aileStili } from './platform';
import { simdikiEtkinTema, simdikiYaziSecimi, temaKaydiniOku, useSkTemaDurumu } from './yonetici';

// ── Renkler (iOS `Color.rdl*` adlarıyla; A-10 kabuğunun `rdl()` biçimi) ──

const renkleriKur = (tarif: RenkTarifi, tema: SkTemaAdi) => {
  const s = (r: keyof RenkTarifi) => renkDizesi(tarif[r].hex, tarif[r].alfa);
  const h = ({ hex, alfa }: HexAlfa) => renkDizesi(hex, alfa);
  return {
    zemin: s('zemin'),
    kart: s('kart'),
    girdi: s('girdi'),
    cizgi: s('cizgi'),
    metin: s('metin'),
    soluk: s('soluk'),
    vurgu: s('vurgu'),
    kazanc: s('kazanc'),
    veri: s('veri'),
    zarar: s('zarar'),
    amber: s('amber'),
    kor: s('kor'),
    menekse: s('menekse'),
    /** `inkOnAccent` — yalnız vurgu dolgusunun mürekkebi. */
    vurguUstu: s('vurguUstu'),
    solukIkincil: s('solukIkincil'),
    metinYumusak: s('metinYumusak'),
    derinlik: s('derinlik'),
    tusGolgesi: s('tusGolgesi'),
    /** `rdlCam` = zemin %62 (M0 `.chrome`). */
    cam: s('cam'),
    /** `rdlBilgi` = vurgu %40 · `rdlBilgiCerceve` = soluk %40 (rol tablosu ⓘ). */
    bilgi: s('bilgi'),
    bilgiCerceve: s('bilgiCerceve'),
    /** Etkin çip zemini `accentFill()` = vurgu %10 — `SKRaySatiri`. */
    vurgu10: s('vurgu10'),
    vurguCerceve: s('vurguCerceve'),
    altinMetin: s('altinMetin'),
    /** X127 siyah rolleri (iOS `rdlOrtu` · `rdlCukur` · `rdlGolge` · `rdlKazima`): α çağrı yerinde. */
    ortu: (alfa: number) => h(ortuTarifi(tema, alfa)),
    cukur: (alfa: number) => h(cukurTarifi(tema, alfa)),
    golge: (alfa: number) => h(golgeTarifi(tema, alfa)),
    kazima: (alfa: number) => h(kazimaTarifi(tema, alfa)),
    ortuPaneli: s('ortuPaneli'),
    vurguUstuMetin: s('vurguUstuMetin'),
    /** Seçili kapsül tuşu zemini `tint %13` (0x21 = 33/255) — `SKAltNavigator`. `#RRGGBB` alır. */
    tint13: (renk: string) => renk + '21',
    /** Kanon adları: `brandCyan` bugün paletin vurgusudur. */
    brandCyan: s('vurgu'),
    brandAmber: s('amber'),
    brandRed: s('zarar'),
    brandGold: renkDizesi(KIMLIK_RENKLERI.brandGold),
    inkOnGold: renkDizesi(KIMLIK_RENKLERI.inkOnGold),
    coinBTC: renkDizesi(KIMLIK_RENKLERI.coinBTC),
    coinETH: renkDizesi(KIMLIK_RENKLERI.coinETH),
    coinSOL: renkDizesi(KIMLIK_RENKLERI.coinSOL),
  };
};
export type Rdl = ReturnType<typeof renkleriKur>;

// ── Yazı ─────────────────────────────────────────────────────────────────

const yaziKur = (rol: SkYaziRolu, preset: SkYaziPreseti): TextStyle => {
  const o = YAZI_ROLLERI[rol];
  return {
    ...aileStili(rolAilesi(rol, preset), o.agirlik),
    fontSize: o.punto,
    letterSpacing: o.aralikPt,
    textTransform: o.buyukHarf ? 'uppercase' : 'none',
    includeFontPadding: false,
  };
};

// ── Hareket (ms + reanimated yayı) ───────────────────────────────────────

const ms = (sn: number) => Math.round(sn * 1000);
export const HAREKET = {
  tapIn: ms(HAREKET_IOS.sure.tapIn),
  state: ms(HAREKET_IOS.sure.state),
  reveal: ms(HAREKET_IOS.sure.reveal),
  arrive: ms(HAREKET_IOS.sure.arrive),
  ceremony: ms(HAREKET_IOS.sure.ceremony),
  settle: ms(HAREKET_IOS.sure.settle),
  /** `panel`: yay 0,34 / 0,86 — çekmece, ⓘ, kapsül. */
  panel: yay(HAREKET_IOS.yay.panel),
  tapOut: yay(HAREKET_IOS.yay.tapOut),
  stagger: ms(HAREKET_IOS.stagger),
  staggerCap: HAREKET_IOS.staggerCap,
  breathPeriod: ms(HAREKET_IOS.breathPeriod),
} as const;

// ── Tema nesnesi ─────────────────────────────────────────────────────────

const rolleriKur = (renk: Rdl, yazi: Record<SkYaziRolu, TextStyle>, olcu: OlcuTarifi) => {
  const r = BILESEN_ROLLERI;
  const metinRolu = (ad: Exclude<keyof typeof r, 'kart' | 'bilgi'>): TextStyle => ({
    ...yazi[r[ad].yazi],
    color: renk[r[ad].renk],
  });
  return {
    etiket: metinRolu('etiket'),
    buyukDeger: metinRolu('buyukDeger'),
    /** Büyük değerin ekran başı kademesi (20). */
    ekranDegeri: { ...yazi.ekranDegeri, color: renk.metin } as TextStyle,
    bilgiGlif: { ...yazi.bilgi, color: renk.bilgi } as TextStyle,
    bilgiDaire: {
      width: olcu.bilgiCapi,
      height: olcu.bilgiCapi,
      borderRadius: olcu.bilgiCapi / 2,
      borderWidth: 1,
      borderColor: renk.bilgiCerceve,
      alignItems: 'center',
      justifyContent: 'center',
    } as ViewStyle,
    rozet: metinRolu('rozet'),
    rozetKutu: { height: olcu.rozetYuksekligi, justifyContent: 'center', alignItems: 'center' } as ViewStyle,
    dugme: metinRolu('dugme'),
    /** iOS `RDLTus.birincil`: vurgu dolgusu, mürekkebi `vurguUstu`. */
    dugmeKutu: { borderRadius: olcu.dugmeKosesi, backgroundColor: renk.vurgu } as ViewStyle,
    tus: metinRolu('tus'),
    tusKutu: { borderRadius: olcu.tusKosesi } as ViewStyle,
    satir: metinRolu('satir'),
    kartBasligi: metinRolu('kartBasligi'),
    kart: {
      backgroundColor: renk.kart,
      borderColor: renk.cizgi,
      borderWidth: 1,
      borderRadius: olcu.kartKosesi,
      padding: olcu.kartIcBosluk,
    } as ViewStyle,
    /** Terminalin yoğun kartı (§0.3: iç boşluk 10). */
    yogunKart: {
      backgroundColor: renk.kart,
      borderColor: renk.cizgi,
      borderWidth: 1,
      borderRadius: olcu.kartKosesi,
      padding: olcu.yogunKartIcBosluk,
    } as ViewStyle,
  };
};

export type Tema = {
  /** ÇİZİLEN tema (Classic kapsamında Pro). */
  ad: SkTemaAdi;
  gorunenAd: string;
  acik: boolean;
  renkSemasi: 'light' | 'dark';
  palet: SkPalet;
  /** Hex + alfa (ölçüm ve test için). */
  tarif: RenkTarifi;
  renk: Rdl;
  olcu: OlcuTarifi;
  yaziSecimi: SkYaziSecimi | null;
  preset: SkYaziPreseti;
  /** Ekranda gerçekten çizilen aile(ler) — seçici bunu yazar (iOS `preset.ad`). */
  presetAdi: string;
  /** Rol başına yazı stili, RENKSİZ. */
  yazi: Record<SkYaziRolu, TextStyle>;
  /** §0.3 rol tablosu — renkli, hazır. */
  rol: ReturnType<typeof rolleriKur>;
  hareket: typeof HAREKET;
};

const onbellek = new Map<string, Tema>();

/** Etkin tema + yazı seçimi başına tek nesne. */
export const temaKur = (ad: SkTemaAdi, yaziSecimi: SkYaziSecimi | null = null): Tema => {
  const anahtar = `${ad}|${yaziSecimi ?? 'auto'}`;
  const var_ = onbellek.get(anahtar);
  if (var_) return var_;
  const tarif = renkTarifi(ad);
  const renk = renkleriKur(tarif, ad);
  const olcu = olcuTarifi(ad);
  const preset = yaziPreseti(ad, yaziSecimi);
  const yazi = Object.fromEntries(
    (Object.keys(YAZI_ROLLERI) as SkYaziRolu[]).map(r => [r, yaziKur(r, preset)]),
  ) as Record<SkYaziRolu, TextStyle>;
  const tema: Tema = {
    ad,
    gorunenAd: TEMA_ADLARI[ad],
    acik: acikMi(ad),
    renkSemasi: renkSemasi(ad),
    palet: PALETLER[ad],
    tarif,
    renk,
    olcu,
    yaziSecimi,
    preset,
    presetAdi: presetAdi(preset),
    yazi,
    rol: rolleriKur(renk, yazi, olcu),
    hareket: HAREKET,
  };
  onbellek.set(anahtar, tema);
  return tema;
};

// ── Kapı ─────────────────────────────────────────────────────────────────

const TemaZorlamasi = createContext<SkTemaAdi | null>(null);

/**
 * Bir alt ağacı belirli bir temada çizer (ör. h.54: uyanık klavye her temada
 * Focus görünümü; seçici önizlemesi; test). Oyuncunun seçimini DEĞİŞTİRMEZ.
 */
export const SkTemaKapsami = ({ tema, children }: { tema: SkTemaAdi; children: ReactNode }) => (
  <TemaZorlamasi.Provider value={tema}>{children}</TemaZorlamasi.Provider>
);

export const useTema = (): Tema => {
  const zorla = useContext(TemaZorlamasi);
  const secilen = useSkTemaDurumu(s => s.tema);
  const yaziSecimi = useSkTemaDurumu(s => s.yaziSecimi);
  const kapsam = useFlagsStore(s => s.kabuk);
  useEffect(temaKaydiniOku, []);
  const ad = zorla ?? etkinTema(secilen, kapsam);
  // iOS `TemaYonetici.yazi`: Classic kapsamında yazı seçimi uygulanmaz.
  return temaKur(ad, kapsam === 'classic' && !zorla ? null : yaziSecimi);
};

// ── Hook dışı okuma (A-10 kabuğunun geçici dosyasının adları) ─────────────
//
// ⚠ Bu üçü TEPKİSİZDİR: çağrıldığı anın etkin temasını okur, değişince
//   bileşeni yeniden çizdirmez. Kabuk bugün `rdl()`/`yaziRolu()` çağırıyor ve
//   seçici kapalıyken (yalnız Default) bu doğru sonuç verir; tepkili yol
//   `useTema()`dır. Kabuğun göçü A-10 sahibinin işi (DURUM notu).

/** iOS `Color.rdl*` — etkin temanın (ya da verilenin) renkleri. */
export const rdl = (ad: SkTemaAdi = simdikiEtkinTema()): Rdl => temaKur(ad).renk;

/** iOS `.rdlYazi(rol)` — renksiz yazı stili, etkin tema + yazı seçimiyle. */
export const yaziRolu = (rol: SkYaziRolu): TextStyle => temaKur(simdikiEtkinTema(), simdikiYaziSecimi()).yazi[rol];

/**
 * SK kabuğunun ölçüleri (Default teması; modül düzeyinde `StyleSheet.create`
 * için sabit). Temaya bağlı olanlar (Pro'da kart köşesi 12) → `useTema().olcu`.
 */
export const OLCU = olcuTarifi(VARSAYILAN_TEMA);
