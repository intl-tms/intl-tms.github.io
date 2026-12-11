# Changelog

What changed in each version of [the Core](#core) and [the Extension](#extension),
newest first. **Breaking** marks a change that needs something from you when
you upgrade; each says what.

## Core

`@intl-tms/core` on npm. Only the website entry (`@intl-tms/core`) carries a
stability promise; pin an exact version if you build on `@intl-tms/core/tools`
or `@intl-tms/core/storybook`.

### Unreleased

Documentation only: no code changes.

- The npm description and the README's opening say what the package does,
  name the [Intl TMS extension for Chrome](https://chromewebstore.google.com/detail/intl-tms/cnapjcipohjhobjhkmigljjfkagjcbke)
  and Storybook, and give the install line. New keywords: `react-intl`,
  `storybook`, `chrome-extension`.
- The README describes 0.6.0 correctly: the pairing routes in the wire table,
  `413 payload-too-large` among the statuses, where a stored usage URL may
  point, and body and value limits no longer listed as not built.

### 0.6.0

Security fixes from a review of how the Core, the Extension and a website's
login for Editors work together.

- **Breaking: the pairing store records ends.** `PairingStore` has two new
  required methods, `markEnded(id, at)` and `endedAt(id)`. A sign-out or the
  emergency stop that ran while a Storybook sign-in was being exchanged (or
  while the pop-up issued its code) could miss the new token, which then kept
  editing rights for up to 10 hours. `pairing.endAllOf(id)` now records the
  end before deleting, and a code or token saved after it is refused.
  **Upgrade:** add both methods to your store. Keep the latest end of each
  identity for at least the token lifetime, where `deleteAllOf` does not
  delete it. `createMemoryPairingStore()` has them. See
  [Storybook sign-in](./storybook).
- **An end wins over a re-check.** A token ended while its account was being
  re-checked with the identity provider is refused, and a store whose
  `update` creates a missing record can no longer bring it back.
  `PairingStore.update` must replace a record that is there and never create
  one; it may answer `false` to refuse the request.
- **The pairing pop-up asks first.** It names the asking origin and the
  Editor, and hands the code over only when **Allow** is pressed. Allow is
  disabled for `PAIRING_ALLOW_DELAY_MS` (600 ms) so a click aimed at the page
  underneath cannot land on it.
- **Request bodies are bounded.** The handler reads at most
  `REQUEST_BODY_MAX_BYTES` (1 MiB) of a JSON body, and `PAIRING_BODY_MAX_BYTES`
  (4 KB) on the open `/pair/token` route. A larger body is `413` with the new
  code `payload-too-large`, checked from `Content-Length` before anything is
  read. Request rate is still yours to limit.
- **Stored strings are bounded.** A write's value and each field are at most
  `WRITE_VALUE_MAX_LENGTH` (100 000) characters. A usage report carries at
  most `USAGE_REPORT_MAX_KEYS` (5000) keys of at most `USAGE_KEY_MAX_LENGTH`
  (1000) characters, a title of at most `USAGE_TITLE_MAX_LENGTH` (1000) and a
  URL of at most `USAGE_URL_MAX_LENGTH` (2048).
- **Usage URLs are on a calling origin.** A stored usage URL is offered to
  every Editor as a link, so it must be on the website's configured origin or
  an origin in `cors.origins`. The request's own Host no longer counts: a
  request sent straight to the server can name any Host.
- **History diffs are bounded.** The word diff in History takes off what both
  versions share at the start and end, and shows the rest as one removal and
  one addition when it is still too large (`WORD_DIFF_MAX_CELLS`), so one long
  value cannot freeze another Editor's panel.
- **The built-in panel follows only `http` and `https` "Used on" links.**
- The memory pairing store drops codes nobody exchanged once they have ended.

### 0.5.0

- **History.** A `history` hook on `createHandler`, a read route, and a History
  section in the built-in panel: every earlier version of a translation, who
  made it and when, a summary line under the key, every version in a sheet,
  and **Restore** into the draft. See [History](./history).
- `readHistoryEntry` on the editing-tool entry, for tools that relay history.

### 0.4.0

- The editing session can open or flash any marked translation by its id.
- The built-in panel (Storybook) gets the Extension's tabs, the Page list,
  Settings, themes, length limits and language names.

### 0.3.3

- Documentation only: links point at the docs site, and the
  under-development notice is gone.

### 0.3.2

- `valueField.maxLengthField` names a Field that holds a translation's length
  limit; the panel counts against it.
- The default outline is the editing tool's accent, in a walnut colour, and
  the panel uses an earthy palette.

### 0.3.1

- **Breaking: a refusal no longer names a sign-in address**, so it cannot
  reveal the website's login to whoever has an editing tool. The `401`
  descriptor is `{ credentials?, pair?, help? }`: `credentials` moved up from
  `session.credentials`. **Upgrade:** drop the `signIn` option from
  `sessionCheck`; a workbench signs in through pairing, whose
  `signIn(returnTo)` builds its own address.

### 0.3.0

- **401 and 403 are told apart.** Nobody signed in is `401` with a sign-in
  descriptor; signed in without permission is `403` with the website's help
  text. An allowing check may name the identity. New: `sessionCheck`,
  `anyOf`, `allowAll` and `isEditingRequest`.
- The client reports how to sign in when a request is refused.
- **Pairing.** A workbench on another site (Storybook) signs an Editor in
  through a pop-up on the website's own login and edits with a short-lived
  token.

### 0.2.0

The first release, under the MIT license.

- Marker codec: versioned, checksummed frames, invisible in rendered text.
- Catalog marking, the editing toggle and message classification.
- Configuration with boot-time validation and type inference.
- Wire shapes, the storage seam, an in-memory adapter and a conformance suite.
- The request handler: routing, validation, conflicts, usage reports and
  cross-origin access. Writes must be JSON and are refused from foreign
  origins before authorization.
- Scanner, highlighter and picker; edit on Alt-click, leaving plain clicks to
  the page.
- The HTTP client, the editing session and the headless panel store.
- The Storybook addon, configured in the preview file.

## Extension

The Chrome extension. Its version is shown beside "Intl TMS" in the Side
Panel's header.

### 0.9.1

- Uses `@intl-tms/core` 0.6.0: History's word diff is bounded, so one long
  value cannot freeze the panel.

### 0.9.0

Security fixes from the same review as the Core's.

- **Drafts and configuration belong to their Site.** Another listed Site
  that opened a key of the same name could receive an unsaved draft made for
  the first Site, and the next Save sent it there. Each Site now keeps its own
  drafts and configuration in the panel, and another Site's configuration no
  longer reshapes the form on screen.
- **Loaded values and usages come only from the tab whose translation the
  panel shows.**
- **Save and history are bound to their Selection.** If the tab has moved on
  to another Site or another Selection, the command is refused instead of
  being sent there.
- **Upgrading from before 0.8 with several Sites:** the single configuration
  address of those versions held the address of the last Site switched on.
  It is now carried over only to the one listed Site, or to the listed Site on
  its origin. Re-enter the Config URL of any other Site in the Popup.
- What a page can make the Extension store is bounded: the Hidden list, the
  page status, and at most 50 Sites' configurations.

### 0.8.0

- **Each Site has its own Config URL.** One address used to serve every Site,
  so switching a second Site on sent the first Site's saves and usage reports
  to the second's endpoints.
- The Side Panel acts only on what the Extension's background Worker relays,
  never on a message a page sends it directly.

### 0.7.1

- Uses `@intl-tms/core` 0.5.0 from npm.

### 0.7.0

- History shows a summary line under the key, and every version in a sheet.

### 0.6.0

- **History** in the Side Panel: every earlier version of a translation, with
  Restore.

### 0.5.1 – 0.5.5

- The panel counts a translation against the website's length limit.
- An earthy palette, Settings behind a header icon, and a recoloured icon.
- Uses `@intl-tms/core` 0.3.2. The package zip is named from the built
  version.

### 0.4.0

- A Settings tab with light, dark and device themes.

### 0.3.0 – 0.3.1

- Three tabs, and a Page list of everything the page is holding.
- The outline is the accent colour, and a website may rebrand it.

### 0.2.3

- A design system, and a panel built to it.
- An icon at every size Chrome asks for.
- **Signing in.** The Extension learns from the website's answers whether the
  Editor is let in; the Popup and the panel say when they are not, and who is
  editing. The Extension shows nothing about the website's login itself, so
  it cannot reveal where that login is.

### 0.1.0

The first version.

- The Popup switches edit mode on per Site; the Page Host checks the Gate and
  Toggle, loads the configuration and hosts the Core's editing session.
- A background Worker relays between pages and the Side Panel, with a per-tab
  stash that survives a Worker restart.
- The Side Panel edits a translation in every Locale, with a diagnostic log.
- Alt-click to edit.
