/**
 * Type scale from the old page runtime (sizes in px: 30/36, 24/30, 20/26, 16/24, 14/20, 12/16).
 * The face is the phone's system font. Light and dark colors live in the game, not here.
 */
const text = (fontSize: number, lineHeight: number) => ({
  fontSize: `${fontSize}px`,
  lineHeight: `${lineHeight}px`,
});

export const theme = {
  font: {
    family:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    heading1: text(30, 36),
    heading2: text(24, 30),
    heading3: text(20, 26),
    body1: text(16, 24),
    subtext: text(14, 20),
    label: text(12, 16),
  },
  weight: {
    medium: 500,
    semibold: 600,
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
};
