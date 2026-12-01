import { expect } from '@playwright/test'
import { Given, Then } from './fixtures'

// The local backend has no Stripe account
Given('Stripe has products', async ({ page }) => {
  await page.route(/\/stripe\/checkout\/products\//, (route) => route.fulfill({
    json: [
      { id: 'price_monthly', name: 'monthly', price: 199, currency: 'USD' },
      { id: 'price_yearly', name: 'yearly', price: 1999, currency: 'USD' },
    ],
  }))

  await page.route(/\/stripe\/checkout\/[0-9a-f]{32}\/$/, (route) => route.fulfill({
    json: { url: 'https://checkout.stripe.com/c/pay/cs_test_123' },
  }))
})

// Capture where the app sends us, but abort before Stripe's page actually loads.
Given('Stripe checkout is not loaded', async ({ page, ctx }) => {
  await page.route(/checkout\.stripe\.com/, async (route) => {
    ctx.redirect = route.request().url()

    await route.abort()
  })
})

Then('the browser is redirected to Stripe checkout', async ({ ctx }) => {
  await expect.poll(() => ctx.redirect, { timeout: 15_000 }).toContain('checkout.stripe.com')
})

Given('the Stripe transaction confirms', async ({ page }) => {
  await page.route(/\/stripe\/transactions\//, (route) => route.fulfill({ json: { id: 'tx_test' } }))
})
