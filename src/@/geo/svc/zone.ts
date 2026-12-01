/** Where consent is asked for before anything is kept: the EEA, the United Kingdom and Switzerland */
const COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV',
  'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
])

/** What the edge answers for an address it cannot place, and for Tor */
const UNKNOWN = new Set(['XX', 'T1'])

/**
 * Whether a country is in the prior-consent zone. One that is not known is.
 *
 * @param country - ISO 3166-1 alpha-2.
 */
export function zone(country: string | undefined): boolean {
  return country === undefined || UNKNOWN.has(country) || COUNTRIES.has(country)
}
