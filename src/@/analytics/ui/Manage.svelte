<script lang="ts">
  import { Cookie } from '@lucide/svelte'
  import { platform } from '@/analytics'
  import { Button } from '$ui/button'
  import { open } from './store'
  import { dict } from './intl'

  function manage() {
    open.set('choices')
  }
</script>

<!-- the cookie settings, wherever the visitor is and whether or not they were asked; not in the shell of
     the App Store, where nothing is granted -->
{#if platform !== 'ios_shell'}
  <Button id="consent-manage-button" variant="ghost" size="sm" class="text-muted-foreground" onclick={manage}>
    <Cookie />
    {$dict.manage}
  </Button>
{/if}
