/**
 * Salonun ortak parçaları (A-21). Tema TEPKİLİ okunur (`useTema()`): seçici
 * açıldığında salon ekranları kendiliğinden yeniden çizilir.
 *
 *   SalonYazi     — iOS `.rdlYazi(rol)`; rol stili temadan, renk çağırandan
 *   yazi()        — iOS `.font(.system(… design: .monospaced))` / `.inter(…)`
 *   Cip           — iOS `BrandChip` (aksan çerçeveli kapsül, mono)
 *   DovuscuGlifi  — iOS `FighterGlyph` (kılıç kapsülü + omuz + baş; statik)
 *   SalonEkrani   — itilen ekranın kabuğu: geri + başlık (iOS `pageTitle`) + kaydırma
 */
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { Text } from '../../../harf/Metin';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18next from 'i18next';
import { useTema, aileStili, type SkYaziRolu } from '../../../tema';

/** Mono (`sfMono`) ya da gövde (`inter`) — punto + ağırlık; iOS `.medium` → 400 (Inter'in 500'ü yok). */
export const yazi = (aile: 'mono' | 'inter', punto: number, agirlik: 400 | 700 | 900, aralik = 0): TextStyle => ({
  ...aileStili(aile === 'mono' ? 'sfMono' : 'inter', agirlik),
  fontSize: punto,
  letterSpacing: aralik,
  includeFontPadding: false,
});

type YaziProps = TextProps & { rol: SkYaziRolu; renk: string; tekSatir?: boolean; style?: StyleProp<TextStyle> };

export const SalonYazi: React.FC<YaziProps> = ({ rol, renk, tekSatir, style, children, ...rest }) => {
  const t = useTema();
  return (
    <Text
      {...rest}
      numberOfLines={tekSatir ? 1 : rest.numberOfLines}
      adjustsFontSizeToFit={tekSatir}
      minimumFontScale={0.7}
      style={[t.yazi[rol], { color: renk }, style]}
    >
      {children}
    </Text>
  );
};

/**
 * iOS `.opacity(a)` — rengin alfasını `a` ile ÇARPAR. Tema renkleri `#RRGGBB`
 * ya da `rgba(…)` gelir (`renkDizesi`); ikisi de desteklenir, başka biçim aynen döner.
 */
export const alfa = (renk: string, a: number): string => {
  const k = Math.max(0, Math.min(1, a));
  const hex = /^#([0-9a-fA-F]{6})$/.exec(renk);
  if (hex) return renk + Math.round(k * 255).toString(16).padStart(2, '0');
  const rgba = /^rgba?\(([^,]+),([^,]+),([^,)]+)(?:,([^)]+))?\)$/.exec(renk.replace(/\s/g, ''));
  if (rgba) return `rgba(${rgba[1]},${rgba[2]},${rgba[3]},${+(Number(rgba[4] ?? 1) * k).toFixed(3)})`;
  return renk;
};

export const Cip: React.FC<{ metin: string; vurgu: string; buyuk?: boolean; testID?: string }> = ({ metin, vurgu, buyuk, testID }) => (
  <View testID={testID} style={[styles.cip, buyuk && styles.cipBuyuk, { borderColor: alfa(vurgu, 0.45), backgroundColor: alfa(vurgu, 0.12) }]}>
    <Text style={[yazi('mono', buyuk ? 10 : 8, 900, 1), { color: vurgu }]} numberOfLines={1}>
      {metin}
    </Text>
  </View>
);

/**
 * iOS `FighterGlyph`: dikey kılıç kapsülü (yukarıdan aşağı α 0,9 → 0,45),
 * omuz çizgisi (α 0,6), baş noktası. Statik — nefes dışarıdan ölçekle verilir.
 * Gradyan dört dilimle çizilir (yeni yerel bağımlılık yok).
 */
export const DovuscuGlifi: React.FC<{ vurgu: string; en: number; boy: number; style?: StyleProp<ViewStyle> }> = ({ vurgu, en, boy, style }) => {
  const govdeEn = en * 0.28;
  const govdeBoy = boy * 0.78;
  const dilimler = [0.9, 0.75, 0.6, 0.45];
  const bas = en * 0.34;
  return (
    <View style={[styles.glif, { width: en, height: boy }, style]} pointerEvents="none">
      <View style={[styles.govdeGlif, { width: govdeEn, height: govdeBoy, borderRadius: govdeEn / 2 }]}>
        {dilimler.map(a => (
          <View key={a} style={[styles.dilim, { backgroundColor: alfa(vurgu, a) }]} />
        ))}
      </View>
      <View
        style={[
          styles.mutlak,
          { width: en * 0.9, height: boy * 0.07, borderRadius: boy * 0.035, backgroundColor: alfa(vurgu, 0.6), top: boy / 2 - boy * 0.22 - boy * 0.035 },
        ]}
      />
      <View style={[styles.mutlak, { width: bas, height: bas, borderRadius: bas / 2, backgroundColor: vurgu, top: boy / 2 - boy * 0.42 - bas / 2 }]} />
    </View>
  );
};

/** "ENTER ›" — iOS kart altı giriş satırı. [K] */
export const GirisSatiri: React.FC<{ renk: string }> = ({ renk }) => (
  <View style={styles.giris}>
    <SalonYazi rol="bolum" renk={renk}>ENTER</SalonYazi>
    <Text style={[yazi('mono', 10, 900), { color: renk }]}>›</Text>
  </View>
);

type EkranProps = {
  baslik: string;
  testID: string;
  children: React.ReactNode;
  /** Kaydırma yerine sabit gövde (Stance Chamber sahnesi). */
  sabit?: boolean;
  arkaPlan?: React.ReactNode;
};

/** İtilen salon ekranı: geri + başlık + gövde (SkBosKokEkrani'nin başlık grameri). */
export const SalonEkrani: React.FC<EkranProps> = ({ baslik, testID, children, sabit, arkaPlan }) => {
  const t = useTema();
  const r = t.renk;
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <View testID={testID} style={[styles.ekran, { backgroundColor: r.zemin, paddingTop: insets.top }]}>
      {arkaPlan}
      <View style={[styles.baslikCubugu, { borderBottomColor: r.cizgi, height: t.olcu.hedef }]}>
        <Pressable
          testID={`${testID}-geri`}
          accessibilityRole="button"
          accessibilityLabel={i18next.t('tradeCards.goBack')}
          hitSlop={8}
          onPress={() => {
            // iOS: geri haptiksiz (SK itilen ekranda görünür geri yok; GuestEntryView "his:[YOK] — GERİ").
            navigation.goBack();
          }}
          style={[styles.geri, { width: t.olcu.hedef - 12, height: t.olcu.hedef }]}
        >
          <SalonYazi rol="bolum" renk={r.metin}>‹</SalonYazi>
        </Pressable>
        <SalonYazi rol="bolum" renk={r.metin} tekSatir style={styles.baslik}>
          {baslik}
        </SalonYazi>
      </View>
      {sabit ? (
        <View style={styles.sabit}>{children}</View>
      ) : (
        <ScrollView contentContainerStyle={[styles.govde, { paddingBottom: 40 + insets.bottom }]} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  ekran: { flex: 1 },
  baslikCubugu: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 8, borderBottomWidth: 1 },
  geri: { justifyContent: 'center' },
  baslik: { flex: 1 },
  govde: { paddingHorizontal: 16, paddingTop: 12, gap: 16 },
  sabit: { flex: 1 },
  cip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  cipBuyuk: { paddingHorizontal: 10, paddingVertical: 4 },
  giris: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  glif: { alignItems: 'center', justifyContent: 'center' },
  govdeGlif: { overflow: 'hidden' },
  dilim: { flex: 1 },
  mutlak: { position: 'absolute' },
});
