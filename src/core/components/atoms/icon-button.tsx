import type { ComponentProps } from 'react'
import { ButtonBase } from '@memomori-app/shade/core/components/atoms/button'

const sizes = {
  default: 'icon',
  md: 'icon-md',
  sm: 'icon-sm',
  toolbar: 'icon-toolbar',
} as const

export function IconButton({
  label,
  variant = 'ghost',
  size = 'default',
  children,
  ...props
}: Omit<
  ComponentProps<typeof ButtonBase>,
  'aria-label' | 'collapse' | 'icon' | 'size'
> & {
  label: string
  size?: keyof typeof sizes
}) {
  return (
    <ButtonBase
      {...props}
      aria-label={label}
      variant={variant}
      size={sizes[size]}
      icon={children}
    />
  )
}
