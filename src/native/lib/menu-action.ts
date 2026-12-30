import type { MenuAction as WebMenuAction } from '@memomori-app/shade/core/lib/menu-action'
import type { Icon } from '@memomori-app/shade/native/lib/icon'

export type MenuAction = Omit<WebMenuAction, 'label' | 'icon' | 'onClick'> & {
  label: string
  Icon?: Icon
  onPress: () => void
}
