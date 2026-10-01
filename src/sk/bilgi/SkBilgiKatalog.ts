/**
 * ⓘ kataloğu — kabuk aynası (A-10; iOS `SKBilgiKatalog`, DAR kapsam).
 *
 * Sayfalar JSON'dur ve uygulamanın KAYNAĞINDA durur (`icerik/`, `icerik-tr/`);
 * ağ yoktur: internetsiz telefonda "bu nedir?" kaybolamaz (Reader K1=A).
 * Dosya adları MANİFESTTEN (`AYNA.json`) okunur; klasörde ne bulursa okumaz.
 * Kopya `tools/sk-kabuk/bilgi-ayna.mjs` ile üretilir, nöbet eşliği ölçer.
 *
 * Bugün 52 sayfa: `craft.*` (Server evi) + `kabuk.*` (yerli pil ⓘ'leri) +
 * uyanışın `landing.*` · `strike.*` · `wallet.*` · `arcade.*` · `bar.*`i (A-8, Server evi).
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
// A-8 uyanış ⓘ'leri (ev Server).
import landingEn from './icerik/landing.icerik.json';
import landingTr from './icerik-tr/landing.icerik.tr.json';
import strikeEn from './icerik/strike.icerik.json';
import strikeTr from './icerik-tr/strike.icerik.tr.json';
import walletEn from './icerik/wallet.icerik.json';
import walletTr from './icerik-tr/wallet.icerik.tr.json';
import arcadeEn from './icerik/arcade.icerik.json';
import arcadeTr from './icerik-tr/arcade.icerik.tr.json';
import barEn from './icerik/bar.icerik.json';
import barTr from './icerik-tr/bar.icerik.tr.json';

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
  'icerik/landing.icerik.json': landingEn as unknown as Dosya,
  'icerik-tr/landing.icerik.tr.json': landingTr as unknown as Dosya,
  'icerik/strike.icerik.json': strikeEn as unknown as Dosya,
  'icerik-tr/strike.icerik.tr.json': strikeTr as unknown as Dosya,
  'icerik/wallet.icerik.json': walletEn as unknown as Dosya,
  'icerik-tr/wallet.icerik.tr.json': walletTr as unknown as Dosya,
  'icerik/arcade.icerik.json': arcadeEn as unknown as Dosya,
  'icerik-tr/arcade.icerik.tr.json': arcadeTr as unknown as Dosya,
  'icerik/bar.icerik.json': barEn as unknown as Dosya,
  'icerik-tr/bar.icerik.tr.json': barTr as unknown as Dosya,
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
