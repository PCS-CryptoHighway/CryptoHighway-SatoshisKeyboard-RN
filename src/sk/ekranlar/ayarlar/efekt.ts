/**
 * A-15 · Görsel efekt + performans ayarı — iOS `EffectsSettings` +
 * `EffectQuality`in Android evi.
 *
 * Anahtarlar iOS'unkiyle AYNI (`fx.quality`, `fx.pops`, …) ve AsyncStorage'da
 * yaşar; varsayılanlar iOS getter'larının "hiç yazılmamışsa" değerleri (hepsi
 * açık, şiddet 1, NATIVE, %100, sayaç KAPALI, kalite `max`). Altı ön ayarın
 * sayıları ve kanal matrisi iOS'tan birebir (test `efekt.test.ts` kilitler).
 *
 * ═══ DÜRÜSTLÜK: TÜKETİCİ KAYDI ═══
 * iOS paneli *"sahte ayar yok"* der: her düğmenin onu okuyan bir katmanı var.
 * Android'de bugün bu ayarları OKUYAN hiçbir katman yok (ölçüldü: `src/**`te
 * `fx.*` 0 isabet; kutlama/ambient/FPS HUD'u RN SK'de henüz yok — A-5/A-8).
 * Panel bu yüzden her kanal için `tuketiciVarMi(kanal)` sorar; tüketicisi
 * olmayan satır yerinde durur (eksiltme yok) ama anahtarı kilitlidir ve tek
 * satır durumu "NOT AVAILABLE"dır. Bir katman bu ayarı okumaya başladığında
 * `efektTuketicisiKaydet(kanal)` çağırır — panel kendiliğinden açılır, bu
 * dosyaya ikinci kez dokunulmaz.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export const KALITELER = ['lowPower', 'performance', 'balanced', 'medium', 'max', 'ultra'] as const;
export type Kalite = (typeof KALITELER)[number];
export const OZEL = 'custom';

export type Kanallar = {
  pops: boolean;
  flashes: boolean;
  screenShake: boolean;
  glow: boolean;
  slash: boolean;
  ambient: boolean;
  celebrations: boolean;
};

type OnAyar = {
  /** Efekt yoğunluk çarpanı. */
  intensity: number;
  /** Ambient FPS tavanı — 0 = cihaz native. */
  maxFPS: number;
  renderScale: number;
  /** Enerji sırası (iOS `energyRank`; ultra 6 — gösterge 5 nokta, hepsi dolu). */
  energyRank: number;
  /** iOS `detailLines` adedi (`settings.graphics.preset.d.<ad>.<n>`). */
  dokum: number;
  config: Kanallar;
};

const HEPSI: Kanallar = { pops: true, flashes: true, screenShake: true, glow: true, slash: true, ambient: true, celebrations: true };

/** iOS `EffectQuality` — sayılar birebir. */
export const ON_AYARLAR: Record<Kalite, OnAyar> = {
  lowPower: {
    intensity: 0.5, maxFPS: 30, renderScale: 0.5, energyRank: 1, dokum: 6,
    config: { pops: true, flashes: false, screenShake: false, glow: false, slash: false, ambient: false, celebrations: true },
  },
  performance: {
    intensity: 0.45, maxFPS: 20, renderScale: 0.75, energyRank: 2, dokum: 5,
    config: { pops: true, flashes: true, screenShake: false, glow: false, slash: true, ambient: false, celebrations: true },
  },
  balanced: {
    intensity: 0.7, maxFPS: 60, renderScale: 0.75, energyRank: 3, dokum: 5,
    config: { pops: true, flashes: true, screenShake: false, glow: true, slash: true, ambient: true, celebrations: true },
  },
  medium: { intensity: 0.85, maxFPS: 60, renderScale: 1, energyRank: 4, dokum: 4, config: HEPSI },
  max: { intensity: 1, maxFPS: 0, renderScale: 1, energyRank: 5, dokum: 4, config: HEPSI },
  ultra: { intensity: 1.3, maxFPS: 0, renderScale: 1, energyRank: 6, dokum: 4, config: HEPSI },
};

/** iOS `EffectsSettings.k*` — AsyncStorage anahtarları. */
export const ANAHTAR = {
  quality: 'fx.quality',
  pops: 'fx.pops',
  flashes: 'fx.flashes',
  screenShake: 'fx.screenShake',
  glow: 'fx.glow',
  slash: 'fx.slash',
  ambient: 'fx.ambient',
  celebrations: 'fx.celebrations',
  intensity: 'fx.intensity',
  maxFPS: 'fx.maxFPS',
  renderScale: 'fx.renderScale',
  fpsCounter: 'fx.fpsCounter',
  motion: 'fx.motion',
} as const;

export type EfektDegerleri = Kanallar & {
  quality: Kalite | typeof OZEL;
  intensity: number;
  maxFPS: number;
  renderScale: number;
  fpsCounter: boolean;
  motion: boolean;
};

/** iOS getter'larının "hiç yazılmamış" hâli. */
export const VARSAYILAN: EfektDegerleri = {
  ...HEPSI,
  quality: 'max',
  intensity: 1,
  maxFPS: 0,
  renderScale: 1,
  fpsCounter: false,
  motion: true,
};

const kaliteMi = (v: unknown): v is Kalite => typeof v === 'string' && (KALITELER as readonly string[]).includes(v);

/** iOS `liveMatches(_:)` — canlı değerler ön ayarla birebir mi. */
export const onAyarlaEslesir = (d: EfektDegerleri, q: Kalite): boolean => {
  const o = ON_AYARLAR[q];
  return (Object.keys(o.config) as (keyof Kanallar)[]).every(k => d[k] === o.config[k])
    && Math.abs(d.intensity - o.intensity) < 0.001
    && d.maxFPS === o.maxFPS
    && Math.abs(d.renderScale - o.renderScale) < 0.001;
};

/** iOS `EffectsSettings.apply(_:)` — FPS sayacı ve hareket ön ayara DAHİL DEĞİL. */
export const onAyarUygula = (d: EfektDegerleri, q: Kalite): EfektDegerleri => {
  const o = ON_AYARLAR[q];
  return { ...d, ...o.config, quality: q, intensity: o.intensity, maxFPS: o.maxFPS, renderScale: o.renderScale };
};

/**
 * iOS `markCustom()` tetikleri — panelde onu çağıran her kontrol. `motion` da
 * listede: iOS'ta hareket satırı aynı `effectToggleRow`dan çizilir ve onun
 * `onChange`i `markCustom()` der (yorum "preset'e dahil değil" dese de). Parite
 * davranışın kendisidir; çelişki iOS sahibine not edildi (DURUM). FPS sayacı
 * `markCustom` çağırmaz.
 */
const OZELE_DUSURENLER: (keyof EfektDegerleri)[] = [
  'pops', 'flashes', 'screenShake', 'glow', 'slash', 'ambient', 'celebrations', 'motion',
  'intensity', 'maxFPS', 'renderScale',
];

// ── Depo ────────────────────────────────────────────────────────────────

const coz = (ham: Record<string, string | null>): EfektDegerleri => {
  const b = (k: keyof typeof ANAHTAR, v: boolean) => (ham[ANAHTAR[k]] == null ? v : ham[ANAHTAR[k]] === 'true');
  const n = (k: keyof typeof ANAHTAR, v: number) => {
    const s = ham[ANAHTAR[k]];
    const x = s == null ? NaN : Number(s);
    return Number.isFinite(x) ? x : v;
  };
  const q = ham[ANAHTAR.quality];
  const yogunluk = n('intensity', 1);
  const olcek = n('renderScale', 1);
  return {
    quality: kaliteMi(q) || q === OZEL ? (q as EfektDegerleri['quality']) : 'max',
    pops: b('pops', true),
    flashes: b('flashes', true),
    screenShake: b('screenShake', true),
    glow: b('glow', true),
    slash: b('slash', true),
    ambient: b('ambient', true),
    celebrations: b('celebrations', true),
    // iOS: `d <= 0 ? 1.0 : d` · render scale [0.5, 1.0]'a sabitlenir.
    intensity: yogunluk <= 0 ? 1 : yogunluk,
    maxFPS: Math.trunc(n('maxFPS', 0)),
    renderScale: olcek <= 0 ? 1 : Math.min(1, Math.max(0.5, olcek)),
    fpsCounter: b('fpsCounter', false),
    motion: b('motion', true),
  };
};

type Durum = EfektDegerleri & {
  yuklendi: boolean;
  yukle: () => Promise<void>;
  /** Tek değer — ön ayarın omurgasına dokunuyorsa kalite `custom`a düşer (iOS `markCustom`). */
  ayarla: <K extends Exclude<keyof EfektDegerleri, 'quality'>>(k: K, v: EfektDegerleri[K]) => void;
  /** Kartın tamamı: dokuz anahtar birden, `custom`a düşme YOK (iOS `applyGuard`). */
  onAyarSec: (q: Kalite) => void;
};

const degerler = (s: Durum): EfektDegerleri => ({
  quality: s.quality, pops: s.pops, flashes: s.flashes, screenShake: s.screenShake, glow: s.glow,
  slash: s.slash, ambient: s.ambient, celebrations: s.celebrations, intensity: s.intensity,
  maxFPS: s.maxFPS, renderScale: s.renderScale, fpsCounter: s.fpsCounter, motion: s.motion,
});

const yaz = (d: Partial<EfektDegerleri>) =>
  AsyncStorage.multiSet(
    (Object.keys(d) as (keyof EfektDegerleri)[]).map(k => [ANAHTAR[k], String(d[k])] as [string, string]),
  ).catch(() => undefined);

export const useEfektAyarlari = create<Durum>((set, get) => ({
  ...VARSAYILAN,
  yuklendi: false,
  yukle: async () => {
    let okunan: EfektDegerleri = VARSAYILAN;
    try {
      const ciftler = await AsyncStorage.multiGet(Object.values(ANAHTAR));
      okunan = coz(Object.fromEntries(ciftler));
    } catch {
      // Okunamadı: iOS'un "hiç yazılmamış" hâli — davranış değişmez.
    }
    // iOS `onAppear` uzlaştırması: canlı değerler ön ayarla eşleşmiyorsa ETİKET
    // `custom` olur (sessiz göç yok, değerler olduğu gibi kalır).
    if (kaliteMi(okunan.quality) && !onAyarlaEslesir(okunan, okunan.quality)) {
      okunan = { ...okunan, quality: OZEL };
      yaz({ quality: OZEL });
    }
    set({ ...okunan, yuklendi: true });
  },
  ayarla: (k, v) => {
    const s = get();
    if (s[k] === v) return;
    const yeni: Partial<EfektDegerleri> = { [k]: v };
    if (OZELE_DUSURENLER.includes(k) && s.quality !== OZEL) yeni.quality = OZEL;
    set(yeni);
    yaz(yeni);
  },
  onAyarSec: q => {
    const sonra = onAyarUygula(degerler(get()), q);
    set(sonra);
    const yazilan: Partial<EfektDegerleri> = { ...sonra };
    delete yazilan.fpsCounter;
    delete yazilan.motion;
    yaz(yazilan);
  },
}));

/** Ateşleme anı okuması (iOS `EffectsSettings.xxxOn`) — tüketiciler bunu çağırır. */
export const efektDegerleri = (): EfektDegerleri => degerler(useEfektAyarlari.getState());

// ── Tüketici kaydı ──────────────────────────────────────────────────────

export type EfektKanali = keyof Kanallar | 'intensity' | 'maxFPS' | 'renderScale' | 'fpsCounter' | 'motion';

const tuketiciler = new Set<EfektKanali>();

/** Bir Android katmanı bu kanalı OKUMAYA başladığında çağırır (ör. A-5 ambient tuvali). */
export const efektTuketicisiKaydet = (kanal: EfektKanali) => {
  tuketiciler.add(kanal);
};

/** Panel: bu düğmenin Android'de onu okuyan bir katmanı var mı. */
export const tuketiciVarMi = (kanal: EfektKanali): boolean => tuketiciler.has(kanal);

/** Yalnız test. */
export const __tuketicileriSifirla = () => tuketiciler.clear();
