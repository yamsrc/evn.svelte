import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('$app/environment', () => ({ browser: true }))

const sent: Array<{ path: string; init: { credentials?: string; body: { visitor?: string; session: string; sent: number; events: Array<{ name: string; time: number; payload?: object }> }; keepalive: boolean } }> = []
let failures = 0

vi.mock('@/net', () => ({
  origin: {
    resource: (path: string) => ({
      json: async (init: never) => {
        if (failures > 0) {
          failures--
          throw new Error('network')
        }

        sent.push({ path, init })

        return { accepted: 1 }
      },
    }),
  },
}))

function storage() {
  const items = new Map<string, string>()

  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
    has: (key: string) => items.has(key),
  }
}

let local: ReturnType<typeof storage>
let session: ReturnType<typeof storage>

async function load() {
  vi.resetModules()
  vi.stubEnv('VITE_CHRONICLES', 'true')

  return await import('./chronicles')
}

describe('chronicles', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sent.length = 0
    failures = 0
    local = storage()
    session = storage()
    vi.stubGlobal('localStorage', local)
    vi.stubGlobal('sessionStorage', session)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('should send nothing where it is not on', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_CHRONICLES', '')

    const chronicles = await import('./chronicles')

    chronicles.consent(true)
    chronicles.encounter('sign_up', { method: 'email' })
    await vi.runAllTimersAsync()

    expect(sent).toEqual([])
  })

  it('should hold what is queued until consent is resolved', async () => {
    const chronicles = await load()

    chronicles.encounter('sign_up')
    await vi.runAllTimersAsync()

    expect(sent).toEqual([])

    chronicles.pending()
    await vi.runAllTimersAsync()

    expect(sent).toHaveLength(1)
  })

  it('should keep nothing on the device without consent', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.encounter('page_view', { path: '/' })
    chronicles.encounter('page_view', { path: '/pricing' })
    await vi.runAllTimersAsync()

    const [{ path, init }] = sent

    expect(path).toBe('/chronicles/encounters/')
    expect(init.keepalive).toBe(true)
    expect(init.credentials).toBeUndefined()
    expect(init.body).not.toHaveProperty('visitor')
    expect(typeof init.body.session).toBe('string')
    expect(init.body.events.map((event) => event.name)).toEqual(['page_view', 'page_view'])
    expect(local.has('analytics:visitor')).toBe(false)
    expect(session.has('analytics:session')).toBe(false)
  })

  it('should keep the visitor and the session once analytics is granted', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.encounter('page_view', { path: '/' })
    await vi.runAllTimersAsync()

    const before = sent[0].init.body.session

    chronicles.consent(true)
    chronicles.encounter('page_view', { path: '/pricing' })
    await vi.runAllTimersAsync()

    const after = sent[1].init.body

    expect(after.session).toBe(before)
    expect(after.visitor).toBe(local.getItem('analytics:visitor'))
    expect(JSON.parse(session.getItem('analytics:session')!).id).toBe(before)
  })

  it('should drop what the device keeps when consent is withdrawn', async () => {
    const chronicles = await load()

    chronicles.consent(true)
    chronicles.encounter('page_view', { path: '/' })
    await vi.runAllTimersAsync()

    chronicles.consent(false)
    chronicles.encounter('page_view', { path: '/' })
    await vi.runAllTimersAsync()

    expect(sent[1].init.body).not.toHaveProperty('visitor')
    expect(sent[1].init.body.session).toBe(sent[0].init.body.session)
    expect(local.has('analytics:visitor')).toBe(false)
    expect(session.has('analytics:session')).toBe(false)
  })

  it('should start a new session after half an hour idle', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.encounter('page_view', { path: '/' })
    await vi.runAllTimersAsync()
    vi.advanceTimersByTime(31 * 60 * 1000)
    chronicles.encounter('page_view', { path: '/' })
    await vi.runAllTimersAsync()

    expect(sent[1].init.body.session).not.toBe(sent[0].init.body.session)
  })

  it('should send to the route of the identity', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.identify('a1b2')
    chronicles.encounter('login')
    await vi.runAllTimersAsync()

    expect(sent[0].path).toBe('/chronicles/encounters/a1b2/')
    expect(sent[0].init.credentials).toBe('include')
  })

  it('should send what was queued as whose it was', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.encounter('page_view', { path: '/' })
    chronicles.identify('a1b2')
    await vi.runAllTimersAsync()

    expect(sent[0].path).toBe('/chronicles/encounters/')
  })

  it('should send a full batch without waiting', async () => {
    const chronicles = await load()

    chronicles.pending()

    for (let i = 0; i < 20; i++) chronicles.encounter('page_view', { path: '/' })

    await vi.advanceTimersByTimeAsync(0)

    expect(sent).toHaveLength(1)
    expect(sent[0].init.body.events).toHaveLength(20)
  })

  it('should send a batch before it passes the budget of keepalive', async () => {
    const chronicles = await load()

    chronicles.pending()

    for (let i = 0; i < 5; i++) chronicles.encounter('page_view', { text: 'x'.repeat(10_000) })

    await vi.runAllTimersAsync()

    expect(sent.length).toBeGreaterThan(1)

    for (const { init } of sent) expect(JSON.stringify(init.body).length).toBeLessThan(33 * 1024)
  })

  it('should send a failure once more, with the same events', async () => {
    const chronicles = await load()

    failures = 1
    chronicles.pending()
    chronicles.encounter('sign_up')
    await vi.runAllTimersAsync()

    expect(sent).toHaveLength(1)
    expect(sent[0].init.body.events[0].name).toBe('sign_up')
  })

  it('should send a page view by its path, never its query or title', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.view(new URL('https://example.com/reset?token=secret'))
    await vi.runAllTimersAsync()

    expect(sent[0].init.body.events[0].payload).toEqual({ path: '/reset', route: null })
  })

  it('should say when the batch was sent, no earlier than its events', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.encounter('sign_up')
    await vi.runAllTimersAsync()

    const { body } = sent[0].init

    expect(typeof body.sent).toBe('number')
    expect(body.events[0].time).toBeLessThanOrEqual(body.sent)
  })

  it('should send an event as no later than the batch, though the clock was set back', async () => {
    const chronicles = await load()

    chronicles.pending()
    vi.setSystemTime(Date.now() + 60_000)
    chronicles.encounter('sign_up')
    vi.setSystemTime(Date.now() - 120_000)
    await vi.runAllTimersAsync()

    const { body } = sent[0].init

    expect(body.events[0].time).toBe(body.sent)
  })

  it('should go on with the session an earlier page of the tab kept', async () => {
    session.setItem('analytics:session', JSON.stringify({ id: 'earlier', at: Date.now() - 60_000 }))

    const chronicles = await load()

    chronicles.encounter('page_view', { path: '/' })
    chronicles.consent(true)
    await vi.runAllTimersAsync()

    expect(sent[0].init.body.session).toBe('earlier')
  })

  it('should not go on with a session over before the page', async () => {
    session.setItem('analytics:session', JSON.stringify({ id: 'earlier', at: Date.now() - 31 * 60_000 }))

    const chronicles = await load()

    chronicles.encounter('page_view', { path: '/' })
    chronicles.consent(true)
    await vi.runAllTimersAsync()

    expect(sent[0].init.body.session).not.toBe('earlier')
  })

  it('should send the route a page is, without its layout groups and matchers', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.view(new URL('https://example.com/contacts/groups/01a1/'), '/(private)/contacts/groups/[id=id]')
    chronicles.view(new URL('https://example.com/'), '/(public)')
    await vi.runAllTimersAsync()

    const [first, second] = sent[0].init.body.events

    expect(first.payload).toEqual({ path: '/contacts/groups/01a1/', route: '/contacts/groups/[id]' })
    expect(second.payload).toEqual({ path: '/', route: '/' })
  })

  it('should send what the page runs in with its view', async () => {
    const chronicles = await load()

    chronicles.pending()
    chronicles.view(new URL('https://example.com/'), '/(public)', 'android_shell')
    await vi.runAllTimersAsync()

    expect(sent[0].init.body.events[0].payload).toEqual({ path: '/', route: '/', platform: 'android_shell' })
  })
})
