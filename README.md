# Evnly Web Application

- [Architecture](architecture.md): basic concepts
- [shadcn-svelte](https://www.shadcn-svelte.com): components library
- [svas](https://github.com/temich/svas): async stores
- [svintl](https://github.com/temich/svintl): internationalization

## Environment Variables

- `.env`: the public values of production, which Cloudflare Pages builds with
- `.env.development`: what `npm run dev` runs with — the local API, no Google tags
- `.env.development.local`: your own overrides of it, not committed

## Deployment

Cloudflare Pages: `adapter-auto` resolves `adapter-cloudflare` there (`CF_PAGES=1`). Headers of static
files are set in `_headers`.
