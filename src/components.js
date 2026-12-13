/**
 * Banco's own pieces: the page, the containers, the data, the states.
 */
import { createElement as h, Children, Fragment, useEffect, useState } from '@wordpress/element';

import { cx, Icon, nf, slots, t } from './core';
import { Button, Menu, RowCheckbox, Spinner } from './controls';

const TONE_ICON = { success: 'check-circle', error: 'x-circle', warning: 'alert', info: 'info', brand: 'info' };

/* The page ------------------------------------------------------------------------------ */

/** The app's root, when the view doesn't mount on a .banco-app element (mount() adds the class). */
export function App( { className, children } ) {
	return h( 'div', { className: cx( 'banco-app', className ) }, children );
}

/**
 * Icon, «Plugin · Site», the view's title, its actions (prop or slot="actions"); the views as
 * tabs when the plugin has several. `onTab` turns the links into buttons of a one-page app.
 */
export function Header( { icon, plugin, site, title, tabs = [], active, tabsLabel, onTab, actions, children } ) {
	const s = slots( children );
	const acts = actions || s.actions;
	return h(
		'header',
		{ className: cx( 'banco-header', tabs.length === 0 && 'is-solo' ) },
		h(
			'div',
			{ className: 'banco-header__top' },
			h(
				'div',
				{ className: 'banco-brand' },
				icon && h( 'img', { src: icon, alt: '', width: 44, height: 44 } ),
				h(
					'div',
					null,
					h( 'span', { className: 'banco-brand__kicker' }, site ? `${ plugin } · ${ site }` : plugin ),
					h( 'h1', { className: 'banco-brand__title' }, title )
				)
			),
			acts && h( 'div', { className: 'banco-header__actions' }, acts )
		),
		tabs.length > 0 &&
			h(
				'nav',
				{ className: 'banco-tabs', 'aria-label': tabsLabel || plugin },
				tabs.map( ( tab ) => {
					const isActive = tab.key === active;
					return h(
						'a',
						{
							key: tab.key,
							href: tab.href || `#${ tab.key }`,
							className: cx( 'banco-tab', isActive && 'is-active' ),
							'aria-current': isActive ? 'page' : undefined,
							onClick: onTab
								? ( e ) => {
										e.preventDefault();
										onTab( tab.key );
								  }
								: undefined,
						},
						tab.label,
						tab.count !== undefined && h( 'span', { className: 'banco-tab__count' }, nf( tab.count ) )
					);
				} )
			)
	);
}

/** The result of the last action, under the header: { status, text } or `status` and `text`. */
export function PageNotice( { notice, status, text, onRemove, dismissible } ) {
	const n = notice || ( text ? { status, text } : null );
	if ( ! n ) {
		return null;
	}
	const tone = n.status || 'info';
	return h(
		'div',
		{ className: cx( 'banco-notice', `is-${ tone }` ), role: tone === 'error' ? 'alert' : 'status' },
		h( 'span', { className: 'banco-notice__icon' }, h( Icon, { name: TONE_ICON[ tone ] } ) ),
		h( 'p', { className: 'banco-notice__text' }, n.text ),
		( onRemove || dismissible ) && h( Button, { variant: 'tertiary', size: 'compact', icon: 'x', label: t( 'close' ), onClick: onRemove } )
	);
}

/** Under the header of a detail view: the way back ({ href, label, onClick }), whether the changes are saved, the actions. */
export function Subbar( { back, unsaved, state, children } ) {
	return h(
		'div',
		{ className: 'banco-subbar' },
		back &&
			h(
				'a',
				{
					className: 'banco-back',
					href: back.href || '#',
					onClick: back.onClick
						? ( e ) => {
								e.preventDefault();
								back.onClick();
						  }
						: undefined,
				},
				h( Icon, { name: 'arrow-left', size: 18 } ),
				back.label
			),
		unsaved && h( 'span', { className: 'banco-unsaved' }, typeof unsaved === 'string' ? unsaved : t( 'unsaved' ) ),
		state && h( 'span', { className: 'banco-save-state' }, state ),
		children
	);
}

/** Where we are in a flow of a few steps. `current`: the index of the step in progress. */
export function Steps( { steps, current, label } ) {
	const items = [];
	steps.forEach( ( step, i ) => {
		const st = i < current ? 'done' : i === current ? 'current' : 'todo';
		if ( i > 0 ) {
			items.push( h( 'li', { key: `s${ i }`, className: 'banco-step__sep', 'aria-hidden': 'true' } ) );
		}
		items.push(
			h(
				'li',
				{ key: i, className: cx( 'banco-step', `is-${ st }` ), 'aria-current': st === 'current' ? 'step' : undefined },
				h( 'span', { className: 'banco-step__n' }, st === 'done' ? h( Icon, { name: 'check' } ) : i + 1 ),
				h( 'span', null, step )
			)
		);
	} );
	return h( 'ol', { className: 'banco-steps', 'aria-label': label }, items );
}

/* Containers ------------------------------------------------------------------------------ */

/**
 * The container of everything. Head: icon, title, badge, subtitle, actions (prop or
 * slot="actions"). Foot: `footer` or slot="footer" (buttons), and `footNote`.
 * `flush`: tables and lists to the edges; `attention`: the one card that asks for a decision;
 * `href`: the whole card is a link.
 */
export function Card( { title, subtitle, icon, badge, actions, footer, footNote, divided, flush, attention, href, className, style, children } ) {
	const s = slots( children );
	const acts = actions || s.actions;
	const foot = footer || s.footer;
	return h(
		href ? 'a' : 'section',
		{
			className: cx( 'banco-card', attention && 'banco-card--attention', flush && 'has-flush', foot && 'has-foot', className ),
			href,
			style,
		},
		( title || acts ) &&
			h(
				'div',
				{ className: cx( 'banco-card__head', divided && 'is-divided' ) },
				icon && h( 'span', { className: 'banco-card__icon' }, h( Icon, { name: icon } ) ),
				h(
					'div',
					{ className: 'banco-card__heading' },
					title && h( 'h2', { className: 'banco-card__title' }, title, badge ),
					subtitle && h( 'p', { className: 'banco-card__subtitle' }, subtitle )
				),
				acts && h( 'div', { className: 'banco-card__actions' }, acts )
			),
		s.rest.length > 0 && h( 'div', { className: cx( 'banco-card__body', flush && 'is-flush' ) }, s.rest ),
		foot && h( 'div', { className: 'banco-card__foot' }, footNote && h( 'span', { className: 'banco-card__foot-note' }, footNote ), foot )
	);
}

/** Three columns of cards; a card with className "banco-dashboard__wide" takes two, "__full" all. One column under 1100px. */
export function Dashboard( { children } ) {
	return h( 'div', { className: 'banco-dashboard' }, children );
}

/** Cards side by side: two columns, or `columns`; one under 1100px. */
export function Grid( { columns, children } ) {
	return h(
		'div',
		{ className: 'banco-grid', style: columns ? { gridTemplateColumns: `repeat(${ columns }, minmax(0, 1fr))` } : undefined },
		children
	);
}

const readHash = () => window.location.hash.slice( 1 );

/**
 * Settings in sections: a 208px column on the side, the open section beside it (a row that
 * scrolls under 960px). `sections`: [key, label, icon?] or { key, label, icon }. Children: a
 * function of the open key, or elements with a `section` prop. The open section stays in the
 * URL hash unless `remember` is false; `value` and `onChange` make it controlled.
 */
export function Sections( { sections, label, children, remember = true, initial, value, onChange } ) {
	const list = sections.map( ( s ) => ( Array.isArray( s ) ? { key: s[ 0 ], label: s[ 1 ], icon: s[ 2 ] } : s ) );
	const keys = list.map( ( s ) => s.key );
	const [ own, setOwn ] = useState( () => ( remember && keys.includes( readHash() ) ? readHash() : initial || keys[ 0 ] ) );
	const section = value !== undefined ? value : own;
	useEffect( () => {
		if ( ! remember ) {
			return;
		}
		try {
			window.history.replaceState( window.history.state, '', `#${ section }` );
		} catch ( e ) {
			// A sandboxed frame may refuse: the section just isn't remembered.
		}
	}, [ section, remember ] );
	const open = ( key ) => {
		setOwn( key );
		if ( onChange ) {
			onChange( key );
		}
	};
	const content =
		typeof children === 'function'
			? children( section )
			: Children.toArray( children ).filter( ( c ) => c && c.props && c.props.section === section );
	return h(
		'div',
		{ className: 'banco-settings' },
		h(
			'nav',
			{ className: 'banco-side', 'aria-label': label },
			list.map( ( s ) =>
				h(
					'button',
					{
						key: s.key,
						type: 'button',
						className: cx( 'banco-side__item', section === s.key && 'is-active' ),
						'aria-current': section === s.key ? 'true' : undefined,
						onClick: () => open( s.key ),
					},
					s.icon && h( Icon, { name: s.icon } ),
					s.label
				)
			)
		),
		h( 'div', { className: 'banco-settings__main' }, content )
	);
}

/** The form and its preview side by side; the preview stays put while the form scrolls. One above the other under 1280px. */
export function Split( { children } ) {
	const kids = Children.toArray( children );
	return h(
		'div',
		{ className: 'banco-split' },
		h( 'div', { className: 'banco-split__form' }, kids[ 0 ] ),
		h( 'div', { className: 'banco-split__preview' }, kids[ 1 ] )
	);
}

/* Data ------------------------------------------------------------------------------------ */

/** Up, down or flat; green when it's good news (fewer unsubscribes is good). */
export function Trend( { value, dir = 'flat', good } ) {
	const isGood = good === undefined ? dir === 'up' : good;
	return h(
		'span',
		{ className: cx( 'banco-trend', dir !== 'flat' && ( isGood ? 'is-good' : 'is-bad' ) ) },
		h( Icon, { name: dir === 'up' ? 'arrow-up' : dir === 'down' ? 'arrow-down' : 'minus' } ),
		value
	);
}

function Spark( { data } ) {
	const W = 104;
	const H = 36;
	const max = Math.max( ...data );
	const min = Math.min( ...data );
	const span = max - min || 1;
	const pts = data.map( ( v, i ) => `${ ( ( i / ( data.length - 1 ) ) * W ).toFixed( 1 ) },${ ( H - 2 - ( ( v - min ) / span ) * ( H - 6 ) ).toFixed( 1 ) }` );
	return h(
		'svg',
		{ className: 'banco-spark', viewBox: `0 0 ${ W } ${ H }`, 'aria-hidden': 'true' },
		h( 'polygon', { className: 'banco-spark__area', points: `0,${ H } ${ pts.join( ' ' ) } ${ W },${ H }` } ),
		h( 'polyline', { className: 'banco-spark__line', points: pts.join( ' ' ) } )
	);
}

/** A big number: label, value, note; `icon`, `trend`, `spark` (the latest values), `accent` (one per page), `href`. */
export function Stat( { label, value, note, icon, trend, spark, href, accent, className } ) {
	return h(
		href ? 'a' : 'div',
		{ className: cx( 'banco-stat', accent && 'is-accent', className ), href },
		h(
			'div',
			{ className: 'banco-stat__top' },
			h( 'span', { className: 'banco-stat__label' }, label ),
			icon && h( 'span', { className: 'banco-stat__icon' }, h( Icon, { name: icon } ) )
		),
		h( 'div', { className: 'banco-stat__row' }, h( 'span', { className: 'banco-stat__value' }, nf( value ) ), spark && spark.length > 1 && h( Spark, { data: spark } ) ),
		( note || trend ) && h( 'span', { className: 'banco-stat__note' }, trend && h( Trend, trend ), note )
	);
}

/** Four totals in a row (two under 1100px). */
export function Kpis( { children } ) {
	return h( 'div', { className: 'banco-kpis' }, children );
}

const AVATAR = [
	[ '#e6ecfd', '#1d4ed8' ],
	[ '#dcfce7', '#15803d' ],
	[ '#efecff', '#4f3bd6' ],
	[ '#e0f1f6', '#0e7490' ],
	[ '#fbe8f0', '#a5164f' ],
	[ '#fdf1dc', '#9c5d00' ],
];

/** Initials (or a picture) in a circle; the colour follows the name. */
export function Avatar( { name = '?', src, size, decorative } ) {
	const words = name.trim().split( /\s+/ );
	const initials = ( words[ 0 ][ 0 ] + ( words.length > 1 ? words[ words.length - 1 ][ 0 ] : '' ) ).toUpperCase();
	let sum = 0;
	for ( let i = 0; i < name.length; i++ ) {
		sum += name.charCodeAt( i );
	}
	const c = AVATAR[ sum % AVATAR.length ];
	return h(
		'span',
		{
			className: cx( 'banco-avatar', size && `is-${ size }` ),
			style: { '--avatar-bg': c[ 0 ], '--avatar-ink': c[ 1 ] },
			'aria-hidden': decorative ? 'true' : undefined,
			title: decorative ? undefined : name,
		},
		src ? h( 'img', { src, alt: '' } ) : initials
	);
}

/** The first line of a row (a link when `href`) and the second under it. */
export function CellText( { primary, secondary, href } ) {
	return h(
		Fragment,
		null,
		href ? h( 'a', { className: 'banco-table__primary', href }, primary ) : h( 'span', { className: 'banco-table__primary' }, primary ),
		secondary && h( 'span', { className: 'banco-table__secondary' }, secondary )
	);
}

function rowAction( a, i, row ) {
	if ( a.items ) {
		return h( Menu, { key: i, items: a.items, label: a.label || t( 'actions' ) } );
	}
	return h(
		Button,
		{
			key: i,
			variant: a.variant || ( a.label && ! a.icon ? 'secondary' : 'tertiary' ),
			size: 'small',
			icon: a.icon,
			label: a.icon ? a.label : undefined,
			isDestructive: a.destructive,
			href: a.href,
			onClick: a.onClick ? () => a.onClick( row ) : undefined,
		},
		a.icon ? null : a.label
	);
}

function cell( col, value, row ) {
	if ( value === undefined || value === null || value === '' ) {
		return h( 'span', { className: 'banco-table__muted' }, '—' );
	}
	switch ( col.type ) {
		case 'entity':
			return h(
				'div',
				{ className: 'banco-table__entity' },
				value.avatar && h( Avatar, { name: value.avatar, src: value.src, decorative: true } ),
				h( 'div', null, h( CellText, value ) )
			);
		case 'badge':
			return h( Badge, { tone: value.tone, dot: value.dot }, value.label );
		case 'status':
			return h( StatusBadge, { color: value.color, dot: true }, value.label );
		case 'tags':
			return h( Tags, { items: value } );
		case 'muted':
		case 'date':
			return h( 'span', { className: 'banco-table__muted' }, value );
		case 'actions':
			return h( 'div', { className: 'banco-table__actions' }, ( Array.isArray( value ) ? value : [ value ] ).map( ( a, i ) => rowAction( a, i, row ) ) );
		default:
			return col.render ? col.render( value, row ) : nf( value );
	}
}

const cellClass = ( c, mainKey ) => cx( c.type === 'num' && 'is-num', c.type === 'actions' && 'is-actions', c.key === mainKey && 'is-main' );

/**
 * A table that scrolls inside its card, never the page.
 * Data mode: `columns` [{ key, label, type, sortable, main, render }] (type: entity, text, muted,
 * date, num, badge, status, tags, actions) and `rows` [{ id, selected, ...values }].
 * Markup mode: `head` (labels or { label, num, actions }) and the view's own <tr>s as children.
 * `selectable` adds a checkbox column (`onSelect( id, checked )`, `onSelectAll( checked )`);
 * `sort` { key, dir } and `onSort( key )`; `empty`: what to show with no rows.
 */
export function Table( { columns, rows = [], selectable, sort = {}, onSort, onSelect, onSelectAll, density, empty, head: headProp, children, busy, caption, scrollLabel } ) {
	let head;
	let body;
	if ( columns ) {
		const mainKey = ( columns.find( ( c ) => c.main ) || columns[ 0 ] ).key;
		const selectedCount = rows.filter( ( r ) => r.selected ).length;
		head = [];
		if ( selectable ) {
			head.push(
				h(
					'th',
					{ key: '_sel', className: 'is-select' },
					h( RowCheckbox, {
						label: t( 'selectAll' ),
						checked: selectedCount > 0 && selectedCount === rows.length,
						indeterminate: selectedCount > 0 && selectedCount < rows.length,
						disabled: rows.length === 0,
						onChange: onSelectAll,
					} )
				)
			);
		}
		columns.forEach( ( c ) => {
			const sorted = sort.key === c.key;
			let label = c.label;
			if ( c.type === 'actions' && ! c.label ) {
				label = h( 'span', { className: 'screen-reader-text' }, t( 'actions' ) );
			} else if ( c.sortable ) {
				label = h(
					'button',
					{ type: 'button', className: 'banco-table__sort', onClick: onSort ? () => onSort( c.key ) : undefined },
					c.label,
					h( Icon, { name: sorted ? ( sort.dir === 'desc' ? 'arrow-down' : 'arrow-up' ) : 'chevrons-up-down', className: sorted ? undefined : 'is-idle' } )
				);
			}
			head.push(
				h(
					'th',
					{
						key: c.key,
						scope: 'col',
						className: cellClass( c, mainKey ),
						'aria-sort': sorted ? ( sort.dir === 'desc' ? 'descending' : 'ascending' ) : undefined,
					},
					label
				)
			);
		} );
		body = rows.length
			? rows.map( ( r, i ) =>
					h(
						'tr',
						{ key: r.id ?? i, className: r.selected ? 'is-selected' : undefined },
						selectable &&
							h(
								'td',
								{ className: 'is-select' },
								h( RowCheckbox, { label: t( 'selectRow' ), checked: r.selected, onChange: onSelect ? ( checked ) => onSelect( r.id, checked ) : undefined } )
							),
						columns.map( ( c ) => h( 'td', { key: c.key, className: cellClass( c, mainKey ) }, cell( c, r[ c.key ], r ) ) )
					)
			  )
			: h( EmptyRow, { colSpan: columns.length + ( selectable ? 1 : 0 ) }, empty || h( Empty, { icon: 'search', title: t( 'noResults' ) } ) );
	} else {
		head = ( headProp || [] ).map( ( c, i ) => {
			const col = typeof c === 'string' ? { label: c } : c;
			return h(
				'th',
				{ key: i, scope: 'col', className: cx( col.num && 'is-num', col.actions && 'is-actions', i === 0 && 'is-main' ) },
				col.actions && ! col.label ? h( 'span', { className: 'screen-reader-text' }, t( 'actions' ) ) : col.label
			);
		} );
		body = children;
	}
	return h(
		'div',
		{
			className: 'banco-table-scroll',
			tabIndex: scrollLabel ? 0 : undefined,
			role: scrollLabel ? 'region' : undefined,
			'aria-label': scrollLabel,
		},
		h(
			'table',
			{ className: cx( 'banco-table', busy && 'is-busy', density === 'compact' && 'is-compact' ), 'aria-busy': busy || undefined },
			caption && h( 'caption', { className: 'screen-reader-text' }, caption ),
			h( 'thead', null, h( 'tr', null, head ) ),
			h( 'tbody', null, body )
		)
	);
}

/**
 * A table without rows: one row across all `colSpan` columns. Words (a string) are one line where
 * the first column's text starts, wrapped on a phone; an element (Empty) is shown as it is.
 * Table uses it for `empty`; a table written as markup puts it in its <tbody>.
 */
export function EmptyRow( { colSpan, children } ) {
	const words = typeof children === 'string' || typeof children === 'number';
	return h(
		'tr',
		{ className: 'banco-table__empty' },
		h( 'td', { colSpan }, words ? h( 'p', { className: 'banco-table__none' }, children ) : children )
	);
}

/** What to do with the rows ticked: in place of the toolbar while there are some. */
export function BulkBar( { count, onClear, children } ) {
	return h(
		'div',
		{ className: 'banco-bulk', role: 'region', 'aria-label': t( 'bulkRegion' ) },
		h( 'span', { className: 'banco-bulk__count' }, t( 'selected', count ) ),
		children,
		h( Button, { variant: 'tertiary', size: 'compact', onClick: onClear }, t( 'clearSelection' ) )
	);
}

/** Above a list: filters on the left, search and tools on the right (`side` or slot="side"). */
export function Toolbar( { side, children } ) {
	const s = slots( children );
	const tools = side || s.side;
	return h( 'div', { className: 'banco-toolbar' }, s.rest, tools && h( 'div', { className: 'banco-toolbar__side' }, tools ) );
}

/** Statuses with their counts; the track scrolls when they don't fit. */
export function Filters( { filters, value, onChange, label } ) {
	const [ own, setOwn ] = useState( value !== undefined ? value : filters[ 0 ].key );
	const current = onChange && value !== undefined ? value : own;
	return h(
		'div',
		{ className: 'banco-filters', role: 'group', 'aria-label': label },
		filters.map( ( f ) => {
			const isActive = f.key === current;
			return h(
				'button',
				{
					key: f.key,
					type: 'button',
					className: cx( 'banco-filter', isActive && 'is-active' ),
					'aria-pressed': isActive,
					onClick: () => {
						setOwn( f.key );
						if ( onChange ) {
							onChange( f.key );
						}
					},
				},
				f.label,
				f.count !== undefined && h( 'span', { className: 'banco-filter__count' }, nf( f.count ) )
			);
		} )
	);
}

/** Under a long table: which rows, which page, the two arrows. */
export function Pager( { page, total, perPage = 20, onChange } ) {
	// Nothing to page through: the table says it is empty, the pager says nothing.
	if ( ! total ) {
		return null;
	}
	const from = total === 0 ? 0 : ( page - 1 ) * perPage + 1;
	const to = Math.min( page * perPage, total );
	const pages = Math.max( 1, Math.ceil( total / perPage ) );
	const [ range, of ] = t( 'range', from, to, total );
	return h(
		'div',
		{ className: 'banco-pager' },
		h( 'span', null, h( 'strong', null, range ), of ),
		h(
			'div',
			null,
			h( 'span', null, t( 'page', page, pages ) ),
			h( Button, { variant: 'secondary', size: 'compact', icon: 'chevron-left', label: t( 'prevPage' ), disabled: page <= 1, onClick: () => onChange && onChange( page - 1 ) } ),
			h( Button, { variant: 'secondary', size: 'compact', icon: 'chevron-right', label: t( 'nextPage' ), disabled: to >= total, onClick: () => onChange && onChange( page + 1 ) } )
		)
	);
}

/** The latest few of something, in a flush card: [{ href, avatar, title, badge, text, meta }]. */
export function MiniList( { items } ) {
	return h(
		'ul',
		{ className: 'banco-mini-list' },
		items.map( ( it, i ) => {
			const inner = [
				it.avatar && h( Avatar, { key: 'a', name: it.avatar, decorative: true } ),
				h(
					'span',
					{ key: 'm', className: 'banco-mini-list__main' },
					h( 'span', { className: 'banco-mini-list__title' }, it.title, it.badge && h( Badge, it.badge, it.badge.label ) ),
					it.text && h( 'span', { className: 'banco-mini-list__text' }, it.text ),
					it.meta && h( 'span', { className: 'banco-mini-list__meta' }, it.meta )
				),
				it.href && h( Icon, { key: 'c', name: 'chevron-right', size: 18, className: 'banco-mini-list__chevron' } ),
			];
			return h( 'li', { key: it.key ?? i }, it.href ? h( 'a', { href: it.href }, inner ) : h( 'div', { className: 'banco-mini-list__row' }, inner ) );
		} )
	);
}

/** What happened to one item, newest first: messages, internal notes (`note`), status changes (`event`). */
export function Timeline( { items } ) {
	return h(
		'ol',
		{ className: 'banco-timeline', reversed: true },
		items.map( ( it, i ) =>
			h(
				'li',
				{ key: it.key ?? i, className: it.note ? 'is-note' : it.event ? 'is-event' : undefined },
				h( 'div', { className: 'banco-timeline__head' }, h( 'strong', null, it.who ), h( 'span', { className: 'banco-timeline__when' }, it.when ) ),
				( it.subject || it.body ) &&
					h( 'div', { className: 'banco-timeline__body' }, it.subject && h( 'p', { className: 'banco-timeline__subject' }, it.subject ), it.body )
			)
		)
	);
}

/** Label and value pairs: the facts of one item. `columns`, or `rows`: one per line. */
export function Details( { items, columns, rows } ) {
	return h(
		'dl',
		{ className: cx( 'banco-details', rows && 'is-rows' ), style: columns ? { '--banco-details-cols': columns } : undefined },
		items.map( ( it, i ) => h( 'div', { key: i }, h( 'dt', null, it.label ), h( 'dd', null, it.value ) ) )
	);
}

/** The top few of something (pages, sources, countries), the value on the right. */
export function Bars( { items, max } ) {
	const top = max || Math.max( 1, ...items.map( ( i ) => i.value ) );
	return h(
		'ul',
		{ className: 'banco-bars' },
		items.map( ( it, i ) =>
			h(
				'li',
				{ key: i },
				h( 'span', { className: 'banco-bars__label', title: it.label }, it.label ),
				h( 'span', { className: 'banco-bars__track', 'aria-hidden': 'true' }, h( 'span', { style: { width: `${ Math.round( ( it.value / top ) * 100 ) }%` } } ) ),
				h( 'span', { className: 'banco-bars__value' }, nf( it.value ) )
			)
		)
	);
}

function niceMax( v ) {
	if ( v <= 4 ) {
		return 4;
	}
	const p = Math.pow( 10, Math.floor( Math.log10( v ) ) );
	return ( [ 1, 2, 2.5, 5, 10 ].find( ( s ) => s * p >= v ) || 10 ) * p;
}

/**
 * Over time: `line` (one series, or two with `second`) or `bar`. `data`: [{ label, value, second }].
 * The readout follows the pointer and the arrow keys; `label` describes the chart in words.
 */
export function Chart( { type = 'line', data, label, unit = '', unit2 = '', height = 200, width = 640 } ) {
	const [ at, setAt ] = useState( null );
	if ( ! data || ! data.length ) {
		return null;
	}
	const W = width;
	const H = height;
	const pad = { t: 8, r: 8, b: 24, l: 36 };
	const iw = W - pad.l - pad.r;
	const ih = H - pad.t - pad.b;
	const isBar = type === 'bar';
	const hasSecond = data.some( ( d ) => d.second !== undefined );
	const max = niceMax( Math.max( 1, ...data.map( ( d ) => Math.max( d.value, d.second || 0 ) ) ) );
	const y = ( v ) => pad.t + ih - ( v / max ) * ih;
	const step = iw / Math.max( 1, isBar ? data.length : data.length - 1 );
	const x = ( i ) => pad.l + ( isBar ? step * i + step / 2 : step * i );
	const every = Math.ceil( data.length / 7 );
	const parts = [];
	[ 0, max / 2, max ].forEach( ( tk, i ) => {
		parts.push( h( 'line', { key: `g${ i }`, className: cx( 'banco-chart__grid', tk === 0 && 'is-base' ), x1: pad.l, x2: W - pad.r, y1: y( tk ), y2: y( tk ) } ) );
		parts.push( h( 'text', { key: `yt${ i }`, className: 'banco-chart__tick', x: pad.l - 8, y: y( tk ) + 4, textAnchor: 'end' }, nf( tk ) ) );
	} );
	data.forEach( ( d, i ) => {
		if ( i % every === 0 ) {
			parts.push( h( 'text', { key: `xt${ i }`, className: 'banco-chart__tick', x: x( i ), y: H - 6, textAnchor: 'middle' }, d.label ) );
		}
	} );
	const hit = ( i ) => h( 'rect', { key: `h${ i }`, className: 'banco-chart__hit', x: x( i ) - step / 2, y: pad.t, width: step, height: ih, onMouseEnter: () => setAt( i ) } );
	if ( isBar ) {
		const bw = Math.max( 2, step * 0.6 );
		data.forEach( ( d, i ) => {
			const bh = Math.max( d.value ? 2 : 1, ( d.value / max ) * ih );
			parts.push(
				h( 'rect', {
					key: `b${ i }`,
					className: cx( 'banco-chart__bar', at === i && 'is-active', ! d.value && 'is-zero' ),
					x: x( i ) - bw / 2,
					y: pad.t + ih - bh,
					width: bw,
					height: bh,
					rx: Math.min( 4, bw / 2 ),
				} )
			);
			parts.push( hit( i ) );
		} );
	} else {
		const pts = ( key ) => data.map( ( d, i ) => `${ x( i ) },${ y( d[ key ] || 0 ) }` ).join( ' ' );
		parts.push( h( 'polygon', { key: 'area', className: 'banco-chart__area', points: `${ pad.l },${ y( 0 ) } ${ pts( 'value' ) } ${ x( data.length - 1 ) },${ y( 0 ) }` } ) );
		parts.push( h( 'polyline', { key: 'l1', className: 'banco-chart__line', points: pts( 'value' ) } ) );
		if ( hasSecond ) {
			parts.push( h( 'polyline', { key: 'l2', className: 'banco-chart__line is-second', points: pts( 'second' ) } ) );
		}
		if ( at !== null ) {
			parts.push( h( 'line', { key: 'cross', className: 'banco-chart__cross', x1: x( at ), x2: x( at ), y1: pad.t, y2: pad.t + ih } ) );
			parts.push( h( 'circle', { key: 'd1', className: 'banco-chart__dot', cx: x( at ), cy: y( data[ at ].value ), r: 4.5 } ) );
			if ( hasSecond ) {
				parts.push( h( 'circle', { key: 'd2', className: 'banco-chart__dot is-second', cx: x( at ), cy: y( data[ at ].second || 0 ), r: 4.5 } ) );
			}
		}
		data.forEach( ( d, i ) => parts.push( hit( i ) ) );
	}
	const d = data[ at === null ? data.length - 1 : at ];
	return h(
		'div',
		{ className: 'banco-chart' },
		h(
			'div',
			{ className: 'banco-chart__readout', 'aria-live': 'polite' },
			h( 'strong', null, nf( d.value ) ),
			h( 'span', null, `${ unit }${ hasSecond ? ` · ${ nf( d.second ) } ${ unit2 }` : '' } — ${ d.label }` )
		),
		h(
			'svg',
			{
				viewBox: `0 0 ${ W } ${ H }`,
				role: 'img',
				'aria-label': label,
				tabIndex: 0,
				onMouseLeave: () => setAt( null ),
				onKeyDown: ( e ) => {
					const cur = at === null ? data.length - 1 : at;
					if ( e.key === 'ArrowLeft' ) {
						setAt( Math.max( 0, cur - 1 ) );
					} else if ( e.key === 'ArrowRight' ) {
						setAt( Math.min( data.length - 1, cur + 1 ) );
					}
				},
			},
			parts
		)
	);
}

/** The names of a chart's series; `second` for the blue one. */
export function Legend( { items } ) {
	return h(
		'ul',
		{ className: 'banco-legend' },
		items.map( ( it, i ) => h( 'li', { key: i }, h( 'i', { className: it.second ? 'is-second' : undefined } ), it.label ) )
	);
}

/** How far along something is; with `title`, a line above with the percentage. */
export function Progress( { value, max = 100, label, title } ) {
	const pct = Math.round( ( value / max ) * 100 );
	const bar = h(
		'div',
		{ className: 'banco-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-label': label },
		h( 'div', { className: 'banco-progress__bar', style: { width: `${ pct }%` } } )
	);
	return h(
		'div',
		{ className: 'banco-progress-wrap' },
		title && h( 'div', { className: 'banco-progress__labels' }, h( 'span', null, title ), h( 'strong', null, `${ pct }%` ) ),
		bar
	);
}

/** Is everything in place? [{ status: good | recommended | critical, title, text, code }]. */
export function Checks( { items, compact } ) {
	const mark = { good: 'check', recommended: 'alert', critical: 'x' };
	const said = { good: t( 'checkGood' ), recommended: t( 'checkRecommended' ), critical: t( 'checkCritical' ) };
	return h(
		'ul',
		{ className: cx( 'banco-checks', compact && 'is-compact' ) },
		items.map( ( it, i ) =>
			h(
				'li',
				{ key: i, className: `is-${ it.status }` },
				h( 'span', { className: 'banco-checks__icon' }, h( Icon, { name: mark[ it.status ] } ) ),
				h(
					'div',
					null,
					h( 'span', { className: 'screen-reader-text' }, `${ said[ it.status ] }: ` ),
					h( 'strong', null, it.title ),
					it.text && h( 'p', null, it.text ),
					it.code && h( 'code', null, it.code )
				)
			)
		)
	);
}

/* States and labels ------------------------------------------------------------------------ */

/** A status in a word. `tone`: good, warn, bad, info, brand, or none; `dot` for a status that changes by itself. */
export function Badge( { tone, dot, label, children } ) {
	return h(
		'span',
		{ className: cx( 'banco-badge', tone && `is-${ tone }`, dot && 'has-dot' ) },
		dot && h( 'span', { className: 'banco-badge__dot', 'aria-hidden': 'true' } ),
		children || label
	);
}

/** A status with a colour of its own (chosen per site). */
export function StatusBadge( { color, dot, label, children } ) {
	return h(
		'span',
		{ className: cx( 'banco-status-badge', dot && 'has-dot' ), style: { '--status': color } },
		dot && h( 'span', { className: 'banco-badge__dot', 'aria-hidden': 'true' } ),
		children || label
	);
}

/** A dot beside a text that says the state. `tone`: off, warn, bad, brand, live (pulses). */
export function Dot( { tone } ) {
	return h( 'span', { className: cx( 'banco-dot', tone && `is-${ tone }` ), 'aria-hidden': 'true' } );
}

/** Free words given by the site's people; `onRemove( tag )` adds the ×. */
export function Tags( { items, onRemove } ) {
	return h(
		'div',
		{ className: 'banco-tags' },
		items.map( ( tag ) =>
			h(
				'span',
				{ key: tag, className: cx( 'banco-tag', onRemove && 'is-removable' ) },
				tag,
				onRemove && h( Button, { size: 'small', icon: 'x', label: t( 'remove', tag ), onClick: () => onRemove( tag ) } )
			)
		)
	);
}

/** Something to know, inside the content: info, success, warning, error, brand; actions in slot="actions". */
export function Callout( { tone = 'info', title, icon, children } ) {
	const s = slots( children );
	return h(
		'div',
		{ className: cx( 'banco-callout', `is-${ tone }` ), role: tone === 'error' ? 'alert' : undefined },
		h( 'span', { className: 'banco-callout__icon' }, h( Icon, { name: icon || TONE_ICON[ tone ] } ) ),
		h(
			'div',
			{ className: 'banco-callout__main' },
			title && h( 'p', { className: 'banco-callout__title' }, title ),
			s.rest.length > 0 && h( 'div', { className: 'banco-callout__text' }, s.rest ),
			s.actions && h( 'div', { className: 'banco-callout__actions' }, s.actions )
		)
	);
}

/** «Saved», for a few seconds, bottom left: the text, an `action` (`onAction`), the ×. */
export function Snackbar( { text, action, onAction, icon, dismissible = true, onDismiss, children } ) {
	return h(
		'div',
		{ className: 'banco-snackbar', role: 'status' },
		icon !== false && h( Icon, { name: icon || 'check-circle', className: 'banco-snackbar__icon' } ),
		h( 'span', { className: 'banco-snackbar__text' }, children || text ),
		action && h( Button, { variant: 'link', onClick: onAction }, action ),
		dismissible && h( Button, { size: 'compact', icon: 'x', label: t( 'close' ), onClick: onDismiss } )
	);
}

/**
 * Nothing here yet: an icon, what will appear, and the action that fills it (children).
 * `compact`: one quiet line, for a card or a short list («Nothing in this period.»).
 */
export function Empty( { icon, title, text, action, compact, children } ) {
	const kids = Children.toArray( children );
	return h(
		'div',
		{ className: cx( 'banco-empty', compact && 'is-compact' ) },
		icon && h( 'span', { className: 'banco-empty__icon' }, h( Icon, { name: icon } ) ),
		h( 'p', { className: 'banco-empty__title' }, title ),
		text && h( 'p', { className: 'banco-empty__text' }, text ),
		( kids.length > 0 || action ) && h( 'div', { className: 'banco-empty__actions' }, action, kids )
	);
}

/** A short wait: the spinner and what is loading. */
export function Loading( { label } ) {
	return h( 'div', { className: 'banco-loading', role: 'status' }, h( Spinner ), h( 'span', null, label || t( 'loading' ) ) );
}

/** The shape of what is coming. `variant`: text, stat, list, table; `count` lines or rows. */
export function Skeleton( { variant = 'text', count = 3, label } ) {
	const line = ( w, k, cls ) => h( 'span', { key: k, className: cx( 'banco-skeleton', cls ), style: w ? { width: w } : undefined } );
	let body;
	if ( variant === 'stat' ) {
		body = h( 'div', { className: 'banco-skeleton-stack' }, line( '45%', 1 ), line( null, 2, 'is-value' ), line( '70%', 3 ) );
	} else if ( variant === 'list' || variant === 'table' ) {
		const rows = [];
		for ( let i = 0; i < count; i++ ) {
			rows.push(
				h(
					'div',
					{ key: i, className: 'banco-skeleton-row' },
					line( null, 'a', 'is-circle' ),
					h( 'div', { className: 'banco-skeleton-stack', style: { flex: 1 } }, line( [ '42%', '55%', '35%', '48%' ][ i % 4 ], 1 ), line( [ '25%', '30%', '20%', '28%' ][ i % 4 ], 2 ) ),
					variant === 'table' && line( '72px', 'b' ),
					variant === 'table' && line( '56px', 'c' )
				)
			);
		}
		body = h( 'div', null, rows );
	} else {
		const lines = [ line( null, 't', 'is-title' ) ];
		for ( let j = 0; j < count; j++ ) {
			lines.push( line( j === count - 1 ? '60%' : '100%', j ) );
		}
		body = h( 'div', { className: 'banco-skeleton-stack' }, lines );
	}
	return h( 'div', { 'aria-busy': 'true', 'aria-label': label || t( 'loading' ) }, body );
}
