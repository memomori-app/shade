import type { ComponentProps } from 'react'

export function ScrollRegion(
  props: Omit<ComponentProps<'div'>, 'className' | 'style'>,
) {
  return <div {...props} className="min-h-0 flex-1 overflow-y-auto" />
}
