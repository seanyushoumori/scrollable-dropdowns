# Scrollable Dropdowns — fix for off-screen dropdown menus

## Symptom
With many options in a `Select` (most visibly the **Train Type** selector once train
packs are installed — ~90+ entries), the dropdown doesn't scroll. The list expands to
its full height, opens *above* the trigger (`data-side="top"`), and runs far off the top
of the screen, so most options are unreachable except by crawling with the scroll arrows.

## Root cause
The Radix `Select.Content` uses the standard utility:

```
max-h-(--radix-select-content-available-height)
```

i.e. `max-height: var(--radix-select-content-available-height)`, which chains to
`var(--radix-popper-available-height)`. **That popper variable is never set**, so
`max-height` resolves to nothing — computed `max-height: none`. With no cap, the
content renders at full height.

Measured live (94 options, 854px viewport):

```
[data-slot=select-content]: 500 x 2937,  top = -2402,  maxHeight = none,  options = 94
[data-radix-select-viewport]: 498 x 2935, overflowY = auto
```

The viewport's `overflow-y: auto` is correct, but it never scrolls because its height is
never constrained — it's as tall as its content (2935px), placed mostly off-screen.

`--radix-popper-available-height` is populated by Floating UI's **`size` middleware**;
if the Select's Popper is configured without it (or collision detection is off), the
variable stays empty and the cap never applies.

## Recommended native fix (for the game)
Either:
1. **Ensure the `size` middleware** is applied to the Select's Popper so
   `--radix-popper-available-height` is populated (the intended mechanism), **or**
2. **Add a static cap** to `Select.Content` / `Select.Viewport`, e.g. `max-h-[55vh]`
   plus `overflow-y-auto`, so it always fits and scrolls regardless of the popper var.

## Search box (v1.1.0)
Long menus (≥8 options) also get a **search box** at the top: type to filter the list
live (case-insensitive substring match), then click a result. Navigation keys are passed
through to Radix; printable keys are kept in the box so Radix's type-ahead doesn't fight
it. Short menus (shape, colour, …) are left untouched.

## Drop-in workaround (this mod)
A CSS injection (the height cap) plus a small DOM enhancement (the search box) — no game
internals, no API beyond loading. The CSS caps the content and viewport and re-enables a
visible scrollbar:

```css
[data-slot="select-content"],
[role="listbox"] { max-height: min(55vh, 560px) !important; }

[data-radix-select-viewport] {
  max-height: min(55vh, 560px) !important;
  overflow-y: auto !important;
  scrollbar-width: thin !important;
}
```

`main.js` injects exactly this on load. Affects every Select (long lists become
scrollable; short ones are unaffected).

> Note: capping the height relies on Floating UI's autoUpdate re-running its position
> calc when the content resizes (so the now-shorter, `side="top"` menu re-anchors on
> screen). If a build pins the popper without autoUpdate, prefer native fix #1.

## Files
- `manifest.json` — mod metadata (id `scrollable-dropdowns`)
- `main.js` — the CSS injection
