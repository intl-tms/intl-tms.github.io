# Troubleshooting

Find what you see, then check the causes in order.

## The On button is greyed out

A line under the field says why.

| It says | What to do |
| --- | --- |
| `Enter a config URL to enable.` | Paste the address you were given. |
| `The config URL must be a full address…` | It has to start with `http://` or `https://`. A part such as `/api/tms/config` is not enough. |
| `Edit mode cannot be switched on for this tab.` | The tab is not a website (a settings page, a new tab, a local file). |

## I clicked On and it still shows Off

`The browser has not been given access to this site.` Chrome's question was
closed or answered with a refusal. Click **On** again and choose **Allow**.

## Nothing is outlined

1. You are not signed in, or may not edit. A website marks its text only for
   its Editors, and the extension does not say which of the two it is: sign in
   to the website in another tab and come back (see [Sign in](./install#sign-in)).
   If you are signed in, ask whoever manages your access to this website.
2. Edit mode is not on for this website. Open the popup: it must show **On**
   and name this website. Two addresses that differ only in the port are two
   websites.
3. The website does not mark its text for editing. The Config URL being correct
   does not make a website editable; its developer has to set it up.
4. Cookies are blocked for this website. Edit mode is switched on with a
   cookie. Allow cookies for the site and reload.
5. The page has no translated text on it.

## The panel says "Could not load other locales"

The panel is showing only the text from the page. Open the **Log** tab (it is
marked when something fails).

1. The Config URL is wrong or the website is down.
2. You are signed out of the website, or your account may not edit. Sign in to
   the website in another tab, go back, and Alt-click the text again.

## The History line says "Couldn’t load history"

Click the line to try again. If it fails again, open the **Log** tab: it has a
`HISTORY FAILED` line. The usual reasons are the same as for
["Could not load other locales"](#the-panel-says-could-not-load-other-locales):
you are signed out, or the website cannot be reached.

## There is no History line

The website keeps no history, or has not said so yet:

- Not every website keeps one. Ask its developers.
- After the Extension is updated, reload the page once so the panel learns
  what the website offers.

## Save shows ✗

Open the **Log** tab. The line after `FAILED` says which:

| It says | What to do |
| --- | --- |
| `The page did not answer…` | Reload the page, Alt-click the text again, and save. |
| `The page no longer holds this translation. Click the text again.` | The page reloaded or changed since you clicked. Alt-click the text again; what you typed is still in the panel. |
| `No translation is selected…` | Alt-click an outlined text on the page first. |
| `The configuration never loaded…` | Check the Config URL in the popup. |
| `da: 401` or `da: 403` | `401`: you are not signed in. `403`: you are signed in, but may not edit. What you typed is kept: [sign in](./install#sign-in) to the website in another tab and save again, or ask whoever manages your access. |
| `da: 400 …` | The website refused the text; the reason follows the number. |
| `da: the request never reached the server…` | The website is unreachable. Check your connection and try again. |

The letters at the start (`da` here) are the language the problem is with.

## Save shows ⚠ changed elsewhere

Not a fault. Someone else changed the same text while you had it open: see
[When someone else changed the same text](./editing#when-someone-else-changed-the-same-text).

## Asking for help

**Copy** on the **Log** tab puts the whole log on the clipboard. Send it to whoever
supports the website.
