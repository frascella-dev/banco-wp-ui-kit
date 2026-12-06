# Changelog

## 0.2.2 — 2026-12-06

- **Checkboxes: the mark in the middle.** WordPress 7.1 centres CheckboxControl's mark with a
  transform that Banco's position added to: the tick sat 5px up and left. It is now centred,
  white and filled, as WordPress draws it.
- **Checkboxes written by hand** (a table's row selection, a setting) look like CheckboxControl's:
  18px, the plugin's colour when ticked, the same mark; no longer WordPress's blue 16px box.

## 0.2.1 — 2026-12-06

- **Phones: the page never gets wider than the screen.** A table written by hand (without
  `.banco-table-scroll`) scrolls inside its parent; `#wpbody` clips too, so what is placed
  absolutely inside the app can no longer widen the layout the phone's browser draws.
- **Sections wrap** on narrow screens (≤960px) instead of scrolling sideways out of sight.
- **Lower specificity** for the table's phone columns and its first and last cell padding: a
  plugin's one-class override wins.

## 0.2.0 — 2026-12-06

What moving the plugins onto Banco asked for.

- **`mount( id, View, { appClass: false } )`** for views that draw their own `.banco-app`.
- **Pages without React**: `banco-php-fields`, `banco-php-field` (plain inputs, selects and
  textareas drawn like the React fields), `banco-php-actions`, `banco-code-line`.
- **More of the plugins' looks**: a four-column dashboard (`is-four`); a field across the whole
  row of a grid (`is-wide`); unread rows (`is-unread`); a table and a card dimmed while they
  reload (`is-loading`); badges named by status (`is-sent`, `is-sending`, `is-scheduled`,
  `is-cancelled`, `is-draft`); tags that switch a filter (`is-toggle`, `is-on`); `.is-mono`
  for codes; mini-list rows without `__main` read top to bottom.
- **Fixes**: help under toggles and checkboxes aligned with the label; no stray border in select
  and search suffixes; Combobox and FormTokenField drawn like the other fields; actions in a table
  row never wrap; a card's actions always on the right; secondary text in tables wraps on two
  lines; WordPress's panel toggles and menu items keep their text on the left.

## 0.1.0 — 2026-12-06

First release: the kit the plugins shared by copy, written once on top of `@wordpress/components`.

- **Components**: Header with tabs, PageNotice, Subbar, Steps, Sections, Split, Card, Dashboard,
  Grid, Kpis, Stat, Trend, Table (data or markup mode, selection, sort, row actions and menus),
  CellText, BulkBar, Toolbar, Filters, Search, Pager, MiniList, Timeline, Details, Chart (line,
  two series, bars), Legend, Bars, Progress, Checks, Badge, StatusBadge, Dot, Tags, Avatar,
  Callout, Snackbar, Empty, Loading, Skeleton, Preview, and 51 line icons.
- **Controls** on WordPress's own: Button (40/32/28px, the primary in the plugin's colour),
  TextField (with prefix and suffix), TextareaField, SelectField, ToggleField, CheckboxField,
  RadioField, Checklist, CopyField, Segmented, Menu (DropdownMenu), Modal.
- **The page contract**: `mount()` keeps WordPress's admin menu pinned as on core pages (the
  sidebar no longer scrolls away with tall React pages), and nothing widens the page sideways.
- **Styles**: one SCSS entry (`scss/banco.scss`) in 28 partials, and `dist/banco.css` for pages
  without React. Fields with a 3:1 border (#8c8f94), focus rings in the brand, reduced motion.
- **Words** in English and Italian, from `<html lang>`, replaceable with `configure()`.
- **Demo plugin** in `demo/`.
