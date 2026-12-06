# Changelog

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
