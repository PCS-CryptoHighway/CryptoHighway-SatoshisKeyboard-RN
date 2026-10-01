/**
 * KLAVYENİN MALZEMESİ (A-8) — iOS `SK/Cekirdek/SKKlavyeMalzemesi.swift`
 * (`SKKlavyeMalzemesi` + `SKKlavyeDokuVerisi`) ve `SK/Klavye/SKKlavyeDokusu.swift`
 * birebir. Kaynak prototip `tierPalette.ts` · `keyboard.css` · `KeyboardArt.tsx`.
 * Hex'ler DİZE tablosunda (`#`sız, büyük harf) — renk çizicide kurulur.
 */
import { easeInOut } from './renk';

export type Kademe = 'standard' | 'paragon' | 'ancient' | 'legendary' | 'ancient-legendary' | 'primal' | 'pal';
export const KADEMELER: Kademe[] = ['standard', 'paragon', 'ancient', 'legendary', 'ancient-legendary', 'primal', 'pal'];

export type Gorunum = {
  kasaUst: string; kasaAlt: string; kasaKenar: string;
  kapak: string; kapakKenar: string; canak: string; harf: string;
  parlama: string; parlamaTabani: number;
};

const g = (kasaUst: string, kasaAlt: string, kasaKenar: string, kapak: string, kapakKenar: string, canak: string, harf: string, parlama: string, parlamaTabani: number): Gorunum =>
  ({ kasaUst, kasaAlt, kasaKenar, kapak, kapakKenar, canak, harf, parlama, parlamaTabani });

export const GORUNUM: Record<Kademe, Gorunum> = {
  standard: g('2C2822', '1F1C18', '3A352D', '3B362E', '2A2620', '433D34', '6B6255', 'FFB000', 0),
  paragon: g('2F2A24', '1C1915', 'B3A07A', '342F29', '6F624A', '3C362F', 'A08B62', 'FFB000', 0.25),
  ancient: g('24262A', '121315', '5B5E63', '26282C', '45484D', '2E3034', 'E8C27A', 'FFC766', 0.42),
  legendary: g('2C2924', '17140F', '8C7446', '2A2620', '6E5A36', '332D24', 'FFCF70', 'FFB000', 0.34),
  'ancient-legendary': g('161615', '0B0B0A', '6B5A38', '1B1A18', '4D4130', '22201C', 'FFD98F', 'FFBE3D', 0.58),
  primal: g('1C130E', '0E0907', '7A3A1C', '20160F', '5C2F18', '281B12', 'FF9A4D', 'FF7A1F', 0.36),
  pal: g('140C08', '070403', 'FF5A1F', '1A0F09', 'A8431A', '231208', 'FFD27A', 'FF5A1F', 0.72),
};

/** Tek Satoshi's Keyboard (`LEGEND_LOOK`) — efsane süpürmesi M4'ün işi; tablo burada. */
export const EFSANE = g('1B1406', '0B0803', 'FFD27A', '15100A', 'FFB000', '1F170B', 'FFF1C9', 'FFC233', 0.85);

export type Uyanik = {
  kapakKenar: string; canak: string; harf: string; paragonKasaKenar: string;
  standardParlama: number; paragonParlama: number;
};

/** Prototipin değeri (`.kb.awake`) — port ölçüsü bozulmasın diye tabloda kalır. */
export const UYANIK: Uyanik = { kapakKenar: 'FFB000', canak: '2A2112', harf: 'FFB000', paragonKasaKenar: 'D9C08A', standardParlama: 0.5, paragonParlama: 0.4 };

/**
 * 🔴 KARAR h.54 (Reader 2026-09-24): uyanık klavye HER TEMADA M0'nun Focus
 * görünümüyle çizilir. Ekran BUNU okur (iOS `uyanikKarar`).
 */
export const UYANIK_KARAR: Uyanik = { kapakKenar: '111111', canak: 'D4D4D4', harf: '111111', paragonKasaKenar: 'D9C08A', standardParlama: 0.5, paragonParlama: 0.4 };

export const FLAS = { kapak: 'FFB000', kapakKenar: 'FFD27A', canak: 'FFC233', harf: '0A0806', katman: 'FFD27A', katmanOpaklik: 0.9 } as const;

export const SURE = {
  kapakGecisMs: 420,
  kasaGecisMs: 600,
  parlamaGecisMs: 500,
  flasKatmaniMs: 900,
  basisCokmesi: 3,
  tusKalkisMs: 90,
} as const;

export const ISI = { parlamaArtisi: 0.45, parlamaAzalisi: 0.25, kozEsigi: 0.5, kozCarpani: 1.3, koz: 'FF5A1F' } as const;

// ── Doku (renk dışı malzeme) ─────────────────────────────────────────────────
export const DOKU = {
  parlamaBulanik: 9,
  yumusakBulanik: 2.4,
  asinmaAdimi: 18,
  asinmaAcisi: 28,
  asinmaKalinlik: 0.6,
  asinmaOpaklik: 0.05,
  asinma: 'FFFFFF',
  kazima: [
    'nVersion=1  hashPrevBlock=00000000  nTime=1231006505  nBits=0x1d00ffff  nNonce=2083236893',
    'hashMerkleRoot=4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b  reward=50',
  ],
  kazimaPunto: 11,
  kazimaAralikEm: 0.06,
  kazimaParilti: 0.7,
  kazimaPariltiAL: 1,
  kazimaIlkSatir: 14,
  kazimaSatirAraligi: 16,
  catlaklar: [
    'M118 348 L150 300 L138 262 L184 210 L174 168 L212 128',
    'M702 22 L690 72 L732 112 L716 162 L760 214 L748 250',
    'M428 364 L452 322 L438 292 L480 262 L472 232',
  ],
  catlakPariltiKalinlik: 7,
  catlakCekirdek: 'FFD27A',
  catlakCekirdekKalinlik: 2,
  dikis: 'FF6A1F',
  dikisTasma: 2,
  dikisKose: 10,
  kalpAtisiMs: 1_150,
  kalpAtisi: [[0, 0.35], [0.12, 1], [0.24, 0.5], [0.36, 0.95], [0.6, 0.4], [1, 0.35]] as Array<[number, number]>,
  korTitremesiMs: 1_600,
  korTitremesi: [[0, 0.75], [0.3, 1], [0.55, 0.6], [0.8, 0.95], [1, 0.75]] as Array<[number, number]>,
} as const;

export const kazimali = (k: Kademe) => k === 'legendary' || k === 'ancient-legendary';
export const catlakli = (k: Kademe) => k === 'primal' || k === 'pal';
export const dikisli = (k: Kademe) => k === 'pal';
export const asinmali = (k: Kademe) => k === 'ancient';
export const canli = (k: Kademe) => catlakli(k) || dikisli(k);
/** `.kb.awake:is(.tier-standard, .tier-paragon)` — uyanış YALNIZ bu ikisini boyar. */
export const uyanir = (k: Kademe) => k === 'standard' || k === 'paragon';

/** CSS `@keyframes` değeri; her aralıkta `ease-in-out`. `t` sn. */
export const kareDegeri = (kareler: Array<[number, number]>, periyotMs: number, t: number): number => {
  const p = periyotMs / 1000;
  const x = (((t % p) + p) % p) / p;
  for (let i = 1; i < kareler.length; i++) {
    if (x <= kareler[i][0]) {
      const [ao, ad] = kareler[i - 1];
      const [bo, bd] = kareler[i];
      const u = (x - ao) / Math.max(1e-9, bo - ao);
      return ad + (bd - ad) * easeInOut(u);
    }
  }
  return kareler[kareler.length - 1]?.[1] ?? 1;
};

/** Nefes kapalıyken duran değer: eğrinin zaman ortalaması (rastgele kareye donmaz). */
export const dinlenme = (kareler: Array<[number, number]>): number => {
  const n = 400;
  let toplam = 0;
  for (let i = 0; i < n; i++) toplam += kareDegeri(kareler, 1_000, (i + 0.5) / n);
  return toplam / n;
};

export const KALP_ATISI_DINLENME = dinlenme(DOKU.kalpAtisi);
export const KOR_TITREMESI_DINLENME = dinlenme(DOKU.korTitremesi);
