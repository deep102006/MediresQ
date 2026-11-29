
/**
 * MediResQ - Unified Design System
 * Inspired by the Hospital Web Dashboard
 */

import '@/global.css';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    // Main surfaces
    background: '#C6D9E7',
    backgroundElement: '#EFF5F9',
    backgroundSelected: '#DCEAF3',
    card: '#F1F6FA',

    // Typography
    text: '#142635',
    textSecondary: '#52677A',

    // Brand
    primary: '#087F91',
    accent: '#168FA1',

    // Status colours
    danger: '#F04455',
    warning: '#E99A18',
    success: '#168A5B',

    // Navigation and borders
    sidebar: '#10212E',
    border: '#C4D3DF',
  },

  dark: {
    // Main surfaces
    background: '#101D29',
    backgroundElement: '#172A39',
    backgroundSelected: '#20394A',
    card: '#1B3040',

    // Typography
    text: '#F3F7FA',
    textSecondary: '#A9BBC9',

    // Brand
    primary: '#35A9B8',
    accent: '#55B9C5',

    // Status colours
    danger: '#FF6371',
    warning: '#F0B34F',
    success: '#43B985',

    // Navigation and borders
    sidebar: '#0B1721',
    border: '#304758',
  },
} as const;

export type ThemeColor =
  keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset =
  Platform.select({ ios: 50, android: 80 }) ?? 0;

export const MaxContentWidth = 800;
