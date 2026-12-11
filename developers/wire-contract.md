# Wire contract

The endpoints `createHandler` serves, relative to the mount point. A key is
only ever the path segment after a prefix, so a key named `config` or `usage`
is still just a key.

| Method | Path | Operation | Answers |
| --- | --- | --- | --- |
| GET | `/config` | read | The resolved configuration, plus `access: { name?, write }` for this caller |
| GET | `/keys/{key}` | read | [`{ meta?, locales }`](#facts-about-a-key), with only the Locales that have a stored row |
| PUT | `/keys/{key}` | write | One Locale's partial write; `{ ok: true }` |
| POST | `/usage` | write | One page's sightings; `{ ok: true, count }` |
| GET | `/usage/{key}` | read | Where a key is used, most recent first; `[]` when none |
| GET | `/keys/{key}/history` | read | One page of the key's [history](#history), newest first: `{ entries, next? }`. Served only with a `history` hook |

The `/config` address is the **Config URL** an Editor pastes into the Extension.

## Pairing

With `pairing` passed to `createHandler`, three more routes sign a Storybook
in (see [The Storybook addon](./storybook#_5-let-editors-sign-in)). They are
served without asking `authorize` first: each decides for itself.

| Method | Path | Answers |
| --- | --- | --- |
| GET | `/pair?origin=…&challenge=…` | The pop-up page. Someone not signed in is sent (`303`) to your sign-in page and back. Otherwise the page names `origin` and the Editor, and posts `{ type: "intl-tms-pair", code }` to `origin` once the Editor presses **Allow**, or `{ type, refused: "forbidden", help? }` for someone who may not edit, and closes. `origin` must be listed in `cors.origins`; `challenge` is the URL-safe base64 SHA-256 of a secret only the Storybook holds. |
| POST | `/pair/token` | `{ code, proof }` from the origin the code was handed to, within 60 seconds: `{ token, name? }`. The code is used up whatever the outcome; anything wrong answers `400` with code `invalid-request`. |
| POST | `/pair/end` | Ends the token in the `tms-editing-token` header; `204`. |

Storybook sends the token in the `tms-editing-token` header on every other
request. The token begins with `tmset_`, ends a fixed time after the sign-in
it came from (`EDITING_TOKEN_LIFETIME_MS`, overridable with `lifetimeMs`), and
is judged by your `authorize` like a session.

## Facts about a key

The `meta` of a read answers facts that belong to no single Locale. The Core
defines the shape and consumes it, but owns no way to produce it: it comes
from the optional `metadata` of `createHandler`, called with the key on every
read. Return nothing and the answer carries no `meta`, which is the default.

```ts
const handler = createHandler({
  config,
  adapter,
  authorize,
  metadata: async (key) => ({ sourceMessage: sourceCatalog[key], description: notes[key] }),
});
```

| Member | What it is |
| --- | --- |
| `sourceMessage` | The text the key was written for. The panel reads it as the authority on that key's wording: it fills the Source Locale's row when nothing is stored for it, and the tag guard compares a draft against it. Supply it only if the source text really does live in your code. |
| `description` | A note for translators. |
| `references` | Where the key is referenced from: `{ path, line? }`. |
| `orphan` | Nothing references the key any more. |

Every member is optional. Only `sourceMessage` changes what an Editor sees
today; the rest travel for editing tools to use. Passing `metadata` adds
`meta` to the served `capabilities`, so a tool can tell whether asking is
worthwhile.

## History

Served only when `createHandler` is given a [`history` hook](./history). The
served configuration then carries `history` in `capabilities` and an absolute
`endpoints.history` template ending in `/keys/{key}/history`.

```http
GET /api/tms/keys/checkout.title/history?locale=da&cursor=r-118
```

| Query | Meaning |
| --- | --- |
| `locale` | Only this Locale's entries. Must be a configured Locale, or `400`. |
| `cursor` | Where the previous page ended, exactly as its `next` said. Opaque to the Core. |

Both are optional, and an empty value is no value. The answer is newest first:

```json
{
  "entries": [
    { "id": "r-121", "locale": "da", "value": "Betal nu", "fields": { "status": "approved" }, "at": "2026-12-01T10:00:00.000Z", "by": { "id": "u-1", "name": "Ada" } }
  ],
  "next": "r-121"
}
```

| Member | What it is |
| --- | --- |
| `id` | Unique among the key's entries. |
| `locale` | The Locale the change was made to. |
| `value`, `fields` | The row as it was after the change. A column that was not recorded is absent. |
| `at` | When, ISO 8601. |
| `by` | Who, `{ id, name? }`, when the website recorded it. |
| `next` | Where the next, older page starts. Absent on the last page. |

Nothing else is sent: the handler rebuilds every entry from these members.

## Writes and conflicts

A write is `{ locale, value?, fields?, expected? }`.

With `expected` (what the sender loaded for each column it names) the write is
*checked*: a column whose stored value differs from what was expected **and**
from what is being written answers `409 { error: "conflict", current }` and
nothing is written.

Every write must be sent as `application/json`.

## Errors

Every error is `{ error, code }`.

| Status | Meaning |
| --- | --- |
| `400` | Invalid body or path |
| `401` | Not authenticated. The body adds `auth`: how to sign in. |
| `403` | Not permitted (code `forbidden`, with your `help` text if you declared one), or origin not allowed (code `forbidden-origin`) |
| `404` | No such route |
| `405` | Wrong method (with `Allow`) |
| `409` | Write conflict |
| `413` | Body too large (code `payload-too-large`): over 1 MiB, or 4 KB on `/pair/token` |
| `415` | Write not sent as JSON |
| `500` | Fixed generic body |

The real cause of a 500 goes to your `onError` hook, never to the response.

## Refusals

```json
{ "error": "unauthorized", "code": "unauthorized", "auth": { "pair": { "address": "https://example.com/api/tms/pair" }, "help": "Sign in with your company account." } }
{ "error": "forbidden", "code": "forbidden", "help": "Ask IT for the Editor role." }
```

`auth.credentials` is `true` when requests must include credentials.
`auth.pair.address` is present when the handler offers [pairing](#pairing):
the address of `/pair`. A refusal never names your sign-in page. A check that
declares nothing sends `auth: {}`. Help texts are plain text, at most 200 characters, with no
line breaks, and editing tools show them as text only. See
[Signing Editors in](./editors-login).
