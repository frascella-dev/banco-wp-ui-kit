/**
 * The page contract: how a view goes on the page, and what keeps WordPress's page working
 * around it.
 */
import { createElement as h, createRoot, useEffect } from '@wordpress/element';

/**
 * Renders `View` in the element with that id, and keeps WordPress's admin menu in place.
 *
 * WordPress decides whether the left menu scrolls with the page (common.js, setPinMenu) by
 * measuring the page when it loads, before React has drawn it: a menu taller than the window
 * then scrolls away with the content. Banco tells WordPress to measure again (the
 * `wp-pin-menu` event) whenever the app changes height.
 *
 * @param {string}   id                The id of the root element the plugin's PHP prints.
 * @param {Function} View              The view.
 * @param {Object}   [options]
 * @param {Object}   [options.props]    Props for the view.
 * @param {boolean}  [options.appClass] false when the views draw their own <div className="banco-app">.
 * @param {boolean}  [options.debug]    Logs the elements wider than the window (horizontal scroll).
 * @return {Object|null} The React root, or null without the element.
 */
export function mount( id, View, options = {} ) {
	const el = document.getElementById( id );
	if ( ! el ) {
		return null;
	}
	if ( options.appClass !== false ) {
		el.classList.add( 'banco-app' );
	}
	const root = createRoot( el );
	root.render( h( View, options.props || null ) );

	let timer;
	const repin = () => {
		clearTimeout( timer );
		timer = setTimeout( () => {
			if ( window.jQuery ) {
				window.jQuery( document ).trigger( 'wp-pin-menu' );
			}
		}, 60 );
	};
	if ( window.ResizeObserver ) {
		new window.ResizeObserver( repin ).observe( el );
	}

	if ( options.debug ) {
		setTimeout( () => {
			const de = document.documentElement;
			if ( de.scrollWidth <= de.clientWidth ) {
				return;
			}
			el.querySelectorAll( '*' ).forEach( ( n ) => {
				const r = n.getBoundingClientRect();
				const p = n.parentElement && n.parentElement.getBoundingClientRect();
				if ( r.right > de.clientWidth && p && p.right <= de.clientWidth ) {
					// eslint-disable-next-line no-console
					console.warn( '[banco] wider than the window:', n );
				}
			} );
		}, 1500 );
	}
	return root;
}

/** Asks before leaving the page while `dirty` (unsaved changes). */
export function useLeaveWarning( dirty ) {
	useEffect( () => {
		if ( ! dirty ) {
			return undefined;
		}
		const warn = ( e ) => {
			e.preventDefault();
			e.returnValue = '';
		};
		window.addEventListener( 'beforeunload', warn );
		return () => window.removeEventListener( 'beforeunload', warn );
	}, [ dirty ] );
}
