# Storage adapter

The Core never stores anything. Where translations live, and how, is yours to
decide: a database, a CMS, files. You connect it by writing an adapter with
four operations, and that is the whole required surface.

```ts
import type {StorageAdapter} from '@intl-tms/core';
import type {config} from './config';

export const adapter: StorageAdapter<typeof config> = {
  // Every stored locale for the key, for example
  // {en: {value: 'Hello'}, da: {value: 'Hej'}}. Leave out a locale with no row.
  async getValues(key) {
    return {};
  },

  // Create or update the row for (key, write.locale).
  async saveValue(key, write) {},

  // The pages the key was seen on, most recently seen first.
  async getUsage(key) {
    return [];
  },

  // Create or update one row per (key, report.url).
  async reportUsage(report) {}
};
```

Pass it to `createHandler` as `adapter`.

## The contract

| Operation | Contract |
| --- | --- |
| `getValues(key, context)` | Every stored Locale for the key. **Sparse**: a Locale with no row is absent. Empty when nothing is stored. |
| `saveValue(key, write, context)` | Upsert one (key, Locale) as a **partial merge** of the supplied columns. A new row starts with an empty `value`. An empty string is a real value. Use `writePatch(write)`; an empty patch means do nothing. |
| `getUsage(key)` | A key's usages, most recently seen first. Empty when none. |
| `reportUsage(report)` | Upsert each (key, URL), overwriting count and last-seen. **Never prune.** |

An adapter never answers HTTP and never validates input: the handler hands it
only validated, rebuilt data.

### Optional operations

The four above are the whole required surface, and the whole surface the
handler calls. An adapter may also implement `saveValueIf`, `saveValues`,
`getValuesMany`, `deleteValue` or `reportStaticUsage`, and
`detectAdapterCapabilities(adapter)` reports which of them it has, as
`conflicts-atomic`, `batch-write`, `bulk-read`, `delete` and `static-usage`.

Nothing in the Core calls them yet: the wire contract has no route for an
atomic conflict, a batch write, a bulk read or a delete, and the handler does
not put the detected capabilities into the served configuration. Implementing
one prepares for a later release; it does not switch anything on, and no
editing tool will see it advertised. The configuration serves `conflicts`,
`usage` when a usage endpoint is configured, and `meta` when `createHandler`
is given [`metadata`](./wire-contract#facts-about-a-key).

An adapter typed for one configuration is a compile error to hand to a handler
built for another; an untyped adapter fits any configuration.

### Who made a change

Every operation also receives `context`. `context.identity` is who your
`authorize` check said the caller is, `{ id, name? }`, so your adapter can store
it with a saved row:

```ts
async saveValue(key, write, context) {
  // ...store the write, plus:
  // changedBy: context?.identity, changedAt: new Date()
}
```

The Core only passes it on and records nothing itself. Leave the parameter out
if you do not need it. Keep such columns out of what `getValues` returns; the
editing tools have no use for them.

### Read-only fields

A `readonly` field in your [schema](./configuration.md) shows a fact your
website knows and an Editor cannot change: a character limit, where a string is
used, who owns it. The configuration only declares the field, with its name and
label. The value comes from your adapter: `getValues` returns it in each
Locale's row, alongside `value`.

It is never written back. The handler strips Read-only Fields from every save,
so `saveValue` never receives one, and nothing needs storing. Work the value out
on each read instead, from wherever it already lives.

The demo app shows a character limit per key. The configuration declares the
field:

```ts
fields: [{ type: "readonly", name: "charLimit", label: "Char limit" }],
```

The limits sit in a JSON file beside the messages, keyed the same way, and
`getValues` adds one to every row it returns:

```ts
import limits from '../messages/limits.json'; // {"checkout.title": 24, ...}

async getValues(key) {
  const rows = await loadRows(key); // your stored rows, by Locale
  const limit = (limits as Record<string, number>)[key];
  if (limit === undefined) return rows;
  return Object.fromEntries(
    Object.entries(rows).map(([locale, row]) => [locale, { ...row, charLimit: limit }])
  );
}
```

The panel shows the value as text under the field's label. A string is shown
as it is; any other value is shown as JSON. A row with no value, or an empty
string, shows a dash.

#### A length limit

To have the panel count the translation against that limit, name the field in
`valueField.maxLengthField`:

```ts
schema: {
  valueField: { type: "textarea", maxLengthField: "charLimit" },
  fields: [{ type: "readonly", name: "charLimit", label: "Char limit" }],
},
```

The field must be `readonly`, and its value a whole number (`24` or `"24"`).
Under the translation the panel shows `10 / 24 characters`, live as the Editor
types, and warns once it runs over. Save still works: copy can rightly run long
in one language, so the Editor decides. A row with no number has no count, and
the server does not enforce the limit.

## Prove yours with the conformance suite

```ts
import { runAdapterConformance } from "@intl-tms/core";

const report = await runAdapterConformance(myAdapter, { locale: "en", fieldName: "status" });
expect(report.failures).toEqual([]);
```

The suite writes rows under keys that begin with `conformance:` and leaves
them there, so run it against a throwaway store.

## The memory adapter

`createMemoryAdapter()` is for tests and spikes only. It loses everything when
the process stops.

## Showing saved values on the page

Saving stores a value; rendering it is your website's job. Replace each
message with its stored value before calling `markCatalog`. How you read the
stored values, and whether every visitor or only an editing session sees them,
is up to you.

A key is the path to a message joined by `.`; the exact rule is in
[What marking does to strings](./marking#keys).
