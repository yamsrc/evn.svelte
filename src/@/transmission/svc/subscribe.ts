import { having } from 'svas'
import { account } from '@/iam'
import { permission, subscribed } from './store'
import { answered } from './report'
import * as net from './net'
import { channel } from './channel'

export async function subscribe(): Promise<void | Error> {
  const input = await channel!.subscribe()

  if (input instanceof Error) return input

  const me = await having(account)
  const result = await net.subscribe(me.id, input)

  // refused where the endpoint is subscribed already
  if (result instanceof Error && result.code !== 422) return result

  permission.set(await channel!.permission())
  subscribed.set(true)
}

export async function request(): Promise<void> {
  const result = await channel!.request()

  permission.set(result)

  answered(result === 'granted', channel!.name)

  if (result === 'granted') await subscribe()
}
