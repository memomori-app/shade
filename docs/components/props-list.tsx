import { Suspense, use, type ReactNode } from 'react'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import type { Prop } from '../props.ts'
import { loadProps } from '../lib/load.ts'

type PropsListProps = {
  of: string
  from: string
  about?: Record<string, ReactNode>
}

export function PropsList(props: PropsListProps) {
  return (
    <Suspense>
      <LoadedPropsList {...props} />
    </Suspense>
  )
}

function LoadedPropsList({ of, from, about = {} }: PropsListProps) {
  const component = use(loadProps(from))[of]
  if (!component) throw new Error(`${from} does not export ${of}`)
  const described = component.inherited.filter((prop) => prop.name in about)
  const names = [...component.props, ...component.inherited].map(
    (prop) => prop.name,
  )
  const unknown = Object.keys(about).find((name) => !names.includes(name))
  if (unknown) throw new Error(`${of} has no prop ${unknown}`)
  const order = Object.keys(about)
  const props = [...component.props, ...described].sort(
    (a, b) =>
      Number(b.required) - Number(a.required) ||
      order.indexOf(a.name) - order.indexOf(b.name),
  )

  return (
    <Stack gap={4}>
      <Stack as="dl">
        {props.map((prop) => (
          <PropRow key={prop.name} prop={prop} about={about[prop.name]} />
        ))}
      </Stack>
      {component.element && (
        <Text variant="description">
          It also takes the props of a <code>{`<${component.element}>`}</code>.
        </Text>
      )}
    </Stack>
  )
}

function PropRow({ prop, about }: { prop: Prop; about: ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="font-medium text-foreground">
        {prop.name}
        {prop.required && (
          <span className="block text-xs font-normal text-muted">Required</span>
        )}
      </dt>
      <dd className="flex min-w-0 flex-col gap-1">
        {about && <span className="text-secondary">{about}</span>}
        <span className="text-xs leading-5 break-words text-muted">
          {prop.type}
          {prop.initial && <>. Starts as {prop.initial}.</>}
        </span>
      </dd>
    </div>
  )
}
