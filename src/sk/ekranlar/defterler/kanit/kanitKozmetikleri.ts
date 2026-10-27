/**
 * 🥇 KANIT KOZMETİKLERİ — çekirdek (A-17; iOS `Components/Kanit/KanitKozmetikleri.swift`
 * + `KanitRafiView.swift`ın metin yarısı: sayaç · şart · alt satır · karo adı).
 *
 * ÜÇ RAF, ÜÇ BESLEYİCİ, SIFIR FİYAT:
 *   · GILT GROUND  ← `UserItem.gildedAt` / `masteryCount` (identity-mastery.service.ts, GILD_THRESHOLD=25)
 *   · PERIOD SEAL  ← `SealedRankEntry.sealedAt` / `rank` (statistics.service.ts, getLfaSealedRanks)
 *   · REFORGE MARK ← `UserItem.level` (refinement.service.ts, STANDARD_MAX=10 · PARAGON_MAX=1010)
 * Hiçbiri diğerinin sayacını beslemez. Hiçbiri satılmaz: yaldız yalnız
 * kullanımla, mühür yalnız dağıtım defteriyle, çerçevenin altın çipi yalnız
 * KAZANIM İZİYLE (`rozetBasar`) doğar — Gold'la alınıp dövülen parça çerçeveyi
 * AÇAR ama çipi ALAMAZ (raf onu ELDE sayar).
 *
 * EŞİKLER KODDA, METİNDE DEĞİL: 25 · 10/1010/11010 · üç dönem — metin `%d` alır.
 * 12'lik mühür tavanı bir GÖRÜNTÜLEME penceresidir; raf bu sayıyı basmaz.
 *
 * ⚠ React İÇE AKTARMAZ.
 */
import type { SkYol } from '../../../kabuk/sozlesme';
import { SifirYasasi } from '../../../sifir/sifir';
import { gunYazisi, isoTarih } from '../ortak/bicim';
import { dt, dtf } from '../ortak/metin';
import { lt, ltf } from '../sicil/localizableAynasi';
import { kazanimIziCoz, rozetBasar } from '../sicil/kazanimIzi';
import {
  TIER_SABITLERI,
  kademeBilgisi,
  kodBuyukHarf,
  yaldizliMi,
  type EsyaKademesi,
  type KullaniciEsyasi,
} from '../sicil/envanter';

// ── Üç raf (iOS `enum KanitRafi`) ────────────────────────────────────────

/** Sıra ANLAMLIDIR: en erken açılan en üstte (yaldız 1. gün · mühür 2. gün · forge ölçülemedi ⇒ en alt). */
export const KANIT_RAFLARI = ['yaldiz', 'muhur', 'forge'] as const;
export type KanitRafi = (typeof KANIT_RAFLARI)[number];

type RafTanimi = {
  /** 🔴 KANAL KANITI — bu rafı dolduran CANLI sunucu dosyası. */
  kanalKaynagi: string;
  /** Kanal dosyasında aranan sembol — yazıcının kendisi. */
  kanalSembolu: string;
  adKey: string;
  kuralKey: string;
  kanalKey: string;
  kapiKey: string;
  kapiIpucuKey: string;
  glif: string;
  /**
   * Kilitli karonun kapısı (iOS `kapiyiAc(_:)`): yaldız → `pushLFAPlay()`,
   * mühür → `pushLeaderBoard(context: .lfa)`, forge → `pushQuantumForge()`.
   */
  kapi: SkYol;
};

export const KANIT_RAF_TANIMI: Record<KanitRafi, RafTanimi> = {
  yaldiz: {
    kanalKaynagi: 'src/features/user/item/identity-mastery.service.ts',
    kanalSembolu: 'GILD_THRESHOLD',
    adKey: 'kanit.shelf.gilt',
    kuralKey: 'kanit.rule.gilt',
    kanalKey: 'kanit.channel.gilt',
    kapiKey: 'kanit.gate.lfa',
    kapiIpucuKey: 'kanit.a11y.gate.lfa',
    glif: 'seal.fill',
    kapi: 'lfaPlay',
  },
  muhur: {
    kanalKaynagi: 'src/features/statistics/statistics.service.ts',
    kanalSembolu: 'getLfaSealedRanks',
    adKey: 'kanit.shelf.seal',
    kuralKey: 'kanit.rule.seal',
    kanalKey: 'kanit.channel.seal',
    kapiKey: 'kanit.gate.board',
    kapiIpucuKey: 'kanit.a11y.gate.board',
    glif: 'calendar.badge.checkmark',
    // ⚠ SKYol `leaderboards` iOS'ta `.cryptoMarket` bağlamıdır; RN `Leaderboard` bağlam almıyor.
    kapi: 'leaderboards',
  },
  forge: {
    kanalKaynagi: 'src/features/refinement/refinement.service.ts',
    kanalSembolu: 'calcBaseChance',
    adKey: 'kanit.shelf.forge',
    kuralKey: 'kanit.rule.forge',
    kanalKey: 'kanit.channel.forge',
    kapiKey: 'kanit.gate.forge',
    kapiIpucuKey: 'kanit.a11y.gate.forge',
    glif: 'flame',
    kapi: 'quantumForge',
  },
};

// ── Kimlik hatları (iOS `IdentitySet`, `SetCompletionHost.swift`) ────────

export const KIMLIK_HATLARI = ['bushido', 'tempest', 'tetsu'] as const;
export type KimlikHatti = (typeof KIMLIK_HATLARI)[number];

/** iOS `IdentitySet.codes` — tek kaynak. */
export const KIMLIK_KODLARI: Record<KimlikHatti, readonly string[]> = {
  bushido: ['BUSHIDO_ZANSHIN_BLADE', 'BUSHIDO_ENSO_BRUSH', 'BUSHIDO_MUSHIN_KEYS', 'BUSHIDO_FUDO_EMBER', 'BUSHIDO_IKKEN_TAIKO'],
  tempest: ['TEMPEST_RAIKO_FANG', 'TEMPEST_ARASHI_KEYS', 'TEMPEST_KAMINARI_DRUM', 'TEMPEST_DENKO_COIL', 'TEMPEST_SUSANOO_BANNER'],
  tetsu: ['TETSU_ANVIL', 'TETSU_HAMMER', 'TETSU_CHAIN', 'TETSU_BRAND', 'TETSU_CORE'],
};

/** iOS `IdentityAppearanceSlot.ustaEsik` — sunucu `GILD_THRESHOLD` aynası. */
export const USTA_ESIK = 25;

/** iOS `TierFrameMotif.forItemCode` — kimlik hattı motifi (yalnız açık çerçevede). */
export const cerceveMotifi = (kod: string | null): KimlikHatti | null => {
  if (!kod) return null;
  if (kod.startsWith('BUSHIDO_')) return 'bushido';
  if (kod.startsWith('TEMPEST_')) return 'tempest';
  if (kod.startsWith('TETSU_')) return 'tetsu';
  return null;
};

// ── Karo (iOS `KaroDurumu` · `KanitKarosu`) ──────────────────────────────

/**
 * Üç hâl, kanıt yukarı doğru sertleşir:
 *   · `kilitli`   — şart görünür, kapı açık. Karo SİLİNMEZ.
 *   · `elde`      — çerçeve açık ama parça KAZANILMAMIŞ (yalnız forge). Nötr; çip YOK, cümle YOK.
 *   · `kazanildi` — kanıt çipi; altın YALNIZ burada doğar.
 */
export type KaroDurumu = 'kilitli' | 'elde' | 'kazanildi';

export type ForgeGovdesi = {
  tur: 'forge';
  tier: EsyaKademesi;
  esik: number;
  itemCode: string | null;
  imageUrl: string | null;
};
export type MuhurGovdesi = {
  tur: 'muhur';
  periodType: string;
  enIyiSira: number | null;
  /** Son mührün günü — SUNUCUNUN `sealedAt`ı, biçimlenmiş. */
  sonMuhur: string | null;
  /** Dönem kapandı ama defter yazmadı — tarih UYDURULMAZ. */
  bekliyor: boolean;
};
export type YaldizGovdesi = {
  tur: 'yaldiz';
  set: KimlikHatti;
  heroCode: string;
  /**
   * Android: iOS yerel varlık paketinden çizer (`ItemIcon(imageUrl: nil)`);
   * RN pakette eşya görseli yok → temsil parçanın SUNUCU `imageUrl`i (sahipse).
   */
  heroImageUrl: string | null;
  zincir: number;
  sahiplenilen: number;
};

export type KanitKarosu = {
  id: string;
  raf: KanitRafi;
  durum: KaroDurumu;
  govde: ForgeGovdesi | MuhurGovdesi | YaldizGovdesi;
};

export type KanitRafDurumu = { raf: KanitRafi; karolar: KanitKarosu[] };

/** n — KAZANILMIŞ karo sayısı. ELDE sayılmaz: sayaç kanıt sayar. */
export const kazanilan = (r: KanitRafDurumu): number => r.karolar.filter(k => k.durum === 'kazanildi').length;
/** N — rafın tavanı; karo sayısından türer. */
export const toplam = (r: KanitRafDurumu): number => r.karolar.length;
/** ELDE karo sayısı — nötr şeridin konusu. */
export const elde = (r: KanitRafDurumu): number => r.karolar.filter(k => k.durum === 'elde').length;

// ── Mühür satırı (iOS `SealedRankEntry`) ─────────────────────────────────

export type MuhurSatiri = {
  periodType: string;
  periodStart: string;
  rank: number;
  score: string;
  sealedAt: string | null;
};

/** iOS `SealedRankEntry.kisaTarih` — okunamazsa ham dize (uydurma gün yok). */
export const kisaTarih = (s: string): string => {
  const t = isoTarih(s);
  return t ? gunYazisi(t) : s;
};

// ── Raf kurucu (saf) ─────────────────────────────────────────────────────

/** Swift `max(by:)`: eşitlikte İLK en büyük kalır. */
const enBuyuk = <T>(dizi: readonly T[], kucukMu: (a: T, b: T) => boolean): T | undefined => {
  let sonuc: T | undefined;
  for (const e of dizi) if (sonuc === undefined || kucukMu(sonuc, e)) sonuc = e;
  return sonuc;
};
/** Swift `min(by:)`: eşitlikte İLK en küçük kalır. */
const enKucuk = <T>(dizi: readonly T[], kucukMu: (a: T, b: T) => boolean): T | undefined => {
  let sonuc: T | undefined;
  for (const e of dizi) if (sonuc === undefined || kucukMu(e, sonuc)) sonuc = e;
  return sonuc;
};

/** ① FORGE — üç çerçeve; eşikler `TIER_SABITLERI`nden (sunucu aynası). */
export const FORGE_BASAMAKLARI: readonly { tier: EsyaKademesi; esik: number }[] = [
  { tier: 'PARAGON', esik: TIER_SABITLERI.standardMax },
  { tier: 'ANCIENT', esik: TIER_SABITLERI.paragonMax },
  { tier: 'PRIMAL_ANCIENT', esik: TIER_SABITLERI.ancientMax },
];

/** ② MÜHÜR — kapanabilen dönemler (sunucu `KAPANAN_DONEMLER`). ALL_TIME kapanmaz ⇒ plakası yok. */
export const DONEMLER = ['DAILY', 'WEEKLY', 'MONTHLY'] as const;

/**
 * Çerçeve basamağa ULAŞAN parçayla açılır (`level >= esik`); bir Primal parça
 * üç çerçeveyi birden açar. KANIT parçanın kazanım izinden (`rozetBasar`);
 * bilinmeyen köken kanıt DEĞİLDİR.
 */
export const forgeRafi = (esyalar: readonly KullaniciEsyasi[]): KanitKarosu[] => {
  const adaylar = esyalar.filter(e => e.quantity > 0 && !e.consumable);
  return FORGE_BASAMAKLARI.map(b => {
    const ulasanlar = adaylar.filter(e => e.level >= b.esik);
    const kanitli = enBuyuk(
      ulasanlar.filter(e => rozetBasar(kazanimIziCoz(e.acquisition))),
      (a, c) => a.level < c.level,
    );
    const herhangi = enBuyuk(ulasanlar, (a, c) => a.level < c.level);
    const durum: KaroDurumu = kanitli ? 'kazanildi' : herhangi ? 'elde' : 'kilitli';
    const temsil = kanitli ?? herhangi;
    return {
      id: `forge-${b.tier}`,
      raf: 'forge',
      durum,
      govde: {
        tur: 'forge',
        tier: b.tier,
        esik: b.esik,
        itemCode: temsil?.itemCode ?? null,
        imageUrl: temsil?.imageUrl ? temsil.imageUrl : null,
      },
    };
  });
};

/**
 * Plaka, o dönem tipinde en az bir MÜHÜRLÜ satırla açılır (`sealedAt != null`).
 * Kapanmış ama defteri yazılmamış dönem plakayı AÇMAZ (`bekliyor`).
 * `sealed === null` (okunmadı/okunamadı) ⇒ üç plaka kilitli; yüzey bunu AYRICA söyler.
 */
export const muhurRafi = (sealed: readonly MuhurSatiri[] | null): KanitKarosu[] => {
  const satirlar = sealed ?? [];
  return DONEMLER.map(tip => {
    const donemin = satirlar.filter(s => s.periodType === tip);
    const muhurlu = donemin.filter(s => s.sealedAt !== null);
    const enIyi = enKucuk(muhurlu, (a, b) => a.rank < b.rank);
    // Sunucu `periodStart: desc` sıralar ⇒ ilk mühürlü = en yeni.
    const son = muhurlu[0];
    return {
      id: `muhur-${tip}`,
      raf: 'muhur',
      durum: enIyi ? 'kazanildi' : 'kilitli',
      govde: {
        tur: 'muhur',
        periodType: tip,
        enIyiSira: enIyi ? enIyi.rank : null,
        sonMuhur: son && son.sealedAt !== null ? kisaTarih(son.sealedAt) : null,
        bekliyor: muhurlu.length === 0 && donemin.length > 0,
      },
    };
  });
};

/**
 * Zemin, hattın herhangi bir parçası YALDIZLIYSA açılır (sunucu gerçeği;
 * eşik YENİDEN hesaplanmaz). İlerleme metni için hattın en yüksek
 * `masteryCount`u ve `USTA_ESIK`.
 */
export const yaldizRafi = (esyalar: readonly KullaniciEsyasi[]): KanitKarosu[] =>
  KIMLIK_HATLARI.map(set => {
    const kodlar = KIMLIK_KODLARI[set];
    const hattinkiler = esyalar.filter(e => e.quantity > 0 && kodlar.includes(e.itemCode));
    const yaldizli = hattinkiler.some(yaldizliMi);
    const sayaclar = hattinkiler.map(e => e.masteryCount).filter((m): m is number => m !== null);
    const zincir = sayaclar.length ? Math.max(...sayaclar) : 0;
    const sahiplenilen = new Set(hattinkiler.map(e => e.itemCode)).size;
    const hero =
      hattinkiler.find(yaldizliMi) ?? enBuyuk(hattinkiler, (a, b) => (a.masteryCount ?? 0) < (b.masteryCount ?? 0));
    return {
      id: `yaldiz-${set}`,
      raf: 'yaldiz',
      durum: yaldizli ? 'kazanildi' : 'kilitli',
      govde: {
        tur: 'yaldiz',
        set,
        heroCode: hero?.itemCode ?? kodlar[0],
        heroImageUrl: hero?.imageUrl ? hero.imageUrl : null,
        zincir,
        sahiplenilen,
      },
    };
  });

/** Üç raf, sırayla (iOS `KanitKozmetikleri.raflar`). */
export const kanitRaflari = (
  esyalar: readonly KullaniciEsyasi[],
  sealed: readonly MuhurSatiri[] | null,
): KanitRafDurumu[] =>
  KANIT_RAFLARI.map(raf => ({
    raf,
    karolar: raf === 'yaldiz' ? yaldizRafi(esyalar) : raf === 'muhur' ? muhurRafi(sealed) : forgeRafi(esyalar),
  }));

// ── Metin (iOS `KanitRafiView` yardımcıları) ─────────────────────────────

/**
 * iOS `ZeroLaw` sözlüğü — `verbatim:` damga ama söz ekranın dilinde (iOS dil-rol
 * 10-07, KARAR 58 b · 61 a: `ZeroLaw.notYet` iki dilli). Tek kaynak `src/sk/sifir`.
 */
export const SIFIR_YASASI = {
  get notYet(): string {
    return SifirYasasi.notYet;
  },
  /** iOS `ZeroLaw.toTarget(_:)` — "0 / 3" yerine hedef (TR "HEDEF 3"). */
  toTarget: (hedef: number): string => SifirYasasi.toTarget(hedef),
};

/**
 * Bir rafı besleyen okumanın hâli. `var` dışındaki iki hâlde sayaç SAYI
 * BASMAZ: "0" bir cevap değil, bir yokluk iddiasıdır.
 */
export type KaynakDurumu = 'var' | 'okunuyor' | 'sessiz';

/** iOS `sayacDegeri(_:)` — n/N sayacı; sıfırda ZERO LAW ("TO N"). */
export const sayacDegeri = (r: KanitRafDurumu, kaynak: KaynakDurumu): string => {
  if (kaynak !== 'var') return dt(kaynak === 'okunuyor' ? 'kanit.record.reading' : 'kanit.record.silent');
  const n = kazanilan(r);
  if (n === 0) return SIFIR_YASASI.toTarget(toplam(r));
  return dtf('kanit.count', n, toplam(r));
};

/** iOS `donemAdi(_:)` — `SealedRankEntry.periodLabel` ile aynı üç anahtar. */
export const donemAdi = (periodType: string): string => {
  switch (periodType) {
    case 'DAILY':
      return lt('stats.period.daily');
    case 'WEEKLY':
      return lt('stats.period.weekly');
    case 'MONTHLY':
      return lt('stats.period.monthly');
    default:
      return periodType;
  }
};

/** iOS `karoAdi(_:)` — tier ve hat adı [K] (kanon), dönem adı çevrilir. */
export const karoAdi = (k: KanitKarosu): string => {
  const g = k.govde;
  switch (g.tur) {
    case 'forge':
      // i18n:[K] tier adı deponun kanon sözlüğünden (TierDisplayInfo), çevrilmez.
      return kodBuyukHarf(kademeBilgisi(g.esik).prefix);
    case 'muhur':
      return donemAdi(g.periodType);
    case 'yaldiz':
      // i18n:[K] hat adı (BUSHIDO · TEMPEST · TETSU) kanon.
      return kodBuyukHarf(g.set);
  }
};

/** iOS `altSatir(_:)` — AÇIK / ELDE karonun alt satırı; sunucu gerçeği olduğu gibi. */
export const altSatir = (k: KanitKarosu): string => {
  const g = k.govde;
  switch (g.tur) {
    case 'forge':
      return dtf('kanit.forge.rung', g.esik);
    case 'muhur': {
      const parcalar: string[] = [];
      if (g.enIyiSira !== null) parcalar.push(dtf('kanit.seal.best', g.enIyiSira));
      if (g.sonMuhur !== null) parcalar.push(ltf('stats.sealed.at', g.sonMuhur));
      return parcalar.join('\n');
    }
    case 'yaldiz':
      return dtf('kanit.gilt.chains', g.zincir);
  }
};

/**
 * iOS `sart(_:)` — KİLİTLİ karonun şartı; sayı koddan (`%d`).
 *
 * Android farkı: yaldız şartı envanterden okunur ("bu hattan parça yok",
 * "x / 25 zincir"). Envanter OKUNAMADIYSA bu iki cümle de bir yokluk
 * iddiası olur — yerine okumanın kendi hâli yazılır (`kaynak`).
 */
export const sart = (k: KanitKarosu, kaynak: KaynakDurumu = 'var'): string => {
  const g = k.govde;
  switch (g.tur) {
    case 'forge': {
      let metin = dtf('kanit.cond.forge', g.esik);
      // Yalnız Paragon +0 için %100 yolu KOD-KANITLI (calcBaseChance level<10 → 100).
      if (g.tier === 'PARAGON') metin += '\n' + dt('kanit.cond.forge.paragon');
      return metin;
    }
    case 'muhur':
      // Dönem kapandı ama defter yazmadı: tarih UYDURULMAZ, "bekliyor".
      return g.bekliyor ? lt('stats.sealed.pending') : dt('kanit.cond.seal');
    case 'yaldiz':
      if (kaynak !== 'var') return dt(kaynak === 'okunuyor' ? 'kanit.record.reading' : 'kanit.record.silent');
      if (g.sahiplenilen === 0) return dt('kanit.cond.gilt.noPiece');
      return dtf('kanit.cond.gilt', g.zincir, USTA_ESIK);
  }
};
