/**
 * KLAVYENİN SAF DÜZENİ (A-8) — iOS `SK/Cekirdek/SKKlavyeDuzeni.swift` birebir
 * (kaynak prototip `KeyboardArt.tsx`). Beş satır, 61 tuş; koordinat ELLE
 * yazılmaz, birim genişliklerden türetilir.
 *
 * ⚠ PİKSEL DEĞİL BİRİM: `BIRIM = 56` düzenin ölçü birimidir; ekranda ölçeklenir.
 * ⚠ Dalga gecikmesi mesafeyle orantılı: `round(uzaklık / birim × 55)` ms.
 */

export type Tus = { kod: string; etiket: string; birim: number };
export type YerlesikTus = Tus & {
  x: number; y: number; genislik: number; yukseklik: number; merkezX: number; merkezY: number;
};

export const BIRIM = 56;
export const BOSLUK = 6;
export const KENAR = 22;
export const SUTUN = 15;
export const CENE = 44;
export const DALGA_KATSAYISI = 55;
export const PARLAMA_SURESI_MS = 110;

const harfler = (s: string): Tus[] => Array.from(s).map(c => ({ kod: `Key${c}`, etiket: c, birim: 1 }));
const rakamlar = (s: string): Tus[] => Array.from(s).map(c => ({ kod: `Digit${c}`, etiket: c, birim: 1 }));

export const SATIRLAR: Tus[][] = [
  [
    { kod: 'Escape', etiket: 'esc', birim: 1 },
    ...rakamlar('1234567890'),
    { kod: 'Minus', etiket: '-', birim: 1 },
    { kod: 'Equal', etiket: '=', birim: 1 },
    { kod: 'Backspace', etiket: 'del', birim: 2 },
  ],
  [
    { kod: 'Tab', etiket: 'tab', birim: 1.5 },
    ...harfler('QWERTYUIOP'),
    { kod: 'BracketLeft', etiket: '[', birim: 1 },
    { kod: 'BracketRight', etiket: ']', birim: 1 },
    { kod: 'Backslash', etiket: '\\', birim: 1.5 },
  ],
  [
    { kod: 'CapsLock', etiket: 'caps', birim: 1.75 },
    ...harfler('ASDFGHJKL'),
    { kod: 'Semicolon', etiket: ';', birim: 1 },
    { kod: 'Quote', etiket: "'", birim: 1 },
    { kod: 'Enter', etiket: 'enter', birim: 2.25 },
  ],
  [
    { kod: 'ShiftLeft', etiket: 'shift', birim: 2.25 },
    ...harfler('ZXCVBNM'),
    { kod: 'Comma', etiket: ',', birim: 1 },
    { kod: 'Period', etiket: '.', birim: 1 },
    { kod: 'Slash', etiket: '/', birim: 1 },
    { kod: 'ShiftRight', etiket: 'shift', birim: 2.75 },
  ],
  [
    { kod: 'ControlLeft', etiket: 'ctrl', birim: 1.25 },
    { kod: 'AltLeft', etiket: 'opt', birim: 1.25 },
    { kod: 'MetaLeft', etiket: 'cmd', birim: 1.25 },
    { kod: 'Space', etiket: '', birim: 6.25 },
    { kod: 'MetaRight', etiket: 'cmd', birim: 1.25 },
    { kod: 'AltRight', etiket: 'opt', birim: 1.25 },
    { kod: 'ArrowLeft', etiket: '←', birim: 1.25 },
    { kod: 'ArrowRight', etiket: '→', birim: 1.25 },
  ],
];

export const GENISLIK = SUTUN * BIRIM + KENAR * 2; // 884
export const TUSLAR_ALT = KENAR + SATIRLAR.length * BIRIM; // 302
export const YUKSEKLIK = TUSLAR_ALT + KENAR + CENE; // 368

export const TUSLAR: YerlesikTus[] = (() => {
  const cikti: YerlesikTus[] = [];
  SATIRLAR.forEach((satir, si) => {
    let biriken = 0;
    for (const t of satir) {
      const x = KENAR + biriken * BIRIM + BOSLUK / 2;
      const y = KENAR + si * BIRIM + BOSLUK / 2;
      biriken += t.birim;
      const g = t.birim * BIRIM - BOSLUK;
      const h = BIRIM - BOSLUK;
      cikti.push({ ...t, x, y, genislik: g, yukseklik: h, merkezX: x + g / 2, merkezY: y + h / 2 });
    }
  });
  return cikti;
})();

export const TUS_INDEKSI: Record<string, YerlesikTus> = Object.fromEntries(TUSLAR.map(t => [t.kod, t]));
export const TUS_SIRASI: Record<string, number> = Object.fromEntries(TUSLAR.map((t, i) => [t.kod, i]));

/** Basılan tuştan yayılan dalga (ms). Bilinmeyen kaynak `Space`. `Math.round` = prototip. */
export const dalgaGecikmeleri = (kaynak = 'Space'): number[] => {
  const bas = TUS_INDEKSI[kaynak] ?? TUS_INDEKSI.Space;
  return TUSLAR.map(t => {
    const dx = t.merkezX - bas.merkezX;
    const dy = t.merkezY - bas.merkezY;
    // Swift `.toNearestOrAwayFromZero`; uzaklık ≥ 0 olduğundan `Math.round` aynı.
    return Math.round((Math.sqrt(dx * dx + dy * dy) / BIRIM) * DALGA_KATSAYISI);
  });
};

/** Dokunulan noktadaki tuş (viewBox koordinatı); boşluğa düşerse `Space`. */
export const tusBul = (x: number, y: number): string => {
  for (const t of TUSLAR) {
    if (x >= t.x && x <= t.x + t.genislik && y >= t.y && y <= t.y + t.yukseklik) return t.kod;
  }
  return 'Space';
};

/** Kapak harfleri (CSS `uppercase`; ASCII glif, yerel bağımsız). */
export const kapakYazisi = (t: Tus): string => t.etiket.toUpperCase();
