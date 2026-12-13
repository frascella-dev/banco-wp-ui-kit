/**
 * Pages without React (the Settings API, a plain <form>): the select, date and time inputs of a
 * .banco-php-field (or of any element with data-banco-fields) get Banco's fields, the same ones
 * the React views use. The page's input stays where it was, hidden, with its name: the form
 * sends what it always sent, and the page's own label, help and error still name and describe
 * the new control. Without the script the inputs work as they are, drawn by banco.css.
 *
 * dist/banco.js runs it when the page has loaded (it needs WordPress's wp-element); call
 * window.banco.enhance( element ) for fields added later. A React view can import it too.
 */
import { createElement as h, createRoot } from '@wordpress/element';

import { DateField, NumberField, SelectField, TimeField } from './fields';

const SCOPE = ':is(.banco-php-field, [data-banco-fields])';

/** The ids of a list in an attribute: "0 6", "2026-12-25 2026-12-26". */
const words = ( s ) => String( s || '' ).split( /[\s,]+/ ).filter( Boolean );

/** Says the value changed, as the browser would. */
function changed( input ) {
	input.dispatchEvent( new Event( 'input', { bubbles: true } ) );
	input.dispatchEvent( new Event( 'change', { bubbles: true } ) );
}

/**
 * Puts a React field after the page's input, hides the input and hands its id (and so its
 * <label for>) to the new control. The field draws again when the input changes.
 */
function take( input, render ) {
	const id = input.id;
	let labelId;
	if ( id ) {
		const label = document.querySelector( `label[for="${ window.CSS && CSS.escape ? CSS.escape( id ) : id }"]` );
		if ( label ) {
			label.id = label.id || `${ id }-label`;
			labelId = label.id;
		}
		input.id = `${ id }-native`;
	}
	input.dataset.banco = 'on';
	input.hidden = true;
	input.tabIndex = -1;
	input.setAttribute( 'aria-hidden', 'true' );
	const mount = document.createElement( 'span' );
	mount.className = 'banco-php-control';
	input.after( mount );
	const root = createRoot( mount );
	const draw = () =>
		root.render(
			render( {
				bare: true,
				id: id || undefined,
				labelledBy: labelId,
				describedBy: input.getAttribute( 'aria-describedby' ) || undefined,
				invalid: input.getAttribute( 'aria-invalid' ) === 'true',
				disabled: input.disabled,
				required: input.required,
			} )
		);
	input.addEventListener( 'change', draw );
	draw();
}

function select( el ) {
	take( el, ( shared ) =>
		h( SelectField, {
			...shared,
			multiple: el.multiple,
			options: [ ...el.options ].map( ( o ) => ( { value: o.value, label: o.text, disabled: o.disabled } ) ),
			value: el.multiple ? [ ...el.selectedOptions ].map( ( o ) => o.value ) : el.value,
			onChange: ( v ) => {
				if ( el.multiple ) {
					[ ...el.options ].forEach( ( o ) => ( o.selected = v.includes( o.value ) ) );
				} else {
					el.value = v;
				}
				changed( el );
			},
		} )
	);
}

function date( el ) {
	el.type = 'hidden';
	take( el, ( shared ) =>
		h( DateField, {
			...shared,
			value: el.value,
			min: el.getAttribute( 'min' ) || undefined,
			max: el.getAttribute( 'max' ) || undefined,
			disabledDays: words( el.dataset.disabledDays ).map( Number ),
			disabledDates: words( el.dataset.disabledDates ),
			readOnly: el.readOnly,
			onChange: ( v ) => {
				el.value = v;
				changed( el );
			},
		} )
	);
}

function time( el ) {
	// The step of a time input is in seconds.
	const seconds = Number( el.getAttribute( 'step' ) );
	el.type = 'hidden';
	take( el, ( shared ) =>
		h( TimeField, {
			...shared,
			value: el.value,
			min: el.getAttribute( 'min' ) || undefined,
			max: el.getAttribute( 'max' ) || undefined,
			step: seconds >= 60 ? seconds / 60 : undefined,
			disabledTimes: words( el.dataset.disabledTimes ),
			readOnly: el.readOnly,
			onChange: ( v ) => {
				el.value = v;
				changed( el );
			},
		} )
	);
}

function number( el ) {
	take( el, ( shared ) =>
		h( NumberField, {
			...shared,
			value: el.value,
			min: el.getAttribute( 'min' ) ?? undefined,
			max: el.getAttribute( 'max' ) ?? undefined,
			step: el.getAttribute( 'step' ) || undefined,
			placeholder: el.placeholder || undefined,
			readOnly: el.readOnly,
			onChange: ( v ) => {
				el.value = v;
				changed( el );
			},
		} )
	);
}

/** Gives the plain fields inside `root` (the page by default) Banco's select, date and time. */
export function enhance( root = document ) {
	const all = ( q ) => [ ...root.querySelectorAll( q ) ].filter( ( el ) => ! el.dataset.banco );
	all( `${ SCOPE } select` ).forEach( select );
	all( `${ SCOPE } input[type="date"]` ).forEach( date );
	all( `${ SCOPE } input[type="time"]` ).forEach( time );
	all( `${ SCOPE } input[type="number"]` ).forEach( number );
}
