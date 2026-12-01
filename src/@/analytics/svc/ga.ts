import { browser } from '$app/environment'

/**
 * gtag shim — enqueues a command onto the shared `dataLayer` for our own gtag.js
 * (loaded by `load`) to read. Must push the `arguments` object (not an array): gtag.js
 * only recognizes Arguments as commands, a plain array is silently ignored.
 *
 * @param args - The gtag command and its arguments, e.g. `'event', 'sign_up', { method }`.
 */
export function gtag(...args: unknown[]): void

export function gtag(): void {
  if (!browser)
    return

  window.dataLayer ??= []
  window.dataLayer.push(arguments)
}

// GA4 Measurement ID (`VITE_GA_ID`, a `G-…`). Loading gtag.js directly + `gtag('config')`
// is what makes `gtag('event', …)` reach GA4 — custom events with arbitrary params, no GTM
// variable wiring.
//
// Takes priority over GTM in track(): when set, events go to GA4 here via gtag — and the same
// push also reaches a loaded GTM container as a Custom Event (params under `eventModel.*`), so
// Ads can trigger on it. If the container also maps these to a GA4 tag it double-counts in GA4
// — drop that tag (and don't load `G-` twice).
export const id: string = import.meta.env.VITE_GA_ID ?? ''

/**
 * Queues the GA4 config commands (`js`, `config`) via gtag.
 *
 * @returns The gtag.js script URL to inject into `<head>`.
 */
export function load(): string {
  gtag('js', new Date())
  gtag('config', id)

  return `https://www.googletagmanager.com/gtag/js?id=${id}`
}
