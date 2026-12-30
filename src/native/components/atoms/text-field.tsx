import { use, useState, type ReactNode, type Ref } from 'react'
import {
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { FieldContext } from '@memomori-app/shade/native/state/contexts/field-context'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function TextField({
  suffix,
  disabled = false,
  onFocus,
  onBlur,
  ...props
}: Omit<TextInputProps, 'style' | 'editable' | 'placeholderTextColor'> & {
  ref?: Ref<TextInputInstance>
  suffix?: ReactNode
  disabled?: boolean
}) {
  const { colors, colorScheme, fonts } = useTheme()
  const { label, hint, invalid } = use(FieldContext)
  const [focused, setFocused] = useState(false)

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        height: 44,
        borderWidth: 1,
        borderRadius: 4,
        borderColor: invalid
          ? colors.danger
          : focused
            ? colors.focus
            : colors.line,
        backgroundColor: colors.surface,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <TextInput
        aria-label={label}
        accessibilityHint={hint}
        keyboardAppearance={colorScheme}
        {...props}
        editable={!disabled}
        placeholderTextColor={colors.faint}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        style={[
          fonts.regular,
          {
            flex: 1,
            height: '100%',
            minWidth: 0,
            outlineWidth: 0,
            paddingHorizontal: 12,
            paddingVertical: 0,
            fontSize: 16,
            color: colors.foreground,
          },
        ]}
      />
      {suffix && (
        <View style={{ paddingRight: 12 }}>
          {typeof suffix === 'string' ? (
            <Text variant="description">{suffix}</Text>
          ) : (
            suffix
          )}
        </View>
      )}
    </View>
  )
}
