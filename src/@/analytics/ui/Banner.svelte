<script lang="ts">
  import * as Card from '$ui/card'
  import { Button } from '$ui/button'
  import { dict } from './intl'
  import type { Props } from './Banner'

  const { onallow, ondeny, onchoose, class: classes, ...props }: Props = $props()
</script>

<Card.Root class={['w-full', classes]} {...props}>
  <Card.Header>
    <Card.Title>{$dict.title}</Card.Title>
    <Card.Description>
      {$dict.description}
      <a id="consent-privacy-link" href={$dict.policy} class="underline underline-offset-3">{$dict.privacy}</a>
    </Card.Description>
  </Card.Header>
  <Card.Footer class="justify-between gap-2">
    <Button id="consent-choose-button" variant="ghost" class="text-muted-foreground" onclick={onchoose}>{$dict.choose}</Button>
    <div class="flex gap-2">
      <Button id="consent-deny-button" variant="outline" onclick={ondeny}>{$dict.reject}</Button>
      <Button id="consent-allow-button" onclick={onallow}>{$dict.accept}</Button>
    </div>
  </Card.Footer>
</Card.Root>
