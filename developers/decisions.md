# Design decisions

Each repository keeps a `DECISIONS.md` recording the choices made where the
specification was silent, with the reasoning. They are the authoritative
record:

- [core/DECISIONS.md](https://github.com/intl-tms/core/blob/main/DECISIONS.md)
- [extension/DECISIONS.md](https://github.com/intl-tms/extension/blob/main/DECISIONS.md)

The ones most worth knowing before you integrate are summarised here.

## Core

### Markers are invisible characters appended to each string

The frame is `START · version · key bytes · check byte · END`, using U+2063 and
U+2064 as sentinels and the variation selectors U+FE00 to U+FE0F as payload.
These were chosen because they are default-ignorable, single UTF-16 code units,
not whitespace, not joining or bidi controls, and survive JSON, URI, UTF-8,
Unicode normalisation and HTML round trips. Zero-width spaces and joiners were
rejected because they change line breaking or shaping.

A CRC-8 over the version and key bytes means a damaged marker is rejected
rather than decoded to a wrong key.

### The Toggle is a cookie, and it is not security

The Toggle cookie is `tms-edit` with value `1`. It only asks the website to
mark its Catalog. Authorization is a separate, required function with no
default.

### Storage and authorization have no defaults

The Core defines the adapter contract and ships a conformance suite, but no
production adapter. The memory adapter exists for tests.

### Writes are protected against cross-site requests

Writes must be `application/json`, and a write with a foreign `Origin` is
refused before authorization runs. A request with no `Origin` is allowed,
because it comes from a non-browser caller with no ambient cookies.

### Shared keys

A key that starts with the fixed prefix `shared` (case-sensitive) is flagged as
possibly appearing in more than one place. The rule is by name alone: it tests
only the start of the key, needs no `.` after the prefix, and never checks
where the key is really used. See [Shared translations](./shared-translations).

### History is the website's, read through a hook

The Core stores nothing, so it keeps no history either. A website that keeps
one hands `createHandler` a `history` hook, and the Core serves it, advertises
it and shows it; without the hook nothing changes. It is a hook beside the
adapter, not a fifth adapter operation, so the adapter contract stays four
operations. Entries are rebuilt from the wire's members only, so a database row
handed over whole leaks nothing. Restoring fills the draft and saves nothing:
there is no restore route, and a restore is an ordinary, checked save. See
[History](./history).

### History is read when a key opens

The panel says under the key when the text last changed, which needs the
newest entry, so the first page is read as soon as a key opens: one history
read per opened key, on websites that serve history. Every version is in a
sheet over the panel, opened from that line. An earlier design kept History
closed under **Used on** and read nothing until it was opened; Editors did not
find it.

## Storybook addon

### Configured in the preview file, with no Storybook import

The addon is a decorator, a `globalTypes` entry and two helper functions:
plain values that a Developer spreads into `.storybook/preview.ts`. Its options
(a configuration, a request function, callbacks) only exist in the preview
bundle, which a `main.ts` preset could not carry. Importing nothing from
Storybook keeps the Core at zero dependencies, makes the addon work with every
renderer, and means a Storybook major does not break it.

### The panel is in the preview, not in Storybook's addon panel

A tab in Storybook's own panel needs the manager API and React, so
dependencies and a bundled manager entry, plus a message protocol between two
frames like the Extension's. In the preview the session and the panel share a
document, the panel also works in docs mode, and nothing has to be relayed. A
manager panel is not ruled out: it can be a separate package on top of this
entry.

### The Core ships one view

Until the addon the Core had no view code. It now has `createPanelView`, plain
DOM over the panel store, reachable only from the Storybook entry. It is laid
out as the Extension's side panel, tabs, Settings and stylesheet included, so
an Editor who knows one knows the other; the two are kept in step by hand. The website
and editing-tool entries are unchanged, and a test pins that they do not reach
it. The Extension keeps its own view.

### Stored values are read per key and laid over the bundled messages

A story renders what Storybook bundled, so it would show the bundled text
while the panel shows what the store holds. While editing is on, the addon
reads the stored values of each key a story shows, once, a few at a time,
writes a differing plain value into the story, and `mark` lays the values over
the Catalog for later renders. One request per key is the price of having no
bulk read in the wire contract yet. Nothing is reloaded after a save.

### Usage is never reported from Storybook

A story's address is not a page of the website, and reporting it would fill
"Used on" with addresses no Editor can visit.

### Storybook always signs in through a pop-up

A published Storybook usually runs on another site, where the website's
session cookie does not travel. Rather than the cookie on the same site and
something else elsewhere, every Storybook signs in the same way, also on
`localhost`: a pop-up on the website's own login hands it a one-time code,
which it exchanges with a secret only it holds for a short-lived editing
token. One way is simpler to document, test and support, and the Editor still
signs in with the organisation's login.

### A token's user is judged by the website's own check

The Core issues and checks editing tokens, but who may edit stays the
website's decision: a token resolves to the website's own user, which the same
`authorize` judges as a session's user. The Editor role and the editing switch
therefore apply to Storybook exactly as to the website, and the Core knows
nothing about roles.

### The sign-in area is the Developer's to draw

A Developer can draw the panel's sign-in area with their own view, given only
the state and two actions. Every step that handles the code, the secret or
the token stays in the Core, because a mistake there does not show on screen:
it leaves a hole.

## Extension

### Chrome only, baseline scope

The Extension implements the baseline of its specification for Chrome. Not
built: discovery, restoring the selection after a reload, drafts across a
closed panel, an options page, commands, a context menu, localisation, and a
second browser family.

### Messages are relayed through the Worker

The Page Host and the Side Panel talk through the Worker rather than over a
direct channel. Every relayed message names its tab, and the panel names that
tab back on every command.

### Access is granted per website

The Extension requests no site access at install. Each website is granted when
an Editor switches edit mode on there.

## Deferred work

Both files end with a **Deferred** section listing what is specified but
deliberately not built yet. Check there before assuming a feature exists.
