# docs

The documentation site for Intl TMS, built with [VitePress](https://vitepress.dev).
Every page is a Markdown file.

```
pnpm install
pnpm dev       # local site with live reload
pnpm build     # static site in .vitepress/dist
pnpm preview   # serve the built site
```

- `developers/` is the implementation documentation.
- `editors/` is the guide for people who edit translations.
- `.vitepress/config.ts` holds the navigation and sidebars. A new page needs an
  entry there to show up in a sidebar.

## Publishing

Pushing to `main` builds the site and publishes `.vitepress/dist` through
`.github/workflows/deploy.yml`. Pull requests build it for validation without
deploying.

This is the organization website, so `base` is `'/'` and GitHub requires the
repository to be named `intl-tms.github.io`; under any other name it publishes
at a subpath instead, which changing `base` cannot fix. **Settings → Pages →
Build and deployment → Source** must be **GitHub Actions**: a branch
deployment runs Jekyll, which ignores the VitePress theme, sidebars and
search.

References: [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages),
[publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site),
and [VitePress deployment](https://vitepress.dev/guide/deploy).

## License

[MIT](./LICENSE)
