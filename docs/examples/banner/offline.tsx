import { WifiOff } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Banner } from '@memomori-app/shade/core/components/molecules/banner'

export default function Offline() {
  return (
    <Banner
      icon={<WifiOff />}
      action={
        <Button variant="ghost" size="sm">
          Try again
        </Button>
      }
    >
      You are offline. Your changes stay on this computer.
    </Banner>
  )
}
