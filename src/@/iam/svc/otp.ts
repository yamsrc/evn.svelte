import { sync } from './sync'
import { method, iam } from './store'
import * as net from './net'
import type { Echo } from './net'

export async function send(email: string): Promise<void | Error> {
  return net.otp.post({ email })
}

export async function add(identity: string, email: string): Promise<void | Error> {
  return await net.otp.post(identity, { email })
}

/**
 * Ties the email to the identity by the code sent with `add`. Such a code does not sign in.
 */
export async function confirm(identity: string, email: string, code: string): Promise<void | Error> {
  const confirmed = await net.otp.put(identity, { username: email, code })

  if (confirmed instanceof Error) return confirmed

  method.set('password')

  return await sync()
}

export async function verify(username: string, otp: string): Promise<Echo | Error> {
  const credentials = btoa(`${username}:${otp}`)
  const echo = await net.get('OTP ' + credentials)

  if (echo instanceof Error) return echo

  iam(echo)
  method.set('password')

  return echo
}
