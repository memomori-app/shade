import { afterEach, describe, expect, test } from 'vitest'
import { isEditingTarget } from '@memomori-app/shade/core/utils/is-editing-target'

function el(html: string): HTMLElement {
  const holder = document.createElement('div')
  holder.innerHTML = html
  document.body.append(holder)
  return holder.firstElementChild as HTMLElement
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isEditingTarget', () => {
  test.each([
    ['<input />'],
    ['<textarea></textarea>'],
    ['<select></select>'],
    ['<div contenteditable="true"></div>'],
    ['<div contenteditable=""></div>'],
    ['<div contenteditable="plaintext-only"></div>'],
  ])('%s owns the key', (html) => {
    expect(isEditingTarget({ target: el(html) })).toBe(true)
  })

  test('a descendant of an editing surface owns the key too', () => {
    const editor = el('<div class="cm-editor"><span>line</span></div>')
    expect(isEditingTarget({ target: editor.firstElementChild })).toBe(true)
  })

  test('an ordinary element does not', () => {
    expect(isEditingTarget({ target: el('<button>go</button>') })).toBe(false)
    expect(isEditingTarget({ target: document })).toBe(false)
    expect(isEditingTarget({ target: null })).toBe(false)
  })
})
