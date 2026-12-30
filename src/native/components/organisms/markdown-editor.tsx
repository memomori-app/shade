import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { View } from 'react-native'
import { WebView } from 'react-native-webview'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { editorHtml } from '@memomori-app/shade/editor-page/html'
import type {
  EditorCommand,
  FromPage,
  TableAxis,
  TableCommand,
  ToPage,
} from '@memomori-app/shade/editor-page/protocol'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export type MarkdownEditorHandle = {
  run: (command: EditorCommand | TableCommand) => void
  insert: (text: string) => void
  focus: () => void
  blur: () => void
}

const SOURCE = { html: editorHtml }

export function MarkdownEditor({
  ref,
  fileId,
  doc,
  label,
  live = true,
  readOnly = false,
  onChange,
  onOpenLink,
  onOpenProperty,
  onOpenTableMenu,
  onFocusChange,
  resolveImage,
}: {
  ref?: Ref<MarkdownEditorHandle>
  fileId: string
  doc: string
  label: string
  live?: boolean
  readOnly?: boolean
  onChange?: (doc: string, fileId: string) => void
  onOpenLink?: (link: { source: string; href: string | null }) => void
  onOpenProperty?: (path: string, value: string) => void
  onOpenTableMenu?: (axis: TableAxis) => void
  onFocusChange?: (focused: boolean) => void
  resolveImage?: (path: string) => Promise<string | null>
}) {
  const { colors, colorScheme } = useTheme()
  const webView = useRef<WebView<object>>(null)
  const [loads, setLoads] = useState(0)
  const shown = useRef<{ fileId: string; doc: string } | null>(null)
  const handlers = useLatest({
    onChange,
    onOpenLink,
    onOpenProperty,
    onOpenTableMenu,
    onFocusChange,
    resolveImage,
  })

  const [post] = useState(
    () => (message: ToPage) =>
      webView.current?.injectJavaScript(
        `window.shadeEditor?.receive(${JSON.stringify(message)});true`,
      ),
  )

  useImperativeHandle(
    ref,
    () => ({
      run: (command) => post({ type: 'command', command }),
      insert: (text) => post({ type: 'insert', text }),
      focus: () => {
        webView.current?.requestFocus()
        post({ type: 'focus' })
      },
      blur: () => post({ type: 'blur' }),
    }),
    [post],
  )

  const tableMenu = onOpenTableMenu !== undefined
  useEffect(() => {
    if (loads === 0) return
    post({
      type: 'settings',
      settings: { colorScheme, colors, label, live, readOnly, tableMenu },
    })
  }, [loads, post, colorScheme, colors, label, live, readOnly, tableMenu])

  useEffect(() => {
    if (loads === 0) return
    const before = shown.current
    if (before?.fileId === fileId && before.doc === doc) return
    shown.current = { fileId, doc }
    post({
      type: 'document',
      fileId,
      doc,
      replaces: before?.fileId === fileId ? before.doc : undefined,
    })
  }, [loads, post, fileId, doc])

  async function answerImage(path: string) {
    const url = await handlers.current.resolveImage?.(path).catch(() => null)
    post({ type: 'image', path, url: url ?? null })
  }

  function receive(message: FromPage) {
    switch (message.type) {
      case 'ready':
        shown.current = null
        setLoads((count) => count + 1)
        return
      case 'change':
        if (shown.current?.fileId === message.fileId)
          shown.current = { fileId: message.fileId, doc: message.doc }
        handlers.current.onChange?.(message.doc, message.fileId)
        return
      case 'link':
        handlers.current.onOpenLink?.({
          source: message.source,
          href: message.href,
        })
        return
      case 'property':
        handlers.current.onOpenProperty?.(message.path, message.value)
        return
      case 'tableMenu':
        handlers.current.onOpenTableMenu?.(message.axis)
        return
      case 'focus':
        handlers.current.onFocusChange?.(message.focused)
        return
      case 'image':
        void answerImage(message.path)
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <WebView
        ref={webView}
        source={SOURCE}
        originWhitelist={['*']}
        onMessage={({ nativeEvent }) => receive(JSON.parse(nativeEvent.data))}
        onShouldStartLoadWithRequest={({ url, isTopFrame }) =>
          isTopFrame === false || url.startsWith('about:')
        }
        onContentProcessDidTerminate={() => webView.current?.reload()}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView
        allowsInlineMediaPlayback
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        style={{ flex: 1, backgroundColor: 'transparent' }}
      />
    </View>
  )
}
