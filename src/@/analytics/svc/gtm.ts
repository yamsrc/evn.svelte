// Google Tag Manager config (public, safe to ship client-side). GA4 Measurement ID,
// Ads conversion ID + labels live inside the container.
//
// Read straight from `import.meta.env` (statically replaced at build, tolerant of
// missing vars — unset → `undefined` → `''`, no build failure). The `VITE_` prefix is
// exposed to `import.meta.env` by Vite's default, so no custom `envPrefix` is needed.
//
// Imported as a namespace: `import * as gtm from './gtm'` → `gtm.id`, `gtm.load()`.

/** Container ID, one per environment (`VITE_GTM_ID`). */
export const id: string = import.meta.env.VITE_GTM_ID ?? ''

/** Environment snippet auth param (`VITE_GTM_AUTH`); empty for Live. Admin → Environments → Get Snippet. */
export const auth: string = import.meta.env.VITE_GTM_AUTH ?? ''

/** Environment snippet preview param (`VITE_GTM_PREVIEW`); empty for Live. */
export const preview: string = import.meta.env.VITE_GTM_PREVIEW ?? ''

/** Appends an object onto the dataLayer (the protocol GTM triggers read). */
function push(entry: Record<string, unknown>) {
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push(entry)
}

/**
 * Pushes a plain `{ event, ...params }` onto the dataLayer (params top-level) for the
 * container to trigger on (Ads conversions, GA4 tags, etc.). track() uses this only when
 * VITE_GA_ID is unset; when GA_ID is set, gtag's own push already surfaces the event in the
 * container (params under `eventModel.*`), so this path owns GA4 delivery only in GTM-only mode.
 *
 * @param name - Event name GTM triggers match on (e.g. `sign_up`).
 * @param params - Extra key/values merged into the pushed event object.
 */
export function event(name: string, params: Record<string, unknown> = {}) {
  push({ event: name, ...params })
}

/**
 * Queues the GTM bootstrap (`gtm.js`) onto the dataLayer.
 *
 * @returns The GTM container script URL to inject into `<head>`.
 */
export function load(): string {
  push({ 'gtm.start': Date.now(), event: 'gtm.js' })

  const src = new URL('https://www.googletagmanager.com/gtm.js')

  src.searchParams.set('id', id)

  // GTM Environment snippet — only present when targeting a non-Live environment.
  if (auth !== '' && preview !== '') {
    src.searchParams.set('gtm_auth', auth)
    src.searchParams.set('gtm_preview', preview)
    src.searchParams.set('gtm_cookies_win', 'x')
  }

  return src.href
}
