import { json } from '@sveltejs/kit'
import { zone } from '@/geo'
import type { RequestHandler } from './$types'

export const trailingSlash = 'never'

export const GET: RequestHandler = ({ platform }) =>
  json({ privacy: zone(platform?.cf?.country) }, { headers: { 'cache-control': 'no-store' } })
