# Try the demo app

The demo app is the quickest way to see Intl TMS working end to end: a Next.js
website using next-intl that marks its text, serves the endpoints and stores
edits, with the Extension editing it.

**Repository: [github.com/intl-tms/demo-app](https://github.com/intl-tms/demo-app)**

How to run it is in the repository's
[README](https://github.com/intl-tms/demo-app#running-it). You need Node.js,
pnpm, a MongoDB database and Chrome.

Editors sign in to the demo with a stand-in identity provider: a sign-in page
lists demo accounts, and an access page plays the IT department (give or
withdraw the Editor role, disable an account, the emergency stop). The session
and the checks are real; only the provider is fake. See
[Signing Editors in](./editors-login).

Two more apps in the repository run the same integration over other
messages: `apps/next-intl-extracted` uses next-intl's extracted messages, and
`apps/react-intl-app` uses [react-intl](./react-intl).

It is one example of an integration, not the reference for one. Its storage
choice and the way it reads saved values are its own; yours can be anything
that satisfies the [storage adapter](./storage-adapter) contract.

## History

The demo keeps a [history](./history): every save is added to a `revisions`
collection in MongoDB, with who saved it, and the handler is given a `history`
hook that reads it back a page at a time. Save a text twice, Alt-click it
again, and the line under its key says when it changed and by whom. Click the
line to see each version and restore one.

## Storybook

The demo app also has a Storybook with the [Storybook addon](./storybook) set
up. Its
[README](https://github.com/intl-tms/demo-app#storybook) says how to start it.
