import { useState } from 'react'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { FileListing } from '@memomori-app/shade/file/components/organisms/file-listing'

export default function Failed() {
  const [failed, setFailed] = useState(true)

  return (
    <FileListing
      listing="garden"
      ready
      isError={failed}
      onRetry={() => setFailed(false)}
      entries={[]}
      emptyState={<Message title="This folder is empty." />}
      labels={{
        loading: 'Loading the folder',
        error: {
          title: 'Couldn’t load this folder.',
          description: 'Check your connection.',
        },
        count: (count) => `${count} items`,
      }}
      list={{
        selected: new Set(),
        selecting: false,
        onOpen: () => {},
        getActions: () => [],
      }}
      selection={{ count: 0, onClear: () => {}, actions: [] }}
    />
  )
}
