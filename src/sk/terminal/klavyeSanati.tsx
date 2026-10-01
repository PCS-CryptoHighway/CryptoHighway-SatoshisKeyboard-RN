/**
 * Klavye sanatının GEÇİDİ (A-9) — iOS `SKKlavyeSanati(kademe:uyanik:isi:)`.
 *
 * Sanatın evi A-8'dir (`src/sk/klavye/SkKlavyeSanati.tsx`, dal `sk-uyanis`;
 * prop sözleşmesi: `kademe · uyanik · uyanmaAni · koken · basildi · isi`).
 * O dal `sk`ye birleşmeden bu dal onu göremez; terminal sanatın YERİNE
 * başka bir çizim KOYMAZ (sahte kart yok). Birleşince yalnız aşağıdaki
 * gövde tek satırla değişir:
 *
 *   export const KlavyeSanati = (p: KlavyeSanatiProps) =>
 *     <SkKlavyeSanati {...p} uyanmaAni={null} koken={null} basildi={() => {}} />;
 *
 * O güne dek yuva adı, kaldıraç ve bataryayı gösterir (gerçek sayılar).
 */
import type React from 'react';
import type { Kademe } from './bicim';

export type KlavyeSanatiProps = {
  kademe: Kademe;
  /** pozisyon açık || kademe ≠ standard (prototip `KeyboardDock`). */
  uyanik: boolean;
  /** −1…1 = pnl % / 5 (prototip `setHeat`). */
  isi: number;
};

/** A-8 birleşene dek sanat yok (ölçülemedi değil: BAĞLI DEĞİL). */
export const KLAVYE_SANATI_BAGLI = false;

export const KlavyeSanati: React.FC<KlavyeSanatiProps> = () => null;
