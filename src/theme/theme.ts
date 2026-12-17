// Mettrio brand theme — colors match the original deployed app
// (see /mnt theme_color in manifest.json: #C00000)
export const RED = '#C00000';
export const RED_DARK = '#8E0000';

export const lightColors = {
  background: '#F7F3F2',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#595959',
  border: '#E6DEDC',
  accent: RED,
  chipBg: '#F1E4E2',
  chipActiveBg: RED,
  chipText: '#1A1A1A',
  chipActiveText: '#FFFFFF',
};

export const darkColors = {
  background: '#141414',
  card: '#1F1F1F',
  text: '#F2F2F2',
  textMuted: '#B3B3B3',
  border: '#2E2E2E',
  accent: '#FF4D4D',
  chipBg: '#2A2020',
  chipActiveBg: RED,
  chipText: '#F2F2F2',
  chipActiveText: '#FFFFFF',
};

export type ThemeColors = typeof lightColors;
