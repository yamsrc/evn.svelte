<script lang="ts">
  import {
    account as iam,
    authenticated,
    greeting,
    loggedIn,
    method,
    processing,
    signedUp,
    type Method,
  } from '@/iam'
  import { cn } from '$lib/utils'
  import { inApp } from '$lib/tools'
  import { locales } from '$lib/intl'
  import { Loader } from '$com/loader'
  import { browser } from '$app/environment'
  import Refresh from './Refresh.svelte'
  import Languages from './Languages.svelte'
  import InApp from './InApp.svelte'
  import Authentication from './Authentication.svelte'
  import type { Props } from './Authenticated'
  import type { AccountLike } from './AccountLike'

  const { children, screen, account, oidc, oncreate, onauthenticate }: Props = $props()

  function created(account: AccountLike, method: Method) {
    signedUp(method)
    oncreate?.(account, method)
  }

  function verified(method: Method) {
    loggedIn(method)
    onauthenticate?.(method)
  }
</script>

{#snippet authentication()}
  {#if $iam}
    <Refresh account={$iam} method={$method} onauthenticate={verified} />
  {:else if inApp}
    <InApp />
  {:else}
    <Authentication
      class={cn('scale-0 transition-transform', browser && 'scale-100')}
      {account}
      {oidc}
      oncreate={created}
      onauthenticate={verified}
    />
  {/if}
{/snippet}

{#if browser && $authenticated}
  {@render children()}
{:else if $greeting || $processing || !browser}
  <div class="flex items-center justify-center h-screen">
    <Loader />
  </div>
{:else if screen}
  {@render screen({ authentication })}
{:else}
  {#if locales.length > 1}
    <Languages />
  {/if}
  <div class="flex items-center justify-center pt-[14vh] px-4 max-w-sm mx-auto">
    {@render authentication()}
  </div>
{/if}
