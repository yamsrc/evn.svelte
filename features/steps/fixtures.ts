import { test as base, createBdd } from 'playwright-bdd'

type Fixtures = {
  ctx: {
    name: string
    redirect?: string
  }
}

// what `src/@/analytics/svc/store.ts` keeps
const consent = JSON.stringify({ analytics: false, ads: false, at: Date.now(), version: '2' })

export const test = base.extend<Fixtures>({
  // the cookie settings are answered
  context: async ({ context, baseURL }, use) => {
    await context.addCookies([{ name: 'analytics_consent', value: encodeURIComponent(consent), url: baseURL }])
    await use(context)
  },

  // eslint-disable-next-line no-empty-pattern
  ctx: async ({ }, use) => {
    const ctx = {} as Fixtures['ctx']

    await use(ctx)
  },
})

export const { Given, When, Then } = createBdd(test)
