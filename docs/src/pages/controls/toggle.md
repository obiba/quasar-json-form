---
title: Toggle
---

# Toggle

<p class="doc-lead">A <code>{ "type": "boolean" }</code> property renders a <a href="https://quasar.dev/vue-components/toggle">QToggle</a>.</p>

The schema `title` and `description` are displayed above the toggle, `label` on the control
element is the text of the toggle and `hint` is displayed under it.

<DocExample name="toggle/basic" title="Toggles" source />

## A toggle that must be on

Add the property to the `required` list of its object. A required toggle must be on, as a
required checkbox: turned off, it has no value (the property is removed from the data, `false` is
not stored), so it fails the `required` check like an untouched toggle. The error is displayed
under the toggle and the label gets its `*`. An optional toggle stores `false` when turned off.

```json
{
  "type": "object",
  "properties": {
    "terms": { "type": "boolean", "title": "I accept the terms" }
  },
  "required": ["terms"]
}
```

Do not express it with `const: true` (nor `enum: [true]`): the JSON Forms enum tester matches any
schema with a `const` or `enum` keyword, whatever its type, and its select renderer outranks the
toggle renderer. The property is then rendered as a [select](#/controls/select) whose options are
built from `enum`, which is missing: an empty dropdown.

## Quasar props

<DocExample name="toggle/quasar-props" title="Colors, icons, label and hint" />

## API

<DocApi name="QToggleRenderer" />
