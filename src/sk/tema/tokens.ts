/**
 * SK TEMA TOKEN'LARI — VERİ (A-7, 2026-10-01).
 *
 * ⚠ BU DOSYA REACT NATIVE İÇE AKTARMAZ. Saf veri; kalıcı evi `@ch/sk-core`
 *   paketinin `theme/` klasörüdür (ANDROID-MIMARI-NOTU §3.1, web hattı W-A1).
 *   Paket doğduğunda bu dosya ve `roller.ts` oraya taşınır, `index.ts`teki
 *   tek satır (`./cekirdek` → `@ch/sk-core/theme`) değişir. Tek ev (D).
 *
 * ═══ DEĞERLER NEREDEN (hiçbiri uydurulmadı) ════════════════════════════
 *   · Dokuz palet ............ iOS `SKTema.swift` `palet` (M0 `.dev[data-theme]` ölçümü)
 *   · Default'un ikinci kaynağı cryptohighway.app `Server/src/features/app/site.shell.ts` `:root`
 *   · Pro (= Classic) dalları . iOS `Color.swift` `rdl*` + `Assets.xcassets` (bugünkü görünüm)
 *   · Yazı rolleri ........... iOS `RDLYazi.swift` (plan §0.3 "Rol kuralları")
 *   · Ölçüler ................ iOS `SKTema.olcu` + `RDLOlcu.swift`
 *   · Hareket ................ iOS `RDLMotion.swift`
 * Eşlik kanıtı: `sozlesme/ios-tema.json` iOS'tan ÜRETİLİR (`sozlesme/uret.mjs`),
 * jest her değeri onunla karşılaştırır. Elle değişiklik → test kırmızı.
 *
 * ═══ KARARLAR (plan §0.3) ══════════════════════════════════════════════
 *   · Lansman seçicisi ÜÇ tema: Default · Simple · Focus; paletler değişmez
 *     (Reader 2026-09-25). Öteki altı tema kodda kalır (eksiltme yasak).
 *   · Açık temalar (Simple · Focus) M1-E kontrast kapısı yeşil olana dek
 *     seçicide yok — `ACIK_TEMA_KAPISI_YESIL` elle çevrilmez.
 *   · Classic paleti SABİT: Classic kapsamında etkin tema Pro'dur (iOS
 *     `TemaYonetici.classicTema`); RN'in Classic ekranları `src/theme/colors.ts`
 *     okur ve o dosya da sabittir (`sozlesme/classic-palet.json`).
 *   · Varsayılan tema Default (bayrak şartı, Reader 2026-09-25). RN A-10'dan
 *     beri Default açar; iOS da X95'ten (2fe8996d) beri Default açıyor — fark
 *     kapandı, `VARSAYILAN_TEMA_IOS` iOS'tan üretilen değerle aynı tutulur.
 */

// ── Temalar ──────────────────────────────────────────────────────────────

/** iOS `SKTema.allCases` sırası; ad = `rawValue` = M0 `data-theme`. */
export const TEMALAR = ['default', 'simple', 'focus', 'pro', 'v', 'highway', 'phosphor', 'dojo', 'ledger'] as const;
export type SkTemaAdi = (typeof TEMALAR)[number];

/** Seçicide görünen ad (iOS `SKTema.ad`). */
export const TEMA_ADLARI: Record<SkTemaAdi, string> = {
  default: 'Default',
  simple: 'Simple',
  focus: 'Focus',
  pro: 'Pro',
  v: 'V',
  highway: 'Highway',
  phosphor: 'Phosphor',
  dojo: 'Dōjō',
  ledger: 'Ledger',
};

export const VARSAYILAN_TEMA: SkTemaAdi = 'default';
/** iOS `TemaYonetici.varsayilanTema` (X95'ten beri Default; RN ile aynı). */
export const VARSAYILAN_TEMA_IOS: SkTemaAdi = 'default';
/** iOS `TemaYonetici.classicTema`: Classic kapsamında çizilen tema. */
export const CLASSIC_TEMA: SkTemaAdi = 'pro';

/** iOS `SKTema.lansmanSecicisi` (Reader 2026-09-25). */
export const LANSMAN_SECICISI: readonly SkTemaAdi[] = ['default', 'simple', 'focus'];
/** iOS `SKTema.acikTemaKapisiYesil` — M1-E ölçümü açar, elle çevrilmez. */
export const ACIK_TEMA_KAPISI_YESIL = false;

// ── Palet (14 renk rolü + X127 örtü · çukur · gölge · kazıma) ──────────────

/** iOS `SKPalet`. Hex `#`siz, büyük harf; opaklıklar ayrı alan. */
export type SkPalet = {
  zemin: string;
  kart: string;
  kartOpaklik: number;
  /** X127-2 örtü: sayfa/çekmece/modal arkasını örten renk; α çağrı yerinde (iOS `Color.rdlOrtu`). */
  ortu: string;
  /** X127-3 çukur: kart içi gömük zemin opak mı (açık temalarda `girdi` opak; iOS `cukurOpak`). */
  cukurOpak: boolean;
  /** X127-4 gölge, vinyet, kabartma kenarı α çarpanı (koyu 1 · açık 0,27; iOS `Color.rdlGolge`). */
  golgeOrani: number;
  /** X127-5 kazıma: oyma yazı ve glif halesinin alt katmanı (iOS `Color.rdlKazima`). */
  kazima: string;
  girdi: string;
  cizgi: string;
  cizgiOpaklik: number;
  metin: string;
  soluk: string;
  vurgu: string;
  kazanc: string;
  veri: string;
  zarar: string;
  amber: string;
  kor: string;
  menekse: string;
  vurguUstu: string;
};

/** iOS `SKTema.palet` — dokuz tema, birebir. */
export const PALETLER: Record<SkTemaAdi, SkPalet> = {
  // Default · cryptohighway.app (site.shell.ts :root + M0 :root). h.47 açık: kazanç = vurgu.
  default: {
    zemin: '031822', kart: '0A2230', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '062330', cizgi: '2DD4A8', cizgiOpaklik: 0.25,
    metin: 'DBE7EE', soluk: '7D95A3', vurgu: '2DD4A8', kazanc: '2DD4A8', veri: '53EAFD', zarar: 'FF7A6B',
    amber: 'FFC24B', kor: 'FF8A3D', menekse: 'A78BFA', vurguUstu: '03231A',
  },
  // Simple (KARAR v7: kazanç mint #0F9D6E; h.48 kapandı). K32 (iOS 9ff0b1d4, RN X40 aynası): zarar #D6453D → #C23A33 (AA).
  // X127-3 (iOS 8b108eae, RN ayna 25d54998): soluk #707070 → #6A6A6A (AA çukurda 4,54; #707070 4,16 idi).
  simple: {
    zemin: 'FFFFFF', kart: 'F4F4F5', kartOpaklik: 1, ortu: 'FFFFFF', cukurOpak: true, golgeOrani: 0.27, kazima: 'FFFFFF',
    girdi: 'EBEBED', cizgi: '000000', cizgiOpaklik: 0.14,
    metin: '111111', soluk: '6A6A6A', vurgu: '111111', kazanc: '0F9D6E', veri: '0F9D6E', zarar: 'C23A33',
    amber: '4A4A4A', kor: '1F1F1F', menekse: '3A3A3A', vurguUstu: 'FFFFFF',
  },
  // Focus (tasarım gereği renksiz: siyah ▲, gri ▼). K32 (iOS 9ff0b1d4, RN X40 aynası): zarar #8D8D8D → #5A5A5A (AA, soluktan koyu).
  // X127-3 (RN ayna 25d54998): soluk #707070 → #6A6A6A; zarar #5A5A5A → #555555 (K32 oranı: gri zarar ≤ 0,7 × soluk).
  focus: {
    zemin: 'FFFFFF', kart: 'F4F4F5', kartOpaklik: 1, ortu: 'FFFFFF', cukurOpak: true, golgeOrani: 0.27, kazima: 'FFFFFF',
    girdi: 'EBEBED', cizgi: '000000', cizgiOpaklik: 0.14,
    metin: '111111', soluk: '6A6A6A', vurgu: '111111', kazanc: '2B2B2B', veri: '2B2B2B', zarar: '555555',
    amber: '4A4A4A', kor: '1F1F1F', menekse: '3A3A3A', vurguUstu: 'FFFFFF',
  },
  // Pro = bugünkü CH (asset kataloğu + Color.swift kanonu). Classic bu temayla çizilir.
  pro: {
    zemin: '121212', kart: '000000', kartOpaklik: 0.2, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '2E2E2E', cizgi: '2DD4A8', cizgiOpaklik: 0.18,
    metin: 'FFFFFF', soluk: '94A3B8', vurgu: '2DD4A8', kazanc: '10B981', veri: '53EAFD', zarar: 'EF4444',
    amber: 'F59E0B', kor: 'F97316', menekse: '8B5CF6', vurguUstu: '020E14',
  },
  // V · local SK (forge).
  v: {
    zemin: '0A0806', kart: '120E09', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '0F0B07', cizgi: 'FFB000', cizgiOpaklik: 0.14,
    metin: 'FFB000', soluk: 'B57A00', vurgu: 'FFB000', kazanc: 'FFB000', veri: '8CC6D9', zarar: 'FF5A1F',
    amber: 'FFD166', kor: 'FF5A1F', menekse: 'C9A0FF', vurguUstu: '1A1200',
  },
  highway: {
    zemin: '02121A', kart: '062230', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '041A25', cizgi: 'FFC24B', cizgiOpaklik: 0.22,
    metin: 'E6F1F5', soluk: '7FA0AD', vurgu: '2DD4A8', kazanc: '2DD4A8', veri: '53EAFD', zarar: 'FF7A6B',
    amber: 'FFC24B', kor: 'FF8A3D', menekse: 'A78BFA', vurguUstu: '03231A',
  },
  // Phosphor (CRT).
  phosphor: {
    zemin: '020A05', kart: '06140B', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '04100A', cizgi: '33FF66', cizgiOpaklik: 0.25,
    metin: 'D9FFE0', soluk: '5F9E70', vurgu: '33FF66', kazanc: '33FF66', veri: '7DFFD0', zarar: 'FF6B4A',
    amber: 'B8FF5A', kor: 'FFB347', menekse: '9DFFB0', vurguUstu: '02150A',
  },
  dojo: {
    zemin: '070B1A', kart: '0F1530', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '0B1026', cizgi: 'DAB2FF', cizgiOpaklik: 0.22,
    metin: 'E8ECFF', soluk: '8B93B8', vurgu: '53EAFD', kazanc: '53EAFD', veri: 'DAB2FF', zarar: 'FF5D8F',
    amber: 'DAB2FF', kor: 'FF8A3D', menekse: 'DAB2FF', vurguUstu: '06131A',
  },
  ledger: {
    zemin: '0B0B0D', kart: '141417', kartOpaklik: 1, ortu: '000000', cukurOpak: false, golgeOrani: 1, kazima: '000000',
    girdi: '0F0F12', cizgi: 'FFC24B', cizgiOpaklik: 0.25,
    metin: 'EFE9DC', soluk: '8C877A', vurgu: 'FFC24B', kazanc: 'FFC24B', veri: '9AD1FF', zarar: 'FF6B6B',
    amber: 'F0E6C8', kor: 'FF9F43', menekse: 'C7B4FF', vurguUstu: '2A1E00',
  },
};

/**
 * cryptohighway.app `:root` (site.shell.ts). Default paleti bunun aynısıdır;
 * iOS bunu iki kaynaktan çaprazladı, burada jest çaprazlar.
 */
export const SITE_TOKENLARI = {
  bg: '031822',
  panel: '0A2230',
  line: { hex: '2DD4A8', alfa: 0.25 },
  cyan: '2DD4A8',
  amber: 'FFC24B',
  text: 'DBE7EE',
  muted: '7D95A3',
  font: 'SF Mono',
} as const;

/**
 * Pro temasında `rdl*` rollerinin BUGÜNKÜ KAYNAĞI (iOS `Color.swift`: "Pro,
 * bugünkü değeri değil bugünkü kaynağı okur"). Çoğu palet değeriyle aynıdır;
 * üçü farklıdır ve bu yüzden ayrı durur: derinlik (`colorTabBar`), soluğun
 * ikinci kademesi (`colorTextMutedDark2`) ve metnin yumuşak kademesi (`textBright`).
 */
export const PRO_KAYNAKLARI = {
  zemin: '121212', // color-background-dark
  kart: { hex: '000000', alfa: 0.2 }, // colorBlack α0,2 (kartZemini)
  girdi: '2E2E2E', // color-surface-dark
  metin: 'FFFFFF', // color-text-dark
  veri: '53EAFD', // lfa-second-blue
  derinlik: '031822', // color-tab-bar
  solukIkincil: '8E8E8E', // color-text-muted-dark2
  metinYumusak: 'E5E7EB', // textBright
} as const;

/** Temaya bağlanmayan kimlik renkleri (iOS `Color.swift`: "tema değil KİMLİK taşır"). */
export const KIMLIK_RENKLERI = {
  coinBTC: 'F7931A',
  coinETH: '627EEA',
  coinSOL: '9945FF',
  brandGold: 'FFD700',
  inkOnGold: '020E14',
} as const;

/** Adlı alfalar (iOS: rolün alfası rolün parçasıdır, çağrı yerine serpilmez). */
export const ALFA = {
  /** `rdlBilgi` = vurgu %40 (ⓘ glifi). */
  bilgi: 0.4,
  /** `rdlBilgiCerceve` = soluk %40 (ⓘ çerçevesi). */
  bilgiCerceve: 0.4,
  /** `rdlCam` = zemin %62 (M0 `.chrome`). */
  cam: 0.62,
  /** `accentFill()` — etkin çip zemini. */
  vurguDolgu: 0.1,
  /** `accentBorder()`. */
  vurguCerceve: 0.18,
} as const;

/** iOS `TemaYonetici.derinlikOrani` — zemin↔metin karışımı (h.49 · M1-E D4). */
export const DERINLIK_ORANI = 0.06;

/** Tuş gölgesi (M0 `--keyshadow`, iOS `rdlTusGolgesi`): sabit dallar; ötekiler kart × 0,55. */
export const TUS_GOLGESI_SABIT: Partial<Record<SkTemaAdi, string>> = {
  simple: 'C9C9CC',
  focus: 'C9C9CC',
  v: '2A1F0C',
  ledger: '000000',
};
export const TUS_GOLGESI_CARPANI = 0.55;

/** iOS `SKTema.acik` — zemin parlaklığı (liste değil kural). */
export const ACIK_KURALI = { katsayi: [0.2126, 0.7152, 0.0722], esik: 0.5 } as const;

// ── Yazı ─────────────────────────────────────────────────────────────────

/** iOS `SKYaziAilesi`. Ad = ailenin gerçek adı (Reader 2026-09-25: takma ad yok). */
export type SkYaziAilesi = 'sfMono' | 'inter' | 'sistem';
export const AILE_ADLARI: Record<SkYaziAilesi, string> = { sfMono: 'SF Mono', inter: 'Inter', sistem: 'SF Pro' };

/** iOS `SKYaziPreseti`: gövde · başlık · etiket. `eksikAile` = pakette OLMAYAN aileler. */
export type SkYaziPreseti = {
  govde: SkYaziAilesi;
  baslik: SkYaziAilesi;
  etiket: SkYaziAilesi;
  eksikAile: string | null;
};

const MONO: SkYaziPreseti = { govde: 'sfMono', baslik: 'sfMono', etiket: 'sfMono', eksikAile: null };

/** iOS `SKTema.yazi`. */
export const YAZI_PRESETLERI: Record<SkTemaAdi, SkYaziPreseti> = {
  default: MONO,
  highway: MONO,
  // KARAR 2026-09-21: açık temalar sistem yazısı (tek aile, #18).
  simple: { govde: 'sistem', baslik: 'sistem', etiket: 'sistem', eksikAile: null },
  focus: { govde: 'sistem', baslik: 'sistem', etiket: 'sistem', eksikAile: null },
  pro: { govde: 'inter', baslik: 'inter', etiket: 'sfMono', eksikAile: null },
  v: { ...MONO, eksikAile: 'JetBrains Mono · Cinzel' },
  phosphor: { ...MONO, eksikAile: 'Share Tech Mono · VT323' },
  dojo: { govde: 'inter', baslik: 'inter', etiket: 'sfMono', eksikAile: 'Chakra Petch · Orbitron · Share Tech Mono' },
  ledger: { ...MONO, eksikAile: 'IBM Plex Mono · Cormorant Garamond' },
};

/** iOS `SKYaziSecimi` (h.53): `null` = Auto (temanın kendi preseti). Değer `sk_yazi`de saklanır. */
export const YAZI_SECIMLERI = {
  mono: MONO,
  sans: { govde: 'inter', baslik: 'inter', etiket: 'sfMono', eksikAile: null },
  sansall: { govde: 'inter', baslik: 'inter', etiket: 'inter', eksikAile: null },
} as const satisfies Record<string, SkYaziPreseti>;
export type SkYaziSecimi = keyof typeof YAZI_SECIMLERI;

/** iOS `RDLYaziRolu` — 16 rol. Bir şekil değil, bir rol seçilir. */
export type SkYaziRolu =
  | 'bolum' | 'satir' | 'eylem' | 'ad' | 'mantra'
  | 'etiket' | 'rozet' | 'dugme' | 'tus' | 'kartBasligi'
  | 'buyukDeger' | 'ekranDegeri' | 'satirMetni' | 'bilgi' | 'istem' | 'sonucDegeri';

export type SkYaziOlcusu = {
  punto: number;
  /** §0.3 rolleri `em` taşır (aralık = em × punto); 1.3 rolleri sabit pt. */
  aralikEm: number | null;
  aralikPt: number;
  buyukHarf: boolean;
  agirlik: 400 | 700 | 900;
  /** Üçlüden hangisi — hangi fonta düştüğünü TEMA söyler. */
  aile: 'govde' | 'baslik' | 'etiket';
};

const em = (punto: number, oran: number, agirlik: SkYaziOlcusu['agirlik'], buyukHarf: boolean, aile: SkYaziOlcusu['aile']): SkYaziOlcusu =>
  ({ punto, aralikEm: oran, aralikPt: oran * punto, buyukHarf, agirlik, aile });
const pt = (punto: number, aralik: number, agirlik: SkYaziOlcusu['agirlik'], buyukHarf: boolean, aile: SkYaziOlcusu['aile']): SkYaziOlcusu =>
  ({ punto, aralikEm: null, aralikPt: aralik, buyukHarf, agirlik, aile });

/**
 * iOS `RDLYaziRolu` punto · aralık · kasa · ağırlık · aile. Plan §0.3:
 * etiket 400·10·0,22em·BÜYÜK · rozet 700·10·0,15em·BÜYÜK · düğme 700·12·0,15em ·
 * tuş 700·15·0,2em · kart başlığı başlık ailesi 700·14·0,04em · büyük değer
 * gövde 700·18 (ekran başı 20) · satır metni 12 · ⓘ gövde 400·10·0.
 */
export const YAZI_ROLLERI: Record<SkYaziRolu, SkYaziOlcusu> = {
  // 1.3 rolleri (bugünkü mono imza, `.black`).
  bolum: pt(10, 1, 900, true, 'etiket'),
  satir: pt(9, 1, 900, true, 'etiket'),
  eylem: pt(10, 1.5, 900, true, 'etiket'),
  ad: pt(10, 1, 900, false, 'etiket'),
  mantra: pt(9, 1.5, 900, false, 'etiket'),
  // §0.3 rolleri (Reader 2026-09-20).
  etiket: em(10, 0.22, 400, true, 'etiket'),
  rozet: em(10, 0.15, 700, true, 'etiket'),
  dugme: em(12, 0.15, 700, true, 'etiket'),
  tus: em(15, 0.2, 700, true, 'etiket'),
  kartBasligi: em(14, 0.04, 700, false, 'baslik'),
  // Sayılar GÖVDE ailesinde: başlık ağırlığı sayılara uygulanmaz.
  buyukDeger: pt(18, 0, 700, false, 'govde'),
  ekranDegeri: pt(20, 0, 700, false, 'govde'),
  satirMetni: pt(12, 0, 400, false, 'govde'),
  bilgi: pt(10, 0, 400, false, 'govde'),
  // Uyanış istemi (denetim D) ve strike'ın kahraman sayısı (M1-C4d).
  istem: em(12, 0.3, 400, true, 'etiket'),
  sonucDegeri: pt(30, 0, 700, false, 'govde'),
};

// ── Ölçü ─────────────────────────────────────────────────────────────────

/** iOS `SKOlcu` (temaya bağlı ölçüler). */
export type SkOlcu = {
  kartKosesi: number;
  kartIcBosluk: number;
  yogunKartIcBosluk: number;
  dugmeKosesi: number;
  tusKosesi: number;
  rozetYuksekligi: number;
  bilgiCapi: number;
};

const OLCU_SK: SkOlcu = {
  kartKosesi: 8, kartIcBosluk: 12, yogunKartIcBosluk: 10,
  dugmeKosesi: 6, tusKosesi: 8, rozetYuksekligi: 18, bilgiCapi: 16,
};

/** iOS `SKTema.olcu`: Pro bugünkü değerleri (kart köşesi 12), ötekiler §0.3. */
export const OLCULER: Record<SkTemaAdi, SkOlcu> = {
  default: OLCU_SK,
  simple: OLCU_SK,
  focus: OLCU_SK,
  pro: { ...OLCU_SK, kartKosesi: 12 },
  v: OLCU_SK,
  highway: OLCU_SK,
  phosphor: OLCU_SK,
  dojo: OLCU_SK,
  ledger: OLCU_SK,
};

/** Tema dışı ölçüler: iOS `RDLOlcu` + HIG dokunma hedefi (iOS `hedef_alani_guard`). */
export const OLCU_SABIT = {
  cipKosesi: 4,
  altBarPayi: 92,
  /** iOS `RDLOlcu.rayYuksekligi` (X124-i): ray satırının GÖRÜNEN boyu, ölçeksiz; dokunma `hedef`. */
  rayYuksekligi: 37,
  hedef: 44,
} as const;

// ── Hareket ──────────────────────────────────────────────────────────────

/** SwiftUI `.spring(response:dampingFraction:)`. RN karşılığı `roller.ts › yay()`. */
export type SkYay = { response: number; dampingFraction: number };

/** iOS `RDLMotion` (saniye). */
export const HAREKET_IOS = {
  sure: { tapIn: 0.08, state: 0.14, reveal: 0.22, arrive: 0.45, ceremony: 0.9, settle: 0.34 },
  yay: {
    tapOut: { response: 0.22, dampingFraction: 0.7 },
    panel: { response: 0.34, dampingFraction: 0.86 },
  },
  stagger: 0.035,
  staggerCap: 6,
  breathPeriod: 4,
} as const;
