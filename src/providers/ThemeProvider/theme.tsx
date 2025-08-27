import { COLORS } from '../../theme/colors';

export type ThemeMode = 'light' | 'dark';

export type Theme = {
  mode: ThemeMode;
  colors: {
    primary: string;
    //onPrimary: string;
    secondary: string;
    //onSecondary: string;
    background: string;
    onBackground: string;
    //surface: string;
    //onSurface: string;
    //surfaceVariant: string;
    //onSurfaceVariant: string;
    error: string;
  };
};

export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    background: COLORS.black,
    onBackground: COLORS.white2,
    error: COLORS.error,
  },
};

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: COLORS.primary,
    secondary: COLORS.secondary,
    background: COLORS.black,
    onBackground: COLORS.white2,
    error: COLORS.error,
  },
};
