import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    expense_created: Record<string, never>
    /** An expense is created of a receipt */
    receipt_completed: Record<string, never>
  }
}

export function created(receipt: boolean): void {
  track('expense_created', {})

  if (receipt) track('receipt_completed', {})
}
