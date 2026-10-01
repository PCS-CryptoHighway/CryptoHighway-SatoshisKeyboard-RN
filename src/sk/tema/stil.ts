/**
 * `StyleSheet` ÜRETİCİSİ (A-7, 2026-10-01).
 *
 *     const useStil = temaStili(t => ({
 *       kart: { ...t.rol.kart, gap: 8 },
 *       baslik: { ...t.yazi.kartBasligi, color: t.renk.metin },
 *     }));
 *     // bileşende:  const s = useStil();
 *
 * Fabrika tema nesnesi başına BİR KEZ koşar (tema nesneleri `temaKur`
 * önbelleğinden gelir, kimlikleri sabittir) — render başına `StyleSheet.create`
 * yok, sıcak yolda ayırma yok (120 Hz kapısı, hüküm 38).
 */
import { StyleSheet } from 'react-native';
import { useTema, type Tema } from './useTema';

export const temaStili = <T extends StyleSheet.NamedStyles<T>>(fabrika: (t: Tema) => T & StyleSheet.NamedStyles<any>) => {
  const onbellek = new WeakMap<Tema, T>();
  const uret = (t: Tema): T => {
    let s = onbellek.get(t);
    if (!s) {
      s = StyleSheet.create(fabrika(t));
      onbellek.set(t, s);
    }
    return s;
  };
  const useStil = (): T => uret(useTema());
  /** Hook dışı (ölçüm/test): verilen temanın stili. */
  useStil.tema = uret;
  return useStil;
};
