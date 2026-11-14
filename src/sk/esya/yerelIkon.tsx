/**
 * X204 (2026-11-14) · eşya görseli — iOS `ItemIcon`ın (Components/Common/ItemIcon.swift) RN aynası.
 *
 * Sunucu seed'i altı LFA eşyasına flaticon CDN görseli yazıyordu (lisans / atıf kaydı yok, X202 envanteri); Server X204'le
 * o adresler boş dizeye döndü. iOS bu eşyaları zaten kendi elle yazılmış SVG'lerinden çizer; RN de aynısını yapar.
 * Sıra iOS ile aynı:
 *   1. bilinen `itemCode` → yerel SVG (`src/assets/esyalar/item-*.svg`, iOS asset'leriyle BAYT AYNI)
 *   2. bilinmeyen kod + adres → sunucunun görseli
 *   3. adres yok → çağıranın dürüst yerel varsayılanı (verilmezse iOS `item-default`)
 * Yalnız asset'i taşınan kodlar eşlenir (iOS `localAsset`ın X204 altı satırı); gerisi bugünkü yoldan geçer.
 */
import React from 'react';
import { Image, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import ItemAps from '../../assets/esyalar/item-aps.svg';
import ItemBoostScroll from '../../assets/esyalar/item-boost-scroll.svg';
import ItemCopyScroll from '../../assets/esyalar/item-copy-scroll.svg';
import ItemDefault from '../../assets/esyalar/item-default.svg';
import ItemFire from '../../assets/esyalar/item-fire.svg';
import ItemOmegatsu from '../../assets/esyalar/item-omegatsu.svg';
import ItemUltimate from '../../assets/esyalar/item-ultimate.svg';

type SvgBileseni = React.FC<SvgProps>;

/** itemCode → [iOS asset adı, SVG]. iOS `ItemIcon.localAsset` ile aynı adlar (nöbet: `__tests__/yerelIkon.test.tsx` Y1). */
export const YEREL_ESYA_IKONLARI: Readonly<Record<string, readonly [string, SvgBileseni]>> = {
  FIRE_MASTER: ['item-fire', ItemFire],
  APS_MASTER: ['item-aps', ItemAps],
  OMEGATSU_MASTER: ['item-omegatsu', ItemOmegatsu],
  ULTIMATE_MASTER: ['item-ultimate', ItemUltimate],
  REFINEMENT_BOOST_SCROLL: ['item-boost-scroll', ItemBoostScroll],
  REFINEMENT_COPY_SCROLL: ['item-copy-scroll', ItemCopyScroll],
};

/** Bilinen kodun yerel SVG'si; bilinmeyen / boş kodda null. */
export const yerelEsyaIkonu = (itemCode?: string | null): readonly [string, SvgBileseni] | null =>
  (itemCode && YEREL_ESYA_IKONLARI[itemCode]) || null;

/** Yerel SVG'yi `boy` karesinde çizer (testID: `esya-yerel-<asset>`). */
export const YerelEsyaSvg: React.FC<{ itemCode: string; boy: number; testID?: string }> = ({ itemCode, boy, testID }) => {
  const y = yerelEsyaIkonu(itemCode);
  if (!y) return null;
  const [ad, Svg] = y;
  return <Svg testID={testID ?? `esya-yerel-${ad}`} width={boy} height={boy} />;
};

/** iOS `item-default` — adresi olmayan bilinmeyen eşya (boş görünmesin). */
export const VarsayilanEsyaSvg: React.FC<{ boy: number; testID?: string }> = ({ boy, testID }) => (
  <ItemDefault testID={testID ?? 'esya-yerel-item-default'} width={boy} height={boy} />
);

/**
 * Tam iOS sırası tek bileşende: yerel SVG → uzak görsel → `varsayilan` (verilmezse `item-default`).
 * `style` yalnız uzak görsele; yerel SVG kendi karesinde, `kapStyle` ikisini saran kutuya.
 */
export const EsyaGorseli: React.FC<{
  itemCode?: string | null;
  imageUrl?: string | null;
  boy: number;
  style?: StyleProp<ImageStyle>;
  kapStyle?: StyleProp<ViewStyle>;
  varsayilan?: React.ReactNode;
  testID?: string;
}> = ({ itemCode, imageUrl, boy, style, kapStyle, varsayilan, testID }) => {
  if (yerelEsyaIkonu(itemCode)) {
    return (
      <View style={[{ width: boy, height: boy }, kapStyle]} testID={testID}>
        <YerelEsyaSvg itemCode={itemCode!} boy={boy} />
      </View>
    );
  }
  if (imageUrl) return <Image testID={testID} source={{ uri: imageUrl }} style={[{ width: boy, height: boy }, style]} />;
  return (
    <View style={[{ width: boy, height: boy }, kapStyle]} testID={testID}>
      {varsayilan ?? <VarsayilanEsyaSvg boy={boy} />}
    </View>
  );
};
