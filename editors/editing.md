# Edit and save

## Edit a text

1. Hold **Alt** (**Option** on a Mac) and click any outlined text. The side
   panel opens beside the page, on its **Translation** tab, with that text in
   every language. The language the page is showing is marked **on this
   page**, and the website's own language is marked **source**.
2. Change what you want, in as many languages as you want. A language you
   changed is marked **edited**; one with no text yet is marked **empty**.
3. Click **Save all**. The line under the buttons shows a tick for each
   language that was saved, and the page shows the new text.

**Cancel** puts everything back to what was loaded.

## The panel

The panel has three tabs:

| Tab | What it shows |
| --- | --- |
| **Translation** | The text you clicked, in every language, and, when the website keeps one, its [history](#history). |
| **Page** | Every text on the page that you can edit. See [Everything on the page](#everything-on-the-page). |
| **Log** | What each step did, for when something goes wrong. See [Troubleshooting](./troubleshooting). |

Clicking a text on the page always brings **Translation** forward. When
something fails, the **Log** tab is marked, but the panel stays where you are.

The gear in the panel's top corner opens **Settings**, where you choose
**Light**, **Dark** or **Device** (follows your computer's setting). Press the
gear again, or choose a tab, to go back.

### Choosing the languages you see

With many languages, use **Languages** above the rows to show only the ones you
work on. Tick them one by one, or use a quick set: **All**, **None**, **Empty**
(no text yet) or **Edited**. The language on the page is always shown. Your
choice stays as you move from text to text.

### Length limits

If the website gives a text a length limit, the panel counts as you type, for
example `10 / 24 characters`, and says how far over you are. It does not stop
you saving: whether a longer text fits is your call.

## Moving around with edit mode on

A click without Alt is an ordinary click: links, buttons and menus work as they
always do, so you can move around the website with edit mode on. While Alt is
held the outlines thicken to show what a click will edit.

Alt-click a drop-down list to choose which of its options to edit.

Alt-clicking another text does not throw away what you typed for the first one:
it is there again when you Alt-click that text.

## Text with tags

If a text contains tags such as `<b>…</b>`, keep them. The panel tells you
which tag is wrong and will not save until it matches.

Some text needs the website to rebuild the page before it can be shown
(anything with tags or placeholders). The page reloads by itself after such a
save. Alt-click the text again before saving it a second time.

## When someone else changed the same text

If someone else changed the same text while you had it open, nothing is
overwritten. The panel says **changed elsewhere**, shows what is stored now,
and keeps what you typed.

- Click **Save all** again to keep yours.
- Click **Cancel** to take theirs.

## Shared text

Some text is used in many places, such as a **Cancel** or **OK** button. The
panel marks it with a **Shared** badge and the note *This text may appear in
more than one place.*

Changing it changes it everywhere it is used, not only where you clicked.
Before you save:

- Word it so it fits every place, not only the one in front of you.
- Look at [Used on](#used-on) for the other pages where it has been seen.

If one place needs its own wording, ask your developer for a separate text
there. The panel cannot split a Shared text.

Your developer decides which texts get the badge. A text without it can still
appear in more than one place, and **Used on** shows that too.

## Everything on the page

The **Page** tab lists every text on the page you can edit, with the number of
them on the tab itself. Point at a row to see where it is on the page; click
the row to edit it.

- Texts you can see come first. Below them, under **Not visible**, are the
  ones you cannot see: tooltips, labels read by screen readers, placeholder
  text. Each says where it lives, such as `aria-label`.
- Search by the text or its key, and sort by **Page order** or **By key**.
- A dot marks a text with changes you have not saved. **Unsaved** shows only
  those, so you can find them again before you leave the page.

## Used on

Under the languages, **Used on** lists the other pages where this text has been
seen. Click a page to go there. A page on a different website opens in a new
tab.

## History

When the website keeps a history of its texts, a line under the key says when
the text last changed and, if the website records it, who changed it:

> Changed 2h ago by Ada Jensen · 6 versions **View →**

A **+** after the number means there are older versions still to load. A
website that keeps no history shows no line.

Click the line to see every earlier version, newest first, over the panel:

- **Language** shows only one language's versions.
- **Compared with now** shows what restoring a version would do to what you
  have in the panel now, typing included: struck-through words go, marked
  words come back.
- **Current** marks a version that is already what you have.
- **Restore** puts a version back into its language, and closes the list. A
  language you had hidden comes back so you can see it. Nothing is saved yet:
  check it and click **Save all**, or click **Cancel**.
- **Show older** loads earlier versions.

Close the list with **×**, the **Escape** key, or by clicking beside it.

After you save, the line updates to show your change.
