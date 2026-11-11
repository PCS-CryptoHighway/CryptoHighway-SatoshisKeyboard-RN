/**
 * SENSEI SPEAKS (X114-D4-3; iOS `LFAPlayView.coachTick` L2195–2232).
 *
 * Kuşanılan doktrinin ustası oyuncuyu KAZANILMIŞ UNVANIYLA tanır. Satırlar yalnız GERÇEK veriden:
 *   · kademe adı yalnız HIGH COMBO (≥ 100) ve üstünde (`komboBasamagi ≥ 3`; SPARK/COMBO jeneriktir);
 *   · son zincir günü (`lfaLastChainStreak`) 0 ise o satırlar ÜRETİLMEZ — uydurma sayı yok;
 *   · önceki zirve (iOS `lfaPeakCombo`) ≥ 100 ve henüz geçilmemişse. RN'de o rekoru yazan yok
 *     (KahramanKarti notu; yazarı D4-6 zirve töreni) → bugün 0 gelir, satır doğmaz.
 * DİL [K] · KARAR 69: EN-kanonik; tek istisna iOS'ta da yerelleşen çoğul `lfa.sensei.daysOnWatch`.
 */
import { KOMBO_BASAMAKLARI, komboBasamagi } from '../../../ekranlar/rehber/icerik';
import { oyunCogul } from '../dil';
import { sayiMetni } from '../../../sayi/sayi';
import { seciliParaDili } from '../../../para/sanalDolar';

/** iOS `ComboTier.high.rawValue`. */
const YUKSEK_BASAMAK = 3;
/** iOS: rekor anlamlı sayılır. */
const ZIRVE_ESIGI = 100;

export type SenseiGirdisi = {
  /** Kazanılmış unvan (`HAT_UNVANI`). */
  unvan: string;
  /** Hattın doktrin satırı (`HAT_DOKTRINI`). */
  doktrin: string;
  kombo: number;
  /** `lfaLastChainStreak`; 0 = yok. */
  sonSeriGun: number;
  /** Oturum başında okunan önceki zirve; 0 = yok. */
  oncekiZirve: number;
};

const ondaliksiz = (n: number) => sayiMetni(n, seciliParaDili(), { min: 0, max: 0 });

export const senseiSatirlari = (g: SenseiGirdisi): string[] => {
  const s = [
    `${g.unvan}. The path is yours.`,
    g.doktrin,
    `Again, ${g.unvan}. Always again.`,
    `The master sees you, ${g.unvan}.`,
  ];
  const b = komboBasamagi(g.kombo);
  if (b >= YUKSEK_BASAMAK) {
    const kademe = KOMBO_BASAMAKLARI[b - 1].etiket.replace(/^[◇✦ ]+|[◇✦ ]+$/g, '');
    s.push(`Again, ${g.unvan} — the chain reached ${kademe}.`);
    s.push(`${kademe}. The master saw that, ${g.unvan}.`);
  }
  if (g.sonSeriGun > 0) {
    s.push(oyunCogul('lfa.sensei.daysOnWatch', g.sonSeriGun, String(g.sonSeriGun), g.sonSeriGun, g.unvan));
    s.push(`Day ${g.sonSeriGun}, ${g.unvan}. The master remembers.`);
  }
  if (g.oncekiZirve >= ZIRVE_ESIGI && g.kombo <= g.oncekiZirve) {
    const z = ondaliksiz(g.oncekiZirve);
    s.push(`Last time the chain reached ${z}. Surpass it, ${g.unvan}.`);
    s.push(`The master remembers ${z}, ${g.unvan}. Go past it.`);
  }
  return s;
};
