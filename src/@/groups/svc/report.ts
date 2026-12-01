import { track } from '@/analytics'

declare module '@/analytics' {
  interface Events {
    group_created: Record<string, never>
  }
}

export function created(): void {
  track('group_created', {})
}
