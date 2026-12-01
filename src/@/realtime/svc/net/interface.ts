import { origin, type RequestOptions } from '@/net'
import type { Message } from './Message'

const presence = origin.resource('/presence/')
const streams = origin.resource<Message>('/realtime/')

/** Records that the identity is present, and in which time zone */
async function present(id: string, timezone: string, options?: RequestOptions): Promise<unknown | Error> {
  return await presence.json(id, { credentials: 'include', body: { timezone }, ...options })
}

/** Reads the identity's stream, from what followed `token` where one is given */
async function stream<T extends Message>(
  id: string,
  token: string | null,
  options?: RequestOptions,
): Promise<AsyncGenerator<T, void, undefined> | Error> {
  const rel = token === null ? id : `${id}?token=${encodeURIComponent(token)}`

  return await streams.multipart<T>(rel, { credentials: 'include', ...options })
}

export { present, stream }
