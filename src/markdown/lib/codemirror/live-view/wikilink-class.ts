import { Facet } from '@codemirror/state'

export type WikilinkClass = (target: string) => string | null

export const wikilinkClass = Facet.define<WikilinkClass, WikilinkClass>({
  combine: ([first]) => first ?? (() => null),
})

export const plainReferences = Facet.define<boolean, boolean>({
  combine: (values) => values.some(Boolean),
})
