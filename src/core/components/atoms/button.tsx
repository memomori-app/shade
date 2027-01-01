import type { ComponentProps, MouseEventHandler, ReactNode } from 'react'
import { clsx } from 'clsx'
import { newTabProps } from '@memomori-app/shade/core/utils/new-tab'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

const variantStyles = {
  default: 'border-0 bg-primary text-on-primary hover:bg-primary-hover',
  destructive:
    'border-0 bg-danger-solid text-on-danger hover:bg-danger-solid-hover',
  outline:
    'border border-line-strong bg-surface-raised shadow-raised hover:bg-surface-hover data-[active]:bg-tint/[0.08]',
  ghost:
    'border-0 bg-transparent hover:bg-tint/[0.08] data-[active]:bg-tint/[0.08]',
}

const tapArea =
  'relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5'

const iconStyles = {
  icon: 'relative size-9 pointer-coarse:after:absolute pointer-coarse:after:-inset-1',
  'icon-md': `h-8 px-3 ${tapArea}`,
  'icon-sm':
    'relative p-1.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5',
  'icon-toolbar':
    'relative p-1.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 max-lg:[&_svg]:size-5!',
}

const sizeStyles = {
  default: 'h-9 px-4 py-2',
  sm: `h-8 px-3 gap-1.5 ${tapArea}`,
  ...iconStyles,
}

const edgeStyles = {
  default: { start: '-ml-4', end: '-mr-4' },
  sm: { start: '-ml-3', end: '-mr-3' },
  icon: { start: '-ml-2', end: '-mr-2' },
  'icon-md': { start: '-ml-3', end: '-mr-3' },
  'icon-sm': { start: '-ml-1.5', end: '-mr-1.5' },
  'icon-toolbar': { start: '-ml-1.5', end: '-mr-1.5' },
}

const baseStyles =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all duration-150 shrink-0 cursor-pointer disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none aria-busy:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4'

const collapseStyles =
  'relative max-lg:size-9 max-lg:px-0 max-lg:[&_svg]:size-5! max-lg:pointer-coarse:after:absolute max-lg:pointer-coarse:after:-inset-1'

type ButtonStyle = {
  variant?: keyof typeof variantStyles
  size?: keyof typeof sizeStyles
  tone?: 'danger' | 'muted'
  edge?: 'start' | 'end'
  pill?: boolean
  collapse?: boolean
}

type ButtonBaseProps = Omit<
  ComponentProps<'button'>,
  'className' | 'style' | 'onClick'
> &
  Pick<ComponentProps<'a'>, 'href' | 'download'> &
  ButtonStyle & {
    onClick?: MouseEventHandler<HTMLElement>
    newTab?: boolean
    active?: boolean
    pending?: boolean
    icon?: ReactNode
  }

export function ButtonBase({
  variant = 'default',
  size = 'default',
  tone,
  edge,
  pill = false,
  collapse = false,
  href,
  download,
  newTab = false,
  type = 'button',
  active = false,
  pending = false,
  icon,
  disabled,
  onClick,
  children,
  ...props
}: ButtonBaseProps) {
  const className = clsx(
    baseStyles,
    pill ? 'rounded-full' : 'rounded',
    variantStyles[variant],
    sizeStyles[size],
    edge && edgeStyles[size][edge],
    collapse && collapseStyles,
    tone === 'danger' && 'text-danger',
    tone === 'muted' && 'text-muted hover:text-foreground',
  )
  const content = (
    <>
      {pending ? <Spinner size={14} /> : icon}
      {collapse ? <span className="max-lg:sr-only">{children}</span> : children}
    </>
  )

  const off = disabled || pending

  if (href !== undefined)
    return (
      <a
        role={off ? 'link' : undefined}
        data-slot="button"
        data-active={active || undefined}
        href={off ? undefined : href}
        tabIndex={pending ? 0 : undefined}
        download={download}
        aria-busy={pending || undefined}
        aria-disabled={off || undefined}
        onClick={off ? undefined : onClick}
        {...(newTab && newTabProps)}
        {...(props as ComponentProps<'a'>)}
        className={clsx(className, off && 'pointer-events-none opacity-50')}
      >
        {content}
      </a>
    )
  return (
    <button
      type={type}
      data-slot="button"
      data-active={active || undefined}
      disabled={disabled && !pending}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      onClick={pending ? (event) => event.preventDefault() : onClick}
      {...props}
      className={className}
    >
      {content}
    </button>
  )
}

export function Button(
  props: Omit<ButtonBaseProps, 'size'> & {
    size?: Exclude<keyof typeof sizeStyles, keyof typeof iconStyles>
  },
) {
  return <ButtonBase {...props} />
}
