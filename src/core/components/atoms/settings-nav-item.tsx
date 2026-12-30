import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

export function SettingsNavItem({
  active,
  render = <button type="button" />,
  ...props
}: Omit<useRender.ComponentProps<'button'>, 'className' | 'style'> & {
  active: boolean
}) {
  return useRender({
    render,
    props: mergeProps<'button'>(
      {
        'aria-current': active ? 'page' : undefined,
        className:
          'flex h-10 w-full cursor-pointer items-center justify-start gap-3 rounded border-0 bg-transparent px-2 text-left text-sm text-foreground no-underline hover:bg-surface-hover aria-[current]:bg-selected-surface max-lg:h-13 max-lg:gap-3.5 max-lg:text-base max-lg:active:bg-surface-hover [&_svg]:size-4.5 [&_svg]:shrink-0 [&_svg]:text-muted max-lg:[&_svg]:size-5',
      },
      props,
    ),
  })
}
