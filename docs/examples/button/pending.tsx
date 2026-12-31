import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export default function Pending() {
  const [saving, setSaving] = useState(false)

  function save() {
    setSaving(true)
    setTimeout(() => setSaving(false), 2000)
  }

  return (
    <Button pending={saving} onClick={save}>
      {saving ? 'Saving' : 'Save'}
    </Button>
  )
}
