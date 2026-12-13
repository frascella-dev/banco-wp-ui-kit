/**
 * The kit's words and numbers, without React: the components and the script for pages without
 * React (banco.js) read them from here.
 */

/** The page's language, from <html lang> (it-IT, en-US…). */
export const pageLang = () => ( typeof document !== 'undefined' && document.documentElement.lang ) || 'en';

let locale = null;

/** A number in the site's language (1.284 in Italian); anything else as it is. */
export function nf( n ) {
	return typeof n === 'number' ? n.toLocaleString( locale || pageLang() ) : n;
}

/* Strings ---------------------------------------------------------------------------- *
 * The kit's own words (Close, Page 2 of 5…). English and Italian are built in and picked from
 * <html lang>; configure( { strings } ) replaces any of them, e.g. with the plugin's __() calls.
 */

const STRINGS = {
	en: {
		close: 'Close',
		actions: 'Actions',
		moreActions: 'More actions',
		selectAll: 'Select all',
		selectRow: 'Select',
		noResults: 'No results',
		selected: ( n ) => ( n === 1 ? '1 selected' : `${ nf( n ) } selected` ),
		clearSelection: 'Clear selection',
		bulkRegion: 'Actions on the selected rows',
		search: 'Search',
		searchPlaceholder: 'Search…',
		range: ( from, to, total ) => [ `${ nf( from ) }–${ nf( to ) }`, ` of ${ nf( total ) }` ],
		page: ( p, n ) => `Page ${ p } of ${ n }`,
		prevPage: 'Previous page',
		nextPage: 'Next page',
		remove: ( what ) => `Remove ${ what }`,
		loading: 'Loading…',
		unsaved: 'Unsaved changes',
		optional: '(optional)',
		copy: 'Copy',
		copied: 'Copied',
		checkGood: 'OK',
		checkRecommended: 'Recommended',
		checkCritical: 'To fix',
		preview: 'Preview',
		previewFrame: 'Preview',
		previewWidth: 'Preview width',
		desktop: 'Desktop',
		phone: 'Phone',
		language: 'Language',
		choose: 'Choose…',
		chosen: ( n ) => ( n === 1 ? '1 chosen' : `${ nf( n ) } chosen` ),
		chooseDate: 'Choose a date',
		chooseTime: 'Choose a time',
		prevMonth: 'Previous month',
		nextMonth: 'Next month',
		datePattern: { d: 'dd', m: 'mm', y: 'yyyy' },
		dateFormat: ( pattern ) => `Write the date as ${ pattern }.`,
		dateOut: 'This day cannot be chosen.',
		timeFormat: 'Write the time as hh:mm.',
		timeOut: 'This time cannot be chosen.',
		morning: 'Morning',
		afternoon: 'Afternoon',
		evening: 'Evening',
		day: 'Day',
		time: 'Time',
		increase: 'Increase',
		decrease: 'Decrease',
		colourValue: 'Colour code',
		pickColour: 'Pick a colour',
		noFile: 'No file chosen',
	},
	it: {
		close: 'Chiudi',
		actions: 'Azioni',
		moreActions: 'Altre azioni',
		selectAll: 'Seleziona tutte',
		selectRow: 'Seleziona',
		noResults: 'Nessun risultato',
		selected: ( n ) => ( n === 1 ? '1 selezionata' : `${ nf( n ) } selezionate` ),
		clearSelection: 'Deseleziona',
		bulkRegion: 'Azioni sulle righe selezionate',
		search: 'Cerca',
		searchPlaceholder: 'Cerca…',
		range: ( from, to, total ) => [ `${ nf( from ) }–${ nf( to ) }`, ` di ${ nf( total ) }` ],
		page: ( p, n ) => `Pagina ${ p } di ${ n }`,
		prevPage: 'Pagina precedente',
		nextPage: 'Pagina successiva',
		remove: ( what ) => `Togli ${ what }`,
		loading: 'Caricamento…',
		unsaved: 'Modifiche non salvate',
		optional: '(facoltativo)',
		copy: 'Copia',
		copied: 'Copiato',
		checkGood: 'A posto',
		checkRecommended: 'Consigliato',
		checkCritical: 'Da sistemare',
		preview: 'Anteprima',
		previewFrame: 'Anteprima',
		previewWidth: 'Larghezza dell’anteprima',
		desktop: 'Desktop',
		phone: 'Telefono',
		language: 'Lingua',
		choose: 'Scegli…',
		chosen: ( n ) => ( n === 1 ? '1 scelta' : `${ nf( n ) } scelte` ),
		chooseDate: 'Scegli una data',
		chooseTime: 'Scegli un orario',
		prevMonth: 'Mese precedente',
		nextMonth: 'Mese successivo',
		datePattern: { d: 'gg', m: 'mm', y: 'aaaa' },
		dateFormat: ( pattern ) => `Scrivi la data come ${ pattern }.`,
		dateOut: 'Questo giorno non si può scegliere.',
		timeFormat: 'Scrivi l’orario come hh:mm.',
		timeOut: 'Questo orario non si può scegliere.',
		morning: 'Mattina',
		afternoon: 'Pomeriggio',
		evening: 'Sera',
		day: 'Giorno',
		time: 'Orario',
		increase: 'Aumenta',
		decrease: 'Diminuisci',
		colourValue: 'Codice del colore',
		pickColour: 'Scegli un colore',
		noFile: 'Nessun file scelto',
	},
};

let overrides = {};

/**
 * Sets the kit's words and number locale for this page.
 *
 * @param {Object} options
 * @param {Object} [options.strings] Any key of the built-in tables: a string, or a function for the counted ones.
 * @param {string} [options.locale]  For the kit's words, numbers and dates, e.g. 'it-IT'. Default: <html lang>.
 */
export function configure( { strings, locale: loc } = {} ) {
	if ( strings ) {
		overrides = { ...overrides, ...strings };
	}
	if ( loc ) {
		locale = loc;
	}
}

/** One of the kit's words; the counted ones take their numbers. */
export function t( key, ...args ) {
	const table = STRINGS[ localeOf().slice( 0, 2 ).toLowerCase() ] || STRINGS.en;
	const v = key in overrides ? overrides[ key ] : table[ key ] ?? STRINGS.en[ key ];
	return typeof v === 'function' ? v( ...args ) : v;
}

/** The locale for dates and numbers: configure( { locale } ), else <html lang>. */
export const localeOf = () => locale || pageLang();
