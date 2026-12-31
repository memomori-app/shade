import { useState } from 'react'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { Field } from '@memomori-app/shade/core/components/molecules/field'

export default function NoteName() {
  const [name, setName] = useState('Ferns/')

  return (
    <div className="w-full max-w-sm">
      <Field
        label="Name"
        hint="Links to the note use this name."
        error={name.includes('/') && 'A name can’t have a slash.'}
      >
        <TextField
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
    </div>
  )
}
