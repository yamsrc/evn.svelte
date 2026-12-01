import { browser } from '$app/environment'
import { platform } from './platform'
import * as landing from './landing'
import * as gtm from './gtm'
import * as ga from './ga'
import * as chronicles from './chronicles'

/**
 * Open registry of trackable events and their parameter shapes. `@/analytics` owns only its
 * own events; domains augment it via declaration merging (`declare module '@/analytics'`),
 * keeping the dependency direction domain → analytics. Mirrors GA4's flat event namespace.
 */
export interface Events {
  /** the cookie card shows one of its views: from the bootstrap, the banner, or the cookie settings */
  consent_viewed: { view: 'banner' | 'choices' }
  /** a choice is made on the cookie card, and by what */
  consent_set: { analytics: boolean; ads: boolean; via: 'accept' | 'reject' | 'save' }
}

/**
 * Dispatches a custom event. No-op during SSR.
 *
 * Sent to Chronicles where it is on, as an encounter of this name with `params` as its payload,
 * and to Google, routed by priority (gtag wins):
 * - VITE_GA_ID set → GA4 via gtag. The same dataLayer push also surfaces in a loaded
 *   GTM container as a Custom Event of this name (params nested under `eventModel.*`), so
 *   Ads conversions can trigger on it too.
 * - else VITE_GTM_ID set → a plain `{ event, ...params }` push (params top-level) for the
 *   container; GA4 is then delivered by the container's own GA4 tag.
 *
 * Either way the container can trigger on the event — only param location differs
 * (`eventModel.method` via gtag vs `method` via the GTM path).
 *
 * @param event - The event name (e.g. `sign_up`).
 * @param params - Extra parameters sent with the event.
 */
export function track<K extends keyof Events>(event: K, params: Events[K]) {
  if (!browser)
    return

  chronicles.encounter(event, params ?? undefined)
  google(event, params)
}

function google(event: string, params: object | undefined) {
  if (ga.id !== '') ga.gtag('event', event, params)
  else if (gtm.id !== '') gtm.event(event, (params ?? {}) as Record<string, unknown>)
}

/**
 * Tracks a page view. The first page is Chronicles' alone: GA and GTM count it by their own config;
 * it also tells where the visit came from (`landing`). The query is left out: that of an invitation
 * holds its code.
 *
 * @param url - The page URL.
 * @param first - Whether it is the page the app started on.
 * @param route - The SvelteKit route id of the page, `null` where none matched.
 */
export function pageview(url: URL, first = false, route: string | null = null) {
  if (!browser)
    return

  chronicles.view(url, route, platform)

  if (first) landing.land(url)
  else google('page_view', { page_location: url.origin + url.pathname })
}
