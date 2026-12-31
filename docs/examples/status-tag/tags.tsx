import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { LineChangeCount } from '@memomori-app/shade/core/components/atoms/line-change-count'
import { StatusTag } from '@memomori-app/shade/core/components/atoms/status-tag'

export default function Tags() {
  return (
    <Flex align="center" gap={4} wrap>
      <StatusTag>Draft</StatusTag>
      <StatusTag tone="danger">Failed</StatusTag>
      <LineChangeCount changes={{ added: 12, removed: 3 }} />
    </Flex>
  )
}
