import { describe, expect, it } from 'vitest'
import { resolveConsent } from './resolve'
import { ALL, CONSENT_VERSION, type Choice } from './choice'

const saved: Choice = { analytics: true, ads: false, at: 0, version: CONSENT_VERSION }

describe('resolveConsent', () => {
  it('should prompt inside the prior-consent zone while no choice is made', () => {
    expect(resolveConsent(true, null)).toBe('banner')
  })

  it('should grant everything outside the zone while no choice is made', () => {
    expect(resolveConsent(false, null)).toEqual(ALL)
  })

  it('should keep a choice made, inside the zone or out of it', () => {
    expect(resolveConsent(true, saved)).toEqual({ analytics: true, ads: false })
    expect(resolveConsent(false, saved)).toEqual({ analytics: true, ads: false })
  })
})
