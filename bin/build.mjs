/**
 * npm run build: dist/banco.css from scss/, and dist/banco.js (the fields of pages without React,
 * src/enhance.js) as one classic script that takes React from WordPress's wp-element.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve( path.dirname( fileURLToPath( import.meta.url ) ), '..' );
const sass = path.join( root, 'node_modules', 'sass', 'sass.js' );
execFileSync( process.execPath, [ sass, '--no-source-map', '--style=expanded', 'scss/banco.scss', 'dist/banco.css' ], { cwd: root, stdio: 'inherit' } );

await build( {
	stdin: {
		contents: `import { enhance } from './src/enhance';
window.banco = Object.assign( window.banco || {}, { enhance } );
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', () => enhance() );
} else {
	enhance();
}`,
		resolveDir: root,
		sourcefile: 'banco.js',
	},
	bundle: true,
	format: 'iife',
	target: 'es2019',
	minify: true,
	legalComments: 'none',
	banner: { js: '/*! Banco — fields for pages without React. GPL-2.0-or-later. Needs wp-element. */' },
	alias: { '@wordpress/element': path.join( root, 'bin', 'wp-element.js' ) },
	outfile: path.join( root, 'dist', 'banco.js' ),
	logLevel: 'warning',
} );
console.log( 'dist/banco.css, dist/banco.js' );
