import { redirect } from '@sveltejs/kit'

/** There are no adventures any more: links to them are in old messages */
export const load = () => redirect(308, '/expenses/')
