/**
 * Terminalin ⓘ sayfaları (A-9) — kabuk kataloğunun (`sk/bilgi`, 13 sayfa)
 * DIŞINDAKİ üç grup: `terminal.*` · `perps.flow` · `token.card`.
 *
 * Sayfalar Server evinden bayt bayt kopyadır (`araclar/ayna.mjs`, sha256
 * `AYNA.json`); ağ yok (internetsiz telefonda "bu nedir?" kaybolmaz). Tam
 * katalog `@ch/sk-core` (A-6) ile tek yere toplanır; o gün bu dosya silinir.
 * Kabuk kataloğuna DOKUNULMADI: `craft.*` gibi kimlikler oradan okunur.
 *
 * ⚠ SUSMAZ: sayfa yoksa `undefined` → ⓘ ÇİZİLMEZ (h.44). İnşaatçı alanları
 *   (`urun`, `kararRef`) tipte yok; ekrana düşemez.
 */
import { skDil } from '../../kabuk/dil';
import type { SkBilgiSayfa } from '../../bilgi/SkBilgiKatalog';
import terminalEn from './icerik/terminal.icerik.json';
import perpsEn from './icerik/perps.icerik.json';
import tokenEn from './icerik/token.icerik.json';
import terminalTr from './icerik-tr/terminal.icerik.tr.json';
import perpsTr from './icerik-tr/perps.icerik.tr.json';
import tokenTr from './icerik-tr/token.icerik.tr.json';

type Dosya = { sayfalar: Record<string, SkBilgiSayfa> };

const birlestir = (...d: unknown[]): Record<string, SkBilgiSayfa> =>
  Object.assign({}, ...d.map(x => (x as Dosya).sayfalar));

const EN = birlestir(terminalEn, perpsEn, tokenEn);
const TR = birlestir(terminalTr, perpsTr, tokenTr);

export const terminalBilgiSayfasi = (kimlik: string): SkBilgiSayfa | undefined =>
  (skDil() === 'tr' ? TR[kimlik] : undefined) ?? EN[kimlik];

export const terminalBilgiKimlikleri = (): string[] => Object.keys(EN);
