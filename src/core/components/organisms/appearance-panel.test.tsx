import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { AppearancePanel } from '@memomori-app/shade/core/components/organisms/appearance-panel'
import { darkTheme, lightTheme } from '@memomori-app/shade/core/lib/theme'
import { chooseOption } from '@memomori-app/shade/core/test-fixtures/select'

const props = {
  themes: [lightTheme, darkTheme],
  theme: 'system' as const,
  onThemeChange: () => {},
  font: 'openmono' as const,
  onFontChange: () => {},
}

test('offers System and the themes it is given and reports the chosen theme', async () => {
  const onThemeChange = vi.fn()
  const { rerender } = render(
    <AppearancePanel {...props} onThemeChange={onThemeChange} />,
  )
  const select = screen.getByRole('combobox', { name: 'Theme' })
  expect(select.textContent).toBe('System')

  await chooseOption(select, 'Dark')
  expect(onThemeChange).toHaveBeenCalledWith('dark')
  expect(
    screen.getAllByRole('option').map((option) => option.textContent),
  ).toEqual(['System', 'Light', 'Dark'])

  rerender(
    <AppearancePanel {...props} theme="dark" onThemeChange={onThemeChange} />,
  )
  expect(select.textContent).toBe('Dark')
  await chooseOption(select, 'System')
  expect(onThemeChange).toHaveBeenLastCalledWith('system')
})

test('the font dropdown offers eleven fonts, each written in its own face', async () => {
  const onFontChange = vi.fn()
  render(<AppearancePanel {...props} onFontChange={onFontChange} />)
  const select = screen.getByRole('combobox', { name: 'Font' })
  expect(select.textContent).toBe('OpenMono')

  await chooseOption(select, 'Roboto Mono')

  expect(onFontChange).toHaveBeenCalledWith('roboto-mono')
  const options = screen.getAllByRole('option')
  expect(options.map((option) => option.textContent)).toEqual([
    'JetBrains Mono',
    'Geist Mono',
    'Roboto Mono',
    'Fira Code',
    'Space Mono',
    'IBM Plex Mono',
    'Source Code Pro',
    'Noto Sans Mono',
    'Cascadia Code',
    'Atkinson Hyperlegible Mono',
    'OpenMono',
  ])
  expect(options.at(-1)!.style.fontFamily).toContain('OpenMono')
})
