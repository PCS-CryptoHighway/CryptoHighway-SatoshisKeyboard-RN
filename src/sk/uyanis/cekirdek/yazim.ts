/**
 * Harf harf yazım (A-8) — iOS `SKUyanisYazim` birebir (prototip `typed`).
 * Saf: saat dışarıdan; yaprak kendi kadansında çağırır.
 */
import { AI_HARF_MS, ZAMANLAR } from './vuruslar';

/** Prototipin `typed(text, start, end, elapsed)`i. Harf = Unicode kod noktası. */
export const yazilan = (metin: string, bas: number, bit: number, gecen: number): string => {
  if (gecen <= bas) return '';
  if (gecen >= bit) return metin;
  const harfler = Array.from(metin);
  const oran = (gecen - bas) / (bit - bas);
  return harfler.slice(0, Math.floor(oran * harfler.length)).join('');
};

/** AI satırının o an görünen harf sayısı (`aiChars`). */
export const aiHarfi = (gecen: number, toplam: number): number => {
  const g = gecen - ZAMANLAR.aiGecikmesiMs;
  if (g <= 0) return 0;
  return Math.min(toplam, Math.floor(g / AI_HARF_MS));
};

/** Kimlik sahnesi AI satırı: 1.200 ms sonra, 38 ms/harf (prototip `Identity`). */
export const KIMLIK = {
  tikSayisi: 8,
  tikBaslangicMs: 150,
  tikAdimiMs: 90,
  yaziGecikmesiMs: 1_200,
  harfMs: 38,
  glitchMs: 900,
} as const;

export const kimlikHarfi = (gecen: number, toplam: number): number =>
  Math.max(0, Math.min(toplam, Math.floor((gecen - KIMLIK.yaziGecikmesiMs) / KIMLIK.harfMs)));

/** Harf sayısı (Swift `String.count` ≈ kod noktası; emoji yok). */
export const harfSayisi = (s: string): number => Array.from(s).length;

const GLIFLER = Array.from('#@%&$*+=?!<>/\\|0123456789');

/** Prototip `GlitchText`: deterministik karışıklık (an + konum), soldan oturur. */
export const glitch = (metin: string, gecenMs: number, anMs: number): string => {
  const harfler = Array.from(metin);
  const oran = Math.min(1, Math.max(0, gecenMs / KIMLIK.glitchMs));
  const sabit = Math.floor(harfler.length * oran);
  const k = Math.floor(anMs / KIMLIK.harfMs);
  return harfler
    .map((h, i) => (i < sabit || h === ' ' ? h : GLIFLER[(k * 31 + i * 17) % GLIFLER.length]))
    .join('');
};
