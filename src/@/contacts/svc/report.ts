import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    /** A contact is added, by invitation or by name */
    contact_created: Record<string, never>
  }
}

export function created(): void {
  track('contact_created', {})
}
