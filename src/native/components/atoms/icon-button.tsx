import {
  ButtonBase,
  type ButtonBaseProps,
} from '@memomori-app/shade/native/components/atoms/button'
import type { Icon as IconType } from '@memomori-app/shade/native/lib/icon'

const sizes = {
  default: { size: 'icon', iconSize: 16 },
  sm: { size: 'icon-sm', iconSize: 16 },
  toolbar: { size: 'icon', iconSize: 20 },
} as const

export function IconButton({
  label,
  variant = 'ghost',
  size = 'default',
  ...props
}: Omit<
  ButtonBaseProps,
  'aria-label' | 'children' | 'Icon' | 'iconSize' | 'size'
> & {
  label: string
  Icon: IconType
  size?: keyof typeof sizes
}) {
  return (
    <ButtonBase
      {...props}
      {...sizes[size]}
      aria-label={label}
      variant={variant}
    />
  )
}
