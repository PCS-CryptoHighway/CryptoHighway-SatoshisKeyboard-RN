/**
 * Rol yazısı (A-10) — iOS `.rdlYazi(rol)` + `.skTekSatir()`.
 * Aynı rol = aynı görünüm (§0.3 rol kuralları); punto/aralık/kasa `tema.ts`ten.
 */
import React from 'react';
import { type TextProps, type StyleProp, type TextStyle } from 'react-native';
import { Text } from '../harf/Metin';
import { yaziRolu, type SkYaziRolu } from './tema';

type Props = TextProps & {
  rol: SkYaziRolu;
  renk: string;
  /** iOS `skTekSatir` — tek satır, sığmazsa küçülür, kırılmaz (§0.3 hüküm 39). */
  tekSatir?: boolean;
  mono?: boolean;
  style?: StyleProp<TextStyle>;
};

export const SkYazi: React.FC<Props> = ({ rol, renk, tekSatir, mono, style, children, ...rest }) => (
  <Text
    {...rest}
    numberOfLines={tekSatir ? 1 : rest.numberOfLines}
    adjustsFontSizeToFit={tekSatir}
    minimumFontScale={0.7}
    style={[yaziRolu(rol), { color: renk }, mono ? { fontVariant: ['tabular-nums'] } : null, style]}
  >
    {children}
  </Text>
);
