export type ColorScheme = 'light' | 'dark'

export type Theme<Id extends string = string> = {
  id: Id
  label: string
  colorScheme: ColorScheme
  browserColor: string
}

export const lightTheme = {
  id: 'light',
  label: 'Light',
  colorScheme: 'light',
  browserColor: '#fcfcfc',
} as const satisfies Theme

export const darkTheme = {
  id: 'dark',
  label: 'Dark',
  colorScheme: 'dark',
  browserColor: '#1a1a1a',
} as const satisfies Theme

const themeChangeEvent = 'shade-theme-change'

export function systemColorScheme(): ColorScheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function getColorScheme(): ColorScheme {
  const chosen = document.documentElement.style.colorScheme
  return chosen === 'light' || chosen === 'dark' ? chosen : systemColorScheme()
}

export function subscribeTheme(listener: () => void): () => void {
  window.addEventListener(themeChangeEvent, listener)
  return () => window.removeEventListener(themeChangeEvent, listener)
}

export function createThemes<Id extends string>({
  themes,
  storageKey,
}: {
  themes: readonly Theme<Id>[]
  storageKey: string
}) {
  type Preference = 'system' | Id

  function isThemePreference(value: unknown): value is Preference {
    return value === 'system' || themes.some((theme) => theme.id === value)
  }

  function resolveTheme(preference: Preference): Theme<Id> {
    const system = systemColorScheme()
    return (
      themes.find((theme) =>
        preference === 'system'
          ? theme.colorScheme === system
          : theme.id === preference,
      ) ?? themes[0]!
    )
  }

  function readThemePreference(): Preference {
    try {
      const stored = localStorage.getItem(storageKey)
      return isThemePreference(stored) ? stored : 'system'
    } catch {
      return 'system'
    }
  }

  function getThemePreference(): Preference {
    const value = document.documentElement.dataset.themePreference
    return isThemePreference(value) ? value : readThemePreference()
  }

  function getTheme(): Theme<Id> {
    return (
      themes.find(
        (theme) => theme.id === document.documentElement.dataset.theme,
      ) ?? resolveTheme(getThemePreference())
    )
  }

  function applyTheme(preference: Preference) {
    const root = document.documentElement
    const theme = resolveTheme(preference)
    const changed =
      root.dataset.theme !== theme.id ||
      root.dataset.themePreference !== preference
    root.dataset.theme = theme.id
    root.dataset.themePreference = preference
    root.style.colorScheme = theme.colorScheme
    for (const meta of document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )) {
      meta.content = theme.browserColor
      meta.removeAttribute('media')
    }
    if (changed) window.dispatchEvent(new Event(themeChangeEvent))
  }

  function setThemePreference(preference: Preference) {
    try {
      localStorage.setItem(storageKey, preference)
    } catch {}
    applyTheme(preference)
  }

  function nextThemePreference(): Preference {
    const system = systemColorScheme()
    const onScreen = (theme: Theme<Id>) => Number(theme.colorScheme === system)
    const steps: Preference[] = [
      'system',
      ...[...themes]
        .sort((a, b) => onScreen(a) - onScreen(b))
        .map((theme) => theme.id),
    ]
    return steps[(steps.indexOf(getThemePreference()) + 1) % steps.length]!
  }

  function startTheme(): () => void {
    applyTheme(readThemePreference())
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (getThemePreference() === 'system') applyTheme('system')
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null)
        applyTheme(readThemePreference())
    }
    media.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      media.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }

  return {
    isThemePreference,
    readThemePreference,
    getThemePreference,
    getTheme,
    setThemePreference,
    nextThemePreference,
    startTheme,
  }
}
