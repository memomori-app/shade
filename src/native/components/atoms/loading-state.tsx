import { Center } from '@memomori-app/shade/native/components/atoms/center'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'

export function LoadingState() {
  return (
    <Center fill>
      <Spinner size="large" />
    </Center>
  )
}
