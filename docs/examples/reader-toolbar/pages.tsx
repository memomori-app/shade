import { useState } from 'react'
import {
  PositionField,
  ReaderToolbar,
} from '@memomori-app/shade/file/components/organisms/reader-toolbar'

const PAGES = 240

export default function Pages() {
  const [page, setPage] = useState(12)

  return (
    <ReaderToolbar
      label="PDF"
      axis="vertical"
      previous={{
        label: 'Previous page',
        disabled: page === 1,
        onClick: () => setPage(page - 1),
      }}
      next={{
        label: 'Next page',
        disabled: page === PAGES,
        onClick: () => setPage(page + 1),
      }}
      position={
        <PositionField
          label="Page"
          value={page}
          min={1}
          max={PAGES}
          suffix={`/ ${PAGES}`}
          onCommit={setPage}
        />
      }
    />
  )
}
