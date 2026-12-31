import { useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'
import {
  SearchPalette,
  SearchPaletteFooter,
} from '@memomori-app/shade/core/components/molecules/search-palette'
import { SuggestionRow } from '@memomori-app/shade/core/components/molecules/suggestion-row'
import { useListNavigation } from '@memomori-app/shade/core/hooks/use-list-navigation'

const notes = ['Ferns', 'Basil', 'Watering plan', 'Soil for pots']

export default function FindNote() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const found = notes.filter((note) =>
    note.toLowerCase().includes(query.toLowerCase()),
  )
  const pick = () => setOpen(false)
  const { inputProps, listProps, optionProps } = useListNavigation({
    count: found.length,
    active,
    onActiveChange: setActive,
    onPick: pick,
  })

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Find a note
      </Button>
      <SearchPalette
        label="Find a note"
        open={open}
        onClose={() => setOpen(false)}
      >
        <SearchInput
          label="Find a note"
          placeholder="Find a note"
          {...inputProps}
          value={query}
          onChange={(next) => {
            setQuery(next)
            setActive(0)
          }}
        />
        {found.length > 0 ? (
          <div
            {...listProps}
            aria-label="Notes"
            className="overflow-y-auto border-t border-line p-2"
          >
            {found.map((note, index) => (
              <SuggestionRow
                key={note}
                icon={<FileText size={14} />}
                label={note}
                detail="Garden"
                active={index === active}
                onActivate={() => setActive(index)}
                onPick={pick}
                option={optionProps(index)}
              />
            ))}
          </div>
        ) : (
          <Message title="No matches." />
        )}
        <SearchPaletteFooter results={found.length} />
      </SearchPalette>
    </>
  )
}
