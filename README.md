<p align="center">
  <img alt="Release 0.3.0" src="https://img.shields.io/badge/release-0.3.0-1e1e1e">
  <img alt="WordPress 6.6+" src="https://img.shields.io/badge/WordPress-6.6%2B-1e1e1e">
  <img alt="wp-scripts 30+" src="https://img.shields.io/badge/wp--scripts-30%2B-1e1e1e">
  <img alt="License GPL-2.0-or-later" src="https://img.shields.io/badge/license-GPL--2.0--or--later-1e1e1e">
</p>

# Banco — WP UI Kit

The admin UI kit of the frascella.dev WordPress plugins: the header with the plugin's views,
cards, numbers, tables, settings in sections, fields, notices and previews, written once.
Agenda, Chiaro, Postino, Voci, Firma, QR Redirect, Concierge, Analytics Connector and Sevenink
shared these pieces by copy; Banco is the one copy they install.

- **On WordPress, not instead of it.** Buttons, text fields, toggles, menus, modals and spinners
  are `@wordpress/components`; Banco gives them one look and adds what WordPress lacks.
- **No control left to the browser.** Selects open Banco's list, dates Banco's calendar, times
  Banco's times, numbers step with Banco's − and +: the same in every browser, with the keys of the
  WAI-ARIA patterns (see [Fields](#fields)).
- **One colour per plugin.** The only difference between two plugins is `--banco-brand` and its
  tint: the primary button, the active tab and section, focus, switches, charts.
- **The page stays WordPress's.** The left menu behaves as on core pages and the page never
  scrolls sideways (see [The page contract](#the-page-contract)).

## Install

In the plugin, next to `@wordpress/scripts`:

```sh
npm install github:frascella-dev/banco-wp-ui-kit#v0.3.0
```

Pin a tag: a plugin moves to a new Banco version when it is ready, with its own release.
The package is plain JavaScript modules (no JSX, no build of its own): wp-scripts bundles it into
the plugin's `build/`, and `@wordpress/element` and `@wordpress/components` come from WordPress.
Nothing is shared at runtime, so two plugins on one site can use two versions.

## Use

**SCSS** (imported by the admin entry, e.g. `src/admin.scss`):

```scss
@use '@frascella-dev/banco-wp-ui-kit/scss/banco';

body.firma-screen {
	--banco-brand: #2b36e8;
	--banco-brand-soft: #eceefe;
}
```

**JavaScript** (`src/admin.js`):

```js
import { __ } from '@wordpress/i18n';
import { mount, Header, PageNotice, Card, Fields, TextField, Button } from '@frascella-dev/banco-wp-ui-kit';

import './admin.scss';

function Settings() {
	return (
		<>
			<Header plugin="Firma" site={ window.firma.site } title={ __( 'Settings', 'firma' ) } icon={ window.firma.icon } />
			<Card title={ __( 'Credit', 'firma' ) } divided footer={ <Button variant="primary">{ __( 'Save changes', 'firma' ) }</Button> }>
				<Fields grid>
					<TextField label={ __( 'Text', 'firma' ) } value={ text } onChange={ setText } />
				</Fields>
			</Card>
		</>
	);
}

mount( 'firma-app', Settings );
```

**PHP**: [`php/admin-page.php`](php/admin-page.php) is the template to copy: the menu page, the
assets only on that page (`load-$hook`), `<body class="banco-screen firma-screen">` and
`<div class="wrap banco-wrap"><div id="firma-app"></div></div>`. Twenty lines on purpose, not a
shared PHP library.

**Pages without React** (Settings API, the Bottega «facts» pages): copy `dist/banco.css` and
`dist/banco.js` into the plugin (an npm script copies them from
`node_modules/@frascella-dev/banco-wp-ui-kit/dist/`) and enqueue them on the page, with the same body
classes; the script depends on WordPress's `wp-element`:

```php
wp_enqueue_style( 'acme-banco', ACME_URL . 'assets/banco.css', array(), ACME_VERSION );
wp_enqueue_script( 'acme-banco', ACME_URL . 'assets/banco.js', array( 'wp-element' ), ACME_VERSION, true );
```

The markup is the kit's own (`banco-app`, `banco-header`, `banco-card`), the fields are plain HTML
in `banco-php-fields` / `banco-php-field` (`is-grid` for two columns, `is-wide` for a whole row),
choices in `<fieldset class="banco-php-choices">` with `<label class="banco-php-field__check">`,
help in `banco-php-field__help`, an error in `banco-php-field__error` (and `aria-invalid="true"` on
the input), the button in `banco-php-actions`. `banco.css` draws every input type; `banco.js` gives
the selects, dates, times and numbers Banco's fields, keeping the page's input (hidden, with its
name) for the form: `<input type="date" min="today" data-disabled-days="0 6">`,
`<input type="time" min="09:00" max="18:00" step="1800" data-disabled-times="13:00">`. Put
`<hr class="wp-header-end">` after the header: WordPress moves its notices («Settings saved») there.

## Components

| Group | Components |
|---|---|
| Page | `mount`, `App`, `Header`, `PageNotice`, `Subbar`, `Steps`, `Sections`, `Split` |
| Containers | `Card`, `Dashboard`, `Grid`, `Kpis`, `Stat`, `Trend` |
| Data | `Table`, `EmptyRow`, `CellText`, `BulkBar`, `Toolbar`, `Filters`, `Search`, `Pager`, `MiniList`, `Timeline`, `Details`, `Chart`, `Legend`, `Bars`, `Progress`, `Checks` |
| Labels and states | `Badge`, `StatusBadge`, `Dot`, `Tags`, `Avatar`, `Callout`, `Snackbar`, `Empty`, `Loading`, `Skeleton`, `Spinner` |
| Controls | `Button`, `Menu`, `Modal`, `Fields`, `TextField`, `TextareaField`, `SelectField`, `DateField`, `TimeField`, `DateTimeField`, `NumberField`, `ColorField`, `FileField`, `ToggleField`, `CheckboxField`, `RadioField`, `Checklist`, `CopyField`, `Segmented` |
| Preview | `Preview` (the unsaved settings rendered by the plugin, in a sandboxed iframe) |
| Helpers | `Icon` and `icons` (51 line icons by name), `configure`, `t`, `cx`, `nf`, `common`, `useLeaveWarning`, `enhance` |

Props are documented in [`types/index.d.ts`](types/index.d.ts). A few conventions:

- **Slots.** Card, Header, Callout and Modal take their actions as a prop or as a child with
  `slot="actions"`; Card's footer as `footer` or `slot="footer"`; Toolbar's right side as `side`.
- **Icons by name.** `icon="plus"`, `iconRight="arrow-right"` on Button; an element works too.
- **Controlled where it matters.** Table (`onSelect`, `onSelectAll`, `onSort`), Filters,
  Segmented, Sections (`value`, `onChange`), Pager (`onChange`), every field (`onChange( value )`).
- **One primary per view**, and buttons are verbs that say what they do.

## Fields

Every control is drawn by Banco, none by the browser:

- **`SelectField`** is the WAI-ARIA *select-only combobox*: a button that says the choice and a
  listbox under it (in `<body>`, so no card, table or modal cuts it). ↓ ↑ Enter Space open it;
  ↓ ↑ Home End PageUp PageDown move; Enter Space Tab choose; Esc closes; letters go to the choice
  that starts with them. It takes SelectControl's props (`{ ...common }`, `hideLabelFromVision`,
  `options`, `onChange( value )` with the value as a string), so a plugin swaps the name and nothing
  else; `multiple` ticks several (`onChange( values )`), `placeholder`, `compact`, `name` for a
  form that is submitted.
- **`DateField`**: typed in the page's language (13/12/2026 in Italian, 12/13/2026 in American
  English) or chosen on a calendar (the WAI-ARIA date picker dialog: arrows, Home End, PageUp
  PageDown, Shift for a year). Values in YYYY-MM-DD, as a date input gives them. `min`, `max`
  (`'today'` too), `disabledDays` (weekdays), `disabledDates`, `isDayDisabled( iso )`: days that
  cannot be chosen stay in view, struck through. What is typed is checked when the field is left.
- **`TimeField`**: typed (10:30, 10.30, 1030) or chosen from the times between `min` and `max`
  every `step` minutes, in morning, afternoon and evening. Values in HH:MM. `disabledTimes`,
  `isTimeDisabled( hhmm )`.
- **`DateTimeField`**: the two under one label; values in YYYY-MM-DDTHH:MM, as datetime-local.
- **`NumberField`** (also `TextField type="number"`): − and + in place of the browser's arrows,
  `min`, `max`, `step`, `prefix` and `suffix` for a unit.
- **`ColorField`** (the system's picker and the code), **`FileField`** (the browser's button
  drawn as Banco's).

All of them: `label`, `help`, `error` (in red under the field, in place of the help), `optional`,
`hideLabel`, `disabled`, `readOnly` where it means something. Text fields, textareas, toggles,
checkboxes, radios, search, tokens and comboboxes are WordPress's, drawn by Banco.

**Empty tables.** `Table`'s `empty` as words is one row across the table, where the first
column's text starts, wrapped on a phone and in view when the table scrolls sideways; an element
(`<Empty>`) is shown as it is. A table written as markup puts `<EmptyRow colSpan={ n }>` in its
body. `<Empty compact>` is the quiet one-line version for a card, and `Pager` says nothing when
there is nothing to page.

## The page contract

WordPress decides whether its left menu scrolls with the page (`common.js`, `setPinMenu`) by
measuring the page when it loads, before React has drawn anything: with a menu taller than the
window, the whole sidebar then scrolls away with the content. `mount()` watches the app's height
and asks WordPress to measure again (`wp-pin-menu`), so the menu behaves as on core pages.

Sideways, nothing makes the page wider than the window: grids use `minmax(0, 1fr)`, tables and
filter rows scroll inside their own box, and `#wpbody-content` clips what is left
(`overflow-x: clip`, which keeps sticky elements working). `mount( id, View, { debug: true } )`
logs any element that still sticks out.

Views that draw their own `<div className="banco-app">` (the plugins moved from the copied kit)
mount with `{ appClass: false }`: then `mount()` does not add the class to the root element.

## Words

The kit's own words (Close, Page 2 of 5, Select all…) are built in, in English and Italian, chosen
from `<html lang>`. To use the plugin's translations instead:

```js
import { configure } from '@frascella-dev/banco-wp-ui-kit';

configure( { strings: { close: __( 'Close', 'firma' ), page: ( p, n ) => sprintf( __( 'Page %1$d of %2$d', 'firma' ), p, n ) } } );
```

## Moving a plugin to Banco

1. `npm install github:frascella-dev/banco-wp-ui-kit#v0.3.0`.
2. SCSS: `@use` Banco and set the brand; delete the plugin's copy of the kit's rules.
3. JS: replace the local `components.js` pieces with Banco's and `createRoot` with `mount()`.
4. PHP: body classes `banco-screen <plugin>-screen`, wrapper `wrap banco-wrap`.
5. Rename the remaining classes from `<plugin>-` to `banco-` where they are kit classes; the
   plugin's own pieces (Agenda's calendar, Chiaro's languages…) keep their prefix.
6. Check every view at 1440, 1024 and 782px wide, with a short window too.

## Demo

[`demo/`](demo) is a small plugin with every component on a real admin page (the *Campi* tab has
every field) and a page without React (*Banco → PHP*). On a development site:
`npm run build && cd demo && npm install && npm run build`, then copy `banco-demo.php` and `build/`
into `wp-content/plugins/banco-demo/` and activate *Banco UI Kit Demo*. `npm test` in `demo/`
(`BASE=http://localhost:8098`) tries the fields with the keys, the mouse, a form and axe.

## Development

`scss/` is the source of the styles, `src/` the components; `npm run build` writes
`dist/banco.css` and `dist/banco.js` (`src/enhance.js` for pages without React, bundled by esbuild,
React taken from WordPress). The design references (the *Banco - Design System* and the *Banco - UI Kit* canvas)
follow each release.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
