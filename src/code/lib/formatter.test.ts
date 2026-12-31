import { expect, test } from 'vitest'
import {
  formatterFor,
  formatWith,
} from '@memomori-app/shade/code/lib/formatter'

const format = (source: string) =>
  formatWith(source, formatterFor({ kind: 'markdown', fileName: 'a.md' })!)

const LAYOUT = `::: grid {columns=3}
::: column
* a
* b
:::
::: column
| a | b |
|--|--|
| 1 | 2 |
:::
::: column
> quote
:::
:::
`

test('formatting keeps the lines of a layout apart from its content', async () => {
  const formatted = await format(LAYOUT)
  expect(formatted).toBe(`::: grid {columns=3}
::: column

- a
- b

:::
::: column

| a   | b   |
| --- | --- |
| 1   | 2   |

:::
::: column

> quote

:::
:::
`)
  expect(await format(formatted)).toBe(formatted)
})

test('formatting keeps layouts in a list, a quote and a Markdown sample', async () => {
  const source = `> :::spoiler Who?
> - me
> :::

- ::: stack
  x
  :::

\`\`\`md
::: grid
- x
:::
\`\`\`
`
  const formatted = await format(source)
  expect(formatted).toContain('> :::spoiler Who?\n>\n> - me\n>\n> :::')
  expect(formatted).toContain('- ::: stack\n  x\n  :::')
  expect(formatted).toContain('::: grid\n\n- x\n\n:::\n```')
})

test('formatting leaves colons in code alone', async () => {
  const source = '```text\n::: grid\n*  x\n:::\n```\n'
  expect(await format(source)).toBe(source)
})
