import { geo } from '@/geo'
import { open } from './ui'
import {
  apply,
  chronicles,
  consentDefault,
  ga,
  gtm,
  NONE,
  platform,
  platformProperty,
  privacy,
  read,
  resolveConsent,
  restore,
  track,
  type Decision,
  type Platform,
} from './svc'

async function zone(): Promise<boolean> {
  const region = await geo()

  // A failed lookup is the privacy-safe path: in the zone, so the banner asks.
  return region instanceof Error ? true : region.privacy
}

export async function settle(surface: Platform, force?: boolean): Promise<Decision> {
  if (surface === 'ios_shell') {
    apply(NONE)

    return NONE
  }

  const isPrivate = force ?? (await zone())

  privacy.set(isPrivate)

  const decision = resolveConsent(isPrivate, read())

  if (decision === 'banner') {
    open.set('banner')
    chronicles.pending()
  } else apply(decision)

  return decision
}

export async function rc() {
  if (ga.id === '' && gtm.id === '' && !chronicles.enabled) return

  chronicles.start()
  consentDefault()
  platformProperty()
  restore()

  // every view the card comes to, however it got there
  open.subscribe((view) => {
    if (view !== null) track('consent_viewed', { view })
  })

  await settle(platform)
}
