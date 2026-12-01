// First-party cookies on the registrable domain, so that sibling hosts (`example.com`,
// `app.example.com`) share them. The domain is found the way gtag's `cookie_domain: 'auto'`
// finds it: the highest domain that accepts a write, else a host-only cookie.

const PROBE = 'analytics_probe'

let found: string | null | undefined

function attributes(domain: string | null, seconds: number): string {
  const parts = ['path=/', `max-age=${seconds}`, 'samesite=lax']

  if (domain !== null) parts.push(`domain=${domain}`)

  if (location.protocol === 'https:') parts.push('secure')

  return parts.join('; ')
}

/**
 * Finds the highest domain of the current host that accepts a cookie — `example.com` for
 * `app.example.com` — skipping public suffixes, which the browser refuses.
 *
 * @returns The domain, or `null` for a host-only cookie (an IP, `localhost`, a refusal).
 */
export function domain(): string | null {
  if (found !== undefined) return found

  const labels = location.hostname.split('.')

  found = null

  if (labels.length < 2 || /^[\d.]+$|:/.test(location.hostname)) return found

  for (let i = labels.length - 2; i >= 0; i--) {
    const candidate = labels.slice(i).join('.')

    document.cookie = `${PROBE}=1; ${attributes(candidate, 10)}`

    if (read(PROBE) === '1') {
      document.cookie = `${PROBE}=; ${attributes(candidate, 0)}`
      found = candidate

      break
    }
  }

  return found
}

/**
 * Reads a cookie.
 *
 * @param name - Cookie name.
 * @returns The decoded value, or `null` when absent.
 */
export function read(name: string): string | null {
  for (const pair of document.cookie.split('; ')) {
    const at = pair.indexOf('=')

    if (pair.slice(0, at) === name) return decodeURIComponent(pair.slice(at + 1))
  }

  return null
}

/**
 * Writes a cookie on the registrable domain.
 *
 * @param name - Cookie name.
 * @param value - Value; `null` removes the cookie.
 * @param age - Lifetime in ms.
 */
export function write(name: string, value: string | null, age: number): void {
  const seconds = value === null ? 0 : Math.floor(age / 1000)

  document.cookie = `${name}=${encodeURIComponent(value ?? '')}; ${attributes(domain(), seconds)}`
}
