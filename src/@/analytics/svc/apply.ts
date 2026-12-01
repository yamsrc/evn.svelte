import { save } from './store'
import * as landing from './landing'
import { consentUpdate } from './consent'
import * as chronicles from './chronicles'
import type { Categories } from './choice'

/**
 * Actuates a decision: emits the consent signals, lets Chronicles keep the visitor and the
 * session where `analytics` is granted, and tell the ad click the visit came from where `ads` is. Does NOT persist — used for the geo auto-grant path.
 *
 * @param categories - What non-essential storage is granted.
 */
export function apply(categories: Categories): void {
  consentUpdate(categories)
  chronicles.consent(categories.analytics)
  landing.consent(categories.ads)
}

/**
 * Records an explicit choice: persists it, then applies it.
 *
 * @param categories - What the visitor allowed.
 */
export function choose(categories: Categories): void {
  save(categories)
  apply(categories)
}
