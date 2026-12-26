export const THEMES = [
  {
    id: 'lavender-press',
    label: 'Lavender Press',
    note: 'Violet masthead, lilac stock, vermilion signal',
    dark: false,
  },
  {
    id: 'newsprint',
    label: 'Newsprint',
    note: 'Warm uncoated stock, black masthead, cobalt & brick inks',
    dark: false,
  },
  {
    id: 'night-edition',
    label: 'Night Edition',
    note: 'Charcoal pages, amber masthead for after-hours reading',
    dark: true,
  },
  {
    id: 'gazette-mono',
    label: 'Gazette Mono',
    note: 'High-contrast black on white editorial monochrome',
    dark: false,
  },
  {
    id: 'swiss-poster',
    label: 'Swiss Poster',
    note: 'International Style red & black with cobalt counterpoint',
    dark: false,
  },
  {
    id: 'forest-ochre',
    label: 'Forest & Ochre',
    note: 'Field-guide greens, ochre & rust on oat paper',
    dark: false,
  },
  {
    id: 'riso-pastel',
    label: 'Riso Pastel',
    note: 'Two-drum risograph: fluoro pink & medium blue on cream',
    dark: false,
  },
] as const

export type ThemeRow = (typeof THEMES)[number]
