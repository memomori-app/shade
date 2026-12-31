import {
  Fragment,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import type { EditorView } from '@codemirror/view'
import { Menu } from '@base-ui/react/menu'
import { Toolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  MenuItem,
  MenuPopup,
  Submenu,
} from '@memomori-app/shade/core/components/atoms/menu'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { useKeybindings } from '@memomori-app/shade/core/hooks/use-keybindings'
import { useKeyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'
import { withKeys } from '@memomori-app/shade/core/lib/shortcuts'
import {
  InsertPicker,
  type OpenPicker,
} from '@memomori-app/shade/markdown/components/molecules/insert-picker'
import { TOOLBAR_ATTR } from '@memomori-app/shade/markdown/lib/codemirror/toolbar-space'
import {
  shortcutBinding,
  type ComponentShortcutId,
} from '@memomori-app/shade/markdown/lib/component-shortcuts'
import type {
  PickerTool,
  Tool,
  ToolMenu,
} from '@memomori-app/shade/markdown/lib/editor-tools'

const PICKER_GAP = 4
const MENU_GAP = 8

function useToolKeys(shortcut?: ComponentShortcutId, keys?: string) {
  const bindings = useKeybindings()
  return shortcut ? shortcutBinding(shortcut, bindings)[0] : keys
}

function ToolItem({
  tool: { label, Icon, run, shortcut, keys },
  viewRef,
}: {
  tool: Tool
  viewRef: RefObject<EditorView | null>
}) {
  const combo = useToolKeys(shortcut, keys)
  return (
    <MenuItem
      onClick={() => {
        if (viewRef.current) run(viewRef.current)
      }}
    >
      <Icon size={16} />
      {label}
      {combo && (
        <span className="ml-auto pl-4 pointer-coarse:hidden">
          <ShortcutKeys keys={[combo]} />
        </span>
      )}
    </MenuItem>
  )
}

function ToolButton({
  label,
  Icon,
  onClick,
  opensMenu = false,
  shortcut,
  keys,
}: Pick<Tool, 'label' | 'Icon' | 'shortcut' | 'keys'> & {
  onClick?: (event: MouseEvent<HTMLElement>) => void
  opensMenu?: boolean
}) {
  const combo = useToolKeys(shortcut, keys)
  const button = (
    <IconButton label={label} size="toolbar" onClick={onClick}>
      <Icon />
    </IconButton>
  )
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toolbar.Button
            render={opensMenu ? <Menu.Trigger render={button} /> : button}
          />
        }
      />
      <TooltipContent side="top">{withKeys(label, combo)}</TooltipContent>
    </Tooltip>
  )
}

function ToolMenuButton({
  label,
  Icon,
  items,
  viewRef,
}: ToolMenu & { viewRef: RefObject<EditorView | null> }) {
  return (
    <Menu.Root modal={false}>
      <ToolButton label={label} Icon={Icon} opensMenu />
      <Menu.Portal>
        <Menu.Positioner
          className="z-overlay"
          side="top"
          sideOffset={MENU_GAP}
          align="start"
          collisionPadding={8}
        >
          <MenuPopup
            finalFocus={() => {
              viewRef.current?.focus()
              return false
            }}
          >
            {items.map((item) =>
              'items' in item ? (
                <Submenu
                  key={item.label}
                  label={item.label}
                  icon={<item.Icon size={16} />}
                >
                  {item.items.map((tool) => (
                    <ToolItem key={tool.label} tool={tool} viewRef={viewRef} />
                  ))}
                </Submenu>
              ) : (
                <ToolItem key={item.label} tool={item} viewRef={viewRef} />
              ),
            )}
          </MenuPopup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Separator() {
  return <Toolbar.Separator className="mx-1 h-5 w-px shrink-0 bg-line" />
}

const TOOLS_CLASS =
  'scroll-fade-x flex items-center overflow-x-auto overscroll-x-contain [scrollbar-width:none] pointer-coarse:[&_[data-slot=button]]:min-w-7.5 pointer-coarse:[&_[data-slot=button]]:shrink pointer-coarse:[&_[data-slot=button]]:w-10 pointer-coarse:[&_[data-slot=button]]:after:inset-x-0'

function DockedBar({
  label,
  end,
  children,
}: {
  label: string
  end?: ReactNode
  children: ReactNode
}) {
  const keyboardOpen = useKeyboardViewportHeight() !== null
  return (
    <div
      {...{ [TOOLBAR_ATTR]: '' }}
      onMouseDown={(event) => event.preventDefault()}
      className={clsx(
        'sticky bottom-0 z-floating flex shrink-0 items-center border-t border-line bg-surface px-1',
        !keyboardOpen && 'pb-[env(safe-area-inset-bottom)]',
      )}
    >
      <Toolbar.Root aria-label={label} className="min-w-0 flex-1">
        <div className={clsx(TOOLS_CLASS, 'justify-between py-1.5')}>
          {children}
        </div>
      </Toolbar.Root>
      {end}
    </div>
  )
}

export function EditorToolbar({
  viewRef,
  label,
  groups,
  besideButton = false,
  docked = false,
  end,
}: {
  viewRef: RefObject<EditorView | null>
  label: string
  groups: readonly (readonly (Tool | PickerTool | ToolMenu)[])[]
  besideButton?: boolean
  docked?: boolean
  end?: ReactNode
}) {
  const [picker, setPicker] = useState<OpenPicker | null>(null)

  const open =
    (kind: OpenPicker['kind']) => (event: MouseEvent<HTMLElement>) => {
      const { currentTarget: button } = event
      const bar = button.closest('[role="toolbar"]') ?? button
      setPicker({
        kind,
        x: button.getBoundingClientRect().left,
        y: bar.getBoundingClientRect().top - PICKER_GAP,
      })
    }

  function button(tool: Tool | PickerTool | ToolMenu) {
    if ('items' in tool)
      return <ToolMenuButton key={tool.label} {...tool} viewRef={viewRef} />
    if ('picker' in tool)
      return (
        <ToolButton key={tool.label} {...tool} onClick={open(tool.picker)} />
      )
    return (
      <ToolButton
        key={tool.label}
        {...tool}
        onClick={() => {
          if (viewRef.current) tool.run(viewRef.current)
        }}
      />
    )
  }

  const tools = groups.map((group, index) => (
    <Fragment key={index}>
      {index > 0 && <Separator />}
      {group.map(button)}
    </Fragment>
  ))

  return (
    <>
      {docked ? (
        <DockedBar label={label} end={end}>
          {tools}
        </DockedBar>
      ) : (
        <div
          {...{ [TOOLBAR_ATTR]: '' }}
          className="pointer-events-none sticky bottom-0 z-floating -mt-1 shrink-0 pb-(--safe-bottom) lg:pb-0"
        >
          <div
            className={clsx(
              'flex items-center justify-center p-4 lg:px-0 lg:py-6',
              besideButton && 'min-h-22 pr-22',
            )}
          >
            <Toolbar.Root
              aria-label={label}
              onMouseDown={(event) => event.preventDefault()}
              className={clsx(
                surfaceClass(),
                'pointer-events-auto max-w-full overflow-hidden',
              )}
            >
              <div
                className={clsx(
                  TOOLS_CLASS,
                  'p-1 pointer-coarse:px-2.5 pointer-coarse:py-1.5',
                )}
              >
                {tools}
              </div>
            </Toolbar.Root>
          </div>
        </div>
      )}
      <InsertPicker
        picker={picker}
        viewRef={viewRef}
        side="top"
        onClose={() => setPicker(null)}
      />
    </>
  )
}
