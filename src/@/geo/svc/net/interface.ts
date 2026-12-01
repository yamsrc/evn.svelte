import type { Geo } from './Geo'

/** Answered by the edge that serves the site (`routes/geo`), which knows the country */
export async function get(): Promise<Geo | Error> {
  try {
    const response = await fetch('/geo')

    return response.ok ? await response.json() as Geo : new Error(response.statusText)
  } catch (error) {
    return error as Error
  }
}
