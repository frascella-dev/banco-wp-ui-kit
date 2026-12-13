/**
 * The fields Banco draws itself, in a real admin: keys, mouse, typed values, the form of a page
 * without React, and axe with the panels open. Needs the demo plugin active on a development site.
 *
 *   BASE=http://localhost:8098 ADMIN=admin:admin node tests/fields.mjs
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire( import.meta.url );
const { chromium } = require( 'playwright' );
const AXE = readFileSync( require.resolve( 'axe-core/axe.min.js' ), 'utf8' );
const BASE = ( process.env.BASE || 'http://localhost:8098' ).replace( /\/$/, '' );
const [ USER, PASS ] = ( process.env.ADMIN || 'admin:admin' ).split( ':' );

/* Days relative to today: the calendar's limits are "today" and "no Sundays". */
const day = ( base, n ) => new Date( base.getFullYear(), base.getMonth(), base.getDate() + n );
const today = new Date();
const firstOpen = today.getDay() === 0 ? day( today, 1 ) : day( today, 0 );
const nextSunday = day( today, 7 - today.getDay() );
const aTuesday = day( today, ( ( 9 - today.getDay() ) % 7 ) + 7 );
const us = ( d ) => d.toLocaleDateString( 'en-US', { month: '2-digit', day: '2-digit', year: 'numeric' } );
const iso = ( d ) => `${ d.getFullYear() }-${ String( d.getMonth() + 1 ).padStart( 2, '0' ) }-${ String( d.getDate() ).padStart( 2, '0' ) }`;
const spoken = ( d ) => d.toLocaleDateString( 'en-US', { month: 'long', day: 'numeric', year: 'numeric' } );
const plusMonth = ( d ) => {
	const m = new Date( d.getFullYear(), d.getMonth() + 1, 1 );
	return new Date( m.getFullYear(), m.getMonth(), Math.min( d.getDate(), new Date( m.getFullYear(), m.getMonth() + 1, 0 ).getDate() ) );
};

let failed = 0;
const check = ( name, ok, detail = '' ) => {
	console.log( `${ ok ? '✓' : '✗' } ${ name }${ ok || ! detail ? '' : ` — ${ detail }` }` );
	failed += ok ? 0 : 1;
};

async function axe( page, name ) {
	await page.addScriptTag( { content: AXE } );
	const r = await page.evaluate( () => window.axe.run( document.body, { runOnly: [ 'wcag2a', 'wcag2aa', 'wcag21aa' ] } ) );
	const bad = r.violations.filter( ( v ) => [ 'serious', 'critical' ].includes( v.impact ) );
	check( `axe: ${ name }`, bad.length === 0, bad.map( ( v ) => `${ v.id }: ${ v.nodes[ 0 ].target.join( ' ' ) }` ).join( ' | ' ) );
}

const browser = await chromium.launch();
const context = await browser.newContext( { viewport: { width: 1440, height: 1000 }, locale: 'en-US' } );
const page = await context.newPage();
const errors = [];
page.on( 'pageerror', ( e ) => { errors.push( e.message ); console.log( 'PAGE ERROR', e.message ); } );
await page.goto( `${ BASE }/wp-login.php` );
await page.fill( '#user_login', USER );
await page.fill( '#user_pass', PASS );
await page.click( '#wp-submit' );
await page.waitForURL( /wp-admin/, { waitUntil: 'commit' } );

await page.goto( `${ BASE }/wp-admin/admin.php?page=banco-demo#fields`, { waitUntil: 'domcontentloaded' } );
await page.waitForSelector( '.banco-select__button' );

const field = ( label ) => page.locator( '.banco-field', { has: page.locator( '.banco-field__label', { hasText: label } ) } ).first();
const button = ( label ) => field( label ).locator( '.banco-select__button' );
const listbox = page.locator( '.banco-listbox' );

/* Select ---------------------------------------------------------------------------- */
const list = button( 'Lista di destinazione' );
await list.focus();
await page.keyboard.press( 'ArrowDown' );
check( 'select: ↓ opens the list', ( await list.getAttribute( 'aria-expanded' ) ) === 'true' && ( await listbox.isVisible() ) );
const active = async () => page.evaluate( () => document.getElementById( document.activeElement.getAttribute( 'aria-activedescendant' ) )?.textContent );
check( 'select: the chosen option is active', ( await active() ) === 'Clienti' );
await page.keyboard.press( 'ArrowDown' );
await page.keyboard.press( 'ArrowDown' );
check( 'select: ↓ skips a disabled option', ( await active() ) === 'Eventi' );
await page.keyboard.press( 'Enter' );
check( 'select: Enter chooses and closes', ( await list.textContent() ).includes( 'Eventi' ) && ( await list.getAttribute( 'aria-expanded' ) ) === 'false' );
check( 'select: the focus stays on the field', await list.evaluate( ( el ) => el === document.activeElement ) );
await page.keyboard.press( 'ArrowUp' );
await page.keyboard.press( 'ArrowUp' );
await page.keyboard.press( 'Escape' );
check( 'select: Esc closes without a change', ( await list.textContent() ).includes( 'Eventi' ) && ! ( await listbox.count() ) );

const month = button( 'Mese' );
await month.focus();
await page.keyboard.press( 'm' );
check( 'select: a letter opens the list on the first choice with it', ( await active() ) === 'Marzo' );
await page.keyboard.press( 'm' );
check( 'select: the same letter again goes to the next one', ( await active() ) === 'Maggio' );
await page.keyboard.press( 'Tab' );
check( 'select: Tab chooses and moves on', ( await month.textContent() ).includes( 'Maggio' ) && ! ( await month.evaluate( ( el ) => el === document.activeElement ) ) );

const tags = button( 'Etichette' );
await tags.click();
await page.locator( '.banco-listbox__option', { hasText: 'Promozioni' } ).click();
check( 'select multiple: a click ticks and the list stays open', ( await listbox.isVisible() ) && ( await tags.textContent() ).includes( 'Novità, Promozioni' ) );
check( 'select multiple: aria-multiselectable', ( await listbox.getAttribute( 'aria-multiselectable' ) ) === 'true' );
await page.mouse.click( 1300, 950 );
check( 'select: a click outside closes', ! ( await listbox.count() ) );

/* Date ------------------------------------------------------------------------------ */
const from = field( 'Dal' ).locator( 'input' );
await from.fill( '12/24/2026' );
await from.press( 'Tab' );
check( 'date: typed in the page’s order', ( await from.inputValue() ) === '12/24/2026' && ! ( await field( 'Dal' ).locator( '.banco-field__error' ).count() ) );
await from.fill( '2026-02-30' );
await from.press( 'Tab' );
check( 'date: a day that does not exist says how to write it', ( await field( 'Dal' ).locator( '.banco-field__error' ).textContent() ).includes( 'mm/dd/yyyy' ) );
const appt = field( 'Giorno dell’appuntamento' );
await appt.locator( 'input' ).fill( us( nextSunday ) );
await appt.locator( 'input' ).press( 'Tab' );
check( 'date: a closed day is refused', ( await appt.locator( '.banco-field__error' ).textContent() ).includes( 'cannot be chosen' ) );
await appt.locator( 'input' ).fill( '' );
await appt.locator( '.banco-input__button' ).click();
const calendar = page.locator( '.banco-calendar' );
check( 'date: the calendar opens, a dialog', ( await calendar.getAttribute( 'role' ) ) === 'dialog' );
const focused = () => page.evaluate( () => document.activeElement.getAttribute( 'aria-label' ) );
const first = await focused();
check( 'date: the focus is on the first day that can be chosen', ( first || '' ).includes( spoken( firstOpen ) ), first );
await axe( page, 'calendar open' );
await page.keyboard.press( 'ArrowDown' );
check( 'date: ↓ goes a week on', ( ( await focused() ) || '' ).includes( spoken( day( firstOpen, 7 ) ) ) );
await page.keyboard.press( 'PageDown' );
const chosen = plusMonth( day( firstOpen, 7 ) );
check( 'date: PageDown goes a month on', ( ( await focused() ) || '' ).includes( spoken( chosen ) ) );
await page.keyboard.press( 'Enter' );
check( 'date: Enter chooses, closes, and gives the focus back', ( await appt.locator( 'input' ).inputValue() ) === us( chosen ) && ! ( await calendar.count() ) && ( await page.evaluate( () => document.activeElement.classList.contains( 'banco-input__button' ) ) ) );
await page.keyboard.press( 'Enter' );
await page.keyboard.press( 'Escape' );
check( 'date: Esc closes and gives the focus back', ! ( await calendar.count() ) && ( await page.evaluate( () => document.activeElement.classList.contains( 'banco-input__button' ) ) ) );

/* Time ------------------------------------------------------------------------------ */
const time = field( /^Orario$/ ).locator( 'input' );
await time.fill( '1015' );
await time.press( 'Tab' );
check( 'time: 1015 becomes 10:15', ( await time.inputValue() ) === '10:15' );
await time.fill( '13:00' );
await time.press( 'Tab' );
check( 'time: an unavailable time is refused', ( await field( /^Orario$/ ).locator( '.banco-field__error' ).count() ) === 1 );
await time.fill( '' );
await field( /^Orario$/ ).locator( '.banco-input__button' ).click();
await page.keyboard.press( 'End' );
await page.keyboard.press( 'Enter' );
check( 'time: End and Enter choose the last time', ( await time.inputValue() ) === '19:00' );
await axe( page, 'fields' );

/* Number ---------------------------------------------------------------------------- */
const days = field( 'Conserva le richieste per' );
await days.locator( 'button[aria-label="Increase"]' ).click();
check( 'number: + steps up', ( await days.locator( 'input' ).inputValue() ) === '31' );

/* In a modal ------------------------------------------------------------------------ */
await page.getByRole( 'button', { name: 'Apri una finestra con dei campi' } ).click();
const inModal = page.locator( '.banco-modal-frame .banco-select__button' );
await inModal.click();
await page.locator( '.banco-listbox__option', { hasText: 'Giulia' } ).click();
check( 'modal: the list opens above the modal and chooses', ( await inModal.textContent() ).includes( 'Giulia' ) && ( await page.locator( '.banco-modal-frame' ).isVisible() ) );
await inModal.press( 'ArrowDown' );
await page.keyboard.press( 'Escape' );
check( 'modal: Esc closes the list, not the modal', ! ( await page.locator( '.banco-listbox' ).count() ) && ( await page.locator( '.banco-modal-frame' ).isVisible() ) );
await page.keyboard.press( 'Escape' );

/* A page without React -------------------------------------------------------------- */
await page.goto( `${ BASE }/wp-admin/admin.php?page=banco-demo-php`, { waitUntil: 'domcontentloaded' } );
await page.waitForSelector( '.banco-php-control .banco-select__button' );
check( 'php: the select is hidden and kept for the form', await page.locator( 'select[name="banco_demo[kind]"]' ).evaluate( ( el ) => el.hidden ) );
await page.locator( 'label[for="bd-kind"]' ).click();
check( 'php: the page’s label opens the list', await page.locator( '.banco-listbox' ).isVisible() );
await page.keyboard.press( 'n' );
await page.keyboard.press( 'Enter' );
await page.locator( '#bd-open' ).fill( us( aTuesday ) );
await page.locator( '#bd-open' ).press( 'Tab' );
await page.locator( '#bd-from' ).fill( '8.30' );
await page.locator( '#bd-from' ).press( 'Tab' );
await page.locator( '.banco-number button[aria-label="Increase"]' ).click();
check( 'php: the help is still read with the control', ( await page.locator( '#bd-kind' ).getAttribute( 'aria-describedby' ) || '' ).includes( 'bd-kind-help' ) );
await axe( page, 'php page' );
await page.click( '#submit' );
await page.waitForSelector( '.notice-success' );
const sent = await page.locator( '.notice-success' ).textContent();
check( 'php: the form sends the values', [ '"kind":"shop"', `"open":"${ iso( aTuesday ) }"`, '"from":"08:30"', '"seats":"4"' ].every( ( s ) => sent.includes( s ) ), sent );
check( 'php: after saving the fields show the values', ( await page.locator( '#bd-kind' ).textContent() ).includes( 'Negozio' ) && ( await page.locator( '#bd-open' ).inputValue() ) === us( aTuesday ) );

check( 'no script errors', errors.length === 0, errors.join( ' | ' ) );
await browser.close();
console.log( failed ? `\n${ failed } failed` : '\nall passed' );
process.exitCode = failed ? 1 : 0;
