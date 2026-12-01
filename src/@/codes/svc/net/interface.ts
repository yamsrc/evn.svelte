import { origin, type GenericError } from '@/net'
import type { Account } from '@/accounts'
import type { Code } from './Code'

const codes = origin.resource<Code>('/codes/', { credentials: 'include' })

export interface Post {
  interval: string
  code?: string
}

/** Refused with `{ code }` and `422` */
export async function create(body: Post): Promise<Code | GenericError<{ code?: string }>> {
  return codes.json<Code, GenericError<{ code?: string }>>({ method: 'POST', body })
}

export async function claim(identity: string, id: string): Promise<Account | Error> {
  return codes.json<Account>(`${identity}/${id}/`, { method: 'DELETE' })
}
