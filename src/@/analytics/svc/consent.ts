import { gtag } from './ga'
import { NONE, type Categories } from './choice'

function state(granted: boolean) {
  return granted ? 'granted' : 'denied'
}

/**
 * Maps the consent categories onto the Consent Mode v2 signals.
 *
 * @param categories - What the visitor allows.
 * @returns The non-essential signals.
 */
export function signals(categories: Categories) {
  return {
    analytics_storage: state(categories.analytics),
    ad_storage: state(categories.ads),
    ad_user_data: state(categories.ads),
    ad_personalization: state(categories.ads),
  }
}

/**
 * Emits the `consent default` command: every non-essential signal denied, `security_storage`
 * granted, and a 500ms `wait_for_update` so a stored grant can be re-applied before tags
 * fire. Must run before `gtm.start`.
 */
export function consentDefault(): void {
  gtag('consent', 'default', {
    ...signals(NONE),
    security_storage: 'granted',
    wait_for_update: 500,
  })
}

/**
 * Emits a `consent update` with the signals of each category. `security_storage` (essential)
 * stays granted regardless. Idempotent — re-issuing the same state is harmless.
 *
 * @param categories - What the visitor allows.
 */
export function consentUpdate(categories: Categories): void {
  gtag('consent', 'update', signals(categories))
}
