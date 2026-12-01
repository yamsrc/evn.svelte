import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import adapter from '@sveltejs/adapter-auto'

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),

  kit: {
    // Resolves to adapter-cloudflare on Pages (CF_PAGES=1). Unlike adapter-cloudflare, it
    // exposes no `emulate` hook, so `vite dev` skips getPlatformProxy — no workerd, no
    // .wrangler/state SQLite lock. We bind no Cloudflare resources, so nothing to emulate.
    // adapter-cloudflare stays in devDependencies: adapter-auto resolves it from there
    // instead of npm-installing an unpinned 7.x during every Pages build.
    adapter: adapter(),
    alias: {
      $ui: './src/lib/components/ui',
      $com: './src/lib/components',
      $lib: './src/lib',
      $config: './src/config',
      $origin: './src/origin',
      '@': './src/@',
    },
    typescript: {
      config: (config) => {
        config.include.push('../features/**/*.ts')
      },
    },
  },
}

export default config
