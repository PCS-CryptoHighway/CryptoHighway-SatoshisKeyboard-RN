/**
 * Teminat GİRDİSİ (CH emir ekranları; RN-p1x-ch 2026-10-08). Defter ve
 * emir gövdesi P1X'tir (Server `baseEnergy`; 100 P1X = $1), oyuncu sanal $
 * yazar ve okur. Dönüşüm YALNIZ bu sınırda: mağaza, kaydırıcı ve bakiye
 * karşılaştırması (kapılar) P1X kalır. Odaktayken oyuncunun yazdığı metin
 * aynen durur (imleç sıçramaz); odak dışında değer P1X'ten türetilir.
 */
import { useState } from 'react';
import { girdiSuz, girdidenP1x, p1xGirdiMetni, seciliParaDili } from './sanalDolar';

export const useP1xGirdi = (p1x: string, onP1x: (p1x: string) => void) => {
  const dil = seciliParaDili();
  const [yazilan, setYazilan] = useState<string | null>(null);
  return {
    value: yazilan ?? p1xGirdiMetni(p1x, dil),
    onChangeText: (metin: string) => {
      const suzulmus = girdiSuz(metin, dil);
      setYazilan(suzulmus);
      onP1x(girdidenP1x(suzulmus));
    },
    onFocus: () => setYazilan(p1xGirdiMetni(p1x, dil)),
    onBlur: () => setYazilan(null),
    keyboardType: 'decimal-pad' as const,
  };
};
