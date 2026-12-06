<?php
/**
 * Plugin Name: Banco UI Kit Demo
 * Description: Every Banco component on a real admin page, to try the kit (and its scroll behaviour) in WordPress. For development sites only.
 * Version: 0.1.0
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Author: frascella.dev
 * License: GPL-2.0-or-later
 * Text Domain: banco-demo
 *
 * @package BancoDemo
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_menu',
	static function () {
		$hook = add_menu_page( 'Banco', 'Banco', 'manage_options', 'banco-demo', 'banco_demo_render', 'dashicons-layout', 59 );
		add_action(
			'load-' . $hook,
			static function () {
				add_action( 'admin_enqueue_scripts', 'banco_demo_assets' );
				add_filter(
					'admin_body_class',
					static function ( $classes ) {
						return $classes . ' banco-screen banco-demo-screen';
					}
				);
			}
		);
	}
);

function banco_demo_assets() {
	$asset = include __DIR__ . '/build/index.asset.php';
	wp_enqueue_script( 'banco-demo', plugins_url( 'build/index.js', __FILE__ ), $asset['dependencies'], $asset['version'], true );
	wp_enqueue_style( 'banco-demo', plugins_url( 'build/index.css', __FILE__ ), array( 'wp-components' ), $asset['version'] );
	wp_add_inline_script( 'banco-demo', 'window.bancoDemo = ' . wp_json_encode( array( 'site' => get_bloginfo( 'name' ) ) ) . ';', 'before' );
}

function banco_demo_render() {
	echo '<div class="wrap banco-wrap"><div id="banco-demo-app"></div></div>';
}
