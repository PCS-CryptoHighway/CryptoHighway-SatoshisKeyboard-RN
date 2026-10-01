/**
 * KUTLAMA PARÇACIKLARI — saf fizik + tek havuz (A-8).
 * iOS `SK/Cekirdek/SKParcacik.swift` (`SKParcacikFizigi`) + `SKParcacikHavuzu`
 * birebir; kaynak prototip `fx/particles.tsx`. Çizim yarısı `SkParcacikKatmani`.
 *
 * Rastgelelik dışarıdan (`Gurultu`): ölçümde tohumlu, üründe `Math.random`.
 */
import { AccessibilityInfo } from 'react-native';

export type ParcacikTuru = 'ember' | 'spark' | 'keycap' | 'steam';

export type Parcacik = {
  tur: ParcacikTuru;
  x: number; y: number; vx: number; vy: number;
  yas: number; omur: number; boy: number; aci: number; aciHizi: number;
  karakter: string;
};

export type Gurultu = () => number;

/** Mulberry32 — tohumlu, deterministik (testler). */
export const tohumluGurultu = (tohum: number): Gurultu => {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const FIZIK = {
  enFazla: 900,
  dtTavani: 0.05,
  kareCarpani: 60,
  yercekimi: 0.25,
  kozTitremesi: 0.05,
  azaltilmisBolen: 4,
  tusKarakterleri: ['S', 'A', 'T', 'O', 'H', 'I', 'K', 'E', 'Y', '1', '0', '#', '$', '₿'],
} as const;

export const uret = (
  g: { tur: ParcacikTuru; x: number; y: number; sayi?: number; guc?: number; azaltilmisHareket?: boolean; mevcut?: number },
  rnd: Gurultu,
): Parcacik[] => {
  const sayi = g.sayi ?? 24;
  const guc = g.guc ?? 1;
  const n = g.azaltilmisHareket ? Math.ceil(sayi / FIZIK.azaltilmisBolen) : sayi;
  const cikti: Parcacik[] = [];
  let toplam = g.mevcut ?? 0;
  for (let i = 0; i < n && toplam < FIZIK.enFazla; i++) {
    const aci = rnd() * 2 * Math.PI;
    const hiz = (0.4 + rnd()) * guc;
    const p: Parcacik = {
      tur: g.tur, x: g.x, y: g.y,
      vx: Math.cos(aci) * hiz, vy: Math.sin(aci) * hiz,
      yas: 0, omur: 1, boy: 2,
      aci: rnd() * 2 * Math.PI,
      aciHizi: (rnd() - 0.5) * 0.3,
      karakter: FIZIK.tusKarakterleri[Math.floor(rnd() * FIZIK.tusKarakterleri.length)],
    };
    switch (g.tur) {
      case 'ember':
        p.vx = (rnd() - 0.5) * 0.6 * guc;
        p.vy = -(0.3 + rnd() * 1.1) * guc;
        p.omur = 1.2 + rnd() * 1.6;
        p.boy = 1 + rnd() * 2.2;
        break;
      case 'spark':
        p.vx *= 5;
        p.vy = p.vy * 5 - 2;
        p.omur = 0.35 + rnd() * 0.45;
        p.boy = 1 + rnd() * 1.5;
        break;
      case 'keycap':
        p.vx *= 6;
        p.vy = -(4 + rnd() * 7) * guc;
        p.omur = 1.6 + rnd() * 1.2;
        p.boy = 12 + rnd() * 10;
        break;
      case 'steam':
        p.vx = (rnd() - 0.5) * 0.4;
        p.vy = -(0.4 + rnd() * 0.6);
        p.omur = 1.4 + rnd() * 1.2;
        p.boy = 8 + rnd() * 16;
        break;
    }
    cikti.push(p);
    toplam++;
  }
  return cikti;
};

/** Bir kare ilerletir; ömrü dolanlar düşer. `dt` saniye. */
export const adim = (ps: Parcacik[], dtHam: number, rnd: Gurultu): Parcacik[] => {
  const dt = Math.min(FIZIK.dtTavani, dtHam);
  const a = dt * FIZIK.kareCarpani;
  const cikti: Parcacik[] = [];
  for (const p0 of ps) {
    const p = { ...p0 };
    p.yas += dt;
    if (p.yas >= p.omur) continue;
    if (p.tur === 'spark' || p.tur === 'keycap') p.vy += FIZIK.yercekimi * a;
    if (p.tur === 'ember') p.vx += (rnd() - 0.5) * FIZIK.kozTitremesi * a;
    p.x += p.vx * a;
    p.y += p.vy * a;
    p.aci += p.aciHizi * a;
    cikti.push(p);
  }
  return cikti;
};

export const kalanOran = (p: Parcacik): number => 1 - p.yas / p.omur;

/** iOS `SKParcacikBoyasi.prototip` — boya sayıları (çizici okur). */
export const BOYA = {
  kozSicak: '#FFB000', kozSoguk: '#FF5A1F', kozGolge: '#FF8A00',
  kozEsik: 0.5, kozBulanik: 8, kozOpaklikTaban: 0.6, kozOpaklikOynak: 0.4,
  kivilcim: '#FFD27A', kivilcimGolge: '#FFB000', kivilcimBulanik: 6, kivilcimIz: 2,
  tusOpaklikCarpani: 1.5, tusZemin: '#1A140C', tusKenar: '#FFB000',
  tusKenarKalinlik: 1.5, tusKose: 3, tusHarf: '#FFB000', tusHarfOrani: 0.55,
  buharOpaklik: 0.18, buhar: '#D9D2C5', buharTaban: 1.6, buharCarpan: 0.6,
} as const;

// ── Havuz (tek) ─────────────────────────────────────────────────────────────

type Dinleyici = (akiyor: boolean) => void;

class Havuz {
  parcaciklar: Parcacik[] = [];
  private sonAn: number | null = null;
  private rnd: Gurultu = Math.random;
  private dinleyiciler = new Set<Dinleyici>();
  private azaltilmis = false;
  akiyor = false;

  constructor() {
    try {
      AccessibilityInfo.isReduceMotionEnabled?.().then(v => (this.azaltilmis = !!v)).catch(() => {});
    } catch {}
  }

  gurultuKur(g: Gurultu) {
    this.rnd = g;
  }

  yay(tur: ParcacikTuru, x: number, y: number, sayi: number, guc: number) {
    const yeni = uret({ tur, x, y, sayi, guc, azaltilmisHareket: this.azaltilmis, mevcut: this.parcaciklar.length }, this.rnd);
    if (yeni.length === 0) return;
    this.parcaciklar = this.parcaciklar.concat(yeni);
    if (!this.akiyor) {
      this.sonAn = null;
      this.akiyor = true;
      this.dinleyiciler.forEach(d => d(true));
    }
  }

  /** Kare saatinin tek adımı (ms). Boşalınca akış durur. */
  ilerle(anMs: number) {
    const dt = this.sonAn == null ? 0 : (anMs - this.sonAn) / 1000;
    this.sonAn = anMs;
    if (dt <= 0) return;
    this.parcaciklar = adim(this.parcaciklar, dt, this.rnd);
    if (this.parcaciklar.length === 0 && this.akiyor) {
      this.akiyor = false;
      this.dinleyiciler.forEach(d => d(false));
    }
  }

  rastgele() {
    return this.rnd();
  }

  abone(d: Dinleyici) {
    this.dinleyiciler.add(d);
    return () => {
      this.dinleyiciler.delete(d);
    };
  }

  /** Testler ve sahne sökümü. */
  bosalt() {
    this.parcaciklar = [];
    this.sonAn = null;
    if (this.akiyor) {
      this.akiyor = false;
      this.dinleyiciler.forEach(d => d(false));
    }
  }
}

export const havuz = new Havuz();
