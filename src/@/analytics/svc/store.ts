import { writable } from 'svelte/store'
import { browser } from '$app/environment'
import * as cookie from './cookie'
import * as chronicles from './chronicles'
import { CONSENT_VERSION, MAX_AGE, valid, type Categories, type Choice } from './choice'

const NAME = 'analytics_consent'

function load(): Choice | null {
  if (!browser) return null

  const json = cookie.read(NAME)

  if (json === null) return null

  try {
    const parsed = JSON.parse(json) as Choice

    return valid(parsed, Date.now()) ? parsed : null
  } catch {
    return null
  }
}

/**
 * The visitor's explicit choice. Persisted in a first-party cookie on the registrable domain,
 * so one answer covers every host under it.
 */
export const choice = writable<Choice | null>(load())

export const privacy = writable(false)

/**
 * Reads the persisted choice.
 *
 * @returns The current valid choice, or `null` when absent, version-stale, or older than `MAX_AGE`.
 */
export function read(): Choice | null {
  const current = load()

  choice.set(current)

  return current
}

/**
 * Persists an explicit choice, stamped with the current version and time.
 *
 * @param categories - What the visitor allowed.
 */
export function save(categories: Categories): void {
  const current: Choice = { analytics: categories.analytics, ads: categories.ads, at: Date.now(), version: CONSENT_VERSION }

  cookie.write(NAME, JSON.stringify(current), MAX_AGE)
  choice.set(current)
}

/** Forgets the choice, so the visitor is asked again; until then, the device keeps nothing. */
export function forget(): void {
  cookie.write(NAME, null, 0)
  choice.set(null)
  chronicles.consent(false)
}
