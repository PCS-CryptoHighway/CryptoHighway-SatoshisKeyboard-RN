/**
 * TRAIN · kalıp `zamana-yayma` kipi ve P06 kurulumu (R-5) — iOS `SKP14Kip.p14Mu` (`SKP14Parcalari`) + `SKYaymaKurulumu`
 * (`SKKalipZamanaYayma`). Kip YALNIZ ders sabitlerinden (KARAR 149), ders kimliğinden değil. Kurulum seçenekleri ders
 * sabitlerinden okunur (okuma, hesap değil); biri okunamazsa `null` — uydurma yok, liste koda gömülmez.
 * İçe aktarım YOK: `bicim.dersOynanirMi` (oynatıcının START'ı) bunu görünümsüz okur.
 */
type Sabitler = Readonly<Record<string, { deger: unknown } | undefined>>;

/** P14'ün ayırt edici anahtarları — hepsi gerekir (iOS `SKP14Kip.ayirtEdici`). */
export const P14_AYIRT_EDICI: readonly string[] = ['GOSTERGE_PENCERE', 'HIZ_EGRISI', 'ALIM_BOLGESI', 'YETIS_KAT', 'MIN_DOLUM', 'BASLANGICLAR', 'ADIMLAR'];
/** P06 kurulumunun anahtarları — P14 sabitlerinde hiçbiri olmaz (iOS `SKP14Kip.p06Kurulum`). */
export const P06_KURULUM: readonly string[] = ['PARCALAR', 'KUR_MUM_IV', 'KUR_MUM_N'];

export const p14Mu = (anahtarlar: readonly string[]): boolean =>
  P14_AYIRT_EDICI.every(a => anahtarlar.includes(a)) && P06_KURULUM.every(a => !anahtarlar.includes(a));

export type YaymaKurulumu = {
  semboller: string[];
  tutarlar: number[];
  parcalar: number[];
  araliklar: string[];
  varsayilanSembol: string;
  varsayilanTutar: number;
  varsayilanParca: number;
  varsayilanAralik: string;
  kurulumAraligi: string;
  kurulumMumSayisi: number;
};

/** iOS `SKYaymaKurulumu.init?`: on sabitin hepsi okunmalı; liste öğeleri virgülle, kırpılarak; tutar/parça tamsayı. */
export const yaymaKurulumu = (s: Sabitler): YaymaKurulumu | null => {
  const metin = (a: string): string | null => {
    const v = s[a]?.deger;
    return typeof v === 'string' ? v : null;
  };
  const liste = (a: string): string[] | null => {
    const m = metin(a);
    if (m === null) return null;
    const l = m.split(',').map(x => x.trim());
    return l.length === 0 ? null : l;
  };
  const tam = (a: string): number | null => {
    const v = s[a]?.deger;
    return typeof v === 'number' && Number.isInteger(v) ? v : null;
  };
  const [sem, tut, par, ara] = [liste('SEMBOLLER'), liste('TUTARLAR'), liste('PARCALAR'), liste('ARALIKLAR')];
  const [vs, vt, vp, va, ki, kn] = [metin('CFG_SYM'), tam('CFG_AMOUNT'), tam('CFG_N'), metin('CFG_IV'), metin('KUR_MUM_IV'), tam('KUR_MUM_N')];
  if (!sem || !tut || !par || !ara || vs === null || vt === null || vp === null || va === null || ki === null || kn === null) return null;
  // Swift `Int(String)`: isteğe bağlı işaret + rakam; tanınmayan öğe varsa kurulum yok.
  const tamlar = (l: string[]) => l.filter(x => /^[+-]?\d+$/.test(x)).map(Number);
  const [ti, pi] = [tamlar(tut), tamlar(par)];
  if (ti.length !== tut.length || pi.length !== par.length) return null;
  return {
    semboller: sem, tutarlar: ti, parcalar: pi, araliklar: ara,
    varsayilanSembol: vs, varsayilanTutar: vt, varsayilanParca: vp, varsayilanAralik: va,
    kurulumAraligi: ki, kurulumMumSayisi: kn,
  };
};

/** START kapısı (`bicim.dersOynanirMi`): P06 kipi + okunur kurulum. P14 kendi dilimine dek açılmaz (iOS P14 ayrı dosya). */
export const zamanaYaymaOynanirMi = (s: Sabitler): boolean => !p14Mu(Object.keys(s)) && yaymaKurulumu(s) !== null;
