import { track } from '@/analytics'
import type { BenefitType } from '../ui/Benefit'

/** `free` is granted by time zone, `ios` is the App Store, `google` is Play Billing */
export type PurchaseMethod = 'free' | 'ios' | 'stripe' | 'google'

declare module '@/analytics' {
  interface Events {
    /** The paywall is shown, for the sake of which benefit */
    paywall_viewed: { source: BenefitType }
    purchase_completed: { method: PurchaseMethod }
  }
}

export function viewed(source: BenefitType): void {
  track('paywall_viewed', { source })
}

export function completed(method: PurchaseMethod): void {
  track('purchase_completed', { method })
}
