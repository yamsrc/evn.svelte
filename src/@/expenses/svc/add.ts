import { having, sync } from 'svas'
import { account } from '@/iam'
import { internal } from './store'
import * as report from './report'
import * as net from './net'

export async function add(properties: net.Post): Promise<net.Expense | Error> {
  const me = await having(account)

  // save date in the current timezone
  properties.date ??= new Date().toLocaleDateString('en-CA')

  const expense = await net.post(me.id, properties)

  if (expense instanceof Error) return expense

  sync(internal, expense)
  report.created(expense.links?.some((link) => link.type === 'receipt') ?? false)

  return expense
}
