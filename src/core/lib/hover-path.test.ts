import { expect, test } from 'vitest'
import { isOnPathTo } from '@memomori-app/shade/core/lib/hover-path'

const card = { left: 200, top: 100, right: 600, bottom: 400 }
const from = { x: 100, y: 90 }

test('a point between where the pointer left and any part of the card is on the path', () => {
  expect(isOnPathTo(card, from, { x: 150, y: 95 })).toBe(true)
  expect(isOnPathTo(card, from, { x: 150, y: 230 })).toBe(true)
  expect(isOnPathTo(card, from, { x: 400, y: 250 })).toBe(true)
})

test('a point away from the card is off the path', () => {
  expect(isOnPathTo(card, from, { x: 60, y: 90 })).toBe(false)
  expect(isOnPathTo(card, from, { x: 150, y: 30 })).toBe(false)
  expect(isOnPathTo(card, from, { x: 110, y: 380 })).toBe(false)
})

test('a small wobble at the start stays on the path', () => {
  expect(isOnPathTo(card, from, { x: 97, y: 88 })).toBe(true)
})
