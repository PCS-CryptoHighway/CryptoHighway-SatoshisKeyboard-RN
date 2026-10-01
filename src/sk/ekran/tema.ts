/**
 * CH EKRANLARININ RENK ROLLERİ (A-12 · M1-E'nin Android karşılığı).
 *
 * ═══ KURAL (M1E-MIMARI-NOTU §5 · iOS `Color.swift` rdl* rolleri) ═══════════
 * Bir ekran rengi YAZMAZ, ROL ister: `r('soluk', K.white60)`.
 *   · İlk argüman ROL — SK'de ekranın ne göstereceği (seçili temanın paleti).
 *   · İkinci argüman CLASSIC değeri — Classic kabuğunda bugünkü bayt
 *     (`klasik.ts`; §9 D8 "Android Classic = bugünkü RN kabuğu aynen").
 *   · Üçüncü (isteğe bağlı) α — yalnız SK'de, rolün rengine uygulanır
 *     (`r('vurgu', K.cyan10, 0.1)`: Classic `#20FFEA1A`, SK vurgu %10).
 * Aynı rol = aynı görünüm (§0.3 rol kuralları): Classic'teki on farklı soluk
 * gri SK'de TEK `soluk` olur. iOS `rdlSolukIkincil`in ilkesiyle aynı —
 * Classic'te değer korunur, SK'de rol paletten okunur.
 *
 * ═══ TEMA EVİ — TEK IMPORT SATIRI ═══════════════════════════════════════════
 * Paletler bugün kabuğun GEÇİCİ evinde (`src/sk/kabuk/tema.ts`, A-10). A-7
 * (`src/sk/tema`) gelince YALNIZ aşağıdaki `TEMA_EVI` satırı değişir; adlar
 * (`PALETLER`, `AKTIF_TEMA`, `SkPalet`, `SkTemaAdi`, `yaziRolu`, `OLCU`) iOS
 * adlarıyla aynı tutuldu ki taşınma bir import değişikliği olsun.
 *
 * ═══ PERF (M1E §6 "token göçü kare başına iş eklemez") ══════════════════════
 * `ekranStili` her stil tablosunu çözüm anahtarı başına BİR KEZ kurar
 * (`classic` · `default` · `simple` · `focus` → en çok 4); render'da formül
 * yok. `renkCozucu` da anahtar başına tek fonksiyon (önbellek).
 */
import { StyleSheet } from 'react-native';
import * as TEMA_EVI from '../tema';
import { useFlagsStore } from '../../store/flagsStore';

export type SkPalet = TEMA_EVI.SkPalet;
export type SkTemaAdi = TEMA_EVI.SkTemaAdi;
export const PALETLER = TEMA_EVI.PALETLER;
export const yaziRolu = TEMA_EVI.yaziRolu;
export const OLCU = TEMA_EVI.OLCU;
export type SkYaziRolu = TEMA_EVI.SkYaziRolu;

/**
 * SK rolleri — iOS `Color.rdl*` ile bire bir (adlar Türkçe kökten):
 *   zemin · derinlik (h.49) · kart · girdi · cizgi
 *   metin · metinYumusak · soluk · solukIkincil
 *   vurgu · vurguUstu · bilgi · kazanc · zarar · veri · amber · kor · menekse
 *   altinMetin (E1-7: altın YAZI; koyu temada kimlik, açıkta amber) · cam
 * Temaya BAĞLANMAYANLAR (SK'de de Classic değeri):
 *   perde (karartma örtüsü) · golge (`shadowColor`) · kimlik (altın dolgu,
 *   coin markası, kademe/nadirlik rengi, doktrin aksanı — G6 "altın kimliktir").
 */
export type SkRol =
  | 'zemin'
  | 'derinlik'
  | 'kart'
  | 'girdi'
  | 'cizgi'
  | 'metin'
  | 'metinYumusak'
  | 'soluk'
  | 'solukIkincil'
  | 'vurgu'
  | 'vurguUstu'
  | 'bilgi'
  | 'kazanc'
  | 'zarar'
  | 'veri'
  | 'amber'
  | 'kor'
  | 'menekse'
  | 'altinMetin'
  | 'cam'
  | 'perde'
  | 'golge'
  | 'kimlik';

export type RenkFn = (rol: SkRol, klasik: string, alfa?: number) => string;

/** Ekranın çözüm anahtarı: Classic kabuğu ya da SK'nin seçili teması. */
export type CozumAnahtari = 'classic' | SkTemaAdi;

const ACIK_TEMALAR: ReadonlySet<SkTemaAdi> = new Set<SkTemaAdi>(['simple', 'focus']);

const hexRgba = (hex6: string, alfa: number): string => {
  if (alfa >= 1) return `#${hex6}`;
  const r = parseInt(hex6.slice(0, 2), 16);
  const g = parseInt(hex6.slice(2, 4), 16);
  const b = parseInt(hex6.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alfa})`;
};

/** İki 6 haneli hex'in doğrusal karışımı — iOS `TemaYonetici.karisim`. */
export const karisim = (a: string, b: string, oran: number): string => {
  const kanal = (i: number) => {
    const ka = parseInt(a.slice(i, i + 2), 16);
    const kb = parseInt(b.slice(i, i + 2), 16);
    return Math.round(ka + (kb - ka) * oran)
      .toString(16)
      .toUpperCase()
      .padStart(2, '0');
  };
  return kanal(0) + kanal(2) + kanal(4);
};

/** h.49 · D4: zemin↔metin %6 (koyu temada); açık temada derinlik = zemin (E1-4). */
export const DERINLIK_ORANI = 0.06;
export const derinlikHex = (tema: SkTemaAdi): string => {
  const p = PALETLER[tema];
  return ACIK_TEMALAR.has(tema) ? p.zemin : karisim(p.zemin, p.metin, DERINLIK_ORANI);
};

/** Bir SK rolünün o temadaki değeri. `klasik` yalnız temaya bağlanmayan rollerde döner. */
export const skRolDegeri = (tema: SkTemaAdi, rol: SkRol, klasik: string, alfa?: number): string => {
  const p = PALETLER[tema];
  const renk = (hex6: string, varsayilanAlfa = 1) => hexRgba(hex6, alfa ?? varsayilanAlfa);
  switch (rol) {
    case 'zemin':
      return renk(p.zemin);
    case 'derinlik':
      return renk(derinlikHex(tema));
    case 'kart':
      return renk(p.kart, p.kartOpaklik);
    case 'girdi':
      return renk(p.girdi);
    case 'cizgi':
      return renk(p.cizgi, p.cizgiOpaklik);
    case 'metin':
    case 'metinYumusak':
      return renk(p.metin);
    case 'soluk':
    case 'solukIkincil':
      return renk(p.soluk);
    case 'vurgu':
      return renk(p.vurgu);
    case 'vurguUstu':
      return renk(p.vurguUstu);
    case 'bilgi':
      return renk(p.vurgu, 0.4);
    case 'kazanc':
      return renk(p.kazanc);
    case 'zarar':
      return renk(p.zarar);
    case 'veri':
      return renk(p.veri);
    case 'amber':
      return renk(p.amber);
    case 'kor':
      return renk(p.kor);
    case 'menekse':
      return renk(p.menekse);
    case 'altinMetin':
      return ACIK_TEMALAR.has(tema) ? renk(p.amber) : klasik;
    case 'cam':
      return renk(p.zemin, 0.62);
    case 'perde':
    case 'golge':
    case 'kimlik':
      return klasik;
  }
};

const COZUCULER = new Map<CozumAnahtari, RenkFn>();

/** Anahtar başına TEK çözücü (önbellekli). Classic: ikinci argümanın kendisi. */
export const renkCozucu = (anahtar: CozumAnahtari): RenkFn => {
  let fn = COZUCULER.get(anahtar);
  if (!fn) {
    fn =
      anahtar === 'classic'
        ? (_rol, klasik) => klasik
        : (rol, klasik, alfa) => skRolDegeri(anahtar, rol, klasik, alfa);
    COZUCULER.set(anahtar, fn);
  }
  return fn;
};

/**
 * SK'nin seçili teması. Bugün `VARSAYILAN_TEMA` (A-10 köprüsünün `AKTIF_TEMA`sı,
 * aynı değer `'default'`; seçici kapalı: açık tema kapısı
 * `ACIK_TEMA_KAPISI_YESIL = false`, iOS ile aynı). A-7 `useTema()`ye geçiş
 * ekran sahibinin işi — çağıranlar değişmez.
 */
export const useSkTemaAdi = (): SkTemaAdi => TEMA_EVI.VARSAYILAN_TEMA;

/** Ekran SK kabuğunun içinde mi? (iOS `skKabukIcinde`; kapı `sk_kabuk`, A-3.) */
export const useSkIcinde = (): boolean => useFlagsStore(s => s.kabuk) === 'sk';

export const useCozumAnahtari = (): CozumAnahtari => {
  const sk = useSkIcinde();
  const tema = useSkTemaAdi();
  return sk ? tema : 'classic';
};

/** Bileşen içinde renk: `const r = useRenk(); color={r('metin', K.white)}`. */
export const useRenk = (): RenkFn => renkCozucu(useCozumAnahtari());

/**
 * Renk taşıyan stil tablosu. Modül düzeyinde:
 *   const useStiller = ekranStili(r => ({ baslik: { color: r('metin', K.white) } }));
 * bileşende: `const styles = useStiller();`
 * Tablo anahtar başına bir kez `StyleSheet.create`'ten geçer.
 */
export function ekranStili<T extends StyleSheet.NamedStyles<T>>(
  uret: (r: RenkFn) => T & StyleSheet.NamedStyles<any>,
): () => T {
  const tablolar = new Map<CozumAnahtari, T>();
  const tabloAl = (anahtar: CozumAnahtari): T => {
    let t = tablolar.get(anahtar);
    if (!t) {
      t = StyleSheet.create(uret(renkCozucu(anahtar)));
      tablolar.set(anahtar, t);
    }
    return t;
  };
  return function useStiller(): T {
    return tabloAl(useCozumAnahtari());
  };
}
