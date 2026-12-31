import type { EditorState } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import {
  AlignHorizontalDistributeCenter,
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Code,
  Columns2,
  Columns3,
  EyeOff,
  GalleryHorizontal,
  GitCommitVertical,
  Info,
  LayoutPanelTop,
  ListCollapse,
  MoveHorizontal,
  MoveVertical,
  OctagonAlert,
  Palette,
  Plus,
  Rows3,
  Space,
  Square,
  Trash2,
  TriangleAlert,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { containerNamed } from '@memomori-app/charon/containers'
import {
  addPart,
  canMovePart,
  deleteBlock,
  deletePart,
  editAsText,
  insertLayout,
  layoutPlace,
  movePart,
  setBlockName,
  setOption,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-edits'
import {
  editLayoutTitle,
  shownOption,
  titleOption,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-view'
import {
  layoutContainers,
  type LayoutNode,
} from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'
import type {
  Tool,
  ToolSubmenu,
} from '@memomori-app/shade/markdown/lib/editor-tools'

export type { LayoutNode } from '@memomori-app/shade/markdown/lib/codemirror/live-view/layout-model'

export type LayoutAction = Tool & {
  checked?: boolean
  danger?: boolean
  disabled?: boolean
}

export type LayoutChoice = {
  label: string
  Icon: LucideIcon
  items: readonly LayoutAction[]
}

export type LayoutToolMenu = {
  label: string
  Icon: LucideIcon
  options: readonly LayoutItem[]
  changes: readonly LayoutItem[]
  deletes: readonly LayoutItem[]
}

export type LayoutItem = LayoutAction | LayoutChoice

export type LayoutGroups = readonly (readonly LayoutItem[])[]

export function layoutGroups(menus: readonly LayoutToolMenu[]): LayoutGroups {
  return [
    ...[...menus].reverse().map(({ options }) => options),
    menus.flatMap(({ changes }) => changes),
    menus.flatMap(({ deletes }) => deletes),
  ].filter((group) => group.length > 0)
}

export const layoutTool = (
  label: string,
  Icon: LucideIcon,
  name: string,
  text?: string,
): Tool => ({
  label,
  Icon,
  run: (view) => insertLayout(view, name, text),
})

const alertTools = {
  info: layoutTool('Info', Info, 'info'),
  success: layoutTool('Success', CircleCheck, 'success'),
  warning: layoutTool('Warning', TriangleAlert, 'warning'),
  danger: layoutTool('Danger', OctagonAlert, 'danger'),
}

export const layoutTools = {
  grid: layoutTool('Grid', Columns2, 'grid'),
  stack: layoutTool('Stack', AlignHorizontalDistributeCenter, 'stack'),
  steps: layoutTool('Steps', GitCommitVertical, 'steps'),
  accordion: layoutTool('Accordion', ListCollapse, 'accordion'),
  tabs: layoutTool('Tabs', LayoutPanelTop, 'tabs'),
  slider: layoutTool('Slider', GalleryHorizontal, 'slider'),
  spoiler: layoutTool('Spoiler', EyeOff, 'spoiler'),
  alert: { label: 'Alert', Icon: Info, items: Object.values(alertTools) },
} satisfies Record<string, Tool | ToolSubmenu>

const TOOLS: Readonly<Record<string, Tool | ToolSubmenu | undefined>> = {
  ...layoutTools,
  ...alertTools,
}

const ALERTS = Object.keys(alertTools)

export type LayoutValues = readonly (readonly [
  label: string,
  value: string | null,
])[]

const GAPS: LayoutValues = [
  ['None', 'none'],
  ['Small', 'small'],
  ['Medium', null],
  ['Large', 'large'],
]
const DIRECTIONS: LayoutValues = [
  ['Vertical', null],
  ['Horizontal', 'horizontal'],
]
const ALIGNS: LayoutValues = [
  ['Stretch', null],
  ['Top', 'start'],
  ['Center', 'center'],
  ['Bottom', 'end'],
]

const isOn = (value: string | undefined) =>
  value !== undefined && value !== 'false'

export function layoutChoice(
  node: LayoutNode,
  label: string,
  Icon: LucideIcon,
  option: string,
  values: LayoutValues,
  initial?: string,
): LayoutChoice {
  const written = node.options[option]
  const now = written === initial ? undefined : written
  return {
    label,
    Icon,
    items: values.map(([name, value]) => ({
      label: name,
      Icon: Check,
      checked: (value ?? undefined) === now,
      run: (view) => setOption(view, node, option, value),
    })),
  }
}

export const layoutToggle = (
  node: LayoutNode,
  label: string,
  option: string,
  on = isOn(node.options[option]),
): LayoutAction => ({
  label,
  Icon: Check,
  checked: on,
  run: (view) => setOption(view, node, option, on ? null : true),
})

function blockOptions(state: EditorState, block: LayoutNode): LayoutItem[] {
  const gap = layoutChoice(block, 'Gap', Space, 'gap', GAPS, 'medium')
  const direction = layoutChoice(
    block,
    'Direction',
    MoveVertical,
    'direction',
    DIRECTIONS,
    'vertical',
  )
  switch (block.name) {
    case 'grid':
      return [
        layoutChoice(block, 'Columns', Columns3, 'columns', [
          ['One for each', null],
          ['1', '1'],
          ['2', '2'],
          ['3', '3'],
          ['4', '4'],
          ['Wide left', '2:1'],
          ['Wide right', '1:2'],
        ]),
        gap,
        layoutChoice(block, 'Align', Rows3, 'align', ALIGNS, 'stretch'),
      ]
    case 'stack':
      return [
        direction,
        gap,
        layoutChoice(block, 'Align', Rows3, 'align', [
          ['Stretch', null],
          ['Start', 'start'],
          ['Center', 'center'],
          ['End', 'end'],
        ]),
        layoutChoice(block, 'Position', MoveHorizontal, 'justify', [
          ['Start', null],
          ['Center', 'center'],
          ['End', 'end'],
          ['Spread out', 'between'],
        ]),
      ]
    case 'steps':
      return [
        direction,
        layoutChoice(
          block,
          'Marker',
          GitCommitVertical,
          'marker',
          [
            ['Circle', null],
            ['Number', 'number'],
            ['Check', 'check'],
          ],
          'circle',
        ),
      ]
    case 'accordion':
      return [layoutToggle(block, 'One open at a time', 'single')]
    case 'slider':
      return [
        layoutChoice(block, 'Slides in view', Columns3, 'show', [
          ['1', null],
          ['2', '2'],
          ['3', '3'],
        ]),
        layoutChoice(block, 'Height', MoveVertical, 'height', [
          ['Fit', null],
          ['Small', 'small'],
          ['Medium', 'medium'],
          ['Large', 'large'],
        ]),
        gap,
      ]
    case 'spoiler':
      return [
        layoutToggle(
          block,
          'Start open',
          'open',
          isOn(block.options.open) || block.options.state === 'open',
        ),
      ]
    default:
      if (!ALERTS.includes(block.name)) return []
      return [
        {
          label: 'Color',
          Icon: Palette,
          items: ALERTS.filter((name) =>
            containerNamed(name, state.facet(layoutContainers)),
          ).map((name) => ({
            label: name[0]!.toUpperCase() + name.slice(1),
            Icon: Check,
            checked: name === block.name,
            run: (view) => setBlockName(view, block, name),
          })),
        },
      ]
  }
}

function partOptions(part: LayoutNode): LayoutItem[] {
  switch (part.block) {
    case 'grid':
      return [
        layoutChoice(part, 'Width', MoveHorizontal, 'span', [
          ['1 column', null],
          ['2 columns', '2'],
          ['3 columns', '3'],
        ]),
      ]
    case 'stack':
      return [layoutToggle(part, 'Fill the space', 'grow')]
    case 'steps':
      return [layoutToggle(part, 'Done', 'done')]
    case 'accordion':
      return [layoutToggle(part, 'Start open', 'open')]
    case 'tabs':
      return [layoutToggle(part, 'Show first', 'open')]
    default:
      return []
  }
}

const capital = (word: string) => word[0]!.toUpperCase() + word.slice(1)

const nameOf = ({ name }: LayoutNode) =>
  ALERTS.includes(name) ? 'alert' : name

const canTitle = (node: LayoutNode) =>
  node.block === 'steps' ||
  node.block === 'slider' ||
  shownOption(node) !== undefined

function titleAction(node: LayoutNode): LayoutAction[] {
  if (!canTitle(node)) return []
  const option = titleOption(node)
  return [
    {
      label: `${node.options[option] ? 'Edit' : 'Add'} ${option}`,
      Icon: Type,
      run: editLayoutTitle,
    },
  ]
}

export type LayoutOptionsOf = (
  node: LayoutNode,
) => readonly LayoutItem[] | undefined

export function layoutMenus(
  state: EditorState,
  optionsOf?: LayoutOptionsOf,
): LayoutToolMenu[] {
  const place = layoutPlace(state)
  if (!place) return []
  const { block, part } = place
  const word = nameOf(block)
  const menus: LayoutToolMenu[] = []
  if (part) {
    const { name } = part
    const changes: LayoutAction[] = [
      {
        label: `Add ${name} before`,
        Icon: Plus,
        run: (view) => addPart(view, false),
      },
      {
        label: `Add ${name} after`,
        Icon: Plus,
        run: (view) => addPart(view),
      },
      {
        label: `Move ${name} back`,
        Icon: ArrowLeft,
        disabled: !canMovePart(state, -1),
        run: (view) => movePart(view, -1),
      },
      {
        label: `Move ${name} forward`,
        Icon: ArrowRight,
        disabled: !canMovePart(state, 1),
        run: (view) => movePart(view, 1),
      },
    ]
    menus.push({
      label: capital(name),
      Icon: Columns3,
      options: [
        ...titleAction(part),
        ...(optionsOf?.(part) ?? partOptions(part)),
      ],
      changes,
      deletes: [
        {
          label: `Delete ${name}`,
          Icon: Trash2,
          danger: true,
          run: deletePart,
        },
      ],
    })
  }
  menus.push({
    label: capital(word),
    Icon: TOOLS[block.name]?.Icon ?? Square,
    options: [
      ...(part ? [] : titleAction(block)),
      ...(optionsOf?.(block) ?? blockOptions(state, block)),
    ],
    changes: [{ label: 'Edit as text', Icon: Code, run: editAsText }],
    deletes: [
      {
        label: `Delete ${word.endsWith('s') ? 'all ' : ''}${word}`,
        Icon: Trash2,
        danger: true,
        run: (view: EditorView) => {
          deleteBlock(view)
          view.focus()
        },
      },
    ],
  })
  return menus
}
