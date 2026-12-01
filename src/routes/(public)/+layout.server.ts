import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = ({ setHeaders }) => {
  setHeaders({
    // private: the edge cache keeps one copy of a page whatever its `vary`
    'cache-control': 'private, max-age=14400',
    vary: 'accept-language',
  })
}
