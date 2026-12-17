// Mettrio brand theme — turquoise / grey / black
// (Rebranded 2026-12-17 from the original red (#C00000) scheme per CD's request.
// ACCENT is a deep, confident teal chosen to stay readable as both small text
// and solid fills in both light and dark mode — see ACCENT_BRIGHT for the
// lighter variant used for text/icons on dark backgrounds.)
export const ACCENT = '#0F766E';
export const ACCENT_BRIGHT = '#2DD4BF';

export const lightColors = {
  background: '#F2F4F4',
  card: '#FFFFFF',
  text: '#1A1A1A',
  textMuted: '#595959',
  border: '#DCE3E2',
  accent: ACCENT,
  chipBg: '#E3F2F0',
  chipActiveBg: ACCENT,
  chipText: '#1A1A1A',
  chipActiveText: '#FFFFFF',
};

export const darkColors = {
  background: '#141414',
  card: '#1F1F1F',
  text: '#F2F2F2',
  textMuted: '#B3B3B3',
  border: '#2E2E2E',
  accent: ACCENT_BRIGHT,
  chipBg: '#16302E',
  chipActiveBg: ACCENT,
  chipText: '#F2F2F2',
  chipActiveText: '#FFFFFF',
};

export type ThemeColors = typeof lightColors;
