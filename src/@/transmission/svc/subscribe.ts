import { having } from 'svas'
import { account } from '@/iam'
import { track } from '@/ga'
import { permission, subscribed } from './store'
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

  if (result !== 'granted') {
    track('transmission.denied', { channel: channel!.name })

    return
  }

  track('transmission.granted', { channel: channel!.name })

  await subscribe()
}
