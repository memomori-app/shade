import { expect, test } from 'vitest'
import '../../../../.storybook/styles.css'

const context = document
  .createElement('canvas')
  .getContext('2d', { willReadFrequently: true })!

function luminance(color: string) {
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map(
    (channel) => {
      const value = channel / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    },
  )
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!
}

function contrast(scheme: string, text: string, background: string) {
  const probe = document.createElement('span')
  probe.style.colorScheme = scheme
  probe.style.color = `var(--theme-${text})`
  probe.style.backgroundColor = `var(--theme-${background})`
  document.body.append(probe)
  const style = getComputedStyle(probe)
  const [dark, light] = [
    luminance(style.color),
    luminance(style.backgroundColor),
  ].sort((a, b) => a - b)
  probe.remove()
  return (light! + 0.05) / (dark! + 0.05)
}

const pairs = [
  ['foreground', 'surface'],
  ['muted', 'surface'],
  ['muted', 'surface-hover'],
  ['faint', 'surface'],
  ['faint', 'surface-hover'],
  ['success', 'surface'],
  ['danger', 'surface'],
  ['danger', 'danger-surface'],
  ['muted', 'selected-surface'],
  ['success', 'selected-surface'],
  ['danger', 'selected-surface'],
  ['warning', 'surface'],
  ['warning', 'warning-surface'],
  ['on-primary', 'primary'],
  ['on-primary', 'primary-hover'],
  ['on-danger', 'danger-solid'],
  ['on-danger', 'danger-solid-hover'],
] as const

test.each(
  ['light', 'dark'].flatMap((scheme) =>
    pairs.map(([text, background]) => [scheme, text, background] as const),
  ),
)('in %s, %s text reads on %s', (scheme, text, background) => {
  expect(contrast(scheme, text, background)).toBeGreaterThanOrEqual(4.5)
})
