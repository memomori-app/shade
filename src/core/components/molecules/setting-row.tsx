import { useId, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export function SettingRow({
  label,
  disabled = false,
  indent = false,
  children,
}: {
  label: string
  disabled?: boolean
  indent?: boolean
  children: (ids: { id: string; labelId: string }) => ReactNode
}) {
  const id = useId()
  const labelId = `${id}-label`

  return (
    <Flex align="center" justify="between" gap={4}>
      <label
        id={labelId}
        htmlFor={id}
        className={clsx(
          indent ? 'ml-4 font-normal' : 'font-medium',
          disabled ? 'opacity-50' : '[&:has(+[role=switch])]:cursor-pointer',
        )}
      >
        {label}
      </label>
      {children({ id, labelId })}
    </Flex>
  )
}
