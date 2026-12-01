import { acceptable } from '$lib/intl'
import { dictionaries } from './intl/built.js'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ request, setHeaders }) => {
  setHeaders({
    // private: the edge cache keeps one copy of a page whatever its `vary`
    'cache-control': 'private, max-age=3600',
    vary: 'accept-language',
  })

  const dict = dictionaries[acceptable(request.headers.get('accept-language'))]

  return {
    meta: {
      title: dict.meta.title,
      description: dict.meta.description,
      keywords: dict.meta.keywords,
      image: {
        url: '/og/app.jpg',
        width: 1200,
        height: 630,
        type: 'image/jpg',
      },
    } satisfies App.PageData['meta'],
  }
}
