/**
 * LFA oyun ekranının fazı (X114-D4-1; iOS `LFAPlayView.lfaPhase`, L1887).
 *
 * Faz bir sunucu alanı değil, pencerelerden okunur — iOS ile aynı öncelik:
 *   omegatsu ← `isOmegatsuActive || canOmegatsu`
 *   ultimate ← `canUltimate`
 *   active   ← kombo ≠ 0
 *   idle     ← değilse
 * Kombo, pencereler ve Omegatsu fazı `LFAStore`dan (sunucu + iyimser sayım, KARAR 73).
 */
export type LfaFazi = 'idle' | 'active' | 'ultimate' | 'omegatsu';

export type FazGirdisi = {
  isOmegatsuActive: boolean;
  canOmegatsu: boolean;
  canUltimate: boolean;
  kombo: number;
};

export const lfaFazi = (g: FazGirdisi): LfaFazi => {
  if (g.isOmegatsuActive || g.canOmegatsu) return 'omegatsu';
  if (g.canUltimate) return 'ultimate';
  if (g.kombo !== 0) return 'active';
  return 'idle';
};
