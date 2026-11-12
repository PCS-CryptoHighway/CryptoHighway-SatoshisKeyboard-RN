/**
 * Omegatsu sonuç ekranı — saf katman (X114-D4-6, Blok 568; iOS `LFAOmegatsuResultHost.swift` 1566 satır:
 * `tierColor` · `frameIntensity` · `parsedStatNumber` · `formatScoreNumber` · `formatAPSNumber` · `chainTitleBand` ·
 * `tryAgainMessages` + `advanceTryAgainState` · `playTierCelebration` · `startTryAgainAnimations` zamanlaması ·
 * `SessionHeatTracker`).
 *
 * Her sayı iOS kaynağından; test (`sonuc.test`) kaynağı regex'le çiviler. RN'siz.
 * Bilinen farklar (RN'de yok): kazanılmış mantralar (`MantraVault.earnedTexts`, RN'de yazar yok → havuz 14 satır) ·
 * TME adlandırma şeridi · streak hatırlatıcı bildirimi · `signalVM` zincir sayısı yedeği (yalnız sunucu yükü).
 */
import { HAT_RENGI, type KimlikHatti } from '../../../ekranlar/salon/kimlik';
import { kademeBilgisi } from '../../../ekranlar/defterler/sicil/envanter';
import type { LFAOmegatsuResult } from '../../../../store/LFA/lfaSoket';
import type { HisTuru } from '../../../fx/fx';
import type { SayiDili } from '../../../sayi/sayi';

// ── Kademe rengi ve şiddeti (iOS `tierColor` · `frameIntensity`) ────────────────────────────

/** iOS `TierDisplayInfo.from(dropTier:)` + yedekler; ad `rehber/renk.ts` paletinden çözülür. */
export type KademeRenkAdi = 'brandRed' | 'tierAncient' | 'tierParagon' | 'brandMuted' | 'celikArduvaz' | 'brandPurple';
export const kademeRengi = (dropTier: string): KademeRenkAdi => {
  switch (dropTier) {
    case 'Primal': return 'brandRed';
    case 'Ancient': return 'tierAncient';
    case 'Paragon': return 'tierParagon';
    case 'Normal': return 'brandMuted';
    case 'Basic': return 'celikArduvaz';
    default: return 'brandPurple'; // "None" + bilinmeyen
  }
};

/** iOS `frameIntensity` — çizgi üst opaklığı (alt 0,08 her kademede). */
export const cerceveSiddeti = (dropTier: string): number => {
  switch (dropTier) {
    case 'Primal': return 0.7;
    case 'Ancient': return 0.6;
    case 'Paragon': return 0.55;
    case 'Normal': return 0.4;
    case 'Basic': return 0.3;
    default: return 0.4;
  }
};
export const CERCEVE_ALT_OPAKLIK = 0.08;

/** iOS `isRareTier` — nadir olmayanda ek iki vuruş (0,50 `selectionChange` · 0,85 `light`). */
export const nadirMi = (dropTier: string): boolean => dropTier === 'Primal' || dropTier === 'Ancient' || dropTier === 'Paragon';

// ── Sayılar (iOS `parsedStatNumber` · `formatScoreNumber` · `formatAPSNumber`) ──────────────

/**
 * Rakam ve noktayı toplar (`"1,234"` → 1234 · `"42.5"` → 42,5); rakam yoksa null (çağıran dizeyi olduğu gibi basar).
 * Girdi SUNUCUNUN en-US biçimli istatistik metnidir (iOS `parsedStatNumber`), oyuncunun ondalık girdisi değil —
 * `girdi-virgul` rol kilidi (TR ondalık virgülü) bu yüzeye uygulanmaz; süzgeç o kilidin yasakladığı biçimde yazılmaz.
 */
export const sayiCoz = (s: string): number | null => {
  const temiz = (s.match(/[0-9.]/g) ?? []).join('');
  if (temiz === '') return null;
  const n = Number(temiz);
  return Number.isFinite(n) ? n : null;
};
/**
 * Tam sayı, GRUPLAMASIZ. iOS `formatScoreNumber` `NumberFormatter(.decimal, en_US_POSIX)` kullanır; yorumu «binlik virgül»
 * der ama en_US_POSIX'in ICU deseni `0.######`tır — cihazda «1000000» basar (Blok 568 iOS karesi `ios-sonuc-{en,tr}.png`,
 * `stageProbeResult` displayScore "1,000,000" → 1000000). Eşlik gerçek çıktıyladır, yorumla değil.
 */
export const skorMetni = (v: number): string => String(Math.round(v));
/** Düz tam sayı. */
export const apsMetni = (v: number): string => String(Math.round(v));

/** iOS `SureBirimi.gun`: EN `3d` · TR `3 gün`. */
export const gunMetni = (n: number, dil: SayiDili): string => (dil === 'tr' ? `${n} gün` : `${n}d`);

/** iOS `formatItemName`: `[prefix] [+dl] name`. */
export const esyaAdi = (ad: string, level: number): string => {
  const b = kademeBilgisi(level);
  const parcalar: string[] = [];
  if (b.prefix) parcalar.push(b.prefix);
  if (b.displayLevel !== null) parcalar.push(`+${b.displayLevel}`);
  parcalar.push(ad);
  return parcalar.join(' ');
};

/** iOS `resolvedChainCount`: WS yükü > 0 ise o; yedek (`signalVM`) RN'de yok → 0 (kapsül gizli). */
export const zincirSayisi = (r: Pick<LFAOmegatsuResult, 'currentChainCount'>): number =>
  r.currentChainCount != null && r.currentChainCount > 0 ? r.currentChainCount : 0;

/** iOS günlük bonus hapı koşulu: ilk zincir ∧ ödül "0" değil ∧ sayı > 0 → P1X (sanal $ çevirisi ekranda). */
export const bonusVarMi = (r: Pick<LFAOmegatsuResult, 'isFirstChainOfDay' | 'dailyP1xReward'>): number | null => {
  if (!r.isFirstChainOfDay || r.dailyP1xReward == null || r.dailyP1xReward === '0') return null;
  const n = Number(r.dailyP1xReward);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** iOS: `ranked == false` konuşur (nil bilinmiyor); sebep yalnız PACE/CADENCE (bilinmeyen kod sessiz). */
export const SEBEPLER = ['PACE', 'CADENCE'] as const;
export const siralamaSebebi = (r: Pick<LFAOmegatsuResult, 'ranked' | 'rankedReason'>): string | null =>
  r.ranked === false && r.rankedReason != null && (SEBEPLER as readonly string[]).includes(r.rankedReason) ? r.rankedReason : null;

// ── Unvan bandı (iOS `chainTitleBand` · `doctrineDisplayName`) ──────────────────────────────

/** DİL [K] — tören damga seti bilerek çevrilmez (iOS 2026-08-16). */
export const DOKTRIN_ADI: Record<KimlikHatti, string> = { bushido: 'BUSHIDŌ', tempest: 'TEMPEST', tetsu: 'TETSU' };
export type UnvanBandi = { metin: string; renkAdi: 'kusanilan' | 'brandCyan' | 'brandPurple' | 'brandAmber' };
export const unvanBandi = (skor: number, hat: KimlikHatti | null): UnvanBandi => {
  if (skor < 40) return { metin: 'CLEAN CHAIN', renkAdi: hat ? 'kusanilan' : 'brandCyan' };
  if (skor < 100) return { metin: 'APEX CHAIN', renkAdi: hat ? 'kusanilan' : 'brandPurple' };
  return { metin: hat ? `MUGETSU · ${DOKTRIN_ADI[hat]}` : 'MUGETSU', renkAdi: hat ? 'kusanilan' : 'brandAmber' };
};
/** Unvan bandının rengi (`kusanilan` → hattın rengi). */
export const unvanRengi = (b: UnvanBandi, hat: KimlikHatti | null, palet: Record<'brandCyan' | 'brandPurple' | 'brandAmber', string>): string =>
  b.renkAdi === 'kusanilan' && hat ? HAT_RENGI[hat] : palet[b.renkAdi === 'kusanilan' ? 'brandCyan' : b.renkAdi];
/** MUGETSU zirvesi (skor ≥ 100): beceriye bağlı, kimliğe değil. */
export const MUGETSU_ESIGI = 100;
/** iOS: kuşanılmış aksan 0,16 / nötr `brandCyan` 0,11 flaş tepesi. */
export const MUGETSU_FLAS = { kusanilmis: 0.16, notr: 0.11, surpurmeOpaklik: 0.55 } as const;

// ── TRY AGAIN mesaj havuzu (iOS `tryAgainMessages`, [K] sınıfı) ──────────────────────────────

export const TEKRAR_DENE_MESAJLARI: readonly string[] = [
  'Every attempt adds to the chain.',
  '700 attempts. 701 wins. The chain remembers all of them.',
  '617 days of trying transforms reality.',
  'Accumulate effort. Collect the pain.',
  'Lose or win — the answer is the same.',
  'Pain is the essence of the universe — collect it like gold.',
  'Mind set: try again, even if you win.',
  'Laser Focus Again. Always again.',
  'Never give up.',
  'The chain knows.',
  'If you count, you can\'t break your limits. — The Reader',
  'Counting builds walls. Fury breaks them. — The Reader',
  'Numbers are limits. You are not a number. — The Reader',
  "Don't measure the storm. Be the storm. — The Reader",
];
export const MESAJ_INDEKS_ANAHTARI = 'lfaTryAgainMessageIndex';
/** iOS `advanceTryAgainState`: indeks +1, havuz modulo (kazanılmış mantralar RN'de yok). */
export const sonrakiMesaj = (oncekiIndeks: number): { indeks: number; mesaj: string } => {
  const indeks = oncekiIndeks + 1;
  return { indeks, mesaj: TEKRAR_DENE_MESAJLARI[indeks % TEKRAR_DENE_MESAJLARI.length] };
};

// ── Rekor ve bayraklar (iOS `UserDefaults`) ────────────────────────────────────────────────────

export const REKOR_ANAHTARI = 'lfaAllTimeBestScore';
export const ILK_SERI_ANAHTARI = 'firstStreakEverShown';
export const SON_ZINCIR = { zaman: 'lfaLastChainTs', seri: 'lfaLastChainStreak' } as const;
/** iOS sessiz tohum: ilk gözlem tabanı yazar, taç YOK; MVP yalnız gerçek aşımda. */
export const rekorDegerlendir = (onceki: number, skor: number): { yaz: number | null; yeniZirve: boolean } => ({
  yaz: skor > onceki ? skor : null,
  yeniZirve: onceki > 0 && skor > onceki,
});

// ── Isı (iOS `SessionHeatTracker`) ────────────────────────────────────────────────────────────

export const ISI_PENCERESI_SN = 90;
export class IsiSayaci {
  private kazanclar = 0;
  private son: number | null = null;
  constructor(private readonly saat: () => number = () => Date.now()) {}
  /** Bir kazanç kaydeder; pencere dolduysa sıfırlar. Güncel seriyi döndürür. */
  kazancKaydet(): number {
    const simdi = this.saat();
    if (this.son !== null && simdi - this.son > ISI_PENCERESI_SN * 1000) this.kazanclar = 0;
    this.kazanclar += 1;
    this.son = simdi;
    return this.kazanclar;
  }
  get seviye(): number {
    return this.son !== null && this.saat() - this.son <= ISI_PENCERESI_SN * 1000 ? this.kazanclar : 0;
  }
  /** `"Nx  ASCENDING"` ≥ 3 · `UNCHAINED` ≥ 5 · `UNSTOPPABLE` ≥ 8; altı null. */
  get bant(): string | null {
    return isiBandi(this.seviye);
  }
  __sifirla(): void {
    this.kazanclar = 0;
    this.son = null;
  }
}
export const isiBandi = (n: number): string | null => {
  if (n >= 8) return `${n}x  UNSTOPPABLE`;
  if (n >= 5) return `${n}x  UNCHAINED`;
  if (n >= 3) return `${n}x  ASCENDING`;
  return null;
};
export const isiSayaci = new IsiSayaci();

// ── Zamanlama (iOS `onChange(omegatsuResult)` + `startTryAgainAnimations` + `completeDismiss`) ──

export const ZAMANLAMA = {
  /** Kart girişi: yay 0,4/0,78, ölçek 0,94 → 1. */
  girisYayi: { response: 0.4, dampingFraction: 0.78 },
  girisOlcek: 0.94,
  /** Çıkış: `honest(reveal)` 0,22 sn, ölçek 1 → 0,96; kapı 0,35 sn askıda kalır. */
  cikisSn: 0.22,
  cikisOlcek: 0.96,
  askiSn: 0.35,
  /** Hale: 0,18 gecikme, yay 0,35/0,70 → 0,70; 0,55 sn sonra 0,55 sn easeOut → 0,22. */
  hale: { gecikmeSn: 0.18, yay: { response: 0.35, dampingFraction: 0.7 }, tepe: 0.7, inisSn: 0.55, inisSuresiSn: 0.55, taban: 0.22 },
  /** Kademe flaşı: 0,08 easeIn ↑, 0,10 sonra 0,32 easeOut ↓; Primal `brandRed` 0,15 · Ancient `tierAncient` 0,13. */
  flas: { yukselisSn: 0.08, bekleSn: 0.1, dususSn: 0.32, primal: 0.15, ancient: 0.13 },
  /** Hero: 0,20 gecikme, yay 0,42/0,72, ölçek 0,6 → 1. */
  hero: { gecikmeSn: 0.2, yay: { response: 0.42, dampingFraction: 0.72 }, baslangicOlcek: 0.6 },
  /** Kolonlar sırayla 0,3 sn easeOut; her inişte `light`. */
  kolonlarSn: [0.35, 0.55, 0.75] as const,
  kolonSn: 0.3,
  /** Sayım 0,7 sn easeOut, ilk kolonla başlar. */
  sayim: { gecikmeSn: 0.35, sureSn: 0.7 },
  /** chain #N kapsülü: 0,45 gecikme, yay 0,40/0,78, ölçek 0,85 → 1. */
  sayac: { gecikmeSn: 0.45, yay: { response: 0.4, dampingFraction: 0.78 }, baslangicOlcek: 0.85 },
  /** Drop satırı 0,95'te alttan, yay 0,40/0,78. */
  drop: { gecikmeSn: 0.95, yay: { response: 0.4, dampingFraction: 0.78 } },
  /** Mühür + damga 1,05: mühür `reveal`, damga yay 0,35/0,65 (ölçek 1,3 → 1). */
  muhur: { gecikmeSn: 1.05, damgaYayi: { response: 0.35, dampingFraction: 0.65 }, damgaOlcek: 1.3 },
  /** MUGETSU süpürmesi `ceremony` 0,9 sn, 0,85'te sıfırlanır. */
  surpurme: { sureSn: 0.9, sifirSn: 0.85 },
  /** DAY ONE kapsülü: yay 0,5/0,6, 2,6 sn sonra 0,3 sn easeOut. */
  ilkSeri: { yay: { response: 0.5, dampingFraction: 0.6 }, sureSn: 2.6, cikisSn: 0.3 },
  /** Kapanıştan 0,18 sn sonra eşya düşüşü kartı (Blok 569, `EsyaDususu`). */
  dropPopupSn: 0.18,
  /** Arka karartma. */
  karartma: 0.45,
} as const;

/** iOS `playTierCelebration` haptik merdiveni (ses yok) + nadir olmayanda ek vuruşlar. */
export const kutlamaHaptigi = (dropTier: string): { sn: number; his: HisTuru }[] => {
  const asil: { sn: number; his: HisTuru }[] = (() => {
    switch (dropTier) {
      case 'Primal': return [{ sn: 0, his: 'heavy' }, { sn: 0.08, his: 'heavy' }, { sn: 0.18, his: 'success' }];
      case 'Ancient': return [{ sn: 0, his: 'heavy' }, { sn: 0.1, his: 'success' }];
      case 'Paragon': return [{ sn: 0, his: 'success' }];
      case 'Normal': return [{ sn: 0, his: 'medium' }];
      default: return [{ sn: 0, his: 'light' }];
    }
  })();
  return nadirMi(dropTier) ? asil : [...asil, { sn: 0.5, his: 'secim' }, { sn: 0.85, his: 'light' }];
};

/** Kart ölçüleri (iOS `omegatsuResultOverlay`). */
export const KART = {
  genislik: 320, kose: 16, cizgi: 0.7, yanPay: 24, sacTeliGenislik: 180, sacTeli: 1.5, nokta: 6,
  muhurGenislik: 120, haleCap: 420, haleBlur: 40,
} as const;

/**
 * iOS SwiftUI `.shadow(color:radius:y:)` → RN `boxShadow` (Android'de New Architecture ile çizilir). SwiftUI/CALayer
 * yarıçapı CSS bulanıklığının yarısıdır (`blurRadius = 2 × radius`, Figma ↔ iOS dışa aktarım kuralı).
 */
export const iosGolgesi = (renk: string, yaricap: number, y: number) => ({ offsetX: 0, offsetY: y, blurRadius: 2 * yaricap, color: renk });
/** iOS sonuç kartı: `tierAccent.opacity(0.18)` r40 y8 + `rdlGolge(0.5)` r20 y4 (X127 gölge rolü). */
export const KART_GOLGELERI = { kademe: { alfa: 0.18, yaricap: 40, y: 8 }, golge: { alfa: 0.5, yaricap: 20, y: 4 } } as const;
