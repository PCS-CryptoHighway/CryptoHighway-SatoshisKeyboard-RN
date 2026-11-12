/**
 * SK tema ROLLERİ — saf fonksiyonlar (A-7, 2026-10-01).
 *
 * ⚠ React Native içe aktarmaz (paket adayı, `tokens.ts` ile birlikte taşınır).
 * Paletten EKRANA giden yol burada: iOS `Color.swift` `rdl*` rolleri (Pro
 * dalları dâhil), derinlik, tuş gölgesi, yazı rolünün tema ailesi ve §0.3 rol
 * tablosunun dokuz bileşen rolü. Çıktı platformdan bağımsız bir TARİFtir;
 * RN biçimine (`fontFamily`, `StyleSheet`) `useTema.ts` çevirir.
 */
import {
  ACIK_KURALI,
  ACIK_TEMA_KAPISI_YESIL,
  ALFA,
  CLASSIC_TEMA,
  DERINLIK_ORANI,
  KIMLIK_RENKLERI,
  LANSMAN_SECICISI,
  OLCULER,
  OLCU_SABIT,
  PALETLER,
  PRO_KAYNAKLARI,
  TUS_GOLGESI_CARPANI,
  TUS_GOLGESI_SABIT,
  YAZI_PRESETLERI,
  YAZI_ROLLERI,
  YAZI_SECIMLERI,
  type SkTemaAdi,
  type SkYaziAilesi,
  type SkYaziPreseti,
  type SkYaziRolu,
  type SkYaziSecimi,
  type SkYay,
} from './tokens';

// ── Renk dizesi ──────────────────────────────────────────────────────────

/** `RRGGBB`in i'nci kanalı (0 kırmızı · 1 yeşil · 2 mavi), 0–255. */
const kanal = (hex: string, i: 0 | 1 | 2) => parseInt(hex.slice(2 * i, 2 * i + 2), 16);
const KANALLAR = [0, 1, 2] as const;

/** `#RRGGBB` ya da `rgba(r,g,b,a)` — RN'in iki platformda da okuduğu biçim. */
export const renkDizesi = (hex: string, alfa = 1): string =>
  alfa >= 1 ? `#${hex}` : `rgba(${kanal(hex, 0)},${kanal(hex, 1)},${kanal(hex, 2)},${alfa})`;

// ── Tema kuralları ───────────────────────────────────────────────────────

/** iOS `SKTema.acik` — zemin parlaklığı > 0,5. */
export const acikMi = (tema: SkTemaAdi): boolean => {
  const z = PALETLER[tema].zemin;
  const [kr, kg, kb] = ACIK_KURALI.katsayi;
  return (kr * kanal(z, 0) + kg * kanal(z, 1) + kb * kanal(z, 2)) / 255 > ACIK_KURALI.esik;
};

/** iOS `SKTema.renkSemasi` — açık zeminli iki tema `light`, öteki yedisi `dark`. */
export const renkSemasi = (tema: SkTemaAdi): 'light' | 'dark' => (acikMi(tema) ? 'light' : 'dark');

/** iOS `SKTema.seciciyeAcik` — lansman listesi ∩ kontrast kapısı. Bugün: Default. */
export const seciciyeAcikTemalar = (): SkTemaAdi[] =>
  LANSMAN_SECICISI.filter(t => !acikMi(t) || ACIK_TEMA_KAPISI_YESIL);

/** iOS `TemaYonetici.etkinTema`: Classic kapsamında Classic teması (Pro), yoksa seçilen. */
export const etkinTema = (secilen: SkTemaAdi, kapsam: 'classic' | 'sk'): SkTemaAdi =>
  kapsam === 'classic' ? CLASSIC_TEMA : secilen;

const bayt = (v: number) => v.toString(16).toUpperCase().padStart(2, '0');

/**
 * iOS `TemaYonetici.karisim` — `.rounded()` pozitif değerde `Math.round` ile
 * aynı; iOS'un `& 0xFF`i 0 ≤ oran ≤ 1'de hiç devreye girmez (sonuç 0–255).
 */
export const karisim = (a: string, b: string, oran: number): string =>
  KANALLAR.map(i => {
    const p = kanal(a, i);
    const q = kanal(b, i);
    return bayt(Math.round(p + (q - p) * oran));
  }).join('');

/** iOS `rdlDerinlik`: Pro → `colorTabBar`; açık tema → zemin; öteki → zemin↔metin %6. */
export const derinlikHex = (tema: SkTemaAdi): string => {
  if (tema === 'pro') return PRO_KAYNAKLARI.derinlik;
  const p = PALETLER[tema];
  return acikMi(tema) ? p.zemin : karisim(p.zemin, p.metin, DERINLIK_ORANI);
};

/** iOS `rdlTusGolgesi`: sabit dallar; ötekiler kartın her kanalı × 0,55. */
export const tusGolgesiHex = (tema: SkTemaAdi): string =>
  TUS_GOLGESI_SABIT[tema] ??
  KANALLAR.map(i => bayt(Math.round(kanal(PALETLER[tema].kart, i) * TUS_GOLGESI_CARPANI))).join('');

// ── Renk rolleri (iOS `Color.rdl*`) ──────────────────────────────────────

export type HexAlfa = { hex: string; alfa: number };

// ── X127 siyah rolleri (iOS `Color.swift` · `X95-SIYAH-ROL-NOTU` kapanışı) ──
// Pro dalı varlık kataloğunun `colorBlack`'i, α çağrıdan — bugünkü piksel (`kartZemini` emsali).
// Öteki temalar palet alanı: koyularda bugünkü siyah, Simple/Focus'ta açık değer.
// ⚠ PERDE (tam ekran tören, α ≥ 0,85 ya da opak) ve sabit renkli yazının KONTURU bu roller
//   DEĞİLDİR, siyah kalır (iOS `ortu_rol_guard` · `kazima_rol_guard`).
const COLOR_BLACK = '000000';

/** `rdlOrtu` — sayfa/çekmece/modal arkasını örten renk; α çağrı yerinde. */
export const ortuTarifi = (tema: SkTemaAdi, alfa: number): HexAlfa => ({
  hex: tema === 'pro' ? COLOR_BLACK : PALETLER[tema].ortu,
  alfa,
});

/** `rdlCukur(α)` — kart içi gömük zemin; açık temada palet `girdi` opak, α yok sayılır. */
export const cukurTarifi = (tema: SkTemaAdi, alfa: number): HexAlfa =>
  tema !== 'pro' && PALETLER[tema].cukurOpak ? { hex: PALETLER[tema].girdi, alfa: 1 } : { hex: COLOR_BLACK, alfa };

/** `rdlGolge(α)` — gölge, vinyet, kabartma kenarı; Pro dışında α × palet `golgeOrani`. */
export const golgeTarifi = (tema: SkTemaAdi, alfa: number): HexAlfa => ({
  hex: COLOR_BLACK,
  alfa: tema === 'pro' ? alfa : alfa * PALETLER[tema].golgeOrani,
});

/** `rdlKazima(α)` — oyma yazının alt katmanı, temalı glif halesi. */
export const kazimaTarifi = (tema: SkTemaAdi, alfa: number): HexAlfa => ({
  hex: tema === 'pro' ? COLOR_BLACK : PALETLER[tema].kazima,
  alfa,
});

/**
 * Çözülmüş renk rolleri — iOS'un ekrana koyduğu değer, hex + alfa.
 * Pro dalı BUGÜNKÜ KAYNAĞI okur (iOS `Color.swift` kuralı); öteki sekiz tema paletten.
 */
export const renkTarifi = (tema: SkTemaAdi) => {
  const p = PALETLER[tema];
  const pro = tema === 'pro';
  const d = (hex: string, alfa = 1): HexAlfa => ({ hex, alfa });
  return {
    zemin: d(pro ? PRO_KAYNAKLARI.zemin : p.zemin),
    kart: pro ? d(PRO_KAYNAKLARI.kart.hex, PRO_KAYNAKLARI.kart.alfa) : d(p.kart, p.kartOpaklik),
    girdi: d(pro ? PRO_KAYNAKLARI.girdi : p.girdi),
    cizgi: d(p.cizgi, p.cizgiOpaklik),
    metin: d(pro ? PRO_KAYNAKLARI.metin : p.metin),
    soluk: d(p.soluk),
    vurgu: d(p.vurgu),
    kazanc: d(p.kazanc),
    veri: d(pro ? PRO_KAYNAKLARI.veri : p.veri),
    zarar: d(p.zarar),
    amber: d(p.amber),
    kor: d(p.kor),
    menekse: d(p.menekse),
    vurguUstu: d(p.vurguUstu),
    solukIkincil: d(pro ? PRO_KAYNAKLARI.solukIkincil : p.soluk),
    metinYumusak: d(pro ? PRO_KAYNAKLARI.metinYumusak : p.metin),
    derinlik: d(derinlikHex(tema)),
    tusGolgesi: d(tusGolgesiHex(tema)),
    /** `rdlCam` = zemin %62. */
    cam: d(pro ? PRO_KAYNAKLARI.zemin : p.zemin, ALFA.cam),
    /** `rdlBilgi` = vurgu %40 · `rdlBilgiCerceve` = soluk %40. */
    bilgi: d(p.vurgu, ALFA.bilgi),
    bilgiCerceve: d(p.soluk, ALFA.bilgiCerceve),
    /** `accentFill()` (etkin çip zemini) · `accentBorder()`. */
    vurgu10: d(p.vurgu, ALFA.vurguDolgu),
    vurguCerceve: d(p.vurgu, ALFA.vurguCerceve),
    /** `rdlAltinMetin`: açık temada amber, koyuda kimlik altını. */
    altinMetin: d(acikMi(tema) ? p.amber : KIMLIK_RENKLERI.brandGold),
    /** `rdlOrtuPaneli` — örtünün ÜSTÜNDEKİ opak panel: açıkta palet `kart`, öteki temalarda `rdlZemin`. */
    ortuPaneli: acikMi(tema) ? d(p.kart) : d(pro ? PRO_KAYNAKLARI.zemin : p.zemin),
    /** `rdlVurguUstuMetin` — vurgu dolgusunun yazısı: Pro `colorBlack`, öteki temalar `inkOnAccent`. */
    vurguUstuMetin: d(pro ? COLOR_BLACK : p.vurguUstu),
  };
};
export type RenkTarifi = ReturnType<typeof renkTarifi>;
export type RenkRolu = keyof RenkTarifi;

// ── Yazı ─────────────────────────────────────────────────────────────────

/** iOS `TemaYonetici.yazi`: Classic → Classic temasının preseti; yoksa seçim ?? temanınki. */
export const yaziPreseti = (tema: SkTemaAdi, secim: SkYaziSecimi | null = null): SkYaziPreseti =>
  secim ? YAZI_SECIMLERI[secim] : YAZI_PRESETLERI[tema];

/** iOS `SKYaziPreseti.ad` — ekranda gerçekten çizilen ailelerin adı. */
export const presetAdi = (p: SkYaziPreseti): SkYaziAilesi | `${SkYaziAilesi}+${SkYaziAilesi}` =>
  p.govde === p.baslik && p.baslik === p.etiket ? p.govde : `${p.govde}+${p.etiket}`;

/** Bir yazı rolünün bu presette düştüğü aile. */
export const rolAilesi = (rol: SkYaziRolu, preset: SkYaziPreseti): SkYaziAilesi => preset[YAZI_ROLLERI[rol].aile];

// ── §0.3 rol tablosu: dokuz BİLEŞEN rolü (M0 `domtest/roles-audit.js`) ────

/**
 * M0 denetiminin dokuz rolü → yazı rolü + renk rolü. Renk yalnız §0.3'ün renk
 * söylediği rollerde taşınır (etiket soluk · ⓘ vurgu%40/soluk%40 · satır metin ·
 * kart çizgi); büyük değer, rozet, düğme, tuş ve kart başlığının rengi bağlamdan
 * gelir (`roles-audit.js` COLORFREE) — burada varsayılanı yazılır, imzaya girmez.
 */
export const BILESEN_ROLLERI = {
  etiket: { m0: 'label', yazi: 'etiket', renk: 'soluk', renkImzada: true },
  buyukDeger: { m0: 'big', yazi: 'buyukDeger', renk: 'metin', renkImzada: false },
  bilgi: { m0: 'info', yazi: 'bilgi', renk: 'bilgi', renkImzada: true },
  rozet: { m0: 'badge', yazi: 'rozet', renk: 'metin', renkImzada: false },
  dugme: { m0: 'button', yazi: 'dugme', renk: 'vurguUstu', renkImzada: false },
  tus: { m0: 'key', yazi: 'tus', renk: 'metin', renkImzada: false },
  satir: { m0: 'row', yazi: 'satirMetni', renk: 'metin', renkImzada: true },
  kartBasligi: { m0: 'title', yazi: 'kartBasligi', renk: 'metin', renkImzada: false },
  kart: { m0: 'card', yazi: null, renk: 'cizgi', renkImzada: true },
} as const satisfies Record<string, { m0: string; yazi: SkYaziRolu | null; renk: RenkRolu; renkImzada: boolean }>;
export type BilesenRolu = keyof typeof BILESEN_ROLLERI;

// ── Hareket ──────────────────────────────────────────────────────────────

/**
 * SwiftUI `.spring(response:dampingFraction:)` → kütle-yay-sönüm (reanimated
 * `withSpring`). Fizik: ω₀ = 2π / response; k = ω₀²·m; c = 2·ζ·ω₀·m.
 * Elle "benzeyen" sayı yazılmaz (A-10'un geçici dosyası 20/240 yazıyordu:
 * ζ = 0,65, iOS'un 0,86'sı değil — daha yaylı bir panel).
 */
export const yay = ({ response, dampingFraction }: SkYay, mass = 1) => {
  const w0 = (2 * Math.PI) / response;
  return { mass, stiffness: w0 * w0 * mass, damping: 2 * dampingFraction * w0 * mass };
};

/** Tema dışı ölçüler + temanın kendi ölçüleri (iOS `RDLOlcu`). */
export const olcuTarifi = (tema: SkTemaAdi) => ({ ...OLCU_SABIT, ...OLCULER[tema] });
export type OlcuTarifi = ReturnType<typeof olcuTarifi>;
