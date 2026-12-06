/**
 * The small pieces every component uses: class names, numbers, slots, ids, strings and icons.
 */
import { createElement as h, Children, useRef } from '@wordpress/element';

/** Props every @wordpress/components control gets: no bottom margin, 40px. */
export const common = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };

export function cx( ...names ) {
	return names.filter( Boolean ).join( ' ' );
}

const pageLang = () => ( typeof document !== 'undefined' && document.documentElement.lang ) || 'en';

let locale = null;

/** A number in the site's language (1.284 in Italian); anything else as it is. */
export function nf( n ) {
	return typeof n === 'number' ? n.toLocaleString( locale || pageLang() ) : n;
}

/** Children with slot="name" taken out, the rest kept in order. */
export function slots( children ) {
	const out = { rest: [] };
	Children.toArray( children ).forEach( ( c ) => {
		const s = c && c.props && c.props.slot;
		if ( s ) {
			( out[ s ] = out[ s ] || [] ).push( c );
		} else {
			out.rest.push( c );
		}
	} );
	return out;
}

let uid = 0;
/** A stable id for a label and its control. */
export function useId( prefix ) {
	const ref = useRef( null );
	if ( ref.current === null ) {
		uid += 1;
		ref.current = `${ prefix }-${ uid }`;
	}
	return ref.current;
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
	},
};

let overrides = {};

/**
 * Sets the kit's words and number locale for this page.
 *
 * @param {Object} options
 * @param {Object} [options.strings] Any key of the built-in tables: a string, or a function for the counted ones.
 * @param {string} [options.locale]  For numbers, e.g. 'it-IT'. Default: <html lang>.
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
	const table = STRINGS[ pageLang().slice( 0, 2 ).toLowerCase() ] || STRINGS.en;
	const v = key in overrides ? overrides[ key ] : table[ key ] ?? STRINGS.en[ key ];
	return typeof v === 'function' ? v( ...args ) : v;
}

/* Icons ------------------------------------------------------------------------------ *
 * 24px grid, stroke 1.75, round caps, currentColor. By name: icon="plus" on Button.
 */

export const ICONS = {
	plus: 'M12 5v14M5 12h14',
	minus: 'M5 12h14',
	check: 'M5 12.5l4.5 4.5L19 7.5',
	x: 'M6 6l12 12M18 6L6 18',
	'chevron-down': 'M6 9l6 6 6-6',
	'chevron-up': 'M6 15l6-6 6 6',
	'chevron-left': 'M15 6l-6 6 6 6',
	'chevron-right': 'M9 6l6 6-6 6',
	'chevrons-up-down': 'M8 9l4-4 4 4M8 15l4 4 4-4',
	'arrow-up': 'M12 19V5M6 11l6-6 6 6',
	'arrow-down': 'M12 5v14M6 13l6 6 6-6',
	'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
	'arrow-right': 'M5 12h14M13 6l6 6-6 6',
	'trend-up': 'M4 16l6-6 4 4 6-6M14 8h6v6',
	'trend-down': 'M4 8l6 6 4-4 6 6M14 16h6v-6',
	search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
	download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
	upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
	trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3',
	edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
	copy: 'M9 9h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9zM15 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h4',
	more: 'M5 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M17 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
	external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
	mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
	calendar: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4',
	user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0',
	users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3 6',
	sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
	eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
	link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
	filter: 'M4 5h16l-6 7v6l-4 2v-8L4 5z',
	refresh: 'M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4',
	info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.01',
	alert: 'M12 3.5l9.5 16.5h-19L12 3.5zM12 10v4M12 17v.01',
	'check-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l2.5 2.5L16 9.5',
	'x-circle': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
	clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
	send: 'M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z',
	star: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z',
	inbox: 'M4 13l2.5-7h11l2.5 7v6H4v-6zM4 13h5l1 2h4l1-2h5',
	bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2zM10 21h4',
	globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
	image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5v.01',
	lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
	home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4v-9z',
	chart: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
	file: 'M7 3h7l5 5v13H7zM14 3v5h5',
	message: 'M4 5h16v11H9l-5 4V5z',
	help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01',
	pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
	palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.5 3.3A1.7 1.7 0 0 1 12 21zM7.5 11.5v.01M10 7.5v.01M15 7.5v.01',
};

export const icons = Object.keys( ICONS );

/** One of Banco's icons by name; decorative unless it has a `label`. */
export function Icon( { name, size = 20, label, className } ) {
	return h(
		'svg',
		{
			className: cx( 'banco-icon', className ),
			width: size,
			height: size,
			viewBox: '0 0 24 24',
			// Also outside .banco-app (a modal or a popover portals to <body>).
			fill: 'none',
			stroke: 'currentColor',
			strokeWidth: 1.75,
			strokeLinecap: 'round',
			strokeLinejoin: 'round',
			role: label ? 'img' : undefined,
			'aria-label': label,
			'aria-hidden': label ? undefined : 'true',
			focusable: 'false',
		},
		h( 'path', { d: ICONS[ name ] || ICONS.help } )
	);
}

/** An icon prop: a name becomes Banco's icon, anything else (an element) passes through. */
export const iconOf = ( icon, size ) => ( typeof icon === 'string' ? h( Icon, { name: icon, size } ) : icon );
