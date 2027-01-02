import type { ComponentProps } from 'react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'

export function ViewButton(
  props: Omit<ComponentProps<typeof IconButton>, 'size'>,
) {
  return (
    <Tooltip>
      <TooltipTrigger render={<IconButton {...props} size="sm" />} />
      <TooltipContent>{props.label}</TooltipContent>
    </Tooltip>
  )
}
