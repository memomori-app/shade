import {
  Suspense,
  use,
  useId,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { TextField } from '@memomori-app/shade/core/components/atoms/text-field'
import type { Prop } from '../props.ts'
import { loadProps } from '../lib/load.ts'
import { CodeText } from './code.tsx'

type Value = string | boolean | undefined
type Values = Record<string, Value>

type PlaygroundProps = {
  of: string
  from: string
  component: ComponentType<never>
  values: Values
  controls: string[]
}

export function Playground(props: PlaygroundProps) {
  return (
    <div className="rounded-lg border border-line">
      <Suspense>
        <LoadedPlayground key={props.of} {...props} />
      </Suspense>
    </div>
  )
}

const unquote = (text?: string) => text?.replaceAll("'", '')

function LoadedPlayground({
  of,
  from,
  component,
  values: start,
  controls,
}: PlaygroundProps) {
  const read = use(loadProps(from))[of]
  if (!read) throw new Error(`${from} does not export ${of}`)
  const [values, setValues] = useState(start)
  const Component = component as ComponentType<Values>
  const known = [...read.props, ...read.inherited]
  const props = controls.map((name) => {
    const prop = known.find((candidate) => candidate.name === name)
    if (!prop) throw new Error(`${of} has no prop ${name}`)
    return prop
  })
  const changed = Object.entries(values).filter(([name, value]) => {
    const initial = known.find((prop) => prop.name === name)?.initial
    return (
      value !== undefined && String(value) !== (unquote(initial) ?? 'false')
    )
  })
  const code = jsxOf(of, changed)

  return (
    <>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-h-48 items-center justify-center p-6">
          <Component {...values} />
        </div>
        <div className="flex flex-col gap-1 border-t border-line p-4 lg:border-t-0 lg:border-l">
          {props.map((prop) => (
            <Control
              key={prop.name}
              prop={prop}
              value={values[prop.name]}
              onChange={(value) => setValues({ ...values, [prop.name]: value })}
            />
          ))}
        </div>
      </div>
      <div className="relative border-t border-line">
        <CodeText>{code.shown}</CodeText>
        <div className="absolute top-2 right-2 rounded bg-surface">
          <CopyButton
            text={code.text}
            label="Copy code"
            size="sm"
            tone="muted"
          />
        </div>
      </div>
    </>
  )
}

function Control({
  prop,
  value,
  onChange,
}: {
  prop: Prop
  value: Value
  onChange: (value: Value) => void
}) {
  const id = useId()
  return (
    <div className="grid min-h-10 grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 text-sm">
      <span id={id} className="truncate text-muted">
        {prop.name}
      </span>
      <ControlInput
        labelledBy={id}
        prop={prop}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}

const NONE = 'none'

function ControlInput({
  labelledBy,
  prop,
  value,
  onChange,
}: {
  labelledBy: string
  prop: Prop
  value: Value
  onChange: (value: Value) => void
}) {
  if (prop.options) {
    const initial = unquote(prop.initial)
    const options = initial ? prop.options : [NONE, ...prop.options]
    return (
      <Select
        aria-labelledby={labelledBy}
        width="fill"
        value={String(value ?? initial ?? NONE)}
        options={options.map((option) => ({ value: option, label: option }))}
        onValueChange={(next) => onChange(next === NONE ? undefined : next)}
      />
    )
  }
  if (typeof value === 'string' || prop.type === 'string')
    return (
      <TextField
        aria-labelledby={labelledBy}
        value={String(value ?? '')}
        onChange={(event) => onChange(event.target.value)}
      />
    )
  return (
    <Switch
      aria-labelledby={labelledBy}
      checked={value === true}
      onCheckedChange={onChange}
    />
  )
}

function jsxOf(name: string, values: [string, Value][]) {
  const children = values.find(([prop]) => prop === 'children')?.[1]
  const attributes = values.filter(([prop]) => prop !== 'children')
  const text = attributes.map(([prop, value]) =>
    value === true ? ` ${prop}` : ` ${prop}="${value}"`,
  )
  const tag = <span className="th-token th-type">{name}</span>
  const shown: ReactNode = (
    <>
      {'<'}
      {tag}
      {attributes.map(([prop, value]) => (
        <span key={prop}>
          {` ${prop}`}
          {value !== true && (
            <>
              =<span className="th-token th-string">{`"${value}"`}</span>
            </>
          )}
        </span>
      ))}
      {children ? (
        <>
          {`>${children}</`}
          {tag}
          {'>'}
        </>
      ) : (
        ' />'
      )}
    </>
  )
  return {
    shown,
    text: children
      ? `<${name}${text.join('')}>${children}</${name}>`
      : `<${name}${text.join('')} />`,
  }
}
