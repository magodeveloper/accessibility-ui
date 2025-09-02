import { DefaultSettings } from '@/constants/defaultSettings';

const getTypography = (baseFontSize: number = DefaultSettings.font_size) => ({
  fontFamily: ['"Roboto"', 'Arial', 'sans-serif'].join(','),
  fontSize: baseFontSize,

  h1: { fontSize: baseFontSize * 2.5, fontWeight: 700 },
  h2: { fontSize: baseFontSize * 2.0, fontWeight: 700 },
  h3: { fontSize: baseFontSize * 1.75, fontWeight: 600 },
  h4: { fontSize: baseFontSize * 1.5, fontWeight: 600 },
  h5: { fontSize: baseFontSize * 1.25, fontWeight: 500 },
  h6: { fontSize: baseFontSize * 1.1, fontWeight: 500 },

  subtitle1: { fontSize: baseFontSize, fontWeight: 500 },
  subtitle2: { fontSize: baseFontSize * 0.9 },

  body1: { fontSize: baseFontSize },
  body2: { fontSize: baseFontSize * 0.9 },

  button: {
    fontSize: baseFontSize,
    fontWeight: 500,
    textTransform: 'none' as const,
  },

  caption: {
    fontSize: baseFontSize * 0.8,
    color: '#888888',
  },
});

export default getTypography;
