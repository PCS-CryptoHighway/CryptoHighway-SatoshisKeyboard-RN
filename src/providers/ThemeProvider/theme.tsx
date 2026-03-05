import { COLORS } from '../../theme/colors';

export type ThemeMode = 'light' | 'dark';

export type Theme = {
  mode: ThemeMode;
  colors: {
    primary: string;
    primaryActive: string;
    primaryDark: string;
    onPrimary: string;
    secondary: string;
    success: string;
    text: {
      muted: string;
      muted2: string;
      muted3: string;
      muted4: string;
    };
    //onSecondary: string;
    background: string;
    background2: string;
    onBackground: string;
    surface: string;
    onSurface: string;
    surfaceVariant: string;
    surfaceVariant2: string;
    onSurfaceVariant: string;
    error: string;
    errorOpacity: string;
    tradeBuy: string;
    tradeSell: string;
    // Trading colors
    trade: {
      buy: string;
      buyDim: string;
      sell: string;
      sellDim: string;
    };
    activityCardStart: string;
  };
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    primary: COLORS.cyan,
    primaryDark: COLORS.primaryDark,
    primaryActive: COLORS.primaryActive,
    onPrimary: COLORS.surfaceDark,
    surface: COLORS.surfaceDark,
    onSurface: COLORS.white,
    surfaceVariant: COLORS.surfaceDark4,
    surfaceVariant2: COLORS.surfaceDark2,
    onSurfaceVariant: COLORS.white,
    secondary: COLORS.secondary,
    success: COLORS.success,
    background: COLORS.black2,
    background2: COLORS.black2,
    onBackground: COLORS.white2,
    error: COLORS.error,
    errorOpacity: COLORS.errorOpacity,
    tradeBuy: COLORS.tradeBuy,
    tradeSell: COLORS.tradeSell,
    text: {
      muted: COLORS.textMutedDark,
      muted2: COLORS.textMutedDark2,
      muted3: COLORS.textMutedDark3,
      muted4: COLORS.textMutedDark4,
    },
    trade: {
      buy: COLORS.tradeBuy,
      buyDim: COLORS.tradeBuyDim,
      sell: COLORS.tradeSell,
      sellDim: COLORS.tradeSellDim,
    },
    activityCardStart: COLORS.activityCardStart,
  },
};

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    ...darkTheme.colors,
  },
};
