/**
 * ⓘ kataloğu — kabuk aynası (A-10; iOS `SKBilgiKatalog`, DAR kapsam).
 *
 * Sayfalar JSON'dur ve uygulamanın KAYNAĞINDA durur (`icerik/`, `icerik-tr/`);
 * ağ yoktur: internetsiz telefonda "bu nedir?" kaybolamaz (Reader K1=A).
 * Dosya adları MANİFESTTEN (`AYNA.json`) okunur; klasörde ne bulursa okumaz.
 * Kopya `tools/sk-kabuk/bilgi-ayna.mjs` ile üretilir, nöbet eşliği ölçer.
 *
 * Bugün 13 sayfa: `craft.*` (Server evi) + `kabuk.*` (yerli pil ⓘ'leri).
 * 195 sayfalık tam katalog `@ch/sk-core` ile (A-6); o gün bu okuyucu paketten
 * okur, arayüz (`sayfa(kimlik)`) değişmez.
 *
 * ⚠ SUSMAZ: sayfa yoksa `undefined` döner ve ⓘ ÇİZİLMEZ. `urun`/`kararRef`
 *   gibi inşaatçı alanları tipte YOK — okunmayan alan ekrana düşemez.
 */
import { skDil } from '../kabuk/dil';
import ayna from './AYNA.json';
import craftEn from './icerik/craft.icerik.json';
import kabukEn from './icerik/kabuk.icerik.json';
import craftTr from './icerik-tr/craft.icerik.tr.json';
import kabukTr from './icerik-tr/kabuk.icerik.tr.json';

export type SkBilgiSayfa = {
  baslik: string;
  nedir: string;
  nasil?: string[];
  /** "IN THIS GAME" — kataloğun alan adı tarihsel (`prototip`). */
  prototip?: string;
  dengeler?: string[];
};

type Dosya = { sayfalar: Record<string, SkBilgiSayfa> };

/** Manifestteki her dosyanın burada bir `import`u olmak ZORUNDA (test sayar). */
const DOSYALAR: Record<string, Dosya> = {
  'icerik/craft.icerik.json': craftEn as unknown as Dosya,
  'icerik/kabuk.icerik.json': kabukEn as unknown as Dosya,
  'icerik-tr/craft.icerik.tr.json': craftTr as unknown as Dosya,
  'icerik-tr/kabuk.icerik.tr.json': kabukTr as unknown as Dosya,
};

const birlestir = (onek: string): Record<string, SkBilgiSayfa> => {
  const toplam: Record<string, SkBilgiSayfa> = {};
  for (const ad of Object.keys((ayna as { dosyalar: Record<string, unknown> }).dosyalar)) {
    if (!ad.startsWith(onek)) continue;
    const d = DOSYALAR[ad];
    if (!d) continue; // manifestte var, burada yok → test kırmızı; sessiz uydurma yok
    Object.assign(toplam, d.sayfalar);
  }
  return toplam;
};

const EN = birlestir('icerik/');
const TR = birlestir('icerik-tr/');

export const SkBilgiKatalog = {
  /** Sayfayı UYGULAMA dilinde verir: TR varsa TR, yoksa EN, yoksa `undefined`. */
  sayfa: (kimlik: string): SkBilgiSayfa | undefined =>
    (skDil() === 'tr' ? TR[kimlik] : undefined) ?? EN[kimlik],
  kimlikler: (): string[] => Object.keys(EN),
  sayfaSayisi: (): number => Object.keys(EN).length,
  /** Manifestin beklediği sayfa sayısı — "13 sayfa var" bir iddia değil ölçüm. */
  beklenenSayfa: (): number => (ayna as { sayfa: number }).sayfa,
  manifestDosyalari: (): string[] => Object.keys((ayna as { dosyalar: Record<string, unknown> }).dosyalar),
  yukluDosyalar: (): string[] => Object.keys(DOSYALAR),
};

/** iOS `SKBilgiGorunurlugu` — h.44 KARAR: ⓘ görünür kalır; sayfası yoksa çizilmez. */
export const bilgiCizilirMi = (kimlik: string): boolean => SkBilgiKatalog.sayfa(kimlik) !== undefined;
