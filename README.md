<p align="center">
  <img alt="Release 0.1.0" src="https://img.shields.io/badge/release-0.1.0-1e1e1e">
  <img alt="WordPress 6.6+" src="https://img.shields.io/badge/WordPress-6.6%2B-1e1e1e">
  <img alt="wp-scripts 30+" src="https://img.shields.io/badge/wp--scripts-30%2B-1e1e1e">
  <img alt="License GPL-2.0-or-later" src="https://img.shields.io/badge/license-GPL--2.0--or--later-1e1e1e">
</p>

# Banco — WP UI Kit

The admin UI kit of the frascella.dev WordPress plugins: the header with the plugin's views,
cards, numbers, tables, settings in sections, fields, notices and previews, written once.
Agenda, Chiaro, Postino, Voci, Firma, QR Redirect, Concierge, Analytics Connector and Sevenink
shared these pieces by copy; Banco is the one copy they install.

- **On WordPress, not instead of it.** Buttons, fields, toggles, menus, modals and spinners are
  `@wordpress/components`; Banco gives them one look and adds what WordPress lacks.
- **One colour per plugin.** The only difference between two plugins is `--banco-brand` and its
  tint: the primary button, the active tab and section, focus, switches, charts.
- **The page stays WordPress's.** The left menu behaves as on core pages and the page never
  scrolls sideways (see [The page contract](#the-page-contract)).

## Install

In the plugin, next to `@wordpress/scripts`:

```sh
npm install github:frascella-dev/banco-wp-ui-kit#v0.2.2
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

**Pages without React** (Settings API, the Bottega «facts» pages): copy `dist/banco.css` into the
plugin (an npm script, `cp node_modules/@frascella-dev/banco-wp-ui-kit/dist/banco.css assets/`)
and enqueue it on the page, with the same body classes. The markup is the kit's own (`banco-app`,
`banco-header`, `banco-card`), the fields are plain HTML in `banco-php-fields` / `banco-php-field`
(`is-grid` for two columns, `is-wide` for a whole row), the button in `banco-php-actions`. Put
`<hr class="wp-header-end">` after the header: WordPress moves its notices («Settings saved») there.

## Components

| Group | Components |
|---|---|
| Page | `mount`, `App`, `Header`, `PageNotice`, `Subbar`, `Steps`, `Sections`, `Split` |
| Containers | `Card`, `Dashboard`, `Grid`, `Kpis`, `Stat`, `Trend` |
| Data | `Table`, `CellText`, `BulkBar`, `Toolbar`, `Filters`, `Search`, `Pager`, `MiniList`, `Timeline`, `Details`, `Chart`, `Legend`, `Bars`, `Progress`, `Checks` |
| Labels and states | `Badge`, `StatusBadge`, `Dot`, `Tags`, `Avatar`, `Callout`, `Snackbar`, `Empty`, `Loading`, `Skeleton`, `Spinner` |
| Controls | `Button`, `Menu`, `Modal`, `Fields`, `TextField`, `TextareaField`, `SelectField`, `ToggleField`, `CheckboxField`, `RadioField`, `Checklist`, `CopyField`, `Segmented` |
| Preview | `Preview` (the unsaved settings rendered by the plugin, in a sandboxed iframe) |
| Helpers | `Icon` and `icons` (51 line icons by name), `configure`, `t`, `cx`, `nf`, `common`, `useLeaveWarning` |

Props are documented in [`types/index.d.ts`](types/index.d.ts). A few conventions:

- **Slots.** Card, Header, Callout and Modal take their actions as a prop or as a child with
  `slot="actions"`; Card's footer as `footer` or `slot="footer"`; Toolbar's right side as `side`.
- **Icons by name.** `icon="plus"`, `iconRight="arrow-right"` on Button; an element works too.
- **Controlled where it matters.** Table (`onSelect`, `onSelectAll`, `onSort`), Filters,
  Segmented, Sections (`value`, `onChange`), Pager (`onChange`), every field (`onChange( value )`).
- **One primary per view**, and buttons are verbs that say what they do.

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

1. `npm install github:frascella-dev/banco-wp-ui-kit#v0.2.2`.
2. SCSS: `@use` Banco and set the brand; delete the plugin's copy of the kit's rules.
3. JS: replace the local `components.js` pieces with Banco's and `createRoot` with `mount()`.
4. PHP: body classes `banco-screen <plugin>-screen`, wrapper `wrap banco-wrap`.
5. Rename the remaining classes from `<plugin>-` to `banco-` where they are kit classes; the
   plugin's own pieces (Agenda's calendar, Chiaro's languages…) keep their prefix.
6. Check every view at 1440, 1024 and 782px wide, with a short window too.

## Demo

[`demo/`](demo) is a small plugin with every component on a real admin page. On a development
site: `cd demo && npm install && npm run build`, then copy `banco-demo.php` and `build/` into
`wp-content/plugins/banco-demo/` and activate *Banco UI Kit Demo*.

## Development

`scss/` is the source of the styles (`npm run build` writes `dist/banco.css`), `src/` the
components. The design references (the *Banco - Design System* and the *Banco - UI Kit* canvas)
follow each release.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
