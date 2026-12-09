# Getting started with react-intl

This guide adds Intl TMS to a Next.js App Router website that renders its text
with [react-intl](https://formatjs.github.io/docs/react-intl/), from
[FormatJS](https://formatjs.github.io/). It ends the way the
[Next.js guide](./getting-started) does: a page where you can Alt-click a text
and edit it.

::: info Set up react-intl first
Intl TMS is not an i18n library, and this guide does not set up react-intl.
Follow FormatJS's docs:

- [Installation](https://formatjs.github.io/docs/getting-started/installation/)
- [Next.js App Router](https://formatjs.github.io/docs/guides/nextjs-app-router)

This guide adds only what belongs to Intl TMS: two files, an endpoint, and
one changed line where you load your messages.
:::

::: tip Prefer to read a finished integration?
The [demo app](./demo-app) has a react-intl website, `apps/react-intl-app`,
with locale routing, MongoDB storage, the Editors' login and Storybook. Its
tests run marked messages through react-intl.
:::

## What you will add

```
src
├── app
│   └── api
│       └── tms
│           └── [...path]
│               └── route.ts         (step 4)
└── tms
    ├── config.ts                    (step 1)
    └── messages.ts                  (step 2)
```

The paths assume a `src` directory and the `@/*` import alias. Put the files
wherever your code lives.

Install the Core:

```bash
npm install @intl-tms/core
```

## 1. Describe your setup

The first file tells Intl TMS which locales exist and where its endpoints are
served. It is the same file as in the
[Next.js guide](./getting-started#_1-describe-your-setup); use your website's
own locales.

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

## 2. Mark the messages

Marking adds an invisible identifier to every message, naming its key. It only
happens in an **editing session**: a request with the cookie `tms-edit=1`,
which the Extension sets, from someone signed in as an Editor. `authorize` is
the check of step 4.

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

Every other visitor gets the messages untouched, so the page they see is
byte-for-byte what it was before.

**Why the separator.** `markCatalog` walks a tree of messages and joins the
path to each one with `.`. A name that already holds a `.` is escaped, so that
the flat id `home.title` and a nested `home` → `title` never become the same
key. react-intl's messages are never nested, so nothing needs telling apart:
`separator: '/'` leaves the dots alone, and the panel shows `home.title`. Pick
any character your ids do not contain, and use the same option everywhere a
key is made: here, in the [Storybook addon](#storybook), and where you
[render saved values](#render-saved-values). See [Keys](./marking#keys).

## 3. Pass your messages through it

Find the place where your website loads a locale's messages: in FormatJS's
Next.js guide, the helper that imports `messages/${locale}.json`. Pass what it
returns through `prepareMessages`, so `createIntl` and `IntlProvider` both get
the marked messages:

```ts
import {prepareMessages} from '@/tms/messages';

// …in the helper that loads a locale's messages:
const messages = (await import(`../messages/${locale}.json`)).default;
return prepareMessages(messages); // [!code highlight]
```

Your components do not change. Four things in the rest of your setup matter
to Intl TMS:

- **`<html lang>`** is how the editing tools know which locale the page is in.
  It must be one of the locales in `src/tms/config.ts`.
- **`<Suspense>`** must wrap whatever loads the messages, because they depend
  on a cookie during an editing session. With `cacheComponents` on, Next.js
  refuses to read a cookie outside a Suspense boundary.
- **`loading.tsx`**: a page that awaits its messages, such as one that calls
  `createIntl`, needs a Suspense boundary in its own segment. A `loading.tsx`
  next to it is one. Without it, the console reports
  `Next.js encountered uncached data during prerendering or a navigation`.
- **Once per request.** If the layout and the page both load the messages,
  wrap the loader in React's `cache`, so the editing check runs once.

## 4. Serve the endpoints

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

Keep the route outside your `[locale]` segment, and keep `/api` and
`/editors` out of the middleware that adds a locale to a path.

`authorize` decides who may read and save. To get one running on your
machine, copy two folders from the
[demo app](https://github.com/intl-tms/demo-app):

- `apps/web/src/editors/` into `src/editors/`;
- `apps/web/src/app/editors/` into `src/app/editors/`.

::: warning The stand-in is for your own machine
The stand-in lets anyone pick any account, with no password. Before you
deploy, replace `src/editors/identity-provider.ts` with your organisation's
identity provider: see [Signing Editors in](./editors-login). The cookie
`tms-edit` protects nothing: anyone can set one. See [Security](./security).
:::

## 5. Check it and edit a text

From here it is the [Next.js guide](./getting-started#_5-check-that-it-works)
again: start the app, sign in at `/editors/sign-in`, paste the Config URL
`http://localhost:3000/api/tms/config` into the Extension, switch it on, then
hold **Alt** and click a text.

A message with tags or placeholders is re-rendered rather than changed in
place, so the Extension reloads the page after saving it. See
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

## Storybook

The [Storybook addon](./storybook) is set up as its page describes. With
react-intl, the decorator wraps each story in `IntlProvider` and passes the
messages through `tms.mark`, with the website's separator so a key means the
same thing in both:

```tsx
<IntlProvider locale={locale} messages={tms.mark(messages[locale], context, markOptions)}>
  <Story />
</IntlProvider>
```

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
carries its own marker into the outer text, so one text names two keys. Pass
a value that is not a message, or render the two texts apart.

**`defaultMessage`.** A message missing from the messages falls back to its
`defaultMessage`, which is not marked and cannot be edited. Keep every id in
the source locale's file, so the fallback is never used.

## Credits

The internationalization in this guide is
[react-intl](https://formatjs.github.io/docs/react-intl/), part of
[FormatJS](https://github.com/formatjs/formatjs). react-intl was created by
Eric Ferraiuolo, and FormatJS is maintained by Long Ho and its contributors.

## Next

- [Storage adapter](./storage-adapter): the four functions you write to keep
  what Editors save.
- [Security](./security): read this before you ship.
- [What marking does to strings](./marking): the keys, and what a marker
  changes.
- [The Storybook addon](./storybook): edit the same translations on your
  stories.
