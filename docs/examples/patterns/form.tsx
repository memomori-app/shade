import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { Field } from '@memomori-app/shade/core/components/molecules/field'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function CreateKey() {
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()

  function create() {
    if (!name.trim()) return setError('Give the key a name.')
    setError(undefined)
    toast(`Created ${name}`)
  }

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault()
        create()
      }}
    >
      <Stack gap={4}>
        <Field
          label="Name"
          hint="Helps you tell your keys apart."
          error={error}
        >
          <TextField
            value={name}
            placeholder="Backup script"
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Flex justify="end">
          <Button type="submit">Create key</Button>
        </Flex>
      </Stack>
    </form>
  )
}
