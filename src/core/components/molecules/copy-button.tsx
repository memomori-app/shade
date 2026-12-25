import type { ComponentProps } from 'react'
import { Check, Copy } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { useCopyToClipboard } from '@memomori-app/shade/core/hooks/use-copy-to-clipboard'

export function CopyButton({
  text,
  label,
  size,
  tone,
}: {
  text: string
  label: string
} & Pick<ComponentProps<typeof IconButton>, 'size' | 'tone'>) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <IconButton
      size={size}
      tone={tone}
      label={copied ? 'Copied' : label}
      onClick={() => void copy(text)}
    >
      {copied ? <Check /> : <Copy />}
    </IconButton>
  )
}
