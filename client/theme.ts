export type ReadingTheme = 'olive' | 'pine'

// Keep the existing theme keys for saved reports and self-hosted clients.
const journal = {
  light: {
    background: '#FAF9F6',
    surface: '#FFFFFF',
    foreground: '#1B2334',
    primary: '#274780',
    accent: '#A34029',
    border: '#D6D9DF',
    muted: '#E7EDF8',
    secondary: '#546076',
    controlBorder: '#788395',
    monthBar: '#597AB1',
    chartText: '#546076',
    chartLine: '#D6D9DF',
    tooltip: '#FAF9F6',
    empty: '#E7EDF8',
    onSeries: '#FFFFFF',
    series: ['#274780', '#A34029', '#24736D', '#785687'],
    heatmap: ['#C7D7F0', '#8FAEDD', '#547ABB', '#274780'],
  },
  dark: {
    background: '#131923',
    surface: '#1E2737',
    foreground: '#EAF0FC',
    primary: '#AECAFF',
    accent: '#FFA38A',
    border: '#38455B',
    muted: '#263752',
    secondary: '#B4C1D6',
    controlBorder: '#8998B2',
    monthBar: '#89ABE1',
    chartText: '#B4C1D6',
    chartLine: '#38455B',
    tooltip: '#263752',
    empty: '#263752',
    onSeries: '#131923',
    series: ['#AECAFF', '#FFA38A', '#7DD5C6', '#C4AEC4'],
    heatmap: ['#324664', '#506E9C', '#7C9FD3', '#AECAFF'],
  },
}

export const readingColors = { olive: journal, pine: journal }
