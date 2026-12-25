import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ScrollRegion } from '@memomori-app/shade/core/components/atoms/scroll-region'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { TextLink } from '@memomori-app/shade/core/components/atoms/text-link'

test("components ignore a caller's class", () => {
  render(
    <>
      {/* @ts-expect-error */}
      <Flex className="custom" />
      {/* @ts-expect-error */}
      <Stack className="custom" />
      {/* @ts-expect-error */}
      <Center className="custom" />
      {/* @ts-expect-error */}
      <Grid columns={2} className="custom" />
      {/* @ts-expect-error */}
      <ScrollRegion className="custom" />
      {/* @ts-expect-error */}
      <Text className="custom" />
      {/* @ts-expect-error */}
      <Button className="custom" />
      {/* @ts-expect-error */}
      <IconButton label="Close" className="custom" />
      {/* @ts-expect-error */}
      <TextLink className="custom" />
    </>,
  )

  expect(document.querySelector('.custom')).toBeNull()
})

test('a stack can be the landmark it lays out', () => {
  render(
    <Stack as="nav" gap={2} aria-label="Sections">
      <a href="#one">One</a>
    </Stack>,
  )

  expect(screen.getByRole('navigation', { name: 'Sections' })).toBeTruthy()
})
