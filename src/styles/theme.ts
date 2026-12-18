import { createTheme } from '@mui/material/styles'
import { ptBR } from '@mui/material/locale'
import { Colors, White } from './colors'

/** The brand green, from the original palette. */
export const BRAND = Colors.Green.MainGreen.MainGreen100
/** The same hue, dark enough for text on white and for white text on it (WCAG AA). */
const BRAND_STRONG = '#00803A'
const BRAND_TEXT = '#006E31'
const INK = '#1B2620'
const LINE = '#DDE4DF'

export const theme = createTheme(
  {
    palette: {
      primary: { main: BRAND, dark: BRAND_TEXT, light: Colors.Green.MainGreen.MainGreen50, contrastText: White },
      background: { default: '#F5F8F6', paper: White },
      text: { primary: INK, secondary: '#56635B' },
      divider: LINE,
      warning: { main: '#B45309', light: '#FEF3E2' },
      error: { main: '#B3261E', light: '#FCEDEC' },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: '"Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      h1: { fontSize: '1.625rem', fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1.25 },
      h2: { fontSize: '1.125rem', fontWeight: 650, lineHeight: 1.35 },
      h3: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@page': { size: 'A4', margin: '12mm' },
          '@media print': {
            body: { backgroundColor: '#fff' },
            a: { color: `${INK} !important`, textDecoration: 'none' },
            tr: { breakInside: 'avoid' },
            thead: { display: 'table-header-group' },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            variants: [
              { props: { variant: 'contained', color: 'primary' }, style: { backgroundColor: BRAND_STRONG, '&:hover': { backgroundColor: BRAND_TEXT } } },
              { props: { variant: 'text', color: 'primary' }, style: { color: BRAND_TEXT } },
              { props: { variant: 'outlined', color: 'primary' }, style: { color: BRAND_TEXT, borderColor: '#9CCBB0' } },
            ],
          },
        },
      },
      MuiPaper: { styleOverrides: { outlined: { borderColor: LINE } } },
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiTab: { styleOverrides: { root: { '&.Mui-selected': { color: BRAND_TEXT } } } },
      MuiLink: { defaultProps: { underline: 'hover' }, styleOverrides: { root: { color: BRAND_TEXT, fontWeight: 600 } } },
      MuiTableCell: {
        styleOverrides: {
          head: { fontWeight: 600, fontSize: '0.8125rem', color: '#56635B', backgroundColor: '#FAFCFB', whiteSpace: 'nowrap' },
          root: { borderColor: '#EBF0EC', '@media print': { padding: '4px 6px', fontSize: '9.5pt' } },
        },
      },
    },
  },
  ptBR,
)
