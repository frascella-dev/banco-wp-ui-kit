/**
 * The controls: WordPress's own (@wordpress/components) with Banco's props, so every plugin
 * writes them the same way. Banco's stylesheet draws them; nothing here draws a copy.
 */
import { createElement as h, Children, useEffect, useRef, useState } from '@wordpress/element';
import {
	Button as WPButton,
	CheckboxControl,
	DropdownMenu,
	MenuGroup,
	MenuItem,
	Modal as WPModal,
	RadioControl,
	SearchControl,
	SelectControl,
	Spinner as WPSpinner,
	TextControl,
	TextareaControl,
	ToggleControl,
	__experimentalInputControl as InputControl,
	__experimentalInputControlPrefixWrapper as InputControlPrefixWrapper,
	__experimentalInputControlSuffixWrapper as InputControlSuffixWrapper,
} from '@wordpress/components';

import { common, cx, Icon, iconOf, slots, t, useId } from './core';

export const Spinner = WPSpinner;

/**
 * WordPress's Button. `icon` and `iconRight` take a Banco icon name (or an element); without
 * children it is an icon button and `label` names it. `size`: default (40), compact (32), small (28).
 */
export function Button( { variant, size, icon, iconRight, isBusy, label, children, className, demoState, ...rest } ) {
	const hasText = Children.count( children ) > 0;
	const shown = icon || iconRight;
	return h(
		WPButton,
		{
			...rest,
			variant,
			size: size && size !== 'default' ? size : undefined,
			icon: shown ? iconOf( shown ) : undefined,
			iconPosition: iconRight && ! icon ? 'right' : undefined,
			isBusy,
			label,
			showTooltip: ! hasText && !! label ? undefined : false,
			className: cx( className, demoState && `is-demo-${ demoState }` ),
		},
		// WordPress decides "has-text" from the first child: never a `false` in front of the text.
		...( isBusy ? [ h( WPSpinner, { key: 'busy' } ), children ] : [ children ] )
	);
}

/** The checkbox of a table row (or of the whole table), named for screen readers. */
export function RowCheckbox( { label, checked, indeterminate, onChange, disabled } ) {
	return h( CheckboxControl, {
		__nextHasNoMarginBottom: true,
		'aria-label': label,
		checked: !! checked,
		indeterminate: !! indeterminate,
		disabled,
		onChange: onChange || ( () => {} ),
	} );
}

/* Fields ------------------------------------------------------------------------------ */

/** Fields one under the other, 20px apart; `grid`: two columns (or `3`), one under 782px. */
export function Fields( { grid, children } ) {
	return h(
		'div',
		{ className: cx( 'banco-fields', grid === 3 || grid === '3' ? 'banco-fields--grid3' : grid && 'banco-fields--grid' ) },
		children
	);
}

/** Checkboxes that belong together: a legend, a hint, the boxes. */
export function Checklist( { legend, hint, children } ) {
	return h( 'fieldset', { className: 'banco-checklist' }, h( 'legend', null, legend ), hint && h( 'p', { className: 'banco-hint' }, hint ), children );
}

const labelOf = ( label, optional ) =>
	optional ? [ label, h( 'span', { key: 'o', className: 'banco-field__optional' }, t( 'optional' ) ) ] : label;

/** A field and, when there is one, its error under it: what to do, in red, with the icon. */
function withError( id, error, control ) {
	return h(
		'div',
		{ className: 'banco-field' },
		control,
		error && h( 'p', { id: `${ id }-error`, className: 'banco-field__error' }, h( Icon, { name: 'alert' } ), error )
	);
}

const errorProps = ( id, error ) => ( error ? { 'aria-invalid': true, 'aria-describedby': `${ id }-error` } : {} );

/**
 * TextControl; with `prefix` or `suffix` (https://, giorni) InputControl.
 * `onChange` gets the value. `mono` for URLs and code; `optional` adds «(optional)» to the label.
 */
export function TextField( { label, help, error, optional, mono, prefix, suffix, className, onChange, demoState, ...rest } ) {
	const id = useId( 'banco-text' );
	const classes = cx( className, mono && 'is-mono', error && 'has-error', demoState && `is-demo-${ demoState }` );
	const shared = { ...rest, ...errorProps( id, error ), label: labelOf( label, optional ), help: error ? undefined : help, onChange: onChange || ( () => {} ) };
	const control =
		prefix || suffix
			? h( InputControl, {
					...shared,
					__next40pxDefaultSize: true,
					className: classes,
					prefix: prefix && h( InputControlPrefixWrapper, null, prefix ),
					suffix: suffix && h( InputControlSuffixWrapper, null, suffix ),
			  } )
			: h( TextControl, { ...common, ...shared, className: classes } );
	return withError( id, error, control );
}

export function TextareaField( { label, help, error, optional, mono, rows = 4, className, onChange, demoState, ...rest } ) {
	const id = useId( 'banco-textarea' );
	return withError(
		id,
		error,
		h( TextareaControl, {
			__nextHasNoMarginBottom: true,
			...rest,
			...errorProps( id, error ),
			rows,
			label: labelOf( label, optional ),
			help: error ? undefined : help,
			onChange: onChange || ( () => {} ),
			className: cx( className, mono && 'is-mono', error && 'has-error', demoState && `is-demo-${ demoState }` ),
		} )
	);
}

/** SelectControl. `options`: [{ value, label }]; `compact` for toolbars; `hideLabel` keeps it for screen readers. */
export function SelectField( { label, help, error, optional, compact, hideLabel, className, onChange, ...rest } ) {
	const id = useId( 'banco-select' );
	return withError(
		id,
		error,
		h( SelectControl, {
			...common,
			...rest,
			...errorProps( id, error ),
			size: compact ? 'compact' : undefined,
			label: labelOf( label, optional ),
			hideLabelFromVision: hideLabel,
			help: error ? undefined : help,
			onChange: onChange || ( () => {} ),
			className: cx( className, error && 'has-error' ),
		} )
	);
}

/** ToggleControl: something that is on or off. */
export function ToggleField( { label, checked, help, disabled, onChange, className } ) {
	return h( ToggleControl, {
		__nextHasNoMarginBottom: true,
		label,
		checked: !! checked,
		help,
		disabled,
		className,
		onChange: onChange || ( () => {} ),
	} );
}

/** CheckboxControl: a choice that goes with others, or a single consent. */
export function CheckboxField( { label, checked, indeterminate, help, disabled, onChange, className } ) {
	return h( CheckboxControl, {
		__nextHasNoMarginBottom: true,
		label,
		checked: !! checked,
		indeterminate,
		help,
		disabled,
		className,
		onChange: onChange || ( () => {} ),
	} );
}

/** RadioControl: two to five choices that exclude each other, all in view. */
export function RadioField( { label, help, options, value, onChange, className } ) {
	return h( RadioControl, { label, help, options, selected: value, className, onChange: onChange || ( () => {} ) } );
}

/** A value to paste elsewhere (a URL, a key, a shortcode) and the button that copies it. */
export function CopyField( { label, value, help } ) {
	const [ done, setDone ] = useState( false );
	const timer = useRef();
	useEffect( () => () => clearTimeout( timer.current ), [] );
	return h(
		'div',
		{ className: 'banco-copy' },
		h( TextField, { label, value, help, readOnly: true, mono: true } ),
		h(
			Button,
			{
				variant: 'secondary',
				icon: done ? 'check' : 'copy',
				onClick: () => {
					if ( window.navigator.clipboard ) {
						window.navigator.clipboard.writeText( value ).catch( () => {} );
					}
					setDone( true );
					clearTimeout( timer.current );
					timer.current = setTimeout( () => setDone( false ), 1600 );
				},
			},
			done ? t( 'copied' ) : t( 'copy' )
		)
	);
}

/** SearchControl at 40px, for a toolbar: the label is for screen readers. */
export function Search( { label, placeholder, value, onChange, width } ) {
	return h(
		'div',
		{ className: 'banco-search', style: width ? { width } : undefined },
		h( SearchControl, {
			...common,
			label: label || t( 'search' ),
			hideLabelFromVision: true,
			placeholder: placeholder || t( 'searchPlaceholder' ),
			value: value || '',
			onChange: onChange || ( () => {} ),
		} )
	);
}

/** Two to four choices that switch a view (period, device, mode), not the data. */
export function Segmented( { options, value, onChange, label } ) {
	const [ own, setOwn ] = useState( value !== undefined ? value : options[ 0 ].value );
	const current = onChange && value !== undefined ? value : own;
	return h(
		'div',
		{ className: 'banco-segmented', role: 'group', 'aria-label': label },
		options.map( ( o ) =>
			h(
				Button,
				{
					key: o.value,
					size: 'compact',
					icon: o.icon,
					isPressed: current === o.value,
					onClick: () => {
						setOwn( o.value );
						if ( onChange ) {
							onChange( o.value );
						}
					},
				},
				o.label
			)
		)
	);
}

/**
 * The actions behind a «⋯»: WordPress's DropdownMenu. `items`: [{ label, icon, hint, destructive,
 * disabled, onClick }] and { separator: true } between groups; destructive ones last.
 */
export function Menu( { items, label, icon = 'more', toggleProps, popoverProps } ) {
	const groups = [ [] ];
	items.forEach( ( it ) => ( it.separator ? groups.push( [] ) : groups[ groups.length - 1 ].push( it ) ) );
	return h(
		DropdownMenu,
		{
			icon: iconOf( icon ),
			label: label || t( 'moreActions' ),
			className: 'banco-menu-wrap',
			toggleProps: { size: 'compact', variant: 'secondary', ...toggleProps },
			popoverProps: { placement: 'bottom-end', ...popoverProps },
		},
		( { onClose } ) =>
			groups
				.filter( ( g ) => g.length )
				.map( ( g, i ) =>
					h(
						MenuGroup,
						{ key: i },
						g.map( ( it, j ) =>
							h(
								MenuItem,
								{
									key: j,
									icon: it.icon ? iconOf( it.icon ) : undefined,
									iconPosition: 'left',
									isDestructive: it.destructive,
									shortcut: it.hint,
									disabled: it.disabled,
									onClick: () => {
										onClose();
										if ( it.onClick ) {
											it.onClick();
										}
									},
								},
								it.label
							)
						)
					)
				)
	);
}

/**
 * WordPress's Modal: the question as title, what happens in `lead`, the content, the two answers
 * in `actions` (or a child with slot="actions"). `icon` in a tinted square; `destructive` in red.
 */
export function Modal( { title, lead, icon, destructive, actions, onClose, children, className, size = 'medium', ...rest } ) {
	const s = slots( children );
	const answers = actions || s.actions;
	return h(
		WPModal,
		{ ...rest, title, size, onRequestClose: onClose, className: cx( 'banco-modal-frame', className ) },
		// The modal lives in <body>, outside the app: its own .banco-app styles what it holds.
		h(
			'div',
			{ className: 'banco-app banco-portal' },
			icon && h( 'span', { className: cx( 'banco-modal__icon', destructive && 'is-destructive' ) }, h( Icon, { name: icon, size: 24 } ) ),
			lead && h( 'p', { className: 'banco-modal-lead' }, lead ),
			s.rest,
			answers && h( 'div', { className: 'banco-modal-actions' }, answers )
		)
	);
}
