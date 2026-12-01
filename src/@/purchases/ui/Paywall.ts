import { having } from 'svas'
import { account } from '@/iam'
import { premium } from '@/accounts'
import { takeoff, transit } from '$lib/tools'
import { viewed } from '../svc/report'
import { open, cta as ctaStore, step, type CTA } from './store'

export const paywall = async (cta: CTA) => {
  const me = await having(account)

  if (!premium(me)) {
    ctaStore.set(cta)
    step.set('offer')

    if (cta.source !== undefined) takeoff(cta.source, 'paywall', 'transition-spring transition-morph')

    await transit(() => open.set(true))
    viewed(cta.benefit)
  } else
    cta.callback()
}
