/**
 * SK PACKS ortak parçaları (A-24): rol yazısı (`useTema`), nadirlik rengi,
 * ikonlar, his, deponun bağlamı.
 *
 * Yazı: iOS `.rdlYazi(rol)` + `.skTekSatir()` — kabuğun `SkYazi`siyle aynı
 * davranış, ama TEPKİLİ tema kapısından (`useTema()`; A-7): tema değişince
 * ekran yeniden çizilir.
 */
import React, { createContext, useContext } from 'react';
import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand/vanilla';
import { useTema, type Rdl, type Tema } from '../tema';
import type { SkYaziRolu } from '../tema';
import type { PaketNadirligi } from './sozlesme';
import { paketDeposu, type PaketServisi } from './servis';

// ── Yazı ─────────────────────────────────────────────────────────────────

type YaziProps = TextProps & {
  rol: SkYaziRolu;
  renk: string;
  /** iOS `skTekSatir` — tek satır, sığmazsa küçülür, kırılmaz. */
  tekSatir?: boolean;
  /** iOS `.monospacedDigit()`. */
  mono?: boolean;
  style?: StyleProp<TextStyle>;
};

export const PaketYazi: React.FC<YaziProps> = ({ rol, renk, tekSatir, mono, style, children, ...rest }) => {
  const t = useTema();
  return (
    <Text
      {...rest}
      numberOfLines={tekSatir ? 1 : rest.numberOfLines}
      adjustsFontSizeToFit={tekSatir}
      minimumFontScale={0.7}
      style={[t.yazi[rol], { color: renk }, mono ? MONO : null, style]}
    >
      {children}
    </Text>
  );
};
const MONO: TextStyle = { fontVariant: ['tabular-nums'] };

// ── Nadirlik (iOS `SKPaketNadirligi.renk`) ───────────────────────────────

/** Prototip `RARITY_COLOR` rolleri kanonun tonlarına oturur (yeni hex yok). */
export const nadirlikRengi = (renk: Rdl, n: PaketNadirligi | undefined): string => {
  switch (n) {
    case 'rare':
      return renk.veri;
    case 'epic':
      return renk.kor;
    case 'relic':
      return renk.amber;
    default:
      return renk.soluk;
  }
};

// ── İkonlar (iOS SF Symbol adları → SVG yolu; pakete varlık eklenmez) ────

const YOLLAR: Record<string, string> = {
  shippingbox: 'M12 2 3 6.5v11L12 22l9-4.5v-11L12 2zm0 2.2 6.5 3.3L12 10.8 5.5 7.5 12 4.2zM5 9.1l6 3v7.6l-6-3V9.1zm8 10.6v-7.6l6-3v7.6l-6 3z',
  'chevron.right': 'M9.3 5.3 8 6.6l5.4 5.4L8 17.4l1.3 1.3L16 12z',
  scroll: 'M6 3h11a3 3 0 0 1 3 3v1h-3v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-2h3V6a3 3 0 0 1 1-3zm2 2v13h6a1 1 0 0 0 1-1V6c0-.4.1-.7.2-1H8zm-4 13c0 .6.4 1 1 1h7.2a3 3 0 0 1-.2-1H4z',
  keyboard: 'M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm2 3v2h2V9H5zm4 0v2h2V9H9zm4 0v2h2V9h-2zm4 0v2h2V9h-2zM5 13v2h2v-2H5zm4 0v2h6v-2H9zm8 0v2h2v-2h-2z',
  sparkles: 'M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2zm8 10 .9 2.1L21 15l-2.1.9L18 18l-.9-2.1L15 15l2.1-.9L18 12z',
  rosette: 'M12 2a7 7 0 0 1 4 12.7V22l-4-2-4 2v-7.3A7 7 0 0 1 12 2zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  'square.dashed': 'M3 3h4v2H5v2H3V3zm6 0h6v2H9V3zm8 0h4v4h-2V5h-2V3zM3 9h2v6H3V9zm16 0h2v6h-2V9zM3 17h2v2h2v2H3v-4zm16 0h2v4h-4v-2h2v-2zM9 19h6v2H9v-2z',
  'person.crop.circle': 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 0 0-6.2 13A9 9 0 0 1 12 15a9 9 0 0 1 6.2 2A8 8 0 0 0 12 4zm0 2a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',
  seal: 'M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.6-1 2.9 1 2.9-2.5 1.6-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.6 1-2.9-1-2.9 2.5-1.6.9-2.9 3 .2L12 2z',
};

export const PaketIkon: React.FC<{ ad: string; boy: number; renk: string }> = ({ ad, boy, renk }) => {
  const d = YOLLAR[ad];
  return (
    <Svg width={boy} height={boy} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {d ? <Path d={d} fill={renk} /> : null}
    </Svg>
  );
};

// ── His (iOS `hapticFeedback(style:)`) ───────────────────────────────────

/**
 * Kabuğun `his()`i yalnız light/medium taşır; sandığın sonucu iOS'ta epic ve
 * relic için `.heavy`. Seçenekler kabuğunkiyle aynı (`his.ts`).
 */
const AYAR = { enableVibrateFallback: true, ignoreAndroidSystemSettings: false };
export const paketHissi = (tur: 'light' | 'medium' | 'heavy') => {
  try {
    ReactNativeHapticFeedback.trigger(
      tur === 'light' ? 'impactLight' : tur === 'medium' ? 'impactMedium' : 'impactHeavy',
      AYAR,
    );
  } catch {}
};

// ── Depo bağlamı (test kendi deposunu verir) ─────────────────────────────

const DepoBaglami = createContext<StoreApi<PaketServisi>>(paketDeposu);
export const PaketDeposuKapsami = DepoBaglami.Provider;

export const usePaketDeposu = (): StoreApi<PaketServisi> => useContext(DepoBaglami);
export const usePaketServisi = <T,>(secici: (s: PaketServisi) => T): T => useStore(usePaketDeposu(), secici);

export type { Tema };
