import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export default function Groups() {
  return (
    <Stack gap={6}>
      <SidePanelSection title="Garden">
        <SidePanelRow>Ferns</SidePanelRow>
        <SidePanelRow>Watering plan</SidePanelRow>
      </SidePanelSection>
      <SidePanelSection title="Kitchen">
        <SidePanelRow>Recipes</SidePanelRow>
      </SidePanelSection>
    </Stack>
  )
}
