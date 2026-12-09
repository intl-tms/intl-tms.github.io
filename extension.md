# The Chrome extension

The Intl TMS extension is how Editors change a website's text: open the
website in Chrome, click a text, and edit it where it is, in every language the
website has. No spreadsheet of keys, and no guessing what a text will look like
on the page.

<InstallExtension />

It works on websites that are [set up for it](#your-website-has-to-be-set-up-for-it),
and only on those an Editor has switched it on for.

## How it works

![The extension's window over a website, with edit mode Off and a Config URL filled in](/extension/01-switch-it-on.png)

1. Click the **Intl TMS** icon on the website you want to edit. The window
   names the website, so you can see what you are switching on.
2. Paste the Config URL you were given for that website and click **On**.
3. Chrome asks whether Intl TMS may run on that one website. Allow it.
4. Hold **Alt** (**Option** on a Mac) and click any outlined text.
5. Edit, and click **Save all**.

A click without Alt is an ordinary click, so links, buttons and menus keep
working and you can walk through the website with edit mode on.

The [Editor guide](/editors/) goes through every step, signing in included.

## The side panel

![A website with every translated text outlined, and the side panel beside it showing one text in English, Danish and German](/extension/02-edit-in-place.png)

The panel opens beside the page, so you see the text change where it is.

- **Translation**: the text you clicked, in every language. Narrow the list to
  the languages you work in, and see which are empty or edited.
- **Page**: every translation on the page in one list, with search and a filter
  for unsaved edits.
- **Log**: what the extension did, ready to copy into a bug report.
- **Settings**, behind the gear: light, dark or your device's theme.

![The side panel after Save all, with a tick beside each language and the new title on the page](/extension/03-save-every-language.png)

Saving goes through the website itself, signed in as you. The page shows the
new text at once. Nothing is deployed, and no other visitor sees the outlines
or the panel.

### Text nobody can see

![The Page tab, listing every translation on the page, with tooltips, placeholders and screen reader labels under Not visible](/extension/04-hidden-text.png)

Tooltips, placeholders and the labels a screen reader reads have no place to
click. The **Page** tab lists them under **Not visible**. Point at a row to find
its text on the page; click it to edit it.

## What else it does

- Counts characters as you type where the website sets a length limit, and
  says how far over you are. It warns; you decide.
- Will not save a text whose tags, such as `<b>…</b>`, no longer match. It says
  which tag is wrong.
- Never silently overwrites: if someone changed the same text while you had it
  open, it shows you what is stored now and keeps what you typed.
- Marks text that appears in more than one place, and lists the other pages a
  text has been seen on.

## Your website has to be set up for it

Intl TMS is for teams that build the website they are translating. The
extension cannot edit an arbitrary website: a developer adds the
`@intl-tms/core` package to it, serves its request handler, and decides who is
allowed to edit. Start with [How it works](/developers/) and the
[Next.js guide](/developers/getting-started), or try it first on the
[demo app](/developers/demo-app).

## What it does not do

- **It holds no password, token or key of yours.** You sign in to the website
  itself, in an ordinary tab, and your edits are saved through the website as
  you.
- **It has no servers, no accounts and no analytics.** It sends nothing to the
  people who make Intl TMS. Requests go from your browser to the website you
  are editing, and nowhere else. See [Privacy](/privacy).
- **It starts with access to no website at all**, and asks for one website at
  a time. Switch it off and the next page load is byte-for-byte what every
  other visitor sees.
- **It does not translate anything.** Your i18n library still loads messages,
  picks the locale and formats them; the extension only edits what it renders.

## Open source

The extension is MIT licensed. Its code is at
[intl-tms/extension](https://github.com/intl-tms/extension); report a problem
in its [issues](https://github.com/intl-tms/extension/issues). How it is built
is in [The Extension](/developers/extension) for developers.
