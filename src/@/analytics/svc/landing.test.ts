import { beforeEach, describe, expect, it, vi } from 'vitest'

const told: Array<[string, object | undefined]> = []

vi.mock('./chronicles', () => ({ encounter: (name: string, payload?: object) => told.push([name, payload]) }))

async function load() {
  vi.resetModules()

  return await import('./landing')
}

const AD = 'https://evnly.com/?utm_source=google&utm_medium=cpc&gad_source=1&gad_campaignid=42&gclid=abc&_gl=1*x&theme=dark'

describe('landing', () => {
  beforeEach(() => {
    told.length = 0
  })

  it('should tell the campaign of the link the app started on, and nothing else of it', async () => {
    const { land } = await load()

    land(new URL(AD))

    expect(told).toEqual([['landed', { utm_source: 'google', utm_medium: 'cpc', gad_source: '1', gad_campaignid: '42' }]])
  })

  it('should tell the ad click once ads are granted', async () => {
    const { land, consent } = await load()

    land(new URL(AD))
    consent(true)
    consent(true)

    expect(told).toEqual([
      ['landed', expect.any(Object)],
      ['ad_click', { gclid: 'abc' }],
    ])
  })

  it('should tell the ad click where ads were granted before the page', async () => {
    const { land, consent } = await load()

    consent(true)
    land(new URL(AD))

    expect(told.map(([name]) => name)).toEqual(['landed', 'ad_click'])
  })

  it('should not tell the ad click where ads are not granted', async () => {
    const { land, consent } = await load()

    land(new URL(AD))
    consent(false)

    expect(told.map(([name]) => name)).toEqual(['landed'])
  })

  it('should tell nothing of a link with no campaign', async () => {
    const { land, consent } = await load()

    consent(true)
    land(new URL('https://evnly.com/apps/?tab=all&utm_source='))

    expect(told).toEqual([])
  })

  it('should drop a value longer than any campaign sets', async () => {
    const { land } = await load()

    land(new URL(`https://evnly.com/?utm_source=google&utm_term=${'a'.repeat(513)}`))

    expect(told).toEqual([['landed', { utm_source: 'google' }]])
  })
})
