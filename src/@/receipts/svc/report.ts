import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    /** The image of a receipt is stored; it is not read yet */
    receipt_uploaded: Record<string, never>
  }
}

export function uploaded(): void {
  track('receipt_uploaded', {})
}
