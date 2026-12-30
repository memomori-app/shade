import { TextInput, View, type TextInputProps } from 'react-native'
import Search from 'lucide-react-native/icons/search'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function SearchInput({
  value,
  onChange,
  label,
  loading = false,
  ...props
}: Omit<
  TextInputProps,
  'value' | 'onChange' | 'onChangeText' | 'style' | 'placeholderTextColor'
> & {
  value: string
  onChange: (value: string) => void
  label: string
  loading?: boolean
}) {
  const { colors, colorScheme, fonts } = useTheme()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        height: 56,
        paddingHorizontal: 16,
      }}
    >
      <View style={{ width: 20, alignItems: 'center' }}>
        {loading ? (
          <Spinner color="faint" />
        ) : (
          <Search size={16} color={colors.faint} />
        )}
      </View>
      <TextInput
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        inputMode="search"
        returnKeyType="search"
        clearButtonMode="while-editing"
        keyboardAppearance={colorScheme}
        {...props}
        aria-label={label}
        value={value}
        onChangeText={onChange}
        placeholderTextColor={colors.faint}
        style={[
          fonts.regular,
          {
            flex: 1,
            height: '100%',
            minWidth: 0,
            outlineWidth: 0,
            fontSize: 16,
            color: colors.foreground,
          },
        ]}
      />
    </View>
  )
}
