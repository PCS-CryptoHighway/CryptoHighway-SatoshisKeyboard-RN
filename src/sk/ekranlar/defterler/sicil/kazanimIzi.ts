/**
 * KAZANIM SİCİLİ — çekirdek (A-17). iOS `Model/KazanimIzi.swift` +
 * `Components/Inventory/KokenKapisi.swift`ın (kanal + kapı) aynası.
 *
 * ═══ KURAL İKİ YERDE DURMAZ ════════════════════════════════════════════
 * Rozet kuralı sunucuda TEK satırdır (`kazanim.ts:kazanilmisMi` →
 * `startsWith('EARNED_')`). `rozetBasar` onun birebir aynasıdır: yeni eşik,
 * yeni istisna, "şu da sayılsın" EKLENMEZ.
 *   · `PURCHASED_CASH` · `PURCHASED_GOLD` · `GRANT_SUB` rafa DÜŞMEZ — para
 *     envanterdeki ADEDİ artırır, KANITI değil.
 *   · `UNKNOWN` (ya da alan hiç gelmedi) ROZET BASMAZ — göçte kanıt uydurulmadı.
 *
 * ═══ ETİKETİ İSTEMCİ YAZMAZ ════════════════════════════════════════════
 * `sourceLabel` SUNUCUNUN cümlesidir ve olduğu gibi yankılanır; yalnız
 * kazanılmış VE dolu ise görünür (`etiketGorunur`, sunucu
 * `kokenEtiketiGosterilir` aynası). İstemcide etiket ÜRETMEK kanıt uydurmaktır.
 *
 * ═══ BİR KANALIN TEK ADI ═══════════════════════════════════════════════
 * Hat adı `KokenKanali.ad`ın aynasıdır (LFA DROP · LEADERBOARD · EVENT),
 * kayıt cümlesi `KokenKanali.sicilSatiri`, kayıt perdesinin kapısı
 * `KokenKanali.kapi`. Ekran rota BİLMEZ; kapıyı yürütür (`kapiYolu`).
 *
 * ⚠ React İÇE AKTARMAZ.
 */
import type { SkYol } from '../../../kabuk/sozlesme';
import { gunYazisi, isoTarih } from '../ortak/bicim';
import { esyaAdi, yaldizliMi, type KullaniciEsyasi } from './envanter';

// ── Kazanım izi (iOS `enum KazanimIzi`) ──────────────────────────────────

/** Sunucu `ItemAcquisition` kafesi — iOS case sırasıyla. */
export const KAZANIM_IZLERI = [
  'UNKNOWN',
  'PURCHASED_CASH',
  'GRANT_SUB',
  'PURCHASED_GOLD',
  'EARNED_EVENT',
  'EARNED_DROP',
  'EARNED_RANK',
] as const;
export type KazanimIzi = (typeof KAZANIM_IZLERI)[number];

/** iOS `KazanimIzi.coz` — bilinmeyen/eksik ham değer `UNKNOWN` ("yok" değil "bilinmiyor"). */
export const kazanimIziCoz = (ham: unknown): KazanimIzi =>
  typeof ham === 'string' && (KAZANIM_IZLERI as readonly string[]).includes(ham) ? (ham as KazanimIzi) : 'UNKNOWN';

/** iOS `KazanimIzi.rozetBasar` — sunucu `kazanilmisMi` ile AYNI tek satır. */
export const rozetBasar = (iz: KazanimIzi): boolean => iz.startsWith('EARNED_');

// ── Köken kapısı + kanal (iOS `KokenKapisi` · `KokenKanali`) ─────────────

/**
 * Kökenin AÇTIĞI kapı. `yok` bir eksiklik DEĞİL bir HÜKÜMDÜR: "İlk 10.000
 * oyuncu" kapısı oyuncunun arkasında kalmıştır; oraya rota açmak tekrar
 * girilebilirmiş gibi konuşmak olurdu.
 */
export type KokenKapisi = 'lfa' | 'siralamaTahtasi' | 'yok';

export const kapiAcikMi = (k: KokenKapisi): boolean => k !== 'yok';

/**
 * iOS `KokenKapisi.yurut(router)` — rota haritası TEK YERDE.
 *   · `.lfa`             → `router.pushLFA()`                    = SKYol `lfa`
 *   · `.siralamaTahtasi` → `router.pushLeaderBoard(context: .lfa)` → SKYol `leaderboards`
 *     (⚠ SKYol `leaderboards` iOS'ta `.cryptoMarket` bağlamıyla açılır; RN
 *      `Leaderboard` ekranı bağlam parametresi almıyor — tahtanın kendisi açılır.)
 *   · `.yok`             → hiçbir yere (fail-closed).
 */
export const kapiYolu = (k: KokenKapisi): SkYol | null => {
  switch (k) {
    case 'lfa':
      return 'lfa';
    case 'siralamaTahtasi':
      return 'leaderboards';
    case 'yok':
      return null;
  }
};

export type KokenKanali = 'dusus' | 'rutbe' | 'olay';

type KanalTanimi = {
  /** Sunucu ham değeri (`kazanim.ts` sözlüğü). */
  ham: KazanimIzi;
  /** Envanter bandının mono EN gövdesi (`KokenKanali.ad`). */
  ad: string;
  /** i18n:[K] SİCİL SATIRI — doktrin cümlesi, EN kanonik (iOS `KokenKanali.sicilSatiri`). */
  sicilSatiri: string;
  kapi: KokenKapisi;
  /** VoiceOver ipucu anahtarı (`KokenKanali.sesliIpucu`) — `Localizable.strings`. */
  sesliIpucuKey: string;
  /** 🔴 KANAL KANITI — bu kanalı YAZAN canlı sunucu dosyası (`sunucuYazari`). */
  sunucuYazari: string;
};

export const KOKEN_KANALLARI: Record<KokenKanali, KanalTanimi> = {
  dusus: {
    ham: 'EARNED_DROP',
    ad: 'LFA DROP',
    sicilSatiri: 'IT FELL WHEN THE CHAIN CLOSED.',
    kapi: 'lfa',
    sesliIpucuKey: 'koken.gate.hint.drop',
    sunucuYazari: 'src/features/lfa/lfa.drop.ts',
  },
  rutbe: {
    ham: 'EARNED_RANK',
    ad: 'LEADERBOARD',
    sicilSatiri: 'YOU HELD THE BOARD WHEN THE DAY CLOSED.',
    kapi: 'siralamaTahtasi',
    sesliIpucuKey: 'koken.gate.hint.rank',
    sunucuYazari: 'src/workers/lfa-leaderboard-reward.worker.ts',
  },
  olay: {
    ham: 'EARNED_EVENT',
    ad: 'EVENT',
    sicilSatiri: 'YOU WERE INSIDE THE FIRST TEN THOUSAND.',
    // 🔴 KAPALI KAPI — gerekçe `KokenKapisi` başlığında.
    kapi: 'yok',
    sesliIpucuKey: 'koken.gate.hint.none',
    sunucuYazari: 'src/features/reward/early-user-reward.service.ts',
  },
};

// ── Rafın üç hattı (iOS `enum SicilHatti`) ───────────────────────────────

/** Case adları `KokenKanali` ile BİREBİR: iki enum, tek sözlük. Sıra = iOS `allCases`. */
export const SICIL_HATLARI = ['dusus', 'rutbe', 'olay'] as const;
export type SicilHatti = (typeof SICIL_HATLARI)[number];

type HatTanimi = {
  /** Bu hattı DOLDURAN kazanım izi. */
  iz: KazanimIzi;
  /** Envanter sahnesindeki ikiz kanal. */
  kanal: KokenKanali;
  /** 🔴 KANAL KANITI — `kanalKaynagi` BOŞ OLAMAZ (kanalsız içerik ölü içeriktir). */
  kanalKaynagi: string;
  adKey: string;
  /** KURAL SATIRI — kaide BOŞKEN de yazılıdır. Hedef gizlenmez. */
  kuralKey: string;
  /** Boş kaidenin başlığı. `olay` ayrı: o kapı geride kaldı, "yakında" yalan olurdu. */
  bosBaslikKey: string;
  /** Boş kaidenin çıkış kapısının ETİKETİ. */
  kapiKey: string;
  /** SF Symbol adı (`Glif`). */
  glif: string;
};

export const SICIL_HAT_TANIMI: Record<SicilHatti, HatTanimi> = {
  dusus: {
    iz: 'EARNED_DROP',
    kanal: 'dusus',
    kanalKaynagi: 'src/features/lfa/lfa.drop.ts',
    adKey: 'sicil.line.drop',
    kuralKey: 'sicil.rule.drop',
    bosBaslikKey: 'sicil.empty.title',
    kapiKey: 'sicil.gate.lfa',
    glif: 'link',
  },
  rutbe: {
    iz: 'EARNED_RANK',
    kanal: 'rutbe',
    kanalKaynagi: 'src/workers/lfa-leaderboard-reward.worker.ts',
    adKey: 'sicil.line.rank',
    kuralKey: 'sicil.rule.rank',
    bosBaslikKey: 'sicil.empty.title',
    kapiKey: 'sicil.gate.board',
    glif: 'chart.bar.fill',
  },
  olay: {
    iz: 'EARNED_EVENT',
    kanal: 'olay',
    kanalKaynagi: 'src/features/reward/early-user-reward.service.ts',
    adKey: 'sicil.line.event',
    kuralKey: 'sicil.rule.event',
    // Anahtar `event`tir, `opening` değil — iki dilde de `sicil.empty.event.title`.
    bosBaslikKey: 'sicil.empty.event.title',
    // `.olay`ın kendi kapısı yok — açık olan hatta yollanır; tek dürüst yön.
    kapiKey: 'sicil.gate.lfa',
    glif: 'figure.walk.arrival',
  },
};

/** iOS `SicilHatti.kayitKapisi` = `kanal.kapi` (kayıt perdesinin kapısı). */
export const kayitKapisi = (hat: SicilHatti): KokenKapisi => KOKEN_KANALLARI[SICIL_HAT_TANIMI[hat].kanal].kapi;

/**
 * iOS `KazanimSiciliView.kapiyiAc(_:)` — BOŞ kaidenin kapısı. `.rutbe` tahtaya
 * (`pushLeaderBoard(context: .lfa)`), kalan ikisi açık olan hatta
 * (`pushLFAPlay()` = SKYol `lfaPlay`). Boş kaide bir ÇIKIŞ ister ve tek
 * dürüst çıkış oynamaktır.
 */
export const kaideKapisiYolu = (hat: SicilHatti): SkYol => (hat === 'rutbe' ? 'leaderboards' : 'lfaPlay');

// ── Raf satırı + kurucu (iOS `SicilSatiri` · `KazanimSicili`) ────────────

export type SicilSatiri = {
  id: string;
  /** iOS `item.displayName` (`formatItemName`) — sunucunun adı, tier öneki ile. */
  ad: string;
  hat: SicilHatti;
  /** Sunucunun cümlesi — OLDUĞU GİBİ; yalnız kazanılmış ve doluysa. */
  kaynakEtiketi: string | null;
  /** Kayıt günü — raf kurulurken BİR KEZ biçimlenir. */
  yazildi: string | null;
  yaldizli: boolean;
  zincirSayaci: number;
};

export type SicilRafi = Record<SicilHatti, SicilSatiri[]>;

/** iOS `KazanimSicili.etiketGorunur` — etiket YALNIZ kazanılmışsa ve gerçekten doluysa. */
export const etiketGorunur = (iz: KazanimIzi, etiket: string | null | undefined): boolean => {
  if (!rozetBasar(iz) || typeof etiket !== 'string') return false;
  return etiket.trim().length > 0;
};

/** iOS `KazanimSicili.tarihMetni` — ISO (kesirli/kesirsiz) → orta stil gün; okunamazsa `null`. */
export const tarihMetni = (ham: string | null): string | null => {
  const t = isoTarih(ham);
  return t ? gunYazisi(t) : null;
};

/** iOS `KazanimSicili.raf(_:)` — kazanılmamış hiçbir satır rafa DÜŞMEZ. */
export const sicilRafi = (esyalar: readonly KullaniciEsyasi[]): SicilRafi => {
  const kova: SicilRafi = { dusus: [], rutbe: [], olay: [] };
  for (const e of esyalar) {
    const iz = kazanimIziCoz(e.acquisition);
    if (!rozetBasar(iz)) continue;
    const hat = SICIL_HATLARI.find(h => SICIL_HAT_TANIMI[h].iz === iz);
    if (!hat) continue;
    kova[hat].push({
      id: e.id,
      ad: esyaAdi(e.name, e.level),
      hat,
      kaynakEtiketi: etiketGorunur(iz, e.sourceLabel) ? e.sourceLabel : null,
      yazildi: tarihMetni(e.createdAt),
      yaldizli: yaldizliMi(e),
      zincirSayaci: e.masteryCount ?? 0,
    });
  }
  return kova;
};

/** Boş kaide var mı — raf cümlesinin (`sicil.empty.shelfFree`) TEK koşulu. */
export const bosKaideVar = (raf: SicilRafi): boolean => SICIL_HATLARI.some(h => raf[h].length === 0);

/** Sahip olunan ama KAZANILMAMIŞ satır sayısı (nötr dilin konusu). */
export const notrAdet = (esyalar: readonly KullaniciEsyasi[]): number =>
  esyalar.filter(e => !rozetBasar(kazanimIziCoz(e.acquisition))).length;
