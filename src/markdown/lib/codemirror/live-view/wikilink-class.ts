import { Facet } from '@codemirror/state'

export type WikilinkClass = (target: string) => string | null

export const wikilinkClass = Facet.define<WikilinkClass, WikilinkClass>({
  combine: ([first]) => first ?? (() => null),
})
