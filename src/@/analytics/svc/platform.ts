import { android, ios, shell, standalone } from '$lib/tools'
import { gtag } from './ga'

export type Platform = 'ios_shell' | 'android_shell' | 'standalone' | 'web'

function detect(): Platform {
  if (ios && shell) return 'ios_shell'

  if (android && shell) return 'android_shell'

  if (standalone) return 'standalone'

  return 'web'
}

export const platform: Platform = detect()

/** Sets the `platform` user property. Must run before `gtm.start`. */
export function platformProperty(): void {
  gtag('set', 'user_properties', { platform })
}
