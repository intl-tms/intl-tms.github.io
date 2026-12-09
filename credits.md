# Credits

## next-intl

Intl TMS stands on [next-intl](https://next-intl.dev), the internationalization
library for Next.js created and maintained by
[Jan Amann](https://github.com/amannn).

Intl TMS is not an i18n library. In the Next.js guide, the demo app's
`apps/web` and the Storybook examples, next-intl does all the real work: it loads the messages,
picks the locale, formats plurals and dates, and routes between languages.
Intl TMS only adds a way to edit the messages next-intl renders.

- The [getting started guide](/developers/getting-started) leaves the
  next-intl setup to next-intl's
  [App Router guide](https://next-intl.dev/docs/getting-started/app-router).
- The [demo app](https://github.com/intl-tms/demo-app) is a next-intl website
  with Intl TMS added on top.

Intl TMS is not affiliated with or endorsed by next-intl.

If next-intl helps you too, you can
[star it on GitHub](https://github.com/amannn/next-intl) or
[sponsor its development](https://github.com/sponsors/amannn).

## react-intl

The [react-intl guide](/developers/react-intl) and the demo app's
`apps/react-intl-app` stand on
[react-intl](https://formatjs.github.io/docs/react-intl/), part of
[FormatJS](https://formatjs.github.io/). react-intl was created by Eric
Ferraiuolo, and FormatJS is maintained by Long Ho and its contributors.

There, react-intl does all the real work: it formats every message, on the
server and in client components, with ICU plurals, dates and rich text. Intl
TMS only adds a way to edit the messages react-intl renders.

- The [react-intl guide](/developers/react-intl) leaves the react-intl setup
  to FormatJS's
  [Next.js App Router guide](https://formatjs.github.io/docs/guides/nextjs-app-router).
- The demo app's locale matching uses
  [`@formatjs/intl-localematcher`](https://formatjs.github.io/docs/polyfills/intl-localematcher).

Intl TMS is not affiliated with or endorsed by FormatJS.

If react-intl helps you too, you can
[star FormatJS on GitHub](https://github.com/formatjs/formatjs).

## Also built with

- [VitePress](https://vitepress.dev), which builds this documentation site.
- [Next.js](https://nextjs.org), which the demo app runs on.
- [Storybook](https://storybook.js.org), which the Storybook addon plugs into.
