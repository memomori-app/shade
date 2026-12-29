import { expect, test } from 'vitest'
import '../../../.storybook/styles.css'
import { alpha, themeColors } from '@memomori-app/shade/native/lib/colors'

const context = Object.assign(document.createElement('canvas'), {
  width: 1,
  height: 1,
}).getContext('2d', { willReadFrequently: true })!

function hex(color: string) {
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return `#${[red!, green!, blue!]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`
}

for (const scheme of ['light', 'dark'] as const)
  test(`the ${scheme} colors match the ones in the theme's CSS`, () => {
    const probe = document.body.appendChild(document.createElement('div'))
    probe.style.colorScheme = scheme
    const fromCss = Object.keys(themeColors[scheme]).map((name) => {
      const variable = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
      probe.style.color = `var(--theme-${variable})`
      return [name, hex(getComputedStyle(probe).color)]
    })
    probe.remove()

    expect(themeColors[scheme]).toEqual(Object.fromEntries(fromCss))
  })

test('alpha adds the opacity to a hex color', () => {
  expect(alpha('#000000', 0.5)).toBe('#00000080')
  expect(alpha('#ffffff', 0.01)).toBe('#ffffff03')
})
