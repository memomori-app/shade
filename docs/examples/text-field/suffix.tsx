import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import { Field } from '@memomori-app/shade/core/components/molecules/field'

export default function SiteName() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Address">
        <TextField defaultValue="garden" suffix=".example.com" />
      </Field>
    </div>
  )
}
