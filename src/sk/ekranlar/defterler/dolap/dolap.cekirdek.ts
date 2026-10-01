/**
 * THE PROOF LOCKER — kazanım dolabının SAF ÇEKİRDEĞİ (A-17; iOS
 * `Components/Locker/KazanimDolabiCekirdegi.swift`, origin/sk @ 4e6228de).
 *
 * ═══ NE YAPAR ═══
 * Üç CANLI raydan gelen sunucu olgularını (nöbet serisi · sezon FREE şeridi ·
 * Convergence mührü) DOLAP KAROLARINA çevirir. Karo bir ödül değildir; bir
 * KAYITTIR. Kilitli karo GİZLENMEZ — tam görünür durur ve üstünde kendi TAM
 * anahtarını yazar.
 *
 * ═══ NİYE SAF ═══
 * Bu dosyada React YOKTUR (iOS: `import SwiftUI` yok). Tek başına sınanır
 * (`__tests__/sk-defterler/dolap.test.tsx`).
 *
 * ═══ 🔴 EŞİK BU DOSYADA YAZILI DEĞİLDİR — VE OLAMAZ ═══
 * Nöbet basamakları PARAMETREDİR; çağıran kanonik merdiveni geçer
 * (iOS `StreakTier.milestones` → RN `dolap.servis.ts › STREAK_BASAMAKLARI`).
 * Üçüncü bir merdiven doğurmamanın tek yapısal yolu, merdiveni burada HİÇ
 * yazmamaktır.
 *
 * ═══ 🔴 SAYI SUNUCUDAN GELİR ═══
 * Sezon HXP eşiği `kademe × xpPerTier`; `xpPerTier` `/season/home`dan okunur.
 *
 * ═══ 🔴 KAZANILAN ≠ SATIN ALINAN ═══
 * Üç hâl, üç AYRI token: kazanilmis → `brandGold` · satinAlinmis →
 * `kervanAltini` · kilitli → `brandMuted`. İki dil asla buluşmaz.
 *
 * ═══ 🔴 SAHİPSİZ PREMIUM KARO ÇİZİLMEZ ═══
 * Dolap PREMIUM satırların YALNIZ `claimed == true` olanını çizer;
 * `premiumPurchasable` bu yüzeyde HİÇ OKUNMAZ.
 */
import type { BicimArg } from '../ortak/metin';
import type { SkYol } from '../../../kabuk/sozlesme';

// ── Ray ──────────────────────────────────────────────────────────────────

/** DOLABIN ÜÇ RAYI — iOS `DolapRayi` (`CaseIterable` sırası: nöbet · kavşak · mühür). */
export type DolapRayi = 'nobet' | 'kavsak' | 'muhur';

/** iOS `DolapRayi.allCases` — ekran rayları BU sırayla çizer. */
export const DOLAP_RAYLARI: readonly DolapRayi[] = ['nobet', 'kavsak', 'muhur'];

/**
 * Bu rayı YAZAN canlı sunucu sembolü (iOS `kanalKaynagi`). 🔴 BOŞ OLAMAZ:
 * kanalı olmayan içerik ölü içeriktir.
 */
export const RAY_KANAL_KAYNAGI: Record<DolapRayi, string> = {
  nobet: 'src/features/daily-return/daily-return.service.ts',
  kavsak: 'src/features/season/season.service.ts',
  muhur: 'src/features/orders/orders.service.ts',
};

/** Kanalın ROLÜ — kaynağın İÇİNDE aranan metin (iOS `rolCapasi`). */
export const RAY_ROL_CAPASI: Record<DolapRayi, string> = {
  nobet: 'longest',
  kavsak: 'userSeasonRewardClaim',
  muhur: 'userOrderCrest',
};

/** Rayın ADI — DEVRALINAN anahtar (iOS `adAnahtari`; görünüm bugün okumaz). */
export const RAY_AD_ANAHTARI: Record<DolapRayi, string> = {
  nobet: 'streak.how.title',
  kavsak: 'interchange.title',
  muhur: 'orders.crestHall',
};

/**
 * iOS `varisEkrani` — çekirdeğin YAZDIĞI ad. ⚠ iOS görünümü nöbette bu adı
 * değil `router.pushSignal()`ı çağırır; varış `RAY_VARIS_YOLU`ndan okunur.
 */
export const RAY_VARIS_EKRANI: Record<DolapRayi, string> = {
  nobet: 'StreakHubView',
  kavsak: 'HighwayPassView',
  muhur: 'OrderHubView',
};

// ── Karo hâli ────────────────────────────────────────────────────────────

/** Bir karonun ÜÇ hâli. Dördüncüsü yoktur ("yakında", "son şans" YOK). */
export type KaroHali = 'kilitli' | 'kazanilmis' | 'satinAlinmis';

/** 🔴 GÖRSEL DİL — TEK SATIR, İSTİSNASIZ. Hex değil token ADI döner (iOS `token`). */
export const halTokeni = (hal: KaroHali): 'brandGold' | 'kervanAltini' | 'brandMuted' => {
  switch (hal) {
    case 'kazanilmis':
      return 'brandGold'; // kanıt rozeti
    case 'satinAlinmis':
      return 'kervanAltini'; // SATIN ALINABİLİR tarafın sarısı
    case 'kilitli':
      return 'brandMuted'; // kilit dili
  }
};

/** iOS `doygunluk` / `opaklik` — StreakHub'ın kilit dili (görünüm bugün uygulamaz; iOS ile aynı). */
export const halDoygunlugu = (hal: KaroHali): number => (hal === 'kilitli' ? 0 : 1);
export const halOpakligi = (hal: KaroHali): number => (hal === 'kilitli' ? 0.35 : 1);
export const kazanilmisMi = (hal: KaroHali): boolean => hal === 'kazanilmis';

// ── Karo ─────────────────────────────────────────────────────────────────

/**
 * Dolabın tek bir karosu. `anahtarAnahtari` + `anahtarSayilari` (+ `anahtarMetni`)
 * birlikte REÇETEYİ yazar. Metin İSTEMCİDE ÜRETİLMEZ — anahtar ve argüman
 * taşınır, cümleyi yerelleştirme tablosu kurar.
 */
export type DolapKarosu = {
  id: string;
  ray: DolapRayi;
  hal: KaroHali;
  /** Reçete dizesinin ANAHTARI (`locker.key.*`). Kilitli karo da taşır. */
  anahtarAnahtari: string;
  /** Reçetenin sayısal argümanları (sırayla). */
  anahtarSayilari: number[];
  /** Reçetenin metinsel argümanı (sezon adı) — SUNUCUDAN; yoksa `null`. */
  anahtarMetni: string | null;
  /** Kazanılmış ama HENÜZ ALINMAMIŞ (sezon FREE claimable). Dördüncü hâl değil, işaret. */
  bekliyor: boolean;
};

/** `SeasonTierDTO`nun saf aynası (iOS `DolapSezonSatiri`). */
export type DolapSezonSatiri = {
  kademe: number;
  /** "FREE" | "PREMIUM" — sunucunun kendi dizgesi. */
  serit: string;
  alindi: boolean;
  alinabilir: boolean;
};

/** Sunucunun ŞERİT dizgeleri — istemci yeniden adlandırmaz. */
export const SERIT_UCRETSIZ = 'FREE';
export const SERIT_ODEMELI = 'PREMIUM';

// ── Ray A · NÖBET ────────────────────────────────────────────────────────

/**
 * Nöbet karoları — basamaklar DIŞARIDAN. Giriş basamağı 1 bir TABANDIR.
 * 🔴 SIFIRDA HİÇBİRİ KAZANILMIŞ DEĞİL; ama hepsi tam çizilir ve anahtarını yazar.
 */
export const nobetKarolari = (seri: number, basamaklar: readonly number[]): DolapKarosu[] => {
  const gunler = [1, ...basamaklar].sort((a, b) => a - b);
  return gunler.map(gun => ({
    id: `nobet.${gun}`,
    ray: 'nobet',
    hal: seri > 0 && seri >= gun ? 'kazanilmis' : 'kilitli',
    anahtarAnahtari: 'locker.key.watch',
    anahtarSayilari: [gun],
    anahtarMetni: null,
    bekliyor: false,
  }));
};

// ── Ray B · KAVŞAK ───────────────────────────────────────────────────────

/**
 * Foundation `.whitespaces` = Unicode Zs + sekme — satır sonu kırpılmaz (iOS ile
 * aynı). Küme AÇIK yazılır: `\p{Zs}` Hermes/Babel zincirinde güvence değil.
 */
const BOSLUK_KIRP = /^[\t \u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+|[\t \u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]+$/g;
const ONEK = 'season_';

/**
 * Sunucunun sezon KODUNU oyuncunun okuyacağı ADA çevirir: `season_2` → `SEASON 2`.
 * ⚠ TANIMADIĞI BİÇİMİ BOZMAZ: kalıba uymayan kod OLDUĞU GİBİ (kırpılmış) döner.
 */
export const sezonAdi = (kod: string): string => {
  const temiz = kod.replace(BOSLUK_KIRP, '');
  if (!temiz.toLowerCase().startsWith(ONEK)) return temiz;
  const kuyruk = temiz.slice(ONEK.length);
  // iOS `allSatisfy(\.isNumber)`; burada ASCII rakam. Fark GÜVENLİ yönde: ASCII
  // olmayan rakamlı kod dönüştürülmez, OLDUĞU GİBİ döner (uydurma ad yok).
  if (kuyruk.length === 0 || !/^[0-9]+$/.test(kuyruk)) return temiz;
  return `SEASON ${kuyruk}`;
};

/**
 * Sezon karoları. 🔴 SAHİPSİZ PREMIUM KARO ÇİZİLMEZ: `PREMIUM && !alindi` satırı
 * HİÇ karo üretmez. HXP eşiği `kademe × xpPerTier` ile TÜRETİLİR.
 */
export const kavsakKarolari = (
  satirlar: readonly DolapSezonSatiri[],
  xpPerTier: number,
  sezonKodu: string,
): DolapKarosu[] =>
  satirlar.flatMap((satir): DolapKarosu[] => {
    const odemeli = satir.serit === SERIT_ODEMELI;
    if (odemeli && !satir.alindi) return [];
    const hal: KaroHali = odemeli
      ? 'satinAlinmis'
      : satir.alindi || satir.alinabilir
        ? 'kazanilmis'
        : 'kilitli';
    return [
      {
        id: `kavsak.${satir.kademe}.${satir.serit}`,
        ray: 'kavsak',
        hal,
        anahtarAnahtari: 'locker.key.interchange',
        anahtarSayilari: [satir.kademe, satir.kademe * xpPerTier],
        anahtarMetni: sezonKodu,
        bekliyor: !odemeli && satir.alinabilir && !satir.alindi,
      },
    ];
  });

// ── Ray C · MÜHÜR ────────────────────────────────────────────────────────

/**
 * Mühür karosu — TEK karo (sunucu yalnız SAYAÇ döndürür; hafta listesi yok).
 * 🔴 ZEROLAW: sayaç kımıldamadıysa rakam değil kelime:
 *   null → hiç Order katkısı yok → `locker.key.seal.noOrder` · []
 *   ≤ 0  → katkı var, hafta yok  → `locker.key.seal`         · []
 *   ≥ 1  → mühür var             → `locker.key.seal.held`    · [adet]
 */
export const muhurKarosu = (sayac: number | null): DolapKarosu => {
  let anahtar: string;
  let sayilar: number[];
  if (sayac === null) {
    anahtar = 'locker.key.seal.noOrder';
    sayilar = [];
  } else if (sayac <= 0) {
    anahtar = 'locker.key.seal';
    sayilar = [];
  } else {
    anahtar = 'locker.key.seal.held';
    sayilar = [sayac];
  }
  return {
    id: 'muhur.crest',
    ray: 'muhur',
    hal: (sayac ?? 0) > 0 ? 'kazanilmis' : 'kilitli',
    anahtarAnahtari: anahtar,
    anahtarSayilari: sayilar,
    anahtarMetni: null,
    bekliyor: false,
  };
};

// ── Dolap ────────────────────────────────────────────────────────────────

/** Tüm dolap — üç ray, tek sıra (iOS `dolap(...)`). */
export const dolap = (g: {
  seri: number;
  basamaklar: readonly number[];
  sezonSatirlari: readonly DolapSezonSatiri[];
  xpPerTier: number;
  sezonKodu: string;
  muhurSayaci: number | null;
}): DolapKarosu[] => [
  ...nobetKarolari(g.seri, g.basamaklar),
  ...kavsakKarolari(g.sezonSatirlari, g.xpPerTier, g.sezonKodu),
  muhurKarosu(g.muhurSayaci),
];

/** Başlıktaki sayaç "3 / 12" — satın alınan aynı paydaya GİRMEZ; YALNIZ kanıt sayılır. */
export const kanitSayaci = (karolar: readonly DolapKarosu[]): { kazanilmis: number; toplam: number } => {
  const sayilabilir = karolar.filter(k => k.hal !== 'satinAlinmis');
  return { kazanilmis: sayilabilir.filter(k => kazanilmisMi(k.hal)).length, toplam: sayilabilir.length };
};

/** Dolap BOŞ MU — hiç kanıt yok. Boş dolap "kapalı" değildir. */
export const bos = (karolar: readonly DolapKarosu[]): boolean => kanitSayaci(karolar).kazanilmis === 0;

/** VoiceOver/TalkBack hâl ANAHTARI — cümle DEĞİL (iOS `halAnahtari`). */
export const halAnahtari = (karo: DolapKarosu): string => {
  switch (karo.hal) {
    case 'kazanilmis':
      return karo.bekliyor ? 'locker.state.waiting' : 'locker.state.earned';
    case 'satinAlinmis':
      return 'locker.state.owned';
    case 'kilitli':
      return 'locker.state.locked';
  }
};

/** Karoya basınca gidilecek ekranın ÇAĞRI anahtarı (iOS `varisAnahtari`). */
export const varisAnahtari = (karo: DolapKarosu): string => {
  switch (karo.ray) {
    case 'nobet':
      return 'locker.goto.watch';
    case 'kavsak':
      return 'locker.goto.interchange';
    case 'muhur':
      return 'locker.goto.seal';
  }
};

/** Hedef alanı tabanı (pt). 44'ün altında bir karo ÇİZİLMEZ. */
export const HEDEF_ALANI_PT = 44;

// ── Görünümün saf yarısı (iOS `KazanimDolabiView` içindeki saf işlevler) ──

/** Rayın kural cümlesi — her rayın kendi dürüstlük beyanı (iOS `kuralAnahtari`). */
export const kuralAnahtari = (ray: DolapRayi): string => {
  switch (ray) {
    case 'nobet':
      return 'locker.rail.watch.rule';
    case 'kavsak':
      return 'locker.rail.interchange.rule';
    case 'muhur':
      return 'locker.rail.seal.rule';
  }
};

/**
 * iOS `varisaGit(_:)` — karo onu KAZANDIRAN yüzeye çıkar, mağazaya değil.
 * `router.pushSignal()` = `SKYol.signal` · `pushHighwayPass()` = `.highwayPass`
 * · `pushOrderHub()` = `.orders` (iOS `SKYol.yurut` eşlemesi).
 */
export const RAY_VARIS_YOLU: Record<DolapRayi, SkYol> = {
  nobet: 'signal',
  kavsak: 'highwayPass',
  muhur: 'orders',
};

/** iOS `anahtarCumlesi` argüman sırası: önce metin (varsa), sonra sayılar. */
export const anahtarArgumanlari = (karo: DolapKarosu): BicimArg[] => [
  ...(karo.anahtarMetni !== null ? [karo.anahtarMetni] : []),
  ...karo.anahtarSayilari,
];
