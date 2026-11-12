/**
 * Kuşanılan kimliğin aksanı (iOS `LFAPlayView.wornAccent` · `LFAPairSelectCard.wornAccent` ·
 * `FocusChamberEnvironment` `cfg.accent`): kuşanılan hattın rengi, yoksa marka camgöbeği
 * (RN `brandCyan` = paletin vurgusu). Kombo rakamı, kademe satırı, lento çizgisi, usta ve oda aynı
 * kaynağı okur — iOS'ta da tek kaynak (V13 «tek dil»).
 */
import { useSecimler } from '../../ekranlar/salon/secimler';
import { HAT_RENGI } from '../../ekranlar/salon/kimlik';
import { useTema } from '../../tema';

export const useGiyilenAksan = (): string => {
  const hat = useSecimler(s => s.yururluk);
  const vurgu = useTema().renk.vurgu;
  return hat ? HAT_RENGI[hat] : vurgu;
};
