/**
 * Odanın dünyası — sayılar TEK KAYNAK (X114 Blok 563; iOS `FocusChamberEnvironment.swift` @ fb49bd8e;
 * RN ayna 25d54998: X127 `rdlGolge` yazımı, koyu dalda sayılar aynı).
 *
 * LFA Play iOS'ta `neutralWorld: true` geçer: kuşanmasız oyuncu da `WorldConfig.neutral` odasında
 * yaşar (motif `.chamber` = yalnız CryptoHighway amblemi). Saf: RN'siz, test edilir.
 */
import type { LfaFazi } from '../faz';

/** iOS `ChamberPhase.level` — faz coşkusu (`intensity`), 0,7 sn easeInOut ile gider. */
export const FAZ_SEVIYESI: Record<LfaFazi, number> = { idle: 0, active: 0.42, ultimate: 0.72, omegatsu: 1 };
export const SEVIYE_GECIS_SN = 0.7;

/** iOS `world()` enerjisi: `min(1, 0,35 + 0,65·intensity)` (tören, boss ve tutulan nefes terimleri 0'da). */
export const enerji = (seviye: number): number => Math.min(1, 0.35 + 0.65 * seviye);

/** iOS `startAmbient`: nefes 3,4 sn, sürüklenme 5,0 sn — ikisi de easeInOut, git-gel. */
export const DUNYA_NEFES_SN = 3.4;
export const SURUKLENME_SN = 5.0;

/** iOS `WorldConfig.neutral.glowCenter` · imza ışığı (2). */
export const ISIK_MERKEZI = { x: 0.5, y: 0.4 } as const;
/** (2) imza ışığı: alfa `(0,10 + 0,22·e)·(0,7 + 0,3·nefes)`, yarıçap `max(w,h)·(0,5 + 0,14·e + 0,06·nefes)`. */
export const imzaIsigi = (e: number) => ({
  tepeAlfa: 0.1 + 0.22 * e,
  ortaAlfa: 0.04 * e,
  yaricapOrani: 0.5 + 0.14 * e,
  nefesYaricapPayi: 0.06,
  nefesTaban: 0.7,
});
/** (1b) aksan derecelendirmesi: üst `0,05 + 0,10·i`, alt `0,04 + 0,08·i`. */
export const aksanDerecesi = (i: number) => ({ ust: 0.05 + 0.1 * i, alt: 0.04 + 0.08 * i });
/** (6) kenar vinyeti: siyah `0,58 − 0,18·i`, başlangıç `min(w,h)·(0,22 + 0,06·i)`, bitiş `max(w,h)·0,78`. */
export const vinyet = (i: number) => ({ alfa: 0.58 - 0.18 * i, basOrani: 0.22 + 0.06 * i, bitisOrani: 0.78 });
/** (2.5) nötr oda zemini: tek ufuk çizgisi, brandCyan 0,06, 0,5 pt, boyun 0,76'sında. */
export const UFUK = { y: 0.76, alfa: 0.06, kalinlik: 0.5 } as const;
/** (7) faz-YUKARI ödül parlaması: aksan 0,55·f → 0,15·f, yarıçap `max(w,h)·(0,45 + 0,55·(1 − f))`, `ceremony` süresinde söner. */
export const PARLAMA = { tepe: 0.55, orta: 0.15, taban: 0.45 } as const;

/** Nötr odanın parçacık sayısı (`WorldConfig.neutral.moteCount`). */
export const NOTR_PARCACIK = 12;

export type Parcacik = { x: number; y: number; boy: number; alfa: number; hiz: number };

const kesir = (v: number) => v - Math.floor(v);

/** iOS `Mote.seed` — dizin özütlü, deterministik (aynı sayı → aynı yer, iki platformda aynı). */
export const parcaciklar = (sayi: number): Parcacik[] =>
  Array.from({ length: sayi }, (_, i) => {
    const a = kesir(Math.sin(i * 12.9898) * 43758.5453);
    const b = kesir(Math.sin(i * 78.233) * 12345.6789);
    const c = kesir(Math.sin(i * 39.425) * 24634.1234);
    const d = kesir(Math.sin(i * 51.017) * 98765.4321);
    return { x: a, y: 0.12 + b * 0.82, boy: 1.4 + c * 2.6, alfa: 0.28 + d * 0.5, hiz: 0.6 + c * 1.3 };
  });

/** (4) parçacık: alfa `m.alfa·(0,4 + 0,6·e)·(0,6 + 0,4·nefes)`, boy `·(1 + 0,3·i)`, yükseliş `sürüklenme·(24 + 26·i)·hız`. */
export const parcacikHali = (m: Parcacik, e: number, i: number) => ({
  alfa: m.alfa * (0.4 + 0.6 * e),
  nefesTaban: 0.6,
  boy: m.boy * (1 + 0.3 * i),
  yukselis: (24 + 26 * i) * m.hiz,
});

// ── Amblem (iOS `chwEmblem` + `ChwWarpEmblemView`) ──────────────────────────────────────────

/** Görünen çerçeve `w·0,92·0,97`; nefes ve coşku yalnız ölçek: `(0,97 + 0,05·nefes + 0,06·i) / 0,97`. */
export const amblemCercevesi = (w: number) => w * 0.92 * 0.97;
export const amblemOlcegi = (nefes: number, i: number) => (0.97 + 0.05 * nefes + 0.06 * i) / 0.97;
/** Çizgi kalınlığı `2,0 + 1,3·e` pt. */
export const amblemCizgisi = (e: number) => 2.0 + 1.3 * e;
/** Taban opaklık `0,14 + 0,24·e`; dokunuşta `+ 0,34·derinlik`, τ 0,22 sn ile 1,2 sn'de söner. */
export const amblemOpakligi = (e: number) => 0.14 + 0.24 * e;
export const DONUS = { derecePerSn: 82, tau: 0.22, derinlikPayi: 0.34, itki: 0.42, sonumSn: 1.2, tekrarMs: 50 } as const;
/** Bir tam tur (4,39 sn). */
export const turSuresiMs = () => Math.round((360 / DONUS.derecePerSn) * 1000);

/**
 * Dokunuşun derinlik itkisi (iOS `.chwWarpPulse` gözlemcisi): önceki itki zamanla söner,
 * üstüne 0,42 eklenir, 1'de kesilir.
 */
export const derinlikItkisi = (onceki: number, gecenSn: number): number =>
  Math.min(1, onceki * Math.exp(-gecenSn / DONUS.tau) + DONUS.itki);

/** Sönüm eğrisi `exp(−t/τ)` 1,2 sn'ye yayılmış, 0..1 ilerleme olarak (sonda tam 0'a varır). */
export const derinlikSonumu = (t: number): number => {
  const k = DONUS.sonumSn / DONUS.tau;
  return (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
};

/**
 * CryptoHighway logosu — iOS `CHLogoInner/Mid/Outer` (Logo.svg birebir), 32 birimlik ızgara.
 * İç: katı tam çember (sabit). Orta: üç yörünge yayı (bir yönde döner). Dış: iki karşıt yay (ters yönde).
 */
export const LOGO_IC =
  'M16.0107 23.8652 C20.3546 23.8652 23.876 20.3438 23.876 16 C23.876 11.6562 20.3546 8.13477 16.0107 8.13477 ' +
  'C11.6669 8.13477 8.14551 11.6562 8.14551 16 C8.14551 20.3438 11.6669 23.8652 16.0107 23.8652 Z';
export const LOGO_ORTA =
  'M13.5397 4.87125 C10.9626 5.44521 8.66486 6.89649 7.03929 8.97698 C5.41372 11.0575 4.56126 13.638 4.62763 16.2774 ' +
  'M18.5303 27.0986 C21.0914 26.518 23.3734 25.0707 24.9904 23.0014 C26.6073 20.9321 27.4599 18.3679 27.404 15.7423 ' +
  'M18.9666 4.99772 C17.5215 4.60917 16.0139 4.50911 14.5301 4.70327 C13.0463 4.89742 11.6153 5.382 10.3187 6.1293 ' +
  'C9.02223 6.87661 7.88562 7.872 6.97386 9.05864 C6.0621 10.2453 5.39303 11.5999 5.00488 13.0452';
export const LOGO_DIS =
  'M1.32202 15.4441 C1.17485 19.3389 2.58039 23.1328 5.22964 25.9916 C7.87888 28.8505 11.555 30.5402 15.4497 30.6895 ' +
  'M30.6999 16.5559 C30.8468 12.6603 29.4403 8.86591 26.7898 6.00718 C24.1394 3.14844 20.462 1.45948 16.5664 1.31175';
