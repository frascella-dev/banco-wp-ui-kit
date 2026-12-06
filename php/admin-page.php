<?php
/**
 * Banco's page contract, to copy into a plugin: rename `myplugin` (slug, text domain, prefix)
 * and the namespace. Twenty lines, on purpose not a shared PHP library: two plugins on the same
 * site would load two versions of it.
 *
 * What it does:
 * - one admin page, its hook kept to load the assets only there (`load-$hook`);
 * - <body class="banco-screen myplugin-screen">: Banco's tokens and the page rules;
 * - <div class="wrap banco-wrap"><div id="myplugin-app"></div></div>: mount( 'myplugin-app', View ).
 *
 * The build (wp-scripts) writes build/admin.js, build/admin.css and build/admin.asset.php.
 *
 * @package MyPlugin
 */

namespace MyPlugin\Admin;

defined( 'ABSPATH' ) || exit;

final class Page {

	const SLUG = 'myplugin';

	/** @var string The page's hook suffix. */
	private $hook = '';

	public function register(): void {
		add_action( 'admin_menu', array( $this, 'menu' ) );
	}

	public function menu(): void {
		$this->hook = (string) add_menu_page(
			__( 'MyPlugin', 'myplugin' ),
			__( 'MyPlugin', 'myplugin' ),
			'manage_options',
			self::SLUG,
			array( $this, 'render' ),
			'dashicons-admin-generic', // Or the plugin's monochrome SVG as a data URI.
			58
		);
		add_action( 'load-' . $this->hook, array( $this, 'load' ) );
	}

	/** Only on this page: the assets and the body classes. */
	public function load(): void {
		add_action( 'admin_enqueue_scripts', array( $this, 'assets' ) );
		add_filter(
			'admin_body_class',
			static function ( $classes ) {
				return $classes . ' banco-screen ' . self::SLUG . '-screen';
			}
		);
	}

	public function assets(): void {
		$dir   = plugin_dir_path( __DIR__ );
		$url   = plugin_dir_url( __DIR__ );
		$asset = include $dir . 'build/admin.asset.php';

		wp_enqueue_script( 'myplugin-admin', $url . 'build/admin.js', $asset['dependencies'], $asset['version'], true );
		wp_enqueue_style( 'myplugin-admin', $url . 'build/admin.css', array( 'wp-components' ), $asset['version'] );
		wp_set_script_translations( 'myplugin-admin', 'myplugin', $dir . 'languages' );

		// What the views need from PHP: the REST root, a nonce, the plugin's icon, the site's name.
		$config = array(
			'icon' => $url . 'assets/icon.svg',
			'site' => get_bloginfo( 'name' ),
		);
		wp_add_inline_script( 'myplugin-admin', 'window.myplugin = ' . wp_json_encode( $config ) . ';', 'before' );
	}

	public function render(): void {
		echo '<div class="wrap banco-wrap"><div id="' . esc_attr( self::SLUG ) . '-app"></div></div>';
	}
}
