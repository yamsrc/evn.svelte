import mitt from 'mitt'
import type { Events as TransmissionEvents } from '@/transmission/svc/net'
import type { Events as ReceiptsEvents } from '@/receipts/svc/net'
import type { Events as NotificationsEvents } from '@/notifications/svc/net'
import type { Events as GroupsEvents } from '@/groups/svc/net'
import type { Events as FavoritesEvents } from '@/favorites/svc/net'
import type { Events as ExpensesTemplatesEvents } from '@/expenses.templates/svc/net'
import type { Events as ExpensesEvents } from '@/expenses/svc/net'
import type { Events as ContactsEvents } from '@/contacts/svc/net'
import type { Events as AdventuresEvents } from '@/adventures/svc/net'
import type { Events as AccountEvents } from '@/accounts/svc/net'

export type Events = AccountEvents &
  AdventuresEvents &
  ContactsEvents &
  GroupsEvents &
  ExpensesEvents &
  FavoritesEvents &
  NotificationsEvents &
  TransmissionEvents &
  ReceiptsEvents &
  ExpensesTemplatesEvents

export type Message = {
  [E in keyof Events]: {
    event: E
    data: Events[E]
  }
}[keyof Events] | Token

/** What the stream is resumed from */
export interface Token {
  event: 'token'
  data: string
}

export const events = mitt<Events & { heartbeat: undefined }>()

events.on('*', (label, payload) => {
  if (payload === undefined) console.debug(label)
  else console.debug(label, payload)
})
