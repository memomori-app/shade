import { useState } from 'react'
import { Pressable } from 'react-native'
import Check from 'lucide-react-native/icons/check'
import ChevronsUpDown from 'lucide-react-native/icons/chevrons-up-down'
import type { SelectOption } from '@memomori-app/shade/native/lib/select-option'
import {
  Sheet,
  SheetItem,
} from '@memomori-app/shade/native/components/atoms/sheet'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function Select<T extends string>({
  label,
  value,
  options,
  onValueChange,
  disabled = false,
  placeholder = '',
}: {
  label: string
  value: T | null
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
  disabled?: boolean
  placeholder?: string
}) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  const text = selected?.label ?? placeholder

  return (
    <>
      <Pressable
        role="button"
        aria-label={`${label}, ${text}`}
        aria-expanded={open}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          height: 44,
          minWidth: 160,
          paddingLeft: 12,
          paddingRight: 8,
          borderWidth: 1,
          borderRadius: 4,
          borderColor: pressed || open ? colors.lineHover : colors.line,
          backgroundColor: colors.surface,
          opacity: disabled ? 0.5 : 1,
        })}
      >
        <Text color={selected ? 'foreground' : 'muted'} truncate>
          {text}
        </Text>
        <ChevronsUpDown size={14} color={colors.muted} />
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        {options.map((option) => (
          <SheetItem
            key={option.value}
            label={option.label}
            selected={option.value === value}
            trailing={
              option.value === value && (
                <Check size={20} color={colors.foreground} />
              )
            }
            onPress={() => {
              setOpen(false)
              onValueChange(option.value)
            }}
          />
        ))}
      </Sheet>
    </>
  )
}
