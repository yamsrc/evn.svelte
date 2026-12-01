export interface Contact {
  id: string
  identities: [string, string]
  balance: number
  balances?: Record<string, number>
  CREATED: number
  VERSION: number
}
