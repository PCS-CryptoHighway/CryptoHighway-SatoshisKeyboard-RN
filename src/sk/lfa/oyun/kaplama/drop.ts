/**
 * Eşya düşüşü kartı — saf katman (Blok 569, X137; iOS `ItemDropPopup.swift` 785 satır + açan host
 * `LFAOmegatsuResultHost.completeDismiss` + `ForgeParticles` + `FrameMogCornerGem` + `IdentitySet`).
 * Harita: `D4-kare/d569/HARITA.md`.
 *
 * Her sayı iOS kaynağından; test (`drop.test`) kaynağı regex'le çiviler. RN'siz.
 * Kademe dili: tek tasarım, nadirlik = aksan rengi + hale gücü + parçacık + ışın + beklenti süresi.
 */
import { HAT_KODLARI, HAT_RENGI, KIMLIK_HATLARI, type KimlikHatti } from '../../../ekranlar/salon/kimlik';
import type { EsyaKademesi } from '../../../ekranlar/defterler/sicil/envanter';
import type { HisTuru } from '../../../fx/fx';

// ── Tür (iOS `DropType`) ──────────────────────────────────────────────────────────────────────

export type DropTuru = 'basic' | 'normal' | 'paragon' | 'ancient' | 'primalAncient';
export type KartTuru = Exclude<DropTuru, 'basic'>;

/** iOS `DropType.from(tier:)` — `.basic` bu yoldan hiç doğmaz (yalnız bileşenin kendi toast'ı). */
export const dropTuru = (kademe: EsyaKademesi): KartTuru => {
  switch (kademe) {
    case 'STANDARD': return 'normal';
    case 'PARAGON': return 'paragon';
    case 'ANCIENT': return 'ancient';
    case 'PRIMAL_ANCIENT': return 'primalAncient';
  }
};

/** Aksan adı `rehber/renk.ts` paletinden çözülür. */
export type DropAksani = 'brandMuted' | 'tierParagon' | 'tierAncient' | 'brandRed';

/**
 * iOS `refinedCard(accent:label:glowStrength:particleCount:isPrimal:showBeam:)` çağrıları +
 * `startAnimation` (karartma · kendiliğinden kapanış · köşe taşı) + `anticipationHold`.
 * Etiketler iOS'ta düz dize: iki dilde aynı.
 */
export const KART_TURLERI: Record<KartTuru, {
  aksan: DropAksani; etiket: string; haleGucu: number; parcacik: number; primal: boolean; isin: boolean;
  karartma: number; kapanisSn: number; tasOpaklik: number; beklentiSn: number;
}> = {
  normal: { aksan: 'brandMuted', etiket: 'NORMAL', haleGucu: 0, parcacik: 0, primal: false, isin: false, karartma: 0.45, kapanisSn: 2.8, tasOpaklik: 0, beklentiSn: 0.25 },
  paragon: { aksan: 'tierParagon', etiket: 'PARAGON', haleGucu: 0.14, parcacik: 6, primal: false, isin: false, karartma: 0.55, kapanisSn: 3.4, tasOpaklik: 0.85, beklentiSn: 0.45 },
  ancient: { aksan: 'tierAncient', etiket: 'ANCIENT', haleGucu: 0.2, parcacik: 8, primal: false, isin: true, karartma: 0.68, kapanisSn: 4.0, tasOpaklik: 0.9, beklentiSn: 0.65 },
  primalAncient: { aksan: 'brandRed', etiket: 'PRIMAL', haleGucu: 0.3, parcacik: 12, primal: true, isin: true, karartma: 0.78, kapanisSn: 5.5, tasOpaklik: 0.95, beklentiSn: 0.85 },
};

/** iOS `ForgeParticles(color:count: min(particleCount, 8))`. */
export const PARCACIK_TAVANI = 8;
export const parcacikSayisi = (tur: KartTuru): number => Math.min(KART_TURLERI[tur].parcacik, PARCACIK_TAVANI);

/** iOS `anticipationHold`: «celebrations» kapalıysa 0 → eski zaman çizelgesi (karaltı yok). */
export const beklentiSuresi = (tur: DropTuru, celebrations: boolean): number =>
  !celebrations || tur === 'basic' ? 0 : KART_TURLERI[tur].beklentiSn;

/** iOS `seamSteps`: (zaman sn, hedef opaklık); ilk basamak karaltıyla aynı anda (T+0,55). */
export const dikisBasamaklari = (tur: DropTuru, a: number): { sn: number; opaklik: number }[] => {
  switch (tur) {
    case 'basic': return [];
    case 'normal': return [{ sn: 0.55, opaklik: 0.45 }];
    case 'paragon': return [{ sn: 0.55, opaklik: 0.3 }, { sn: 0.55 + a * 0.55, opaklik: 0.65 }];
    case 'ancient':
    case 'primalAncient':
      return [{ sn: 0.55, opaklik: 0.25 }, { sn: 0.55 + a * 0.4, opaklik: 0.55 }, { sn: 0.55 + a * 0.75, opaklik: 0.9 }];
  }
};
/** Dikiş basamağının vuruşu (iOS: 0 `.tap`+`light` · 1 `.combo`+`selectionChange` · sonrası `.combo`+`medium`; ses yok). */
export const dikisHaptigi = (i: number): HisTuru => (i === 0 ? 'light' : i === 1 ? 'secim' : 'medium');

/** iOS `startAnimation` haptikleri (ses yok): açılış vuruşu + Ancient/Primal'ın reveal'e denk gelen takipleri. */
export const acilisHaptigi = (tur: DropTuru): { sn: number; his: HisTuru }[] => {
  switch (tur) {
    case 'basic': return [{ sn: 0, his: 'secim' }];
    case 'normal':
    case 'paragon': return [{ sn: 0, his: 'success' }];
    case 'ancient': return [{ sn: 0, his: 'heavy' }, { sn: 1.2, his: 'success' }];
    case 'primalAncient': return [{ sn: 0, his: 'heavy' }, { sn: 0.7, his: 'heavy' }, { sn: 1.4, his: 'success' }];
  }
};

// ── Set ilerlemesi (iOS `setIlerlemesi`) ────────────────────────────────────────────────────

/**
 * Düşen parça bir kimlik setine aitse kaçta kaçı oyuncuda. Set `itemCode`dan türetilir (iOS `IdentitySet.codes`).
 * `sahip` = iOS `ownedCodes` (quantity > 0) — «bu drop ÖNCESİ» alt sınır. RN'de liste henüz hiç okunmadıysa `null`
 * gelir ve şerit çizilmez: bilinmeyen sahiplik «0/5» diye yazılmaz.
 */
export const setIlerlemesi = (
  itemCode: string | null | undefined,
  sahip: ReadonlySet<string> | null,
): { hat: KimlikHatti; sahipOlunan: number; toplam: number; aksan: string } | null => {
  if (!itemCode || !sahip) return null;
  const hat = KIMLIK_HATLARI.find(h => HAT_KODLARI[h].includes(itemCode));
  if (!hat) return null;
  const kodlar = HAT_KODLARI[hat];
  return { hat, sahipOlunan: kodlar.filter(k => sahip.has(k)).length, toplam: kodlar.length, aksan: HAT_RENGI[hat] };
};

// ── Zamanlama (iOS `animateRefined` · `dismissNow` · toast · host) ─────────────────────────────

export const ZAMAN = {
  /** Host: kart kapanışından 0,18 sn sonra, yay 0,45/0,72 (`selectionChange` vuruşuyla). */
  host: { gecikmeSn: 0.18, yay: { response: 0.45, dampingFraction: 0.72 } },
  /** Karartma `easeIn 0,28` (yol almaz). */
  karartmaSn: 0.28,
  /** Üst saç teli `arrive` 0,05 gecikme; dış çizgi `ceremony` 0,10 gecikme. */
  sacTeliGecikmeSn: 0.05,
  cizgiGecikmeSn: 0.1,
  /** Kademe etiketi önce konuşur: 0,12 gecikme, `easeOut 0,3`. */
  etiket: { gecikmeSn: 0.12, sureSn: 0.3 },
  /** Işın (Ancient/Primal): 0,35 → yay 0,45/0,75 (0,12) scaleY 0 → 1; 0,9'da `arrive` → 0,12. */
  isin: { opaklik: 0.35, yay: { response: 0.45, dampingFraction: 0.75 }, gecikmeSn: 0.12, inisSn: 0.9, inisOpaklik: 0.12 },
  /** Hale `easeOut 0,6`, 0,15 gecikme. */
  hale: { gecikmeSn: 0.15, sureSn: 0.6 },
  /** İkon 0,55'te: ölçek 0,92 → yay 0,55/0,72 → 1 · opaklık `easeOut 0,3`. */
  ikon: { anSn: 0.55, baslangicOlcek: 0.92, yay: { response: 0.55, dampingFraction: 0.72 }, opaklikSn: 0.3 },
  /** Karaltı: renk × 0,22 (`colorMultiply(white: 0.22)`), aksan kenar ışığı 0,35 r6. */
  karalti: { carpan: 0.22, isik: 0.35, isikYaricap: 6 },
  /** Dikiş basamağı `easeOut 0,16`. */
  dikisSn: 0.16,
  /** Primal (flashes): reveal'den 0,12 önce hale `easeIn 0,1` → 0,7. */
  primalNefes: { onceSn: 0.12, sureSn: 0.1, hedef: 0.7 },
  /** Reveal: dikiş `easeOut 0,26` (split 0 → 1, opaklık 0) · karaltı `reveal` · ölçek yay 0,38/0,68 → 1,04, 0,16 sonra `panel` → 1 · (flashes) hale `easeIn 0,1` → 1 + 0,3·i, `settle` 0,12 sonra → 1. */
  reveal: { dikisSn: 0.26, yay: { response: 0.38, dampingFraction: 0.68 }, tepe: 1.04, oturmaGecikmeSn: 0.16, haleSn: 0.1, haleCarpan: 0.3, haleDonusGecikmeSn: 0.12 },
  /** Ad + set şeridi + köprü: reveal + 0,20, `settle`. Köşe taşları: reveal + 0,55, `settle`. */
  metinGecikmeSn: 0.2,
  tasGecikmeSn: 0.55,
  /** `dismissNow`: `reveal`, ölçek → 0,96; 0,28 sn sonra `onDismiss`. */
  kapat: { olcek: 0.96, sonraSn: 0.28 },
  /** Toast: yay 0,4/0,78; 2,2 sn sonra `reveal` ile gizle, 0,3 sn sonra `onDismiss`. */
  toast: { yay: { response: 0.4, dampingFraction: 0.78 }, sureSn: 2.2, cikisSn: 0.3 },
  /** Reveal anı (anticipation = 0 iken 0,55). */
  revealSn: 0.55,
} as const;

/** iOS `ForgeParticles`: boy 3–8 · opaklık 0,4–1 · uzaklık 60–180 · açı 0–2π · `easeOut 1,5`. */
export const PARCACIK = { boy: [3, 8], opaklik: [0.4, 1], uzaklik: [60, 180], sureSn: 1.5 } as const;
export type Parcacik = { boy: number; opaklik: number; x: number; y: number };
export const parcaciklarUret = (n: number, rastgele: () => number = Math.random): Parcacik[] =>
  Array.from({ length: n }, () => {
    const ara = (a: readonly [number, number]) => a[0] + rastgele() * (a[1] - a[0]);
    const boy = ara(PARCACIK.boy);
    const opaklik = ara(PARCACIK.opaklik);
    const aci = rastgele() * 2 * Math.PI;
    const uzaklik = ara(PARCACIK.uzaklik);
    return { boy, opaklik, x: Math.cos(aci) * uzaklik, y: Math.sin(aci) * uzaklik };
  });

// ── Ölçüler (iOS `refinedCard` · `cornerGems` · `basicToast`) ─────────────────────────────────

export const OLCU = {
  isin: { genislik: 2, boy: 140 },
  hale: { cap: 200 },
  kart: { aralik: 16, dikeyPay: 24, yatayPay: 32, kose: 16, cizgi: 0.7, cizgiUst: 0.55, cizgiAlt: 0.1, enCok: 260, golge: 0.2, golgeYaricap: 12, golgeY: 4 },
  sacTeli: { boy: 1.5, enCok: 120 },
  etiket: { nokta: 5, punto: 10, aralik: 6, harfAraligi: 2 },
  ikon: { pay: 6, glif: 26, primalGlif: 36 },
  dikis: { genislik: 1.5, acilim: 24 },
  ad: { punto: 14, yanPay: 24 },
  set: { nokta: 4, aralik: 4, bosOpaklik: 0.16, sayiOpaklik: 0.55 },
  kopru: { chevron: 7, aralik: 4 },
  tas: { boy: 5, ic: 7 },
  toast: { ust: 64, ikon: 18, glif: 13, ad: 12, etiket: 11, yatayPay: 12, dikeyPay: 8, aralik: 8, zemin: 0.55, cizgi: 0.2, golge: 0.3, golgeYaricap: 8, golgeY: 2 },
} as const;
