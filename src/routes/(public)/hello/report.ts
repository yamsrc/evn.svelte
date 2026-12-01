import { track } from '@/analytics'

export type HelloCta =
  | 'start-splitting'
  | 'install-app'
  | 'app-store'
  | 'google-play'
  | 'browser'
  | 'groups'
  | 'invite'

declare module '@/analytics' {
  interface Events {
    /** A call to action of the landing page is followed */
    hello_cta: { name: HelloCta }
  }
}

export function cta(name: HelloCta): void {
  track('hello_cta', { name })
}
