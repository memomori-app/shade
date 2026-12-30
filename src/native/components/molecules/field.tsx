import { useMemo, type ReactNode } from 'react'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { FieldContext } from '@memomori-app/shade/native/state/contexts/field-context'

export function Field({
  label,
  labelHidden = false,
  action,
  hint,
  error,
  children,
}: {
  label: string
  labelHidden?: boolean
  action?: ReactNode
  hint?: string
  error?: string | null
  children: ReactNode
}) {
  const field = useMemo(
    () => ({ label, hint: error || hint, invalid: Boolean(error) }),
    [label, hint, error],
  )
  return (
    <FieldContext value={field}>
      <Stack gap={1.5}>
        {!labelHidden && (
          <Flex align="center" justify="between" gap={2}>
            <Text variant="label">{label}</Text>
            {action}
          </Flex>
        )}
        {children}
        {error ? (
          <Text variant="error" role="alert">
            {error}
          </Text>
        ) : (
          hint && <Text variant="description">{hint}</Text>
        )}
      </Stack>
    </FieldContext>
  )
}
