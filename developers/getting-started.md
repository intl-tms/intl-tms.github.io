# Getting started with Next.js

This guide adds Intl TMS to a Next.js App Router website that renders its text
with [next-intl](https://next-intl.dev). It starts from a website set up with
next-intl and ends with a page where you can Alt-click a text and edit it.

::: info Set up next-intl first
Intl TMS is not an i18n library, and this guide does not set up next-intl.
Follow next-intl's docs:

- [App Router](https://next-intl.dev/docs/getting-started/app-router)

This guide adds only what belongs to Intl TMS: two files, an endpoint, and
one changed line in `src/i18n/request.ts`.
:::

::: tip Prefer to read a finished integration?
The [demo app](./demo-app) is a complete Next.js and next-intl website you can
clone and run.
:::

Edits are kept in memory here. Where they are stored for real is yours to
decide and to build; [Storage is yours](#storage-is-yours) says what that
takes.

## What you will add

```
src
├── app
│   └── api
│       └── tms
│           └── [...path]
│               └── route.ts         (step 4)
├── i18n
│   └── request.ts                   (one line, step 3)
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

Create a `src/tms` folder. Its first file tells Intl TMS which locales exist and
where its endpoints are served. Use your website's own locales: with
next-intl's routing, `routing.locales` and `routing.defaultLocale`.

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

`basePath` must be an absolute URL, because the editing tools call it from the
browser. A mistake here throws when the server starts and names the value.
Every option is listed in [Configuration](./configuration).

## 2. Mark the messages

Marking adds an invisible identifier to every string, naming the key it came
from. It only happens in an **editing session**: a request that carries the
cookie `tms-edit=1`, which the Extension sets when an Editor switches edit mode
on, from someone signed in as an Editor. `authorize` is the check of step 4.

::: code-group

```ts [src/tms/messages.ts]
import {headers} from 'next/headers';
import {isEditingRequest, markCatalog, type Catalog} from '@intl-tms/core';
import {authorize} from '@/editors';
import {editingEnabled} from './config';

async function isEditingSession() {
  if (!editingEnabled) return false;
  const request = new Request(process.env.SITE_URL ?? 'http://localhost:3000', {headers: await headers()});
  return isEditingRequest(request, authorize);
}

export async function prepareMessages<T extends Catalog>(messages: T) {
  return (await isEditingSession()) ? markCatalog(messages) : messages;
}
```

:::

Every other visitor gets the messages untouched, so the page they see is
byte-for-byte what it was before.

## 3. Hand the messages to next-intl

In next-intl's request configuration, `src/i18n/request.ts`, pass the messages
through `prepareMessages` on the way out:

```ts
import {prepareMessages} from '@/tms/messages';

// …in getRequestConfig, after loading the locale's messages:
return {
  locale,
  messages: await prepareMessages(messages) // [!code highlight]
};
```

Your components do not change: call sites never know about marking. Two
things in the rest of your setup matter to Intl TMS:

- **`<html lang>`** is how the editing tools know which locale the page is in.
  It must be one of the locales in `src/tms/config.ts`.
- **`<Suspense>`** must wrap `NextIntlClientProvider` in the layout, because
  the messages depend on a cookie during an editing session. With
  `cacheComponents` on, which `create-next-app` enables, Next.js refuses to
  read a cookie outside a Suspense boundary.

## 4. Serve the endpoints

The editing tools read and save through endpoints your website serves. The
handler is one function from a `Request` to a `Response`, mounted on a
catch-all route at the path of `basePath`.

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

`authorize` decides who may read and save: someone signed in to your login
for Editors who holds the Editor role. To get one running on your machine,
copy two folders from the [demo app](https://github.com/intl-tms/demo-app):

- `apps/web/src/editors/` into `src/editors/`: the Editors' sessions, the
  check, and a stand-in identity provider;
- `apps/web/src/app/editors/` into `src/app/editors/`: a sign-in page and an
  access page that plays the IT department.

Keep the route outside your `[locale]` segment, and exclude `/api` and
`/editors` from next-intl's middleware matcher.

::: warning The stand-in is for your own machine
The stand-in lets anyone pick any account, with no password. Before you
deploy, replace `src/editors/identity-provider.ts` with your organisation's
identity provider: see [Signing Editors in](./editors-login). The cookie
`tms-edit` protects nothing: anyone can set one. See [Security](./security).
:::

## 5. Check that it works

Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`. The page looks exactly as it would without
Intl TMS.

Then ask the handler for its configuration:

```bash
curl http://localhost:3000/api/tms/config
```

It answers `401`: you are not signed in. Open
`http://localhost:3000/editors/sign-in` in Chrome and sign in as the first demo
account. Chrome then gets the configuration:

```json
{
  "protocol": 1,
  "capabilities": ["usage", "conflicts"],
  "locales": ["en", "da"],
  "endpoints": {
    "values": "http://localhost:3000/api/tms/keys/{key}",
    "usageReport": "http://localhost:3000/api/tms/usage",
    "usageRead": "http://localhost:3000/api/tms/usage/{key}"
  },
  "basePath": "http://localhost:3000/api/tms",
  "sourceLocale": "en",
  "access": {"name": "Ada Jensen", "write": true}
}
```

That address, `http://localhost:3000/api/tms/config`, is your **Config URL**.

## 6. Edit a text

1. Install the Extension from the [Chrome Web Store](/extension), or build
   and load it yourself. It installs the Core from npm, so it can be cloned
   anywhere:

   ```bash
   git clone https://github.com/intl-tms/extension.git
   cd extension
   pnpm install
   pnpm build
   ```

   Open `chrome://extensions`, switch on **Developer mode**, choose **Load
   unpacked** and pick the `extension/dist` folder.

2. On `http://localhost:3000`, click the **Intl TMS** icon and paste the
   Config URL. Sign in at `/editors/sign-in` first if you are not signed in:
   the Extension does not offer it.
3. Click **On** and allow access when Chrome asks. The page reloads and its
   texts get an outline.
4. Hold **Alt** and click a text. Change it and click **Save all**.

The save went through your handler into the memory adapter. A reload brings
back the old text, because the memory adapter forgets everything when the
server restarts and nothing reads the saved value back into the page yet.
Both are your part of the integration: see [Storage is yours](#storage-is-yours).

## If something does not work

| What you see | Why |
| --- | --- |
| No outlines after switching on | The page is not marked. Check that `src/i18n/request.ts` calls `prepareMessages`, and that the `tms-edit` cookie is set for `localhost` in Chrome's developer tools. |
| The panel cannot load or save | The app is not running on port 3000. `basePath` is built from `SITE_URL`, so start the app with `SITE_URL=http://localhost:3001 npm run dev`, or whichever port it uses. |
| `Next.js encountered uncached data during prerendering` | The `<Suspense>` boundary around `NextIntlClientProvider` in the layout is missing. |
| `ConfigError` when the server starts | A value in `src/tms/config.ts` is wrong. The message names it. |
| The endpoints answer `401` | You are not signed in to the login for Editors. Sign in at `/editors/sign-in`. In production, also check that `editingEnabled` is on: set `TMS_EDITING=1` where Editors work, after replacing the stand-in provider. |
| The endpoints answer `403` | You are signed in without the Editor role, or editing is switched off on `/editors/access`. |

The Extension also explains itself in the page's console, prefixed
`[intl-tms]`. The [Editor guide](/editors/troubleshooting) covers what an
Editor can run into.

## Storage is yours

Intl TMS does not store translations and has no opinion on where they live.
To finish the integration you write two things:

1. **A storage adapter**: four functions that read and save rows in whatever
   you use, be it a database, a CMS or files. Pass it to `createHandler` in
   place of `createMemoryAdapter()`. The contract is one page:
   [Storage adapter](./storage-adapter).
2. **A way to render saved values.** Saving stores a value; putting it on the
   page is your website's job. In `prepareMessages`, replace each message with
   its saved value before the messages are marked.

## Using react-intl?

[Getting started with react-intl](./react-intl) adds Intl TMS to a website
set up with react-intl.

## Not using Next.js?

Nothing in the Core is specific to Next.js or next-intl. Any website does the
same three things:

1. Call `resolveConfig` once, at boot.
2. Pass the assembled messages through `markCatalog` when
   `isEditingRequest(request, authorize)` says so: the cookie `tms-edit=1` and
   an Editor your check allows. Not otherwise, and not on the cookie alone —
   see [the Toggle](./security#the-toggle-is-a-switch-not-a-guard).
3. Mount the function `createHandler` returns at the path of `basePath`, for
   GET, PUT and POST.

Never cache a marked response for another visitor.

## Credits

The internationalization in this guide is [next-intl](https://next-intl.dev),
created by [Jan Amann](https://github.com/amannn). Its
[App Router guide](https://next-intl.dev/docs/getting-started/app-router) sets
up what this guide builds on.

## Next

- [Storage adapter](./storage-adapter): the four functions you write to keep
  what Editors save.
- [Security](./security): read this before you ship.
- [Shared translations](./shared-translations): tell Editors which texts are
  used in more than one place.
- [The Storybook addon](./storybook): edit the same translations on your
  stories.
