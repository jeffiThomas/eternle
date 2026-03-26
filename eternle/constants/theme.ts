/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#F9F6F1',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#111315',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export type AppPalette = {
  text: string;
  background: string;
  surface: string;
  card: string;
  primary: string;
  primaryText: string;
  secondary: string;
  secondaryText: string;
  mutedText: string;
  border: string;
  danger: string;
  success: string;
};

export const AppColors: Record<'light' | 'dark', AppPalette> = {
  light: {
    text: '#1F1A16',
    background: '#F9F6F1',
    surface: '#F4EEE4',
    card: '#FFFFFF',
    primary: '#A56A2B',
    primaryText: '#FFFFFF',
    secondary: '#E8D8BF',
    secondaryText: '#3B2A1A',
    mutedText: '#766555',
    border: '#E6DCCF',
    danger: '#B00020',
    success: '#2E7D32',
  },
  dark: {
    text: '#F4EDE3',
    background: '#111315',
    surface: '#1A1E21',
    card: '#1E2428',
    primary: '#D19A5B',
    primaryText: '#1A1008',
    secondary: '#31424B',
    secondaryText: '#E2EAF0',
    mutedText: '#A9B3BC',
    border: '#2B3339',
    danger: '#EF9A9A',
    success: '#A5D6A7',
  },
};

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
};

export const Spacing = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
