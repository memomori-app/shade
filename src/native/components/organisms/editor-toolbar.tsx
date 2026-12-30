import { Fragment, type RefObject } from 'react'
import { ScrollView, View } from 'react-native'
import type { EditorTool } from '@memomori-app/shade/native/lib/editor-tools'
import { Divider } from '@memomori-app/shade/native/components/atoms/divider'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import type { MarkdownEditorHandle } from '@memomori-app/shade/native/components/organisms/markdown-editor'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function EditorToolbar({
  editorRef,
  label,
  groups,
}: {
  editorRef: RefObject<MarkdownEditorHandle | null>
  label: string
  groups: readonly (readonly EditorTool[])[]
}) {
  const { colors } = useTheme()
  return (
    <View
      role="toolbar"
      aria-label={label}
      style={{
        borderTopWidth: 1,
        borderColor: colors.line,
        backgroundColor: colors.surface,
      }}
    >
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="always"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          alignItems: 'center',
          gap: 4,
          height: 44,
          paddingHorizontal: 8,
        }}
      >
        {groups.map((tools, index) => (
          <Fragment key={index}>
            {index > 0 && <Divider orientation="vertical" />}
            {tools.map((tool) => (
              <IconButton
                key={tool.label}
                label={tool.label}
                Icon={tool.Icon}
                size="toolbar"
                onPress={() => {
                  if (editorRef.current) tool.run(editorRef.current)
                }}
              />
            ))}
          </Fragment>
        ))}
      </ScrollView>
    </View>
  )
}
