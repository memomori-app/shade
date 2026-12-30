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
          'flex h-10 w-full cursor-pointer items-center justify-start gap-3 rounded-lg border-0 bg-transparent px-4 text-sm font-medium text-muted transition-colors hover:bg-surface-hover hover:text-foreground aria-[current]:bg-surface-hover aria-[current]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0',
      },
      props,
    ),
  })
}
