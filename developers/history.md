# History

The Core stores nothing, so it keeps no history. If your website keeps one,
the Core can show it to Editors: every earlier version of a translation, who
made it and when, and a **Restore** button that puts one back into the draft.

You decide whether there is a history, where it lives and how long it is kept.
The Core only defines the shape it is read in.

## Turn it on

Hand `createHandler` a `history` hook. It is called with the key, a query and
the same `context` your adapter gets, and answers one page of entries, newest
first:

```ts
const handler = createHandler({
  config,
  adapter,
  authorize,
  history: async (key, { locale, cursor }, context) => {
    const rows = await revisions.page({ key, locale, before: cursor, limit: 20 });
    return {
      entries: rows.map((row) => ({
        id: row.id,
        locale: row.locale,
        value: row.value,
        fields: row.fields,
        at: row.createdAt, // a Date is fine
        by: row.authorId === null ? undefined : { id: row.authorId, name: row.authorName },
      })),
      // Where the next, older page starts. Leave it out on the last page.
      next: rows.length === 20 ? String(rows.at(-1)!.id) : undefined,
    };
  },
});
```

That is all. The handler now serves
[`GET /keys/{key}/history`](./wire-contract#history), adds `history` to the
served `capabilities`, and editing tools that support it show a **History**
section. Without the hook nothing changes: there is no route and nothing is
advertised.

| Query | Meaning |
| --- | --- |
| `locale` | Only this Locale's entries. Already checked against your configured Locales. |
| `cursor` | The `next` of the previous page, exactly as you returned it. Absent for the first page. |

Return `undefined` or `{ entries: [] }` when there is nothing.

## What an entry is

An entry is the row **as it was after one change**: `{ id, locale, value?,
fields?, at, by? }`.

- `id` is unique among the key's entries. A number is fine.
- `value` and `fields` are the columns you recorded. Leave out one you did not
  record: an entry that recorded only a partial write is still useful, and
  restoring it only puts back what it holds.
- `at` is when, as a `Date` or an ISO 8601 string.
- `by` is who, `{ id, name? }`: the shape of `context.identity`, so you can
  store what your adapter is handed. The panel shows the name, or the id when
  there is no name, and claims no author when you give none.

The handler rebuilds every entry from exactly these members, so handing over
a database row whole sends nothing else: no email beside a name, no internal
column. An entry that does not fit is a `500`, and your `onError` hook is told
which entry and why.

## Keep one

Any store works. Three common shapes:

**An append-only table written by your adapter.** `saveValue` already receives
who made the change. Write the merged row to a revisions table in the same
transaction as the row itself:

```sql
create table translation_revisions (
  id          bigserial primary key,
  key         text not null,
  locale      text not null,
  value       text,
  fields      jsonb,
  author_id   text,
  author_name text,
  created_at  timestamptz not null default now()
);
create index on translation_revisions (key, id desc);
```

```ts
async saveValue(key, write, context) {
  await db.transaction(async (tx) => {
    const row = await upsertRow(tx, key, write); // your existing partial merge, returning the merged row
    await tx.insert("translation_revisions", {
      key,
      locale: write.locale,
      value: row.value,
      fields: row.fields,
      author_id: context?.identity?.id ?? null,
      author_name: context?.identity?.name ?? null,
    });
  });
}
```

Recording the merged row, not just the patch, makes every entry restorable on
its own. Prune it however you like.

The [demo app](./demo-app) does exactly this with MongoDB: a `revisions`
collection written by `saveValue`, and a `getHistory` hook that pages it by id.

**Your database's own audit log.** If your database or CMS already versions
records, map its versions to entries in the hook and keep the adapter as it is.

**Git.** If translations are files committed to a repository, the hook can
answer from the file's commit log.

## What Editors see

Under the key, the panel shows one line: when the text last changed, by whom if
your entry says, and how many versions there are, for example "Changed 2h ago
by Ada Jensen · 6+ versions". To show it, the panel reads the first page of
history as soon as a key opens, so your hook is called once for every key an
Editor opens.

Pressing the line opens every version in a sheet over the panel. A **Language**
select narrows it to one language. Each version that differs from the draft
shows what restoring it would change, word by word. **Show older** asks for the
next page with your cursor.

**Restore** puts an entry's value and its writable Fields into that Locale's
draft. Read-only Fields and Fields your Schema does not declare are ignored.
Nothing is written: the Editor reviews it and saves through the same checks as
any edit, including the [conflict check](./wire-contract#writes-and-conflicts),
or presses Cancel. There is no restore endpoint and nothing new to authorize:
a restore is an ordinary save.

After a save, history reloads, so the change just made appears in the line.

Reading history is the `read` operation, judged by your `authorize` like any
other read.

The Storybook addon and the Extension (from version 0.7.0) both show History.
How Editors use it is in the
[Editor guide](/editors/editing#history). To build it into your own editing
tool, see [Building your own editing tool](./entry-points#building-your-own-editing-tool).

## Releases and snapshots

History is about one key. If you want releases (Editors change a draft, someone
publishes, visitors see the published version), that is yours too, and needs
nothing from the Core: keep a published copy or a tagged snapshot, and choose
which one your website renders where you
[show saved values on the page](./storage-adapter#showing-saved-values-on-the-page),
for example the latest for Editors and the published one for everyone else.
