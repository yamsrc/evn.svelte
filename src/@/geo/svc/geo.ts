import { query } from '$lib/tools'
import { dev } from '$app/environment'
import { get, type Geo } from './net'

/**
 * Whether the visitor is in the prior-consent zone. In dev, `?privacy=0|1` forces the result for
 * banner testing.
 */
export async function geo(): Promise<Geo | Error> {
  if (dev) {
    const override = query('privacy')

    if (override !== null) return { privacy: override !== '0' }
  }

  return await get()
}
