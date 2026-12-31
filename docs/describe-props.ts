import type { ComponentProps } from './props.ts'

export function describeProps(component: ComponentProps, described: string[]) {
  const inherited = component.inherited.filter(({ name }) =>
    described.includes(name),
  )
  const known = [...component.props, ...component.inherited]
  const unknown = described.find(
    (name) => !known.some((prop) => prop.name === name),
  )
  if (unknown) throw new Error(`There is no prop ${unknown}`)
  return [...component.props, ...inherited].sort(
    (a, b) =>
      Number(b.required) - Number(a.required) ||
      described.indexOf(a.name) - described.indexOf(b.name),
  )
}
