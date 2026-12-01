import { browser } from '$app/environment'
import { event, id as gtmId } from './gtm'
import { gtag, id as gaId } from './ga'
import * as chronicles from './chronicles'

/** Whether `rc()` has set the consent defaults: before it, an id is only remembered */
let started = false

/** Whose the events are: `@/iam` tells it as the app starts, and keeps it on the device itself */
let current: string | null = null

/** The id last sent: the same one is not sent again */
let sent: string | null = null

/**
 * Ties every following event to an account: GA4's `user_id` and the `account_id` user property,
 * and the route of the identity Chronicles sends to.
 * The id must be opaque — never an email, a name or anything else that identifies a person.
 *
 * Called before `rc()`, it is applied by `rc()`, after the consent defaults.
 *
 * @param id - The account id, or `null` on sign-out.
 */
export function identify(id: string | null): void {
  if (!browser) return

  current = id

  if (started) send(id)
}

/** Applies the remembered id. Run by `rc()` after the consent defaults, before `gtm.start`. */
export function restore(): void {
  started = true
  send(current)
}

function send(id: string | null): void {
  if (id === sent) return

  sent = id

  chronicles.identify(id)

  if (gaId !== '') {
    gtag('set', { user_id: id })
    gtag('set', 'user_properties', { account_id: id })
  }

  // GTM reads the id as a Data Layer Variable; `undefined` clears it from the data model.
  if (gtmId !== '') event('identify', { user_id: id ?? undefined })
}
