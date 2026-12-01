import { origin } from '@/net'
import { browser } from '$app/environment'

/**
 * Toa Chronicles — the app's own API keeps what the client sends as *encounters*. Opt-in by
 * `VITE_CHRONICLES=true`; the API has to serve `/chronicles/encounters/`.
 *
 * Every encounter is sent, consent or not: consent decides only what the device keeps. Without it,
 * nothing is written — no visitor, and a session that lives in memory, which a SvelteKit app keeps
 * across navigations and loses on reload. With it, the session is kept in sessionStorage and the
 * visitor in localStorage.
 */
export const enabled: boolean = import.meta.env.VITE_CHRONICLES === 'true' &&
  typeof crypto.randomUUID === 'function' // not in an insecure context, nor in old browsers

interface Encounter {
  id: string
  name: string
  time: number
  payload?: object
}

interface Batch {
  /** absent where the device may keep none */
  visitor?: string
  session: string
  events: Encounter[]
}

interface Place {
  path: string
  route: string | null
}

interface Session {
  id: string
  /** when the session was last active, in ms */
  at: number
}

const VISITOR = 'analytics:visitor'
const SESSION = 'analytics:session'

/** a session idle this long is over */
const IDLE = 30 * 60 * 1000

/** a batch goes once it holds this many events, or after this long */
const EVENTS = 20
const WAIT = 5000

/**
 * A batch goes before its body passes this: `keepalive` requests in flight on a page share a
 * budget of 64 KiB, past which the browser refuses one.
 */
const BYTES = 32 * 1024

const queue: Encounter[] = []
let size = 0
let timer: ReturnType<typeof setTimeout> | null = null

/** whether the device may keep the visitor and the session */
let kept = false

/** whether consent has been resolved, before which only a page that closes sends */
let settled = false

let identity: string | null = null
let memory: Session | null = null

/**
 * Queues an encounter.
 *
 * @param name - lowercase letters, digits and underscores, from a letter.
 * @param payload - what the encounter carries.
 */
export function encounter(name: string, payload?: object): void {
  if (!browser || !enabled) return

  const event: Encounter = { id: crypto.randomUUID(), name, time: Date.now() }

  if (payload !== undefined) event.payload = payload

  const bytes = JSON.stringify(event).length

  if (size + bytes > BYTES) flush()

  queue.push(event)
  size += bytes
  touch()

  if (queue.length >= EVENTS) flush()
  else timer ??= setTimeout(flush, WAIT)
}

/** The page shown last, which `page_left` tells of */
let here: Place | null = null

/**
 * A page shown: its path, never its query, which may carry what identifies someone, and its route —
 * the page it is whatever the ids in its path, as `/contacts/groups/[id]`. Never its title, which
 * may carry a name.
 *
 * @param url - The page's URL.
 * @param route - The SvelteKit route id, `null` where none matched.
 * @param platform - What the page runs in: the shell of an app store, an installed web app, or a browser.
 */
export function view(url: URL, route: string | null = null, platform?: string): void {
  here = { path: url.pathname, route: route === null ? null : bare(route) }
  encounter('page_view', { ...here, ...(platform === undefined ? {} : { platform }) })
}

/** A route id without its layout groups and the matchers of its parameters, which tell no page */
function bare(route: string): string {
  const path = route.replace(/\/\([^/]+\)/g, '').replace(/\[([^\]=]+)=[^\]]+\]/g, '[$1]')

  return path === '' ? '/' : path
}

/**
 * Whether the device may keep the visitor and the session. Granted, the session in memory moves
 * to sessionStorage; withdrawn, both are dropped and the session goes on in memory.
 *
 * @param granted - Whether `analytics` is granted.
 */
export function consent(granted: boolean): void {
  if (!browser || !enabled) return

  const current = granted && !kept ? resumed(session()) : session()

  kept = granted
  settled = true

  if (granted) {
    store(sessionStorage, SESSION, JSON.stringify(current))
    visitor()
  } else {
    memory = current
    store(sessionStorage, SESSION, null)
    store(localStorage, VISITOR, null)
  }

  if (queue.length > 0) timer ??= setTimeout(flush, WAIT)
}

/** Consent is pending: what is queued may go, with nothing kept. */
export function pending(): void {
  settled = true

  if (queue.length > 0) timer ??= setTimeout(flush, WAIT)
}

/**
 * Whose the following encounters are.
 *
 * @param id - The account id, or `null` on sign-out.
 */
export function identify(id: string | null): void {
  if (identity !== id) flush()

  identity = id
}

/**
 * Sends what is queued, as `keepalive` so it outlives the page. Called with `closing` as the page
 * goes away, when it sends even before consent has been resolved.
 *
 * @param closing - Whether the page is going away.
 */
export function flush(closing = false): void {
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }

  if (queue.length === 0 || (!settled && !closing)) return

  const events = queue.splice(0)
  const batch: Batch = { session: session().id, events }

  if (kept) batch.visitor = visitor()

  size = 0

  void send(identity, batch)
}

/**
 * Sets up what the page sends as it goes: `page_left`, and whatever is still queued.
 */
export function start(): void {
  if (!browser || !enabled) return

  addEventListener('pagehide', () => {
    encounter('page_left', here ?? { path: location.pathname, route: null })
    flush(true)
  })

  // a page hidden may never be shown again, and mobile browsers fire no `pagehide` then
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true)
  })
}

/**
 * A failure is sent once more with the same ids, which the server keeps once, then dropped. Each
 * request says when it was sent by the device's clock, which the server places the events by: an
 * event is no later than that, though the clock was set back since.
 */
async function send(identity: string | null, batch: Batch): Promise<void> {
  // the route of an identity takes its token, which `origin` attaches to what includes credentials
  const path = identity === null ? '/chronicles/encounters/' : `/chronicles/encounters/${identity}/`
  const credentials: RequestCredentials | undefined = identity === null ? undefined : 'include'

  for (let attempt = 0; attempt < 2; attempt++)
    try {
      const sent = Date.now()
      const events = batch.events.map((event) => ({ ...event, time: Math.min(event.time, sent) }))
      const body = { ...batch, sent, events }
      const reply = await origin.resource(path).json({ method: 'POST', body, keepalive: true, credentials })

      if (!(reply instanceof Error)) return
    } catch {
      // a network failure: the request never reached the service
    }
}

/**
 * The tab's session kept by an earlier page, where it is not over: a page begins one in memory
 * until consent is known, and that is the same session going on, not a new one.
 */
function resumed(current: Session): Session {
  const stored = parse(load(sessionStorage, SESSION))

  return stored !== null && current.at - stored.at <= IDLE ? { id: stored.id, at: current.at } : current
}

/** The session, started anew after a while idle, and touched by every encounter. */
function session(): Session {
  const now = Date.now()
  let current = kept ? parse(load(sessionStorage, SESSION)) : memory

  if (current === null || now - current.at > IDLE) current = { id: crypto.randomUUID(), at: now }

  return current
}

function touch(): void {
  const current = { ...session(), at: Date.now() }

  if (kept) store(sessionStorage, SESSION, JSON.stringify(current))
  else memory = current
}

function visitor(): string {
  let id = load(localStorage, VISITOR)

  if (id === null) {
    id = crypto.randomUUID()
    store(localStorage, VISITOR, id)
  }

  return id
}

function parse(json: string | null): Session | null {
  if (json === null) return null

  try {
    const value = JSON.parse(json) as Session

    return typeof value.id === 'string' && typeof value.at === 'number' ? value : null
  } catch {
    return null
  }
}

// storage may be unavailable — private mode, blocked site data — and what is not kept is not lost
function load(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

function store(storage: Storage, key: string, value: string | null): void {
  try {
    if (value === null) storage.removeItem(key)
    else storage.setItem(key, value)
  } catch {
    // see `load`
  }
}
