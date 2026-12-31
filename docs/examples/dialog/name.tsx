import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { NameDialog } from '@memomori-app/shade/core/components/molecules/name-dialog'

export default function NewFolder() {
  const [open, setOpen] = useState(false)
  const [folders, setFolders] = useState(['Garden'])
  const [error, setError] = useState<string>()

  function close() {
    setOpen(false)
    setError(undefined)
  }

  function create(name: string) {
    if (folders.includes(name)) return setError(`You already have ${name}.`)
    setFolders([...folders, name])
    close()
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        New folder
      </Button>
      <NameDialog
        open={open}
        title="New folder"
        placeholder="Garden"
        fieldError={error}
        onSubmit={create}
        onClose={close}
      />
    </>
  )
}
