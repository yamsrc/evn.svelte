import { identify, track } from '@/analytics'
import { account, type Method } from './store'

/**
 * Augments the analytics event registry with the IAM events. `@/iam` owns these names and their
 * parameter types; the dependency direction stays domain → analytics.
 */
declare module '@/analytics' {
  interface Events {
    /** An account got its first credential: a new one, or a managed one its owner took over */
    sign_up: { method: Method }
    /** An existing account signed in, not a session restored */
    login: { method: Method }
  }
}

// every event is the account's from the moment it exists
account.subscribe((account) => identify(account?.id ?? null))

export function signedUp(method: Method): void {
  track('sign_up', { method })
}

export function loggedIn(method: Method): void {
  track('login', { method })
}
