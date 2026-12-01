/** The consent categories a visitor decides on. Essential storage is not a choice. */
export interface Categories {
  /** Measurement — `analytics_storage`. */
  analytics: boolean
  /** Advertising — `ad_storage`, `ad_user_data`, `ad_personalization`. */
  ads: boolean
}

/** A persisted explicit choice, stamped with when it was made and the schema version. */
export interface Choice extends Categories {
  at: number
  version: string
}

export const CONSENT_VERSION = '2'

export const MAX_AGE = 365 * 24 * 60 * 60 * 1000

export const ALL: Categories = { analytics: true, ads: true }

export const NONE: Categories = { analytics: false, ads: false }

/**
 * A stored choice is honoured only on a matching `CONSENT_VERSION` and within `MAX_AGE`.
 *
 * @param choice - The persisted choice.
 * @param now - Current epoch ms.
 * @returns Whether the choice is still valid.
 */
export function valid(choice: Choice, now: number): boolean {
  return choice.version === CONSENT_VERSION &&
    typeof choice.analytics === 'boolean' &&
    typeof choice.ads === 'boolean' &&
    now - choice.at < MAX_AGE
}
