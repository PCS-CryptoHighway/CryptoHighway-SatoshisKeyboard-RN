/// <reference types="node" />
/**
 * Kardeş depo okuyan testlerin kapısı (RN CI, 2026-10-01) — kural ve sayım
 * `olculemedi.js`de. Kullanım:
 *
 *   const server = kardes('Server');
 *   const yol = server.dosya('src/sockets/wssOnline.ts');   // klasör var, dosya yok → undefined → test kırmızı
 *   olcumlu(server)('gelen tipler birebir', () => { … });  // klasör yoksa ⚪ atlanır
 *   kosullu(serverVar, 'Server')('…', () => { … });        // testin kendi koşulu; düşerse ⚪
 *
 * Kardeş klasör yoksa dosya başına konsola tek satır yazılır.
 */
import * as fs from 'fs';
import * as path from 'path';
import { atlamaAdi, kardesKlasorleri } from './olculemedi';

export type KardesAdi = 'Server' | 'IOS';

/**
 * Kardeş depo KAYNAĞI (kök + ref) — tek kural `kardesRef.js` (Blok 162; Python eşi `ortak.kardes_kaynak`).
 * `git show <ref>:…` okuyan her test kökü ve ref'i buradan alır; sabit `origin/sk` yasak (`kardes_ref.py`).
 */
// eslint-disable-next-line @typescript-eslint/no-var-requires
export const kardesKaynak: (ad: KardesAdi, ortam?: NodeJS.ProcessEnv) => { kok: string; ref: string } = require('./kardesRef').kardesKaynak;
export type Kardes = {
  ad: KardesAdi;
  /** Kardeş klasör var mı (yoksa testleri ⚪ ölçülemedi). */
  var: boolean;
  /** `goreli` dosyayı taşıyan ilk kardeş klasör; yoksa undefined. */
  dizin: (goreli: string) => string | undefined;
  /** `goreli` dosyanın tam yolu; yoksa undefined. */
  dosya: (goreli: string) => string | undefined;
};
type Govde = (ad: string, fn?: jest.ProvidesCallback, sure?: number) => void;
type Blok = (ad: string, fn: jest.EmptyFunction) => void;

const yazildi = new Set<string>();
const klasorleri = (ad: KardesAdi, ust?: string, ortam?: NodeJS.ProcessEnv): string[] => {
  const k: string[] = kardesKlasorleri(ad, ust, ortam);
  if (k.length === 0 && !yazildi.has(ad)) {
    yazildi.add(ad);
    console.warn(`ÖLÇÜLEMEDİ: ../${ad} yok — bu dosyadaki ${ad} testleri ⚪ atlanır (yeşil sayılmaz)`);
  }
  return k;
};

export const kardes = (ad: KardesAdi, ust?: string, ortam?: NodeJS.ProcessEnv): Kardes => {
  const k = klasorleri(ad, ust, ortam);
  const dizin = (goreli: string) => k.find(d => fs.existsSync(path.join(d, goreli)));
  return {
    ad,
    var: k.length > 0,
    dizin,
    dosya: goreli => {
      const d = dizin(goreli);
      return d && path.join(d, goreli);
    },
  };
};

/**
 * Testin kendi koşulu (`kosul`) tutuyorsa `it`; tutmuyorsa adı ⚪ ÖLÇÜLEMEDİ
 * ile başlayan `it.skip`. Adda yalnız klasörü OLMAYAN kardeşler yazılır;
 * hepsi varken koşul düştüyse hepsi yazılır ve jest nöbeti bunu yanlış
 * ölçülemedi diye 🔴 yakar (klasör var = ölçülebilir).
 */
export const kosullu = (kosul: boolean, ...gerekli: KardesAdi[]): Govde =>
  kosul ? it : atla(eksikAdlari(gerekli));

/** `kosullu`nun `describe` eşi: blok içindeki bütün testler birlikte ⚪ olur. */
export const kosulluBlok = (kosul: boolean, ...gerekli: KardesAdi[]): Blok =>
  kosul ? describe : atlaBlok(eksikAdlari(gerekli));

/** Bütün kardeş klasörler varsa `it`; biri yoksa ⚪ atlanır. */
export const olcumlu = (...ks: Kardes[]): Govde => {
  const yok = ks.filter(k => !k.var).map(k => k.ad);
  return yok.length === 0 ? it : atla(yok);
};

/** `olcumlu`nun `describe` eşi. */
export const olcumluBlok = (...ks: Kardes[]): Blok => {
  const yok = ks.filter(k => !k.var).map(k => k.ad);
  return yok.length === 0 ? describe : atlaBlok(yok);
};

const eksikAdlari = (gerekli: KardesAdi[]) => {
  const yok = gerekli.filter(k => klasorleri(k).length === 0);
  return yok.length > 0 ? yok : gerekli;
};
const atla =
  (yok: KardesAdi[]): Govde =>
  (baslik, fn, sure) =>
    // eslint-disable-next-line jest/no-disabled-tests -- kasıtlı ⚪: adı ÖLÇÜLEMEDİ, jest nöbeti sayar
    it.skip(atlamaAdi(yok, baslik), fn, sure);
const atlaBlok =
  (yok: KardesAdi[]): Blok =>
  (baslik, fn) =>
    // eslint-disable-next-line jest/no-disabled-tests -- kasıtlı ⚪: adı ÖLÇÜLEMEDİ, jest nöbeti sayar
    describe.skip(atlamaAdi(yok, baslik), fn);
