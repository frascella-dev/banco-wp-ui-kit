/**
 * What the site will show, from the unsaved settings: Postino's and Chiaro's email preview,
 * Firma's credit. The plugin gives `load( settings, lang )`, a promise of { html } (or of the
 * html); Banco waits 350ms after the last change, then shows it in a sandboxed iframe.
 */
import { createElement as h, Fragment, useEffect, useRef, useState } from '@wordpress/element';

import { cx, t } from './core';
import { Segmented, Spinner } from './controls';
import { SelectField } from './fields';
import { Dot } from './components';

/**
 * @param {Object}   props
 * @param {*}        [props.settings]    The unsaved settings: a new preview whenever they change.
 * @param {Function} [props.load]        ( settings, lang ) => Promise<{ html } | string>.
 * @param {Array}    [props.languages]   [{ value, label }]: a language select when there are two or more.
 * @param {string}   [props.title]       The bar's title (default «Preview»).
 * @param {string}   [props.frameTitle]  The iframe's title for screen readers.
 * @param {*}        [props.link]        Under the stage: an element, or ( result ) => element.
 * @param {string}   [props.device]      desktop | mobile, at the start.
 * @param {number}   [props.frameHeight] The frame's height in px.
 * @param {boolean}  [props.busy]        Forces the spinner (when the plugin loads by itself).
 * @param {string}   [props.error]       Forces the error message.
 * @param {*}        [props.children]    Static content in place of `load`.
 */
export function Preview( { settings, load, languages = [], title, frameTitle, link, device: initialDevice = 'desktop', frameHeight, busy: forcedBusy, error: forcedError, children } ) {
	const [ device, setDevice ] = useState( initialDevice );
	const [ lang, setLang ] = useState( languages[ 0 ]?.value || '' );
	const [ result, setResult ] = useState( null );
	const [ error, setError ] = useState( '' );
	const [ busy, setBusy ] = useState( !! load );
	const timer = useRef();
	const last = useRef( 0 );
	const key = JSON.stringify( settings ?? null );

	useEffect( () => {
		if ( ! load ) {
			return undefined;
		}
		clearTimeout( timer.current );
		setBusy( true );
		timer.current = setTimeout( () => {
			const request = ++last.current;
			Promise.resolve( load( settings, lang ) )
				.then(
					( res ) => {
						if ( request === last.current ) {
							setResult( typeof res === 'string' ? { html: res } : res );
							setError( '' );
						}
					},
					( e ) => {
						if ( request === last.current ) {
							setError( ( e && e.message ) || String( e ) );
						}
					}
				)
				.finally( () => {
					if ( request === last.current ) {
						setBusy( false );
					}
				} );
		}, 350 );
		return () => clearTimeout( timer.current );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ key, lang ] );

	const isBusy = forcedBusy ?? busy;
	const shownError = forcedError || error;
	const below = typeof link === 'function' ? link( result ) : link;

	return h(
		'div',
		{ className: 'banco-preview' },
		h(
			'div',
			{ className: 'banco-preview__bar' },
			h( 'span', { className: 'banco-preview__source' }, isBusy ? h( Spinner ) : h( Dot, { tone: 'live' } ), title || t( 'preview' ) ),
			h(
				'div',
				{ className: 'banco-preview__tools' },
				languages.length > 1 &&
					h( SelectField, { label: t( 'language' ), hideLabel: true, compact: true, options: languages, value: lang, onChange: setLang } ),
				h( Segmented, {
					label: t( 'previewWidth' ),
					value: device,
					onChange: setDevice,
					options: [
						{ value: 'desktop', label: t( 'desktop' ) },
						{ value: 'mobile', label: t( 'phone' ) },
					],
				} )
			)
		),
		shownError
			? h( 'p', { className: 'banco-hint banco-preview__error' }, shownError )
			: h(
					Fragment,
					null,
					h(
						'div',
						{ className: cx( 'banco-preview__stage', `is-${ device }` ) },
						h(
							'div',
							{ className: 'banco-preview__frame', style: frameHeight ? { height: frameHeight } : undefined },
							load ? h( 'iframe', { title: frameTitle || t( 'previewFrame' ), srcDoc: result?.html || '', sandbox: '' } ) : children
						)
					),
					below && h( 'p', { className: 'banco-preview__link' }, below )
			  )
	);
}
