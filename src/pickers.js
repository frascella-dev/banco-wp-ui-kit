/**
 * What the select, date and time fields share, without React: days and times read, written and
 * counted, the weeks of a month, typing to a choice, and where a panel opens. The React fields
 * (fields.js) and the script for pages without React (enhance.js, dist/banco.js) both use it.
 */
import { localeOf, t } from './strings';

export const pad2 = ( n ) => String( n ).padStart( 2, '0' );
export const startOfDay = ( d ) => new Date( d.getFullYear(), d.getMonth(), d.getDate() );
export const addDays = ( d, n ) => new Date( d.getFullYear(), d.getMonth(), d.getDate() + n );
export const sameDay = ( a, b ) => !! a && !! b && a.toDateString() === b.toDateString();

/** The same day n months later (the 31st becomes the month's last day). */
export function addMonths( d, n ) {
	const first = new Date( d.getFullYear(), d.getMonth() + n, 1 );
	const last = new Date( first.getFullYear(), first.getMonth() + 1, 0 ).getDate();
	return new Date( first.getFullYear(), first.getMonth(), Math.min( d.getDate(), last ) );
}

/* Days -------------------------------------------------------------------------------- */

/** A day as forms and the REST API write it: YYYY-MM-DD. */
export const toIso = ( d ) => ( d ? `${ d.getFullYear() }-${ pad2( d.getMonth() + 1 ) }-${ pad2( d.getDate() ) }` : '' );

/** YYYY-MM-DD (a time after it is ignored) as a Date; null when it is no real day. */
export function fromIso( s ) {
	const m = /^(\d{4})-(\d{2})-(\d{2})/.exec( s || '' );
	if ( ! m ) {
		return null;
	}
	const d = new Date( Number( m[ 1 ] ), Number( m[ 2 ] ) - 1, Number( m[ 3 ] ) );
	return d.getMonth() === Number( m[ 2 ] ) - 1 ? d : null;
}

/** A limit: 'today', a YYYY-MM-DD, a Date, or nothing. */
export function bound( v ) {
	if ( ! v ) {
		return null;
	}
	if ( v instanceof Date ) {
		return startOfDay( v );
	}
	return v === 'today' ? startOfDay( new Date() ) : fromIso( v );
}

/** Day, month and year in the order of the page's language: ['d','m','y'] in Italian, ['m','d','y'] in American English. */
export function dateOrder( lang = localeOf() ) {
	try {
		return new Intl.DateTimeFormat( lang, { day: '2-digit', month: '2-digit', year: 'numeric' } )
			.formatToParts( new Date( 2024, 10, 22 ) )
			.filter( ( p ) => [ 'day', 'month', 'year' ].includes( p.type ) )
			.map( ( p ) => p.type[ 0 ] );
	} catch ( e ) {
		return [ 'd', 'm', 'y' ];
	}
}

const joinParts = ( order, parts ) => order.map( ( k ) => parts[ k ] ).join( order[ 0 ] === 'y' ? '-' : '/' );

/** How a date is written in the page's language: gg/mm/aaaa, mm/dd/yyyy… */
export const datePattern = ( lang = localeOf() ) => joinParts( dateOrder( lang ), t( 'datePattern' ) );

/** A day as the page's language writes it with digits: 13/12/2026, 12/13/2026. */
export function formatDate( d, lang = localeOf() ) {
	return d ? joinParts( dateOrder( lang ), { d: pad2( d.getDate() ), m: pad2( d.getMonth() + 1 ), y: String( d.getFullYear() ) } ) : '';
}

/**
 * What someone typed: day, month and year in the page's order, apart by / . - or a space, or eight
 * digits in a row; YYYY-MM-DD in any language; a two-digit year is 20xx. Null when it is no real day.
 */
export function parseDate( text, lang = localeOf() ) {
	const s = String( text || '' ).trim();
	const order = dateOrder( lang );
	let parts = s.split( /[/.\-\s]+/ );
	if ( parts.length === 1 && /^\d{8}$/.test( s ) ) {
		parts = order[ 0 ] === 'y' ? [ s.slice( 0, 4 ), s.slice( 4, 6 ), s.slice( 6 ) ] : [ s.slice( 0, 2 ), s.slice( 2, 4 ), s.slice( 4 ) ];
	}
	if ( parts.length !== 3 || parts.some( ( p ) => ! /^\d{1,4}$/.test( p ) ) ) {
		return null;
	}
	const v = {};
	if ( parts[ 0 ].length === 4 ) {
		[ v.y, v.m, v.d ] = parts.map( Number );
	} else {
		order.forEach( ( k, i ) => ( v[ k ] = Number( parts[ i ] ) ) );
	}
	if ( v.y < 100 ) {
		v.y += 2000;
	}
	const d = new Date( v.y, v.m - 1, v.d );
	return d.getFullYear() === v.y && d.getMonth() === v.m - 1 && d.getDate() === v.d ? d : null;
}

/** The first day of the week in the page's language: 1 (Monday) in Italy, 0 (Sunday) in the US. */
export function weekStart( lang = localeOf() ) {
	try {
		const loc = new Intl.Locale( lang );
		const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
		if ( info && info.firstDay ) {
			return info.firstDay % 7;
		}
	} catch ( e ) {}
	return /-(US|CA|BR|JP|MX|IL)$/i.test( lang ) ? 0 : 1;
}

/** The weeks of a month: rows of seven, a Date for each day, null before the 1st and after the last. */
export function monthWeeks( year, month, start ) {
	const offset = ( new Date( year, month, 1 ).getDay() - start + 7 ) % 7;
	const days = new Date( year, month + 1, 0 ).getDate();
	const cells = new Array( offset ).fill( null );
	for ( let d = 1; d <= days; d++ ) {
		cells.push( new Date( year, month, d ) );
	}
	while ( cells.length % 7 ) {
		cells.push( null );
	}
	const weeks = [];
	for ( let i = 0; i < cells.length; i += 7 ) {
		weeks.push( cells.slice( i, i + 7 ) );
	}
	return weeks;
}

/** The names of the week's days from `start`: [[narrow, long], …]. */
export function weekdayNames( start, lang = localeOf() ) {
	const short = new Intl.DateTimeFormat( lang, { weekday: 'short' } );
	const long = new Intl.DateTimeFormat( lang, { weekday: 'long' } );
	// 7 January 2024 was a Sunday.
	return [ 0, 1, 2, 3, 4, 5, 6 ].map( ( i ) => {
		const d = new Date( 2024, 0, 7 + ( ( start + i ) % 7 ) );
		return [ short.format( d ).replace( /\.$/, '' ), long.format( d ) ];
	} );
}

/**
 * Which days can be chosen: between `min` and `max` ('today', YYYY-MM-DD), never on `disabledDays`
 * (0 Sunday … 6 Saturday) or `disabledDates` (YYYY-MM-DD), and not when `isDayDisabled( iso )` says so.
 */
export function dayRule( { min, max, disabledDays, disabledDates, isDayDisabled } = {} ) {
	const lo = bound( min );
	const hi = bound( max );
	const offDays = new Set( ( disabledDays || [] ).map( Number ) );
	const offDates = new Set( disabledDates || [] );
	return ( d ) =>
		!! d &&
		( ! lo || d >= lo ) &&
		( ! hi || d <= hi ) &&
		! offDays.has( d.getDay() ) &&
		! offDates.has( toIso( d ) ) &&
		! ( isDayDisabled && isDayDisabled( toIso( d ) ) );
}

/** The day the calendar opens on: the chosen one, else today, within the limits, the first that can be chosen. */
export function openingDay( chosen, allowed, min, max ) {
	const lo = bound( min );
	const hi = bound( max );
	let d = chosen && allowed( chosen ) ? chosen : startOfDay( new Date() );
	if ( lo && d < lo ) {
		d = lo;
	}
	if ( hi && d > hi ) {
		d = hi;
	}
	for ( let i = 0; i < 366 && ! allowed( d ) && ( ! hi || d < hi ); i++ ) {
		d = addDays( d, 1 );
	}
	return d;
}

/* Times ------------------------------------------------------------------------------- */

/** Minutes after midnight from 10:30, 10.30, 1030, 10h30 or 10; null when it is no time of day. */
export function parseTime( text ) {
	const m = /^(\d{1,2})(?:[:.,h\s]?(\d{2}))?$/i.exec( String( text || '' ).trim() );
	if ( ! m ) {
		return null;
	}
	const hours = Number( m[ 1 ] );
	const minutes = m[ 2 ] === undefined ? 0 : Number( m[ 2 ] );
	return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

/** HH:MM, as forms write it. */
export const formatTime = ( minutes ) => ( minutes === null || minutes === undefined ? '' : `${ pad2( Math.floor( minutes / 60 ) ) }:${ pad2( minutes % 60 ) }` );

/** The times offered: from `min` to `max` (HH:MM), every `step` minutes. */
export function timeList( { min, max, step } = {} ) {
	const lo = parseTime( min ) ?? 0;
	const hi = parseTime( max ) ?? 24 * 60 - 1;
	const every = Math.max( 1, Math.round( Number( step ) || 30 ) );
	const out = [];
	for ( let m = lo; m <= hi; m += every ) {
		out.push( m );
	}
	return out;
}

/** Which times can be chosen: between `min` and `max`, not in `disabledTimes` (HH:MM), not when `isTimeDisabled( hhmm )`. */
export function timeRule( { min, max, disabledTimes, isTimeDisabled } = {} ) {
	const lo = parseTime( min ) ?? 0;
	const hi = parseTime( max ) ?? 24 * 60 - 1;
	const off = new Set( ( disabledTimes || [] ).map( parseTime ) );
	return ( m ) => m !== null && m >= lo && m <= hi && ! off.has( m ) && ! ( isTimeDisabled && isTimeDisabled( formatTime( m ) ) );
}

/** The times in three groups, the empty ones left out: [[name, minutes[]], …]. */
export const timeGroups = ( list ) =>
	[
		[ t( 'morning' ), list.filter( ( m ) => m < 12 * 60 ) ],
		[ t( 'afternoon' ), list.filter( ( m ) => m >= 12 * 60 && m < 18 * 60 ) ],
		[ t( 'evening' ), list.filter( ( m ) => m >= 18 * 60 ) ],
	].filter( ( g ) => g[ 1 ].length );

/* Lists --------------------------------------------------------------------------------- */

/**
 * Typing goes to the next choice that starts with what was typed in the last 700ms, as a select
 * does: one letter again and again goes through the choices that start with it.
 * Returns ( key, labels, from, usable ) → the index found, or -1.
 */
export function typeahead() {
	let typed = '';
	let at = 0;
	return ( key, labels, from, usable ) => {
		const now = Date.now();
		typed = now - at < 700 ? typed + key.toLowerCase() : key.toLowerCase();
		at = now;
		const n = labels.length;
		const starts = ( k, s ) => usable( k ) && String( labels[ k ] ).toLowerCase().startsWith( s );
		const after = [ ...Array( n ).keys() ].map( ( k ) => ( from + 1 + k + n ) % n );
		const here = [ ...Array( n ).keys() ].map( ( k ) => ( from + k + n ) % n );
		let found = ( typed.length > 1 ? here : after ).find( ( k ) => starts( k, typed ) );
		if ( found === undefined && typed.split( '' ).every( ( c ) => c === typed[ 0 ] ) ) {
			found = after.find( ( k ) => starts( k, typed[ 0 ] ) );
		}
		return found === undefined ? -1 : found;
	};
}

/**
 * Places a panel (a list, a calendar) under its field, or above it when there is more room there,
 * inside the window, at least as wide as the field. The panel is fixed: it lives in <body>, so no
 * card, table or modal around the field can cut it.
 */
export function place( anchor, panel, { matchWidth = true, cap = Infinity } = {} ) {
	if ( ! anchor || ! panel ) {
		return;
	}
	const r = anchor.getBoundingClientRect();
	const vw = document.documentElement.clientWidth;
	const vh = window.innerHeight;
	const gap = 4;
	const margin = 8;
	panel.style.position = 'fixed';
	panel.style.minWidth = matchWidth ? `${ Math.round( Math.min( r.width, vw - 2 * margin ) ) }px` : '';
	panel.style.maxWidth = `${ vw - 2 * margin }px`;
	panel.style.maxHeight = '';
	const natural = panel.scrollHeight + ( panel.offsetHeight - panel.clientHeight );
	const below = vh - r.bottom - gap - margin;
	const above = r.top - gap - margin;
	const up = natural > below && above > below;
	const room = Math.min( cap, Math.max( 160, up ? above : below ) );
	panel.style.maxHeight = `${ Math.floor( room ) }px`;
	const height = Math.min( natural, room );
	panel.style.top = `${ Math.round( up ? r.top - gap - height : r.bottom + gap ) }px`;
	const width = panel.offsetWidth;
	let left = r.left;
	if ( left + width > vw - margin ) {
		left = Math.max( margin, vw - margin - width );
	}
	panel.style.left = `${ Math.round( left ) }px`;
	panel.classList.toggle( 'is-above', up );
}
