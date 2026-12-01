import { chronicles } from '@/analytics'
import { account } from './store'

export function logout() {
  // sent with the account's token, before it is let go
  chronicles.flush(true)

  account.set(null)
}
