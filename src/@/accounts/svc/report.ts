import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    /** The app is explored as a demo account */
    demo_started: Record<string, never>
  }
}

export function demoed(): void {
  track('demo_started', {})
}
