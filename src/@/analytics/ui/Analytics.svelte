<script lang="ts">
  import { ga, gtm, pageview } from '@/analytics'
  import { page } from '$app/state'
  import { afterNavigate } from '$app/navigation'
  import { browser } from '$app/environment'

  afterNavigate((nav) => pageview(page.url, nav.type === 'enter', page.route.id))

  if (browser) {
    if (ga.id) inject(ga.load())

    if (gtm.id) inject(gtm.load())
  }

  function inject(src: string) {
    const script = document.createElement('script')

    script.async = true
    script.src = src
    document.head.appendChild(script)
  }
</script>
