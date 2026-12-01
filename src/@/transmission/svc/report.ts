import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    push_granted: { channel: string }
    push_denied: { channel: string }
  }
}

/** The answer to the request for push notifications, made through `channel` */
export function answered(granted: boolean, channel: string): void {
  track(granted ? 'push_granted' : 'push_denied', { channel })
}
