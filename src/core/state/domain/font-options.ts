export const fontOptions = [
  {
    value: 'jetbrains-mono',
    label: 'JetBrains Mono',
    fontFamily: "'JetBrains Mono Variable', monospace",
  },
  {
    value: 'geist-mono',
    label: 'Geist Mono',
    fontFamily: "'Geist Mono Variable', monospace",
  },
  {
    value: 'roboto-mono',
    label: 'Roboto Mono',
    fontFamily: "'Roboto Mono Variable', monospace",
  },
  {
    value: 'fira-code',
    label: 'Fira Code',
    fontFamily: "'Fira Code Variable', monospace",
  },
  {
    value: 'space-mono',
    label: 'Space Mono',
    fontFamily: "'Space Mono', monospace",
  },
  {
    value: 'ibm-plex-mono',
    label: 'IBM Plex Mono',
    fontFamily: "'IBM Plex Mono', monospace",
  },
  {
    value: 'source-code-pro',
    label: 'Source Code Pro',
    fontFamily: "'Source Code Pro Variable', monospace",
  },
  {
    value: 'noto-sans-mono',
    label: 'Noto Sans Mono',
    fontFamily: "'Noto Sans Mono Variable', 'Noto Sans Mono', monospace",
  },
  {
    value: 'cascadia-code',
    label: 'Cascadia Code',
    fontFamily: "'Cascadia Code Variable', monospace",
  },
  {
    value: 'atkinson-hyperlegible-mono',
    label: 'Atkinson Hyperlegible Mono',
    fontFamily: "'Atkinson Hyperlegible Mono Variable', monospace",
  },
  {
    value: 'openmono',
    label: 'OpenMono',
    fontFamily: "'OpenMono', monospace",
  },
] as const
export type UiFont = (typeof fontOptions)[number]['value']

export function isUiFont(value: unknown): value is UiFont {
  return fontOptions.some((font) => font.value === value)
}
