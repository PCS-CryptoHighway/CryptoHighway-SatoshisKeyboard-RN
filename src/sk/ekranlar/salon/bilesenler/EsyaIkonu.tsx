/**
 * Eşya ikonu (A-21) — iOS `ItemIcon`ın Android karşılığı.
 *
 * iOS kimlik parçalarını yerel piksel sanatından (`itemCode`) çizer; o sanat
 * Android'de yok (ölçüldü: `src/**` BUSHIDO/TEMPEST/TETSU 0 isabet). Burada
 * sunucunun verdiği `imageUrl` çizilir; adres yoksa (sahip olunmayan parça)
 * boş silüet — eksiklik GİZLENMEZ, görünür kalır.
 * X204: `itemCode` verilir ve iOS'un yerel SVG'si taşınmışsa (`sk/esya/yerelIkon`) önce o çizilir (iOS `ItemIcon` sırası).
 */
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useTema } from '../../../tema';
import { alfa } from './temel';
import { YerelEsyaSvg, yerelEsyaIkonu } from '../../../esya/yerelIkon';

export const EsyaIkonu: React.FC<{ imageUrl?: string | null; itemCode?: string | null; boy: number; soluk?: boolean; testID?: string }> = ({
  imageUrl,
  itemCode,
  boy,
  soluk,
  testID,
}) => {
  const r = useTema().renk;
  const kose = Math.round(boy / 6);
  if (yerelEsyaIkonu(itemCode)) {
    return (
      <View testID={testID} style={[soluk && styles.soluk, { width: boy, height: boy }]}>
        <YerelEsyaSvg itemCode={itemCode!} boy={boy} />
      </View>
    );
  }
  if (!imageUrl) {
    return (
      <View
        testID={testID}
        style={[
          styles.bos,
          soluk && styles.soluk,
          { width: boy, height: boy, borderRadius: kose, borderColor: alfa(r.metin, 0.12), backgroundColor: alfa(r.metin, 0.05) },
        ]}
      />
    );
  }
  return <Image testID={testID} source={{ uri: imageUrl }} style={[soluk && styles.soluk, { width: boy, height: boy, borderRadius: kose }]} />;
};

const styles = StyleSheet.create({
  bos: { borderWidth: 1 },
  soluk: { opacity: 0.22 },
});
