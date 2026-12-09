# Configuration

`resolveConfig` validates your setup at boot and throws a `ConfigError` naming
the offending value.

```ts
resolveConfig({
  locales: ["en", "da", "es"],                 // required, ordered, at least one
  basePath: "https://app.example.com/api/tms", // absolute; required unless endpoints.values is given
  sourceLocale: "en",                          // optional; must be one of the locales
  endpoints: { values, usageReport, usageRead }, // optional overrides; key templates need {key}
  schema: {
    valueField: { type: "textarea" },          // "text" (default) | "textarea"; optional maxLengthField
    fields: [                                  // text | textarea | select | readonly
      { type: "select", name: "status", required: true, options: [{ label: "Draft", value: "draft" }] },
    ],
    toolbar: { search: true, filters: [{ field: "status" }] },
  },
  colors: { highlight: "#7a5f45", active: "#4f3d2e" },  // the defaults; your brand goes here
  scanAttributes: ["data-tooltip"],            // added to aria-label, alt, title, placeholder
});
```

## Options

| Option | Required | Notes |
| --- | --- | --- |
| `locales` | yes | Ordered, at least one. |
| `basePath` | unless `endpoints.values` is given | Absolute URL of the mount point. |
| `sourceLocale` | no | Must be one of `locales`. |
| `endpoints` | no | Overrides for `values`, `usageReport` and `usageRead`. Key templates need `{key}`. |
| `schema.valueField` | no | `type`: `"text"` (default) or `"textarea"`. `maxLengthField`: a `readonly` field holding a length limit the panel counts against; see [A length limit](./storage-adapter.md#a-length-limit). |
| `schema.fields` | no | Extra columns per translation: `text`, `textarea`, `select` or `readonly`. A `readonly` field's value comes from your adapter: see [Read-only fields](./storage-adapter.md#read-only-fields). |
| `schema.toolbar` | no | Search and filters for the panel toolbar. |
| `colors` | no | The outline drawn around an editable translation. See [Brand colours](#brand-colours). |
| `scanAttributes` | no | Attributes to scan in addition to `aria-label`, `alt`, `title` and `placeholder`. |

## Brand colours

Edit mode draws an outline around every marked translation on your page. Both
colours default to the editing panel's own walnut accent, so the page and the
panel beside it read as one tool:

| Colour | Default | Where it is drawn |
| --- | --- | --- |
| `highlight` | `#7a5f45` | 2px around every marked translation; 3px while Alt is held. An attribute-only translation gets the same colour, dashed. |
| `active` | `#4f3d2e` | The translation currently open in the panel, and the brief flash when an Editor points at a row in the panel's Page list. |

These are the defaults from Core 0.3.2. Earlier versions default to violet,
`#8b5cf6` and `#5b21b6`.

Set either, or both, to your own brand:

```ts
resolveConfig({
  // ...
  colors: { highlight: "var(--brand)", active: "#0f766e" },
});
```

Any CSS colour works: hex, `rgb()`, `hsl()`, a keyword, or `var(--brand)` for a
custom property your site already defines on `:root`.

The value ends up in a stylesheet the Core injects into your page, so anything
that could close a declaration or open a new rule is rejected and the default
is used instead — a colour is never a way to put CSS on your page. The check is
deliberately strict, which also rejects a few harmless things: a `var()` with a
fallback (`var(--brand, #fff)`) is one of them, so name a plain colour or a
property you are sure is defined.

The outline is a stylesheet keyed on data attributes, never an inline style.
It cannot overwrite a style your page set itself, it is removed completely when
edit mode goes off, and it works under a strict Content Security Policy.

## Types follow the configuration

The Locale list keeps its literal type, a Locale's row type is derived from the
Schema (a Select narrows to its option values), and an adapter typed for
another configuration is a compile error.

Reserved Field names (`value`, `locale`, `expected`, `fields`, `revision`) are
rejected at boot.
