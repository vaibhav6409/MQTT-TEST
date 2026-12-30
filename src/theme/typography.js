const typography = Object.freeze({
  // Use Android's bundled sans-serif family. Weight variants come from the
  // system typeface, so the app does not need custom font assets.
  fontFamily: Object.freeze({
    regular: 'sans-serif',
    medium: 'sans-serif-medium',
    semiBold: 'sans-serif',
    bold: 'sans-serif',
    heavy: 'sans-serif',
    mono: 'monospace',
  }),
  fontWeight: Object.freeze({regular: '400', medium: '500', semiBold: '600', bold: '700', heavy: '800'}),
  fontSize: Object.freeze({xs: 11, sm: 13, md: 15, lg: 17, xl: 19, title: 24, display: 30}),
  lineHeight: Object.freeze({xs: 15, sm: 18, md: 22, lg: 24, xl: 27, title: 31, display: 38}),
});

export default typography;
