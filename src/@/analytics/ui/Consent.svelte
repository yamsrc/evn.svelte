<script lang="ts">
  import { scale } from 'svelte/transition'
  import { backOut } from 'svelte/easing'
  import { tick } from 'svelte'
  import { ALL, NONE, choice, choose, privacy, track, type Categories } from '@/analytics'
  import { styles, transit } from '$lib/tools'
  import { open } from './store'
  import { dict } from './intl'
  import { CARD, GROWTH } from './Consent'
  import Choices from './Choices.svelte'
  import Banner from './Banner.svelte'

  // with no choice made, what is in force: nothing inside the prior-consent zone, all outside it
  const initial = $derived($choice ?? ($privacy ? NONE : ALL))

  // one card, whatever it holds: it springs to the size of what it shows and back
  const flight = styles(CARD, 'transition-spring')

  function customize() {
    void transit(async () => {
      open.set('choices')
      await tick()
    })
  }

  // told once the choice is in force, so the event is kept as the choice says
  function decide(categories: Categories, via: 'accept' | 'reject' | 'save') {
    choose(categories)
    track('consent_set', { ...categories, via })
    open.set(null)
  }
</script>

<!-- At the end of the screen, above the navigation and under what it opens. It grows out of that corner and goes back into it -->
{#if $open !== null}
  <div
    role="region"
    aria-label={$dict.title}
    class={[
      'fixed end-4 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-40 w-[calc(100%-2rem)] max-w-md',
      'origin-bottom-right rtl:origin-bottom-left',
    ]}
    in:scale={{ start: GROWTH.start, duration: GROWTH.in, easing: backOut }}
    out:scale={{ start: GROWTH.start, duration: GROWTH.out }}>
    <div style={$flight}>
      {#if $open === 'banner'}
        <Banner
          onallow={() => decide(ALL, 'accept')}
          ondeny={() => decide(NONE, 'reject')}
          onchoose={customize} />
      {:else}
        <Choices
          {initial}
          onsave={(categories) => decide(categories, 'save')}
          onallow={() => decide(ALL, 'accept')} />
      {/if}
    </div>
  </div>
{/if}

<style>
  /* the card grows or shrinks to its new size; what it holds keeps its own size, cut to the card as
     it goes, the old fading into the new rather than being stretched */
  :global(::view-transition-image-pair(consent-card)) {
    overflow: clip;
    border-radius: var(--radius-xl);
  }

  /* the ring of the card lies outside its box, where it is cut away with the rest: the box wears
     one of its own while it moves */
  :global(::view-transition-group(consent-card)) {
    border-radius: var(--radius-xl);
    outline: 1px solid color-mix(in oklab, var(--foreground) 10%, transparent);
  }

  :global(::view-transition-old(consent-card)),
  :global(::view-transition-new(consent-card)) {
    inline-size: auto;
    block-size: auto;
    inset-inline-start: 50%;
    translate: -50% 0;
  }
</style>
