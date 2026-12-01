import type { ComponentProps } from 'svelte'
import type { Categories } from '@/analytics'
import type { Card } from '$ui/card'

export interface Props extends Omit<ComponentProps<typeof Card>, 'children'> {
  /** The categories the switches start from: the stored choice, or none on a first visit */
  initial: Categories
  onsave: (categories: Categories) => void
  onallow: () => void
}
