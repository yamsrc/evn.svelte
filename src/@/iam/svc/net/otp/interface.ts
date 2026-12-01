import { origin } from '@/net'

const otp = origin.resource('/accounts/otp/')
const codes = origin.resource('/identity/otp/', { credentials: 'include' })

interface Post {
  email: string
}

interface Put {
  username: string
  code: string
}

async function post(id: string, body: Post): Promise<void | Error>
async function post(body: Post): Promise<void | Error>

async function post(a: string | Post, b?: Post): Promise<void | Error> {
  if (typeof a === 'string') return await otp.json(a, { method: 'POST', body: b, credentials: 'include' })
  else return await otp.json({ method: 'POST', body: a })
}

/** Ties the username to the identity the code was issued with */
async function put(id: string, body: Put): Promise<void | Error> {
  return await codes.json<void>(id, { method: 'PUT', body })
}

export { post, put }
