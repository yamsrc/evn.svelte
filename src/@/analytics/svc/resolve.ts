import { ALL, type Categories, type Choice } from './choice'

export type Decision = Categories | 'banner'

/**
 * The Consent Mode v2 §6.6.1 decision table (pure). An explicit saved choice wins wherever the
 * visitor is, so the cookie settings hold outside the prior-consent zone too; without one we
 * auto-grant outside the zone, and prompt inside it. Geo I/O and the `eaa` write live in the
 * bootstrap (`rc`), not here.
 *
 * @param privacy - Whether the visitor is in the prior-consent zone.
 * @param saved - The persisted explicit choice, or `null` when absent.
 * @returns The categories to apply, or `'banner'` to prompt.
 */
export function resolveConsent(privacy: boolean, saved: Choice | null): Decision {
  if (saved !== null) return { analytics: saved.analytics, ads: saved.ads }

  if (!privacy) return ALL

  return 'banner'
}
