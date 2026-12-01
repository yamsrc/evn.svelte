import { describe, expect, it } from 'vitest'
import { zone } from './zone'

describe('zone', () => {
  it.each([
    ['DE', true],
    ['GB', true],
    ['CH', true],
    ['US', false],
    ['AE', false],
  ])('%s → %s', (country, expected) => {
    expect(zone(country)).toBe(expected)
  })

  it.each([undefined, 'XX', 'T1'])('should hold a country not known (%s)', (country) => {
    expect(zone(country)).toBe(true)
  })
})
