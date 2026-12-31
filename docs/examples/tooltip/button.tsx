import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@memomori-app/shade/core/components/atoms/tooltip'

export default function Move() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        Move
      </TooltipTrigger>
      <TooltipContent>Move to another folder</TooltipContent>
    </Tooltip>
  )
}
