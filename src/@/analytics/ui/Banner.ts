import type { ComponentProps } from 'svelte'
import type { Card } from '$ui/card'

export interface Props extends ComponentProps<typeof Card> {
  onallow: () => void
  ondeny: () => void
  /** Shows the per-category choices in the card */
  onchoose: () => void
}
