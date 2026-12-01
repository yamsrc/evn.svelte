import * as net from './net'
import type { GenericError } from '@/net'
import type { Code } from './net'

export async function create(properties: net.Post): Promise<Code | GenericError<{ code?: string }>> {
  return net.create(properties)
}
