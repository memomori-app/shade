import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import '../../.storybook/styles.css'

function blue500() {
  const probe = document.createElement('span')
  probe.style.color = 'var(--color-blue-500)'
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

function settledOutline(element: HTMLElement) {
  for (const animation of element.getAnimations()) animation.finish()
  const style = getComputedStyle(element)
  return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`
}

describe('focus ring', () => {
  test('buttons, switches and plain links draw the same blue ring', () => {
    render(
      <>
        <Button>Save</Button>
        <Switch checked={false} aria-label="Wrap" onCheckedChange={() => {}} />
        <a href="#top">Top</a>
        <input aria-label="Name" />
      </>,
    )
    const ring = `solid 2px ${blue500()}`

    for (const control of [
      screen.getByText('Save'),
      screen.getByRole('switch'),
      screen.getByText('Top'),
      screen.getByRole('textbox'),
    ]) {
      control.focus()
      expect(settledOutline(control)).toBe(ring)
    }
  })
})
