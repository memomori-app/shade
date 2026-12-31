import { CircularProgress } from '@memomori-app/shade/core/components/atoms/circular-progress'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export default function Uploads() {
  return (
    <Flex gap={6}>
      <div className="relative size-14 rounded-full bg-primary">
        <CircularProgress ratio={0.65} status="in-progress" />
      </div>
      <div className="relative size-14 rounded-full bg-danger-solid">
        <CircularProgress ratio={0.3} status="failure" />
      </div>
    </Flex>
  )
}
