import { writable } from 'svelte/store'

/** What the consent card shows: the first-visit banner, the per-category choices, or nothing */
export const open = writable<'banner' | 'choices' | null>(null)
