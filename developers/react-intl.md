# Getting started with react-intl

This guide adds Intl TMS to a Next.js App Router website that renders its text
with [react-intl](https://formatjs.github.io/docs/react-intl/), from
[FormatJS](https://formatjs.github.io/). It is the
[Next.js guide](./getting-started) with react-intl in place of next-intl, and
it ends the same way: a page where you can Alt-click a text and edit it.

::: info react-intl does the internationalization
Intl TMS is not an i18n library. react-intl formats every text, on the server
with `createIntl` and in client components with `IntlProvider`; your
components only ever call react-intl. Intl TMS marks the messages before
react-intl sees them, and serves the endpoints that save an edit. Of the files
below, two belong to Intl TMS; the rest are react-intl's own setup.
:::

Two things differ from next-intl, and this guide is mostly about them:

- **Keys.** react-intl's message ids are flat and dotted, such as
  `home.title`. Intl TMS is told so, and the key an Editor sees is the id as
  you wrote it.
- **Loading messages.** react-intl has no request configuration. A small
  module of yours loads the messages and hands them to `createIntl` and to
  `IntlProvider`; that is where they are marked.

::: tip Prefer to read a finished integration?
The [demo app](./demo-app) has a react-intl website, `apps/react-intl-app`,
with locale routing, MongoDB storage, the Editors' login and Storybook. Its
tests run marked messages through react-intl.
:::

## What you will build

```
my-app
├── messages
│   ├── en.json                      (step 2)
│   └── da.json                      (step 2)
└── src
    ├── app
    │   ├── api
    │   │   └── tms
    │   │       └── [...path]
    │   │           └── route.ts     (step 7)
    │   ├── greeting.tsx             (step 6)
    │   ├── layout.tsx               (step 6)
    │   ├── loading.tsx              (step 6)
    │   └── page.tsx                 (step 6)
    ├── i18n
    │   ├── provider.tsx             (step 5)
    │   └── server.ts                (step 5)
    └── tms
        ├── config.ts                (step 3)
        └── messages.ts              (step 4)
```

Steps 2, 5 and 6 are a plain react-intl setup, following FormatJS's
[Next.js App Router guide](https://formatjs.github.io/docs/guides/nextjs-app-router).
Read it for what else react-intl can do. If your website already uses
react-intl, you only need the two files in `src/tms`, the `route.ts`, and one
changed line where you load your messages.

## Prerequisites

- Node.js 20.9 or newer.
- Chrome, for the Extension you edit with at the end.

## 1. Create the app and install the packages

```bash
npx create-next-app@latest my-app --typescript --app --src-dir --import-alias "@/*"
cd my-app
npm install react-intl @intl-tms/core
```

## 2. Add the messages

One JSON file per locale, in a `messages` folder at the root of the app.
react-intl's messages are flat: each id maps to an
[ICU message](https://formatjs.github.io/docs/core-concepts/icu-syntax).

::: code-group

```json [messages/en.json]
{
  "home.title": "Hello world!",
  "home.description": "Every text on this page can be edited in place.",
  "home.greeting": "Welcome back, <b>{name}</b>!"
}
```

```json [messages/da.json]
{
  "home.title": "Hej verden!",
  "home.description": "Al tekst på denne side kan redigeres direkte.",
  "home.greeting": "Velkommen tilbage, <b>{name}</b>!"
}
```

:::

The id is the message's **key**: the title above is `home.title`.

## 3. Describe your setup

Create a `src/tms` folder. Its first file tells Intl TMS which locales exist and
where its endpoints are served. It is the same file as in the
[Next.js guide](./getting-started#_4-describe-your-setup).

::: code-group

```ts [src/tms/config.ts]
import {resolveConfig} from '@intl-tms/core';

// A deployment-level switch. With it off, no cookie is read, nothing is
// marked and the endpoints deny every request.
export const editingEnabled =
  process.env.NODE_ENV === 'development' || process.env.TMS_EDITING === '1';

const siteUrl = process.env.SITE_URL ?? 'http://localhost:3000';

export const config = resolveConfig({
  locales: ['en', 'da'],
  sourceLocale: 'en',
  basePath: `${siteUrl}/api/tms`
});
```

:::

## 4. Mark the messages

Marking adds an invisible identifier to every message, naming its key. It only
happens in an **editing session**: a request with the cookie `tms-edit=1`,
which the Extension sets, from someone signed in as an Editor. `authorize` is
the check of step 7.

::: code-group

```ts [src/tms/messages.ts]
import {headers} from 'next/headers';
import {connection} from 'next/server';
import {isEditingRequest, markCatalog} from '@intl-tms/core';
import {authorize} from '@/editors';
import {editingEnabled} from './config';

// react-intl's ids are flat and dotted. With a separator no id contains, the
// key is the id as written: `home.title`, not `home\.title`.
export const markOptions = {separator: '/'};

async function isEditingSession() {
  if (!editingEnabled) return false;
  // The Editors' session check reads the clock, which Next.js refuses while
  // prerendering.
  await connection();
  const request = new Request(process.env.SITE_URL ?? 'http://localhost:3000', {headers: await headers()});
  return isEditingRequest(request, authorize);
}

export async function prepareMessages(messages: Record<string, string>) {
  return (await isEditingSession()) ? markCatalog(messages, markOptions) : messages;
}
```

:::

**Why the separator.** `markCatalog` walks a tree of messages and joins the
path to each one with `.`. A name that already holds a `.` is escaped, so that
the flat id `home.title` and a nested `home` → `title` never become the same
key. react-intl's messages are never nested, so nothing needs telling apart:
`separator: '/'` leaves the dots alone, and the panel shows `home.title`. Pick
any character your ids do not contain, and use the same option everywhere a
key is made: here, in the [Storybook addon](#storybook), and where you
[render saved values](#render-saved-values). See [Keys](./marking#keys).

## 5. Load the messages

This module is where your website loads its messages. They go through
`prepareMessages` on the way out, once per request, to both of react-intl's
entry points.

::: code-group

```ts [src/i18n/server.ts]
import {cache} from 'react';
import {createIntl, createIntlCache} from 'react-intl/server';
import {prepareMessages} from '@/tms/messages';

export const locale = 'en';

// Once per request, however many components ask for them.
export const getMessages = cache(async () => {
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return prepareMessages(messages); // [!code highlight]
});

// react-intl for Server Components.
const intlCache = createIntlCache();

export async function getIntl() {
  return createIntl({locale, messages: await getMessages()}, intlCache);
}
```

```tsx [src/i18n/provider.tsx]
'use client';

import type {ReactNode} from 'react';
import {IntlProvider} from 'react-intl';

// react-intl's provider is a client component. The layout, a Server
// Component, hands it the messages.
export function Providers({locale, messages, children}: {
  locale: string;
  messages: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <IntlProvider locale={locale} messages={messages}>
      {children}
    </IntlProvider>
  );
}
```

:::

Server Components import from `react-intl/server`. The main `react-intl`
entry is a client entry: import it only in files marked `'use client'`.

The locale is fixed to `en` to keep the setup small. See
[With locale-based routing](#with-locale-based-routing).

## 6. Render a page

Replace the generated layout and page, and add a loading file and a client
component.

::: code-group

```tsx [src/app/layout.tsx]
import {Suspense, type ReactNode} from 'react';
import {Providers} from '@/i18n/provider';
import {getMessages, locale} from '@/i18n/server';

async function Messages({children}: {children: ReactNode}) {
  return (
    <Providers locale={locale} messages={await getMessages()}>
      {children}
    </Providers>
  );
}

export default function RootLayout({children}: LayoutProps<'/'>) {
  return (
    <html lang={locale}>
      <body>
        <Suspense>
          <Messages>{children}</Messages>
        </Suspense>
      </body>
    </html>
  );
}
```

```tsx [src/app/page.tsx]
import {getIntl} from '@/i18n/server';
import {Greeting} from './greeting';

export default async function HomePage() {
  const intl = await getIntl();

  return (
    <main>
      <h1>{intl.formatMessage({id: 'home.title'})}</h1>
      <p>{intl.formatMessage({id: 'home.description'})}</p>
      <Greeting />
    </main>
  );
}
```

```tsx [src/app/loading.tsx]
export default function Loading() {
  return null;
}
```

```tsx [src/app/greeting.tsx]
'use client';

import {FormattedMessage} from 'react-intl';

export function Greeting() {
  return (
    <p>
      <FormattedMessage id="home.greeting" values={{name: 'Ada', b: (chunks) => <b>{chunks}</b>}} />
    </p>
  );
}
```

:::

The page uses both of react-intl's ways in: the title and description are
formatted on the server, the greeting in a client component. Both get the same
marked messages, and both work unchanged.

Two details matter to Intl TMS:

- **`<html lang>`** is how the editing tools know which locale the page is in.
  It must be one of the locales in `src/tms/config.ts`.
- **`<Suspense>`** is needed because the messages depend on a cookie during an
  editing session. With `cacheComponents` on, which `create-next-app` enables,
  Next.js refuses to read a cookie outside a Suspense boundary.
- **`loading.tsx`** is that boundary for the page. Unlike a page that only
  calls hooks, this one awaits its messages, and Next.js wants a boundary in
  the page's own segment for that. Without it, the console reports
  `Next.js encountered uncached data during prerendering or a navigation`.

## 7. Serve the endpoints

This step is the same as with next-intl. The editing tools read and save
through endpoints your website serves, mounted on a catch-all route at the
path of `basePath`.

::: code-group

```ts [src/app/api/tms/[...path]/route.ts]
import {createHandler, createMemoryAdapter} from '@intl-tms/core';
import {authorize} from '@/editors';
import {config} from '@/tms/config';

const handler = createHandler({
  config,
  adapter: createMemoryAdapter(),
  authorize
});

export const GET = handler;
export const PUT = handler;
export const POST = handler;
```

:::

`authorize` decides who may read and save. To get one running on your
machine, copy two folders from the
[demo app](https://github.com/intl-tms/demo-app):

- `apps/web/src/editors/` into `src/editors/`;
- `apps/web/src/app/editors/` into `src/app/editors/`.

Exclude `/editors` from your locale middleware if you have one.

::: warning The stand-in is for your own machine
The stand-in lets anyone pick any account, with no password. Before you
deploy, replace `src/editors/identity-provider.ts` with your organisation's
identity provider: see [Signing Editors in](./editors-login). The cookie
`tms-edit` protects nothing: anyone can set one. See [Security](./security).
:::

## 8. Check it and edit a text

From here it is the [Next.js guide](./getting-started#_9-check-that-it-works)
again: start the app, sign in at `/editors/sign-in`, paste the Config URL
`http://localhost:3000/api/tms/config` into the Extension, switch it on, then
hold **Alt** and click a text.

The greeting has a tag and a placeholder, so the Extension reloads the page
after saving it rather than changing it in place. See
[Text with tags or placeholders](./marking#text-with-tags-or-placeholders).

## Render saved values

Saving stores a value; putting it on the page is your website's job, as with
any library. Before the messages are marked, replace each one with its saved
value, looked up by the same key `markCatalog` gives it:

::: code-group

```ts [src/tms/messages.ts]
// The key markCatalog gives an id: the id, escaped only if it holds the separator.
function keyOf(id: string) {
  const {separator} = markOptions;
  return id.replaceAll('\\', '\\\\').replaceAll(separator, `\\${separator}`);
}

function withSavedValues(messages: Record<string, string>, saved: Map<string, string>) {
  return Object.fromEntries(
    Object.entries(messages).map(([id, value]) => [id, saved.get(keyOf(id)) ?? value])
  );
}
```

:::

A saved value is an ICU pattern, as written in the panel. react-intl formats
it like a bundled one: placeholders, plurals and tags work.

## With locale-based routing

react-intl has no routing. A website with a `[locale]` segment keeps its own,
and Intl TMS needs nothing extra from it:

- Read the locale from the segment in `src/i18n/server.ts` instead of fixing
  it, and load that locale's messages.
- Use the same locales in `src/tms/config.ts`.
- Render the matched locale as `<html lang={locale}>`.
- Leave the route at `src/app/api/tms/[...path]/route.ts`, outside the
  `[locale]` segment, and keep `/api` and `/editors` out of the proxy that
  adds the locale to a path.

The demo's `apps/react-intl-app` does all of this, with a proxy that picks the
browser's best locale with
[`@formatjs/intl-localematcher`](https://formatjs.github.io/docs/polyfills/intl-localematcher).

## Storybook

The [Storybook addon](./storybook) marks the messages you give it. Give it
react-intl's messages, and the same separator as the website, so a key means
the same thing in both:

::: code-group

```tsx [.storybook/preview.tsx]
import type {Preview} from '@storybook/nextjs-vite';
import {IntlProvider} from 'react-intl';
import {createStorybookAddon} from '@intl-tms/core/storybook';
import {markOptions} from '../src/tms/messages';
import da from '../messages/da.json';
import en from '../messages/en.json';

const messages = {en, da};

const tms = createStorybookAddon({config: 'http://localhost:3000/api/tms/config'});

const preview: Preview = {
  globalTypes: {
    locale: {
      description: 'The locale stories are rendered in',
      toolbar: {title: 'Locale', icon: 'globe', items: ['en', 'da'], dynamicTitle: true}
    },
    ...tms.globalTypes
  },
  initialGlobals: {locale: 'en', ...tms.initialGlobals},
  decorators: [
    (Story, context) => {
      const locale = context.globals.locale as 'en' | 'da';
      return (
        <IntlProvider locale={locale} messages={tms.mark(messages[locale], context, markOptions)}>
          <Story />
        </IntlProvider>
      );
    },
    tms.decorator
  ]
};

export default preview;
```

:::

Importing `markOptions` from `src/tms/messages.ts` pulls that file's imports
into Storybook. If they do not build there, move `markOptions` to a file of
its own, as the demo does.

## Things to know

**Precompiled messages.** FormatJS can compile messages to an AST at build
time (`formatjs compile --ast`, or `ast: true` in the Babel or SWC plugin).
Marking works on message strings, and a saved value is a string. A website
that ships compiled messages marks and overlays the strings first and compiles
the result per request, or keeps plain strings during an editing session.

**Generated ids.** With ids generated from a hash of the default message
(`[sha512:contenthash:base64:6]`), the panel heads each translation with the
hash. Give the handler a `metadata` hook that answers each key's
`sourceMessage` from your source locale's messages, so Editors see the text
instead. The demo's `apps/next-intl-extracted` does this for next-intl's
extracted messages.

**A message as a value.** A formatted message passed as a value into another,
such as the result of `intl.formatMessage(…)` given as `language` in `values`,
carries its own marker into the outer text, so one text names two keys. Pass a value that is not a
message, or render the two texts apart.

**`defaultMessage`.** A message missing from the messages falls back to its
`defaultMessage`, which is not marked and cannot be edited. Keep every id in
the source locale's file, so the fallback is never used.

## Credits

The internationalization in this guide is
[react-intl](https://formatjs.github.io/docs/react-intl/), part of
[FormatJS](https://github.com/formatjs/formatjs). react-intl was created by
Eric Ferraiuolo, and FormatJS is maintained by Long Ho and its contributors.
The setup in steps 2, 5 and 6 follows
its [Next.js App Router guide](https://formatjs.github.io/docs/guides/nextjs-app-router).

## Next

- [Storage adapter](./storage-adapter): the four functions you write to keep
  what Editors save.
- [Security](./security): read this before you ship.
- [What marking does to strings](./marking): the keys, and what a marker
  changes.
- [The Storybook addon](./storybook): edit the same translations on your
  stories.
