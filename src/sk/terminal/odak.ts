/**
 * Ekran odakta mı (A-9). `useIsFocused` gezinme bağlamı dışında FIRLATIR
 * (test ağacı, ileride gömülü kullanım); bu sürüm bağlam yoksa "odakta" der.
 * Grafik ve akış yalnız odaktayken beslenir (iOS `onAppear/onDisappear` uykusu).
 */
import { useContext, useEffect, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';

export const useOdak = (): boolean => {
  const nav = useContext(NavigationContext);
  const [odak, setOdak] = useState(() => nav?.isFocused() ?? true);
  useEffect(() => {
    if (!nav) return;
    setOdak(nav.isFocused());
    const a = nav.addListener('focus', () => setOdak(true));
    const b = nav.addListener('blur', () => setOdak(false));
    return () => {
      a();
      b();
    };
  }, [nav]);
  return odak;
};
