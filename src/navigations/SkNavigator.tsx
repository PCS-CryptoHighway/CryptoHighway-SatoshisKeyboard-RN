/**
 * Satoshi's Keyboard kabuğunun kökü — İSKELET (A-3 · plan B4).
 *
 * Bugün bilerek BOŞ: tek rota, içeriksiz zemin. Oyuncu ekranına inşaatçı
 * notu konmaz (plan §0.3), bu yüzden burada yazı da yok. Kabuğun kendisi
 * (üst çubuk, ray, beş dünya, çekmece, ⓘ sheet'i) A-10'dadır ve bu dosyayı
 * o devralır; iOS karşılığı `IOS/CryptoHighway/SK/Kabuk/SKKokKabuk.swift`.
 *
 * ⚠ KAPALI DOĞAR: `RootNavigator` bu kökü yalnız `flagsStore.kabuk === 'sk'`
 *   iken kurar; varsayılan `classic`tir.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../theme/colors';

export type SkStackParamList = {
  SkKok: undefined;
};

const SkStack = createNativeStackNavigator<SkStackParamList>();

const SkKok = () => <View testID="sk-kok" style={styles.kok} />;

export default function SkNavigator() {
  return (
    <SkStack.Navigator
      initialRouteName="SkKok"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.black2 },
      }}
    >
      <SkStack.Screen name="SkKok" component={SkKok} />
    </SkStack.Navigator>
  );
}

const styles = StyleSheet.create({
  kok: { flex: 1, backgroundColor: COLORS.black2 },
});
