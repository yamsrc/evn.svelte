import { redirect } from '@sveltejs/kit'

/** There are no adventures any more: their invitations are in old messages */
export const load = () => redirect(308, '/')
