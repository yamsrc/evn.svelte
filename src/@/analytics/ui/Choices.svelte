<script lang="ts">
  import { untrack } from 'svelte'
  import { Switch } from '$ui/switch'
  import * as Card from '$ui/card'
  import { Button } from '$ui/button'
  import { dict } from './intl'
  import type { Props } from './Choices'

  const { initial, onsave, onallow, class: classes, ...props }: Props = $props()

  // each showing starts from the stored choice
  let analytics = $state(untrack(() => initial.analytics))
  let ads = $state(untrack(() => initial.ads))
</script>

<Card.Root id="consent-choices" class={['w-full', classes]} {...props}>
  <Card.Header>
    <Card.Title>{$dict.choices}</Card.Title>
    <Card.Description>{$dict.choicesHint}</Card.Description>
  </Card.Header>
  <Card.Content class="flex flex-col gap-4">
    {@render row('consent-necessary-switch', $dict.necessary, $dict.necessaryHint, true, true)}
    {@render row('consent-analytics-switch', $dict.analytics, $dict.analyticsHint, false, analytics, (on) => (analytics = on))}
    {@render row('consent-ads-switch', $dict.ads, $dict.adsHint, false, ads, (on) => (ads = on))}
  </Card.Content>
  <Card.Footer class="justify-end gap-2">
    <Button id="consent-save-button" variant="outline" onclick={() => onsave({ analytics, ads })}>{$dict.save}</Button>
    <Button id="consent-allow-all-button" onclick={onallow}>{$dict.allow}</Button>
  </Card.Footer>
</Card.Root>

{#snippet row(id: string, label: string, hint: string, disabled: boolean, checked: boolean, onCheckedChange?: (on: boolean) => void)}
  <div class="flex items-start justify-between gap-4">
    <div class="flex flex-col gap-0.5">
      <label for={id} class="text-sm font-medium">{label}</label>
      <p class="text-sm leading-tight text-muted-foreground">{hint}</p>
    </div>
    <Switch {id} {checked} {disabled} {onCheckedChange} class="mt-0.5" />
  </div>
{/snippet}
