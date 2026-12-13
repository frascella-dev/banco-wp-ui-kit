/**
 * The fields Banco draws itself, where the browser would draw its own: the select and its list,
 * the date and the time with their panels, numbers with their steps, colours and files.
 *
 * The select is the WAI-ARIA "select-only combobox": a button and a listbox; the date picker a
 * non-modal dialog with a month's days; the time picker a dialog with the times of the day. The
 * panels open in <body> (fixed, placed under the field), so no card, table or modal cuts them.
 * Without React (Settings API pages) dist/banco.js gives plain HTML fields the same panels.
 */
import { createElement as h, createPortal, useEffect, useLayoutEffect, useRef, useState } from '@wordpress/element';

import { cx, Icon, t, useId } from './core';
import { localeOf } from './strings';
import {
	addDays,
	addMonths,
	datePattern,
	dayRule,
	formatDate,
	formatTime,
	fromIso,
	monthWeeks,
	openingDay,
	parseDate,
	parseTime,
	place,
	sameDay,
	startOfDay,
	timeGroups,
	timeList,
	timeRule,
	toIso,
	typeahead,
	weekdayNames,
	weekStart,
} from './pickers';

/* The parts of every field --------------------------------------------------------------- */

/** The ids that describe a control: the error (or the help), and the page's own (`describedBy`). */
const describedBy = ( id, help, error, extra ) => [ error ? `${ id }-error` : help ? `${ id }-help` : '', extra || '' ].filter( Boolean ).join( ' ' ) || undefined;

/**
 * The label, the control, and under it the help or (in its place) the error. `bare`: the control
 * and its error only, for a page that prints its own label and help (dist/banco.js).
 */
function Shell( { id, label, optional, hideLabel, help, error, invalid, bare, className, labelFor, children } ) {
	if ( bare ) {
		return h(
			'span',
			{ className: cx( 'banco-field', 'is-bare', className, ( error || invalid ) && 'has-error' ) },
			children,
			error && h( 'span', { id: `${ id }-error`, className: 'banco-field__error' }, h( Icon, { name: 'alert' } ), error )
		);
	}
	return h(
		'div',
		{ className: cx( 'banco-field', className, ( error || invalid ) && 'has-error' ) },
		label &&
			h(
				'label',
				{ id: `${ id }-label`, htmlFor: labelFor || id, className: cx( 'banco-field__label', hideLabel && 'screen-reader-text' ) },
				label,
				optional && h( 'span', { className: 'banco-field__optional' }, t( 'optional' ) )
			),
		children,
		error
			? h( 'p', { id: `${ id }-error`, className: 'banco-field__error' }, h( Icon, { name: 'alert' } ), error )
			: help && h( 'p', { id: `${ id }-help`, className: 'banco-field__help' }, help )
	);
}

/** Keeps a fixed panel under its field while the page scrolls or the window changes size. */
function usePlacement( open, anchor, panel, options ) {
	useLayoutEffect( () => {
		if ( ! open ) {
			return undefined;
		}
		const again = () => place( anchor.current, panel.current, options );
		again();
		window.addEventListener( 'resize', again );
		window.addEventListener( 'scroll', again, true );
		return () => {
			window.removeEventListener( 'resize', again );
			window.removeEventListener( 'scroll', again, true );
		};
	} );
}

/** Closes a panel when a click or the focus goes outside the field and the panel. */
function useDismiss( open, close, ...inside ) {
	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}
		const isIn = ( node ) => inside.some( ( r ) => r.current && r.current.contains( node ) );
		const down = ( e ) => ! isIn( e.target ) && close( false );
		const out = () => setTimeout( () => ! isIn( document.activeElement ) && close( false ) );
		document.addEventListener( 'pointerdown', down );
		document.addEventListener( 'focusout', out );
		return () => {
			document.removeEventListener( 'pointerdown', down );
			document.removeEventListener( 'focusout', out );
		};
	}, [ open ] );
}

const portal = ( el ) => ( typeof document !== 'undefined' ? createPortal( el, document.body ) : null );

/** Props of @wordpress/components that Banco's own fields accept and do not need. */
const dropWpProps = ( { __nextHasNoMarginBottom, __next40pxDefaultSize, hideLabelFromVision, labelPosition, labelledBy, ...rest } ) => ( {
	...rest,
	hideLabel: rest.hideLabel || hideLabelFromVision,
} );

/* Select ------------------------------------------------------------------------------------ */

/**
 * A choice from a list, drawn by Banco: a button that says the choice and opens the list.
 * `options` [{ value, label, disabled, hint }]; `onChange( value )` with the value as a string, as
 * SelectControl gives it (an array of strings with `multiple`). `placeholder` when nothing is chosen;
 * `compact` (32px) for toolbars; `hideLabel` keeps the label for screen readers; `name` adds a
 * hidden <select> for a form that is submitted.
 *
 * Keys (WAI-ARIA APG, select-only combobox): ↓ ↑ Enter Space open; then ↓ ↑ Home End PageUp
 * PageDown move, Enter Space Tab choose, Esc closes; letters go to the choice that starts with them.
 * With `multiple` Enter and Space tick and untick, and the list stays open.
 */
export function SelectField( props ) {
	const {
		label,
		help,
		error,
		optional,
		compact,
		hideLabel,
		hideLabelFromVision,
		size,
		options = [],
		value,
		onChange,
		multiple,
		placeholder,
		disabled,
		required,
		name,
		className,
		id: givenId,
		demoState,
		bare,
		invalid,
		labelledBy,
		describedBy: extraDescribed,
	} = props;
	const ownId = useId( 'banco-select' );
	const id = givenId || ownId;
	const [ open, setOpen ] = useState( demoState === 'open' );
	const [ active, setActive ] = useState( -1 );
	const button = useRef();
	const list = useRef();
	const find = useRef( null );
	if ( ! find.current ) {
		find.current = typeahead();
	}

	const opts = options.map( ( o ) => ( { ...o, value: String( o.value ) } ) );
	const chosen = new Set( multiple ? ( Array.isArray( value ) ? value : [] ).map( String ) : [] );
	const index = multiple ? opts.findIndex( ( o ) => chosen.has( o.value ) ) : opts.findIndex( ( o ) => o.value === String( value ?? '' ) );
	// As a <select> does, the first choice shows when the value is none of them (unless there is a placeholder).
	const shown = multiple ? opts.filter( ( o ) => chosen.has( o.value ) ) : [ opts[ index ] || ( placeholder ? null : opts[ 0 ] ) ].filter( Boolean );
	const usable = ( i ) => i >= 0 && i < opts.length && ! opts[ i ].disabled;
	const step = ( from, by ) => {
		let i = from;
		do {
			i += by;
		} while ( i >= 0 && i < opts.length && ! usable( i ) );
		return usable( i ) ? i : from;
	};
	const jump = ( from, by ) => {
		const target = Math.max( 0, Math.min( opts.length - 1, from + by ) );
		return usable( target ) ? target : step( target, by > 0 ? -1 : 1 );
	};
	const isCompact = compact || size === 'compact' || size === 'small';

	const openAt = ( i ) => {
		if ( disabled ) {
			return;
		}
		setOpen( true );
		setActive( usable( i ) ? i : step( -1, 1 ) );
	};
	const close = () => {
		setOpen( false );
		setActive( -1 );
	};
	const choose = ( i ) => {
		if ( ! usable( i ) ) {
			return;
		}
		if ( multiple ) {
			const next = new Set( chosen );
			if ( next.has( opts[ i ].value ) ) {
				next.delete( opts[ i ].value );
			} else {
				next.add( opts[ i ].value );
			}
			if ( onChange ) {
				onChange( opts.filter( ( o ) => next.has( o.value ) ).map( ( o ) => o.value ) );
			}
			return;
		}
		if ( i !== index && onChange ) {
			onChange( opts[ i ].value );
		}
		close();
	};

	const onKeyDown = ( e ) => {
		const { key } = e;
		const printable = key.length === 1 && key !== ' ' && ! e.ctrlKey && ! e.metaKey && ! e.altKey;
		if ( ! open ) {
			if ( [ 'ArrowDown', 'ArrowUp', 'Enter', ' ' ].includes( key ) ) {
				openAt( index );
			} else if ( key === 'Home' ) {
				openAt( step( -1, 1 ) );
			} else if ( key === 'End' ) {
				openAt( step( opts.length, -1 ) );
			} else if ( printable ) {
				const found = find.current( key, opts.map( ( o ) => o.label ), index, usable );
				openAt( found >= 0 ? found : index );
			} else {
				return;
			}
			e.preventDefault();
			return;
		}
		if ( key === 'ArrowDown' ) {
			setActive( step( active, 1 ) );
		} else if ( key === 'ArrowUp' && e.altKey ) {
			if ( multiple ) {
				close();
			} else {
				choose( active );
			}
		} else if ( key === 'ArrowUp' ) {
			setActive( step( active, -1 ) );
		} else if ( key === 'Home' ) {
			setActive( step( -1, 1 ) );
		} else if ( key === 'End' ) {
			setActive( step( opts.length, -1 ) );
		} else if ( key === 'PageDown' ) {
			setActive( jump( active, 10 ) );
		} else if ( key === 'PageUp' ) {
			setActive( jump( active, -10 ) );
		} else if ( key === 'Enter' || key === ' ' ) {
			choose( active );
		} else if ( key === 'Escape' ) {
			// The list closes, not the modal around it.
			e.stopPropagation();
			close();
		} else if ( key === 'Tab' ) {
			if ( multiple ) {
				close();
			} else {
				choose( active );
			}
			return;
		} else if ( printable ) {
			const found = find.current( key, opts.map( ( o ) => o.label ), active, usable );
			if ( found >= 0 ) {
				setActive( found );
			}
		} else {
			return;
		}
		e.preventDefault();
	};

	usePlacement( open, button, list, { cap: 320 } );
	useEffect( () => {
		const el = open && active >= 0 && list.current && list.current.querySelector( `#${ id }-opt-${ active }` );
		if ( el && el.scrollIntoView ) {
			el.scrollIntoView( { block: 'nearest' } );
		}
	}, [ open, active ] );

	const text = shown.map( ( o ) => o.label ).join( ', ' );
	const described = describedBy( id, help, error, extraDescribed );
	const labelIds = labelledBy || ( label ? `${ id }-label` : undefined );

	return h(
		Shell,
		{ id, label, optional, hideLabel: hideLabel || hideLabelFromVision, help, error, invalid, bare, className: cx( 'banco-select', isCompact && 'is-compact', disabled && 'is-disabled', className ) },
		h(
			'button',
			{
				ref: button,
				id,
				type: 'button',
				className: cx( 'banco-select__button', demoState && demoState !== 'open' && `is-demo-${ demoState }` ),
				role: 'combobox',
				'aria-haspopup': 'listbox',
				'aria-expanded': open,
				'aria-controls': `${ id }-list`,
				'aria-labelledby': labelIds,
				'aria-activedescendant': open && active >= 0 ? `${ id }-opt-${ active }` : undefined,
				'aria-describedby': described,
				'aria-invalid': error || invalid ? true : undefined,
				'aria-required': required || undefined,
				disabled,
				title: multiple && text ? text : undefined,
				onClick: () => ( open ? close() : openAt( index ) ),
				onKeyDown,
				// Firefox clicks on the release of Space: the list must not close again.
				onKeyUp: ( e ) => e.key === ' ' && e.preventDefault(),
				onBlur: () => demoState !== 'open' && close(),
			},
			h( 'span', { className: 'banco-select__value' }, text || h( 'span', { className: 'banco-select__placeholder' }, placeholder || t( 'choose' ) ) ),
			multiple && shown.length > 1 && h( 'span', { className: 'banco-select__count', 'aria-hidden': 'true' }, shown.length ),
			h( Icon, { name: 'chevron-down', size: isCompact ? 16 : 18, className: 'banco-select__chevron' } )
		),
		name &&
			h(
				'select',
				{ name, multiple, value: multiple ? [ ...chosen ] : opts[ index ] ? opts[ index ].value : '', hidden: true, 'aria-hidden': 'true', tabIndex: -1, onChange: () => {} },
				opts.map( ( o, i ) => h( 'option', { key: i, value: o.value }, o.label ) )
			),
		open &&
			portal(
				h(
					'ul',
					{
						ref: list,
						id: `${ id }-list`,
						role: 'listbox',
						tabIndex: -1,
						className: cx( 'banco-listbox', isCompact && 'is-compact' ),
						'aria-labelledby': labelIds,
						'aria-multiselectable': multiple || undefined,
						// The focus stays on the button.
						onMouseDown: ( e ) => e.preventDefault(),
					},
					opts.map( ( o, i ) =>
						h(
							'li',
							{
								key: i,
								id: `${ id }-opt-${ i }`,
								role: 'option',
								'aria-selected': multiple ? chosen.has( o.value ) : i === index,
								'aria-disabled': o.disabled || undefined,
								className: cx( 'banco-listbox__option', i === active && 'is-active' ),
								onMouseMove: () => usable( i ) && i !== active && setActive( i ),
								onClick: () => choose( i ),
							},
							h( 'span', { className: 'banco-listbox__label' }, o.label, o.hint && h( 'span', { className: 'banco-listbox__hint' }, o.hint ) ),
							h( Icon, { name: 'check', size: 18, className: 'banco-listbox__check' } )
						)
					)
				)
			)
	);
}

/* The box of a typed field with a button (date, time, number, colour) ------------------------ */

function InputBox( { className, disabled, readOnly, children } ) {
	return h( 'div', { className: cx( 'banco-input', className, disabled && 'is-disabled', readOnly && 'is-readonly' ) }, children );
}

/* Date ----------------------------------------------------------------------------------- */

/**
 * A day, typed in the page's language (13/12/2026 in Italian) or chosen on a calendar.
 * `value` and `onChange( value )` in YYYY-MM-DD ('' when emptied), as a date input gives it.
 * `min`, `max` ('today' or YYYY-MM-DD), `disabledDays` (weekdays, 0 Sunday … 6 Saturday),
 * `disabledDates` (YYYY-MM-DD) and `isDayDisabled( iso )` say which days can be chosen.
 *
 * The calendar (WAI-ARIA date picker dialog): ← → a day, ↑ ↓ a week, Home End the week's ends,
 * PageUp PageDown a month (with Shift a year), Enter Space choose, Esc closes. Alt+↓ opens it
 * from the field. What is typed is checked when the field is left.
 */
export function DateField( props ) {
	const { label, help, error, optional, hideLabel, value, onChange, min, max, disabledDays, disabledDates, isDayDisabled, disabled, readOnly, required, name, placeholder, compact, className, id: givenId, demoState, onBlur, bare, invalid, describedBy: extraDescribed, ...rest } = dropWpProps( props );
	const ownId = useId( 'banco-date' );
	const id = givenId || ownId;
	const lang = localeOf();
	const allowed = dayRule( { min, max, disabledDays, disabledDates, isDayDisabled } );
	const current = fromIso( value );
	const [ text, setText ] = useState( formatDate( current, lang ) );
	const [ problem, setProblem ] = useState( '' );
	const [ open, setOpen ] = useState( false );
	const [ focus, setFocus ] = useState( null );
	const grab = useRef( false );
	const box = useRef();
	const panel = useRef();
	const toggle = useRef();

	useEffect( () => {
		setText( formatDate( fromIso( value ), lang ) );
		setProblem( '' );
	}, [ value ] );

	const emit = ( iso ) => onChange && iso !== ( value || '' ) && onChange( iso );
	const commit = () => {
		const s = text.trim();
		if ( ! s ) {
			setProblem( '' );
			return emit( '' );
		}
		const d = parseDate( s, lang );
		if ( ! d ) {
			return setProblem( t( 'dateFormat', datePattern( lang ) ) );
		}
		if ( ! allowed( d ) ) {
			return setProblem( t( 'dateOut' ) );
		}
		setProblem( '' );
		setText( formatDate( d, lang ) );
		return emit( toIso( d ) );
	};
	const moveTo = ( d, takeFocus = true ) => {
		const lo = min && fromIso( min === 'today' ? toIso( new Date() ) : min );
		const hi = max && fromIso( max === 'today' ? toIso( new Date() ) : max );
		let day = d;
		if ( lo && day < lo ) {
			day = lo;
		}
		if ( hi && day > hi ) {
			day = hi;
		}
		grab.current = takeFocus;
		setFocus( day );
	};
	const openPanel = () => {
		if ( disabled || readOnly ) {
			return;
		}
		moveTo( openingDay( parseDate( text, lang ) || current, allowed, min, max ) );
		setOpen( true );
	};
	const close = ( back ) => {
		setOpen( false );
		if ( back && toggle.current ) {
			toggle.current.focus();
		}
	};
	const choose = ( d ) => {
		if ( ! allowed( d ) ) {
			return;
		}
		setText( formatDate( d, lang ) );
		setProblem( '' );
		emit( toIso( d ) );
		close( true );
	};
	const dayKey = ( e, d ) => {
		const col = ( d.getDay() - weekStart( lang ) + 7 ) % 7;
		const moves = {
			ArrowLeft: () => addDays( d, -1 ),
			ArrowRight: () => addDays( d, 1 ),
			ArrowUp: () => addDays( d, -7 ),
			ArrowDown: () => addDays( d, 7 ),
			Home: () => addDays( d, -col ),
			End: () => addDays( d, 6 - col ),
			PageUp: () => addMonths( d, e.shiftKey ? -12 : -1 ),
			PageDown: () => addMonths( d, e.shiftKey ? 12 : 1 ),
		};
		if ( moves[ e.key ] ) {
			e.preventDefault();
			moveTo( moves[ e.key ]() );
		} else if ( e.key === 'Enter' || e.key === ' ' ) {
			e.preventDefault();
			choose( d );
		}
	};

	usePlacement( open, box, panel, { matchWidth: false } );
	useDismiss( open, close, box, panel );
	useEffect( () => {
		if ( open && grab.current && focus && panel.current ) {
			grab.current = false;
			const b = panel.current.querySelector( `[data-day="${ toIso( focus ) }"]` );
			if ( b ) {
				b.focus( { preventScroll: true } );
			}
		}
	} );

	const shownProblem = error || problem;
	const start = weekStart( lang );
	const month = focus || startOfDay( new Date() );
	const monthName = new Intl.DateTimeFormat( lang, { month: 'long', year: 'numeric' } ).format( month );
	const dayName = new Intl.DateTimeFormat( lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } );
	const today = startOfDay( new Date() );
	const lo = min && fromIso( min === 'today' ? toIso( today ) : min );
	const hi = max && fromIso( max === 'today' ? toIso( today ) : max );
	const firstShown = new Date( month.getFullYear(), month.getMonth(), 1 );
	const lastShown = new Date( month.getFullYear(), month.getMonth() + 1, 0 );

	return h(
		Shell,
		{ id, label, optional, hideLabel, help, error: shownProblem, invalid, bare, className: cx( 'banco-date', compact && 'is-compact', className ) },
		h(
			InputBox,
			{ disabled, readOnly },
			h( 'div', { ref: box, className: 'banco-input__inner' },
				h( 'input', {
					...rest,
					id,
					type: 'text',
					inputMode: 'numeric',
					autoComplete: 'off',
					className: cx( 'banco-input__control', demoState && `is-demo-${ demoState }` ),
					value: text,
					placeholder: placeholder || datePattern( lang ),
					disabled,
					readOnly,
					required,
					'aria-describedby': describedBy( id, help, shownProblem, extraDescribed ),
					'aria-invalid': shownProblem || invalid ? true : undefined,
					onChange: ( e ) => setText( e.target.value ),
					onBlur: ( e ) => {
						commit();
						if ( onBlur ) {
							onBlur( e );
						}
					},
					onKeyDown: ( e ) => {
						if ( e.key === 'ArrowDown' && e.altKey ) {
							e.preventDefault();
							openPanel();
						} else if ( e.key === 'Enter' ) {
							commit();
						}
					},
				} ),
				h(
					'button',
					{
						ref: toggle,
						type: 'button',
						className: 'banco-input__button',
						'aria-label': t( 'chooseDate' ),
						'aria-haspopup': 'dialog',
						'aria-expanded': open,
						'aria-controls': open ? `${ id }-calendar` : undefined,
						disabled: disabled || readOnly,
						onClick: () => ( open ? close( true ) : openPanel() ),
					},
					h( Icon, { name: 'calendar', size: 18 } )
				)
			)
		),
		name && h( 'input', { type: 'hidden', name, value: value || '' } ),
		open &&
			portal(
				h(
					'div',
					{
						ref: panel,
						id: `${ id }-calendar`,
						role: 'dialog',
						'aria-modal': 'false',
						'aria-label': t( 'chooseDate' ),
						className: 'banco-picker banco-calendar',
						onKeyDown: ( e ) => {
							if ( e.key === 'Escape' ) {
								e.preventDefault();
								e.stopPropagation();
								close( true );
							}
						},
					},
					h(
						'div',
						{ className: 'banco-calendar__head' },
						h(
							'button',
							{ type: 'button', className: 'banco-picker__arrow', 'aria-label': t( 'prevMonth' ), disabled: !! lo && firstShown <= lo, onClick: () => moveTo( addMonths( month, -1 ), false ) },
							h( Icon, { name: 'chevron-left', size: 18 } )
						),
						h( 'p', { id: `${ id }-month`, className: 'banco-calendar__month', 'aria-live': 'polite' }, monthName ),
						h(
							'button',
							{ type: 'button', className: 'banco-picker__arrow', 'aria-label': t( 'nextMonth' ), disabled: !! hi && lastShown >= hi, onClick: () => moveTo( addMonths( month, 1 ), false ) },
							h( Icon, { name: 'chevron-right', size: 18 } )
						)
					),
					h(
						'table',
						{ className: 'banco-calendar__grid', 'aria-labelledby': `${ id }-month` },
						h( 'thead', null, h( 'tr', null, weekdayNames( start, lang ).map( ( [ short, long ], i ) => h( 'th', { key: i, scope: 'col' }, h( 'abbr', { title: long }, short ) ) ) ) ),
						h(
							'tbody',
							null,
							monthWeeks( month.getFullYear(), month.getMonth(), start ).map( ( week, i ) =>
								h(
									'tr',
									{ key: i },
									week.map( ( d, j ) =>
										h(
											'td',
											{ key: j },
											d &&
												h(
													'button',
													{
														type: 'button',
														className: 'banco-calendar__day',
														'data-day': toIso( d ),
														tabIndex: sameDay( d, focus ) ? 0 : -1,
														'aria-label': dayName.format( d ),
														'aria-pressed': sameDay( d, current ),
														'aria-current': sameDay( d, today ) ? 'date' : undefined,
														'aria-disabled': allowed( d ) ? undefined : true,
														onClick: () => choose( d ),
														onKeyDown: ( e ) => dayKey( e, d ),
													},
													d.getDate()
												)
										)
									)
								)
							)
						)
					)
				)
			)
	);
}

/* Time ----------------------------------------------------------------------------------- */

/**
 * A time of day, typed (10:30, 10.30, 1030, 10) or chosen from the times between `min` and `max`
 * every `step` minutes (default 30), in groups: morning, afternoon, evening. `value` and
 * `onChange( value )` in HH:MM ('' when emptied). `disabledTimes` (HH:MM) and
 * `isTimeDisabled( hhmm )` say which cannot be chosen; a typed time between two steps is kept.
 *
 * In the panel: ← → ↑ ↓ move (↑ ↓ by a row of four), Home End, Enter Space choose, Esc closes.
 */
export function TimeField( props ) {
	const { label, help, error, optional, hideLabel, value, onChange, min, max, step, disabledTimes, isTimeDisabled, disabled, readOnly, required, name, placeholder, compact, className, id: givenId, demoState, onBlur, bare, invalid, describedBy: extraDescribed, ...rest } = dropWpProps( props );
	const ownId = useId( 'banco-time' );
	const id = givenId || ownId;
	const allowed = timeRule( { min, max, disabledTimes, isTimeDisabled } );
	const list = timeList( { min, max, step } );
	const current = parseTime( value );
	const [ text, setText ] = useState( formatTime( current ) );
	const [ problem, setProblem ] = useState( '' );
	const [ open, setOpen ] = useState( false );
	const [ focus, setFocus ] = useState( -1 );
	const grab = useRef( false );
	const box = useRef();
	const panel = useRef();
	const toggle = useRef();

	useEffect( () => {
		setText( formatTime( parseTime( value ) ) );
		setProblem( '' );
	}, [ value ] );

	const emit = ( hhmm ) => onChange && hhmm !== ( value || '' ) && onChange( hhmm );
	const commit = () => {
		const s = text.trim();
		if ( ! s ) {
			setProblem( '' );
			return emit( '' );
		}
		const m = parseTime( s );
		if ( m === null ) {
			return setProblem( t( 'timeFormat' ) );
		}
		if ( ! allowed( m ) ) {
			return setProblem( t( 'timeOut' ) );
		}
		setProblem( '' );
		setText( formatTime( m ) );
		return emit( formatTime( m ) );
	};
	const focusAt = ( i ) => {
		grab.current = true;
		setFocus( Math.max( 0, Math.min( list.length - 1, i ) ) );
	};
	const openPanel = () => {
		if ( disabled || readOnly || ! list.length ) {
			return;
		}
		const typed = parseTime( text );
		let i = list.indexOf( typed );
		if ( i < 0 && typed !== null ) {
			i = list.findIndex( ( m ) => m >= typed );
		}
		if ( i < 0 ) {
			i = list.findIndex( allowed );
		}
		focusAt( Math.max( 0, i ) );
		setOpen( true );
	};
	const close = ( back ) => {
		setOpen( false );
		if ( back && toggle.current ) {
			toggle.current.focus();
		}
	};
	const choose = ( m ) => {
		if ( ! allowed( m ) ) {
			return;
		}
		setText( formatTime( m ) );
		setProblem( '' );
		emit( formatTime( m ) );
		close( true );
	};

	usePlacement( open, box, panel, { matchWidth: false, cap: 380 } );
	useDismiss( open, close, box, panel );
	useEffect( () => {
		if ( open && grab.current && focus >= 0 && panel.current ) {
			grab.current = false;
			const b = panel.current.querySelector( `[data-time="${ list[ focus ] }"]` );
			if ( b ) {
				b.focus( { preventScroll: false } );
			}
		}
	} );

	const shownProblem = error || problem;
	const COLUMNS = 4;

	return h(
		Shell,
		{ id, label, optional, hideLabel, help, error: shownProblem, invalid, bare, className: cx( 'banco-time', compact && 'is-compact', className ) },
		h(
			InputBox,
			{ disabled, readOnly },
			h( 'div', { ref: box, className: 'banco-input__inner' },
				h( 'input', {
					...rest,
					id,
					type: 'text',
					inputMode: 'numeric',
					autoComplete: 'off',
					className: cx( 'banco-input__control', demoState && `is-demo-${ demoState }` ),
					value: text,
					placeholder: placeholder || 'hh:mm',
					disabled,
					readOnly,
					required,
					'aria-describedby': describedBy( id, help, shownProblem, extraDescribed ),
					'aria-invalid': shownProblem || invalid ? true : undefined,
					onChange: ( e ) => setText( e.target.value ),
					onBlur: ( e ) => {
						commit();
						if ( onBlur ) {
							onBlur( e );
						}
					},
					onKeyDown: ( e ) => {
						if ( e.key === 'ArrowDown' && e.altKey ) {
							e.preventDefault();
							openPanel();
						} else if ( e.key === 'Enter' ) {
							commit();
						}
					},
				} ),
				h(
					'button',
					{
						ref: toggle,
						type: 'button',
						className: 'banco-input__button',
						'aria-label': t( 'chooseTime' ),
						'aria-haspopup': 'dialog',
						'aria-expanded': open,
						'aria-controls': open ? `${ id }-times` : undefined,
						disabled: disabled || readOnly,
						onClick: () => ( open ? close( true ) : openPanel() ),
					},
					h( Icon, { name: 'clock', size: 18 } )
				)
			)
		),
		name && h( 'input', { type: 'hidden', name, value: value || '' } ),
		open &&
			portal(
				h(
					'div',
					{
						ref: panel,
						id: `${ id }-times`,
						role: 'dialog',
						'aria-modal': 'false',
						'aria-label': t( 'chooseTime' ),
						className: 'banco-picker banco-times',
						onKeyDown: ( e ) => {
							if ( e.key === 'Escape' ) {
								e.preventDefault();
								e.stopPropagation();
								close( true );
								return;
							}
							const i = list.indexOf( Number( e.target.dataset && e.target.dataset.time ) );
							if ( i < 0 ) {
								return;
							}
							const moves = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - COLUMNS, ArrowDown: i + COLUMNS, Home: 0, End: list.length - 1 };
							if ( e.key in moves ) {
								e.preventDefault();
								focusAt( moves[ e.key ] );
							} else if ( e.key === 'Enter' || e.key === ' ' ) {
								e.preventDefault();
								choose( list[ i ] );
							}
						},
					},
					timeGroups( list ).map( ( [ group, times ], g ) => [
						h( 'p', { key: `g${ g }`, id: `${ id }-group-${ g }`, className: 'banco-times__group' }, group ),
						h(
							'div',
							{ key: `t${ g }`, role: 'group', 'aria-labelledby': `${ id }-group-${ g }`, className: 'banco-times__grid' },
							times.map( ( m ) =>
								h(
									'button',
									{
										key: m,
										type: 'button',
										className: 'banco-times__time',
										'data-time': m,
										tabIndex: list[ focus ] === m ? 0 : -1,
										'aria-pressed': m === current,
										'aria-disabled': allowed( m ) ? undefined : true,
										onClick: () => choose( m ),
									},
									formatTime( m )
								)
							)
						),
					] )
				)
			)
	);
}

/* Date and time ------------------------------------------------------------------------------ */

/**
 * A moment: a DateField and a TimeField under one label. `value` and `onChange( value )` in
 * YYYY-MM-DDTHH:MM, as a datetime-local input gives it: '' until both are there. `min` and
 * `max` in the same form (the time's limit applies on that day only); `step` for the times.
 */
export function DateTimeField( props ) {
	const { label, help, error, optional, value, onChange, min, max, step, disabled, name, className, id: givenId } = dropWpProps( props );
	const ownId = useId( 'banco-datetime' );
	const id = givenId || ownId;
	const split = ( v ) => [ ( v || '' ).slice( 0, 10 ), ( v || '' ).slice( 11, 16 ) ];
	const [ parts, setParts ] = useState( split( value ) );
	useEffect( () => {
		if ( value ) {
			setParts( split( value ) );
		}
	}, [ value ] );
	const [ day, time ] = parts;
	const set = ( next ) => {
		setParts( next );
		const v = next[ 0 ] && next[ 1 ] ? `${ next[ 0 ] }T${ next[ 1 ] }` : '';
		if ( onChange && v !== ( value || '' ) ) {
			onChange( v );
		}
	};
	const [ minDay, minTime ] = split( min );
	const [ maxDay, maxTime ] = split( max );
	return h(
		'fieldset',
		{ className: cx( 'banco-field', 'banco-datetime', error && 'has-error', className ), 'aria-describedby': describedBy( id, help, error ) },
		h( 'legend', { className: 'banco-field__label' }, label, optional && h( 'span', { className: 'banco-field__optional' }, t( 'optional' ) ) ),
		h(
			'div',
			{ className: 'banco-datetime__row' },
			h( DateField, { label: t( 'day' ), value: day, min: minDay || undefined, max: maxDay || undefined, disabled, onChange: ( d ) => set( [ d, time ] ) } ),
			h( TimeField, {
				label: t( 'time' ),
				value: time,
				step,
				min: day && day === minDay ? minTime : undefined,
				max: day && day === maxDay ? maxTime : undefined,
				disabled,
				onChange: ( tm ) => set( [ day, tm ] ),
			} )
		),
		name && h( 'input', { type: 'hidden', name, value: value || '' } ),
		error
			? h( 'p', { id: `${ id }-error`, className: 'banco-field__error' }, h( Icon, { name: 'alert' } ), error )
			: help && h( 'p', { id: `${ id }-help`, className: 'banco-field__help' }, help )
	);
}

/* Number ----------------------------------------------------------------------------------- */

/**
 * A number, typed or stepped with − and + (the arrow keys step it too). `value` and
 * `onChange( value )` as strings, as TextControl gives them; `min`, `max`, `step`; `prefix` and
 * `suffix` for a unit (€, giorni).
 */
export function NumberField( props ) {
	const { label, help, error, optional, hideLabel, value, onChange, min, max, step = 1, prefix, suffix, disabled, readOnly, compact, className, id: givenId, demoState, type, invalid, bare, describedBy: extraDescribed, ...rest } = dropWpProps( props );
	const ownId = useId( 'banco-number' );
	const id = givenId || ownId;
	const n = value === '' || value === null || value === undefined ? NaN : Number( String( value ).replace( ',', '.' ) );
	const lo = min === undefined || min === '' ? -Infinity : Number( min );
	const hi = max === undefined || max === '' ? Infinity : Number( max );
	const every = Number( step ) > 0 ? Number( step ) : 1;
	const decimals = ( String( every ).split( '.' )[ 1 ] || '' ).length;
	const bump = ( dir ) => {
		let next = Number.isFinite( n ) ? n + dir * every : Number.isFinite( lo ) ? lo : 0;
		next = Math.min( hi, Math.max( lo, next ) );
		if ( onChange ) {
			onChange( next.toFixed( decimals ) );
		}
	};
	return h(
		Shell,
		{ id, label, optional, hideLabel, help, error, invalid, bare, className: cx( 'banco-number', compact && 'is-compact', className ) },
		h(
			InputBox,
			{ disabled, readOnly },
			prefix && h( 'span', { className: 'banco-input__affix' }, prefix ),
			h( 'input', {
				...rest,
				id,
				type: 'number',
				className: cx( 'banco-input__control', demoState && `is-demo-${ demoState }` ),
				value: value ?? '',
				min,
				max,
				step,
				disabled,
				readOnly,
				'aria-describedby': describedBy( id, help, error, extraDescribed ),
				'aria-invalid': error || invalid ? true : undefined,
				onChange: ( e ) => onChange && onChange( e.target.value ),
			} ),
			suffix && h( 'span', { className: 'banco-input__affix is-suffix' }, suffix ),
			! readOnly &&
				h(
					'span',
					{ className: 'banco-number__steps' },
					h(
						'button',
						{ type: 'button', tabIndex: -1, className: 'banco-input__button', 'aria-label': t( 'decrease' ), disabled: disabled || ( Number.isFinite( n ) && n <= lo ), onClick: () => bump( -1 ) },
						h( Icon, { name: 'minus', size: 16 } )
					),
					h(
						'button',
						{ type: 'button', tabIndex: -1, className: 'banco-input__button', 'aria-label': t( 'increase' ), disabled: disabled || ( Number.isFinite( n ) && n >= hi ), onClick: () => bump( 1 ) },
						h( Icon, { name: 'plus', size: 16 } )
					)
				)
		)
	);
}

/* Colour ------------------------------------------------------------------------------------ */

/** A colour: its swatch (the system's colour picker) and its code (#15803d), typed. `onChange( '#rrggbb' )`. */
export function ColorField( props ) {
	const { label, help, error, optional, hideLabel, value, onChange, disabled, name, className, id: givenId } = dropWpProps( props );
	const ownId = useId( 'banco-color' );
	const id = givenId || ownId;
	const valid = ( v ) => /^#[0-9a-f]{6}$/i.test( v || '' );
	const [ text, setText ] = useState( value || '' );
	useEffect( () => setText( value || '' ), [ value ] );
	const emit = ( v ) => onChange && v.toLowerCase() !== ( value || '' ).toLowerCase() && onChange( v.toLowerCase() );
	return h(
		Shell,
		{ id, label, optional, hideLabel, help, error, className: cx( 'banco-color', className ) },
		h(
			InputBox,
			{ disabled },
			h( 'input', {
				type: 'color',
				className: 'banco-color__swatch',
				value: valid( value ) ? value : '#000000',
				disabled,
				'aria-label': typeof label === 'string' ? `${ label }: ${ t( 'pickColour' ) }` : t( 'pickColour' ),
				onChange: ( e ) => emit( e.target.value ),
			} ),
			h( 'input', {
				id,
				type: 'text',
				className: 'banco-input__control is-mono',
				value: text,
				maxLength: 7,
				spellCheck: false,
				autoComplete: 'off',
				disabled,
				name,
				'aria-describedby': describedBy( id, help, error ),
				'aria-invalid': error ? true : undefined,
				onChange: ( e ) => {
					const v = e.target.value.trim();
					setText( v );
					if ( valid( v.startsWith( '#' ) ? v : `#${ v }` ) ) {
						emit( v.startsWith( '#' ) ? v : `#${ v }` );
					}
				},
				onBlur: () => setText( value || '' ),
			} )
		)
	);
}

/* File ---------------------------------------------------------------------------------------- */

/** One file or more (`multiple`), of the kinds in `accept`. `onChange( FileList )`. */
export function FileField( props ) {
	const { label, help, error, optional, hideLabel, onChange, className, id: givenId, ...rest } = dropWpProps( props );
	const ownId = useId( 'banco-file' );
	const id = givenId || ownId;
	return h(
		Shell,
		{ id, label, optional, hideLabel, help, error, className: cx( 'banco-file', className ) },
		h( 'input', {
			...rest,
			id,
			type: 'file',
			className: 'banco-file__input',
			'aria-describedby': describedBy( id, help, error ),
			'aria-invalid': error ? true : undefined,
			onChange: ( e ) => onChange && onChange( e.target.files ),
		} )
	);
}
