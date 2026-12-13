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

/*
 * A page without React, as a Settings API page is written: Banco's dist/banco.css and
 * dist/banco.js (copied next to this file by `npm run build`), plain HTML fields.
 */
add_action(
	'admin_menu',
	static function () {
		$hook = add_submenu_page( 'banco-demo', 'Banco — PHP', 'PHP', 'manage_options', 'banco-demo-php', 'banco_demo_php_render' );
		add_action(
			'load-' . $hook,
			static function () {
				add_action(
					'admin_enqueue_scripts',
					static function () {
						wp_enqueue_style( 'banco', plugins_url( 'build/banco.css', __FILE__ ), array(), filemtime( __DIR__ . '/build/banco.css' ) );
						wp_add_inline_style( 'banco', 'body.banco-demo-screen{--banco-brand:#4f3bd6;--banco-brand-soft:#efecff}' );
						wp_enqueue_script( 'banco', plugins_url( 'build/banco.js', __FILE__ ), array( 'wp-element' ), filemtime( __DIR__ . '/build/banco.js' ), true );
					}
				);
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

function banco_demo_php_render() {
	$sent = isset( $_POST['banco_demo'] ) && check_admin_referer( 'banco-demo-php' );
	$v    = $sent ? map_deep( wp_unslash( $_POST['banco_demo'] ), 'sanitize_text_field' ) : array();
	$val  = static function ( $k, $d = '' ) use ( $v ) {
		return isset( $v[ $k ] ) ? $v[ $k ] : $d;
	};
	?>
	<div class="wrap banco-wrap">
		<div class="banco-app">
			<header class="banco-header is-solo">
				<div class="banco-header__top">
					<div class="banco-brand">
						<div>
							<span class="banco-brand__kicker">Banco</span>
							<h1 class="banco-brand__title">Una pagina senza React</h1>
						</div>
					</div>
				</div>
			</header>
			<hr class="wp-header-end">
			<?php if ( $sent ) : ?>
				<div class="notice notice-success"><p><?php echo esc_html( 'Ricevuto: ' . wp_json_encode( $v ) ); ?></p></div>
			<?php endif; ?>
			<form method="post" class="banco-card">
				<?php wp_nonce_field( 'banco-demo-php' ); ?>
				<div class="banco-card__head"><div class="banco-card__heading"><h2 class="banco-card__title">Lo studio</h2><p class="banco-card__subtitle">Campi HTML semplici: banco.js dà loro la lista, il calendario e gli orari di Banco.</p></div></div>
				<div class="banco-card__body">
					<div class="banco-php-fields is-grid">
						<p class="banco-php-field">
							<label for="bd-kind">Tipo di attività</label>
							<select id="bd-kind" name="banco_demo[kind]" aria-describedby="bd-kind-help">
								<?php foreach ( array( '' => '—', 'dentist' => 'Studio dentistico', 'shop' => 'Negozio', 'studio' => 'Studio di tatuaggi' ) as $k => $l ) : ?>
									<option value="<?php echo esc_attr( $k ); ?>" <?php selected( $val( 'kind' ), $k ); ?>><?php echo esc_html( $l ); ?></option>
								<?php endforeach; ?>
							</select>
							<span class="banco-php-field__help" id="bd-kind-help">Per i dati strutturati.</span>
						</p>
						<p class="banco-php-field">
							<label for="bd-open">Apertura</label>
							<input type="date" id="bd-open" name="banco_demo[open]" value="<?php echo esc_attr( $val( 'open' ) ); ?>" min="today" data-disabled-days="0" aria-describedby="bd-open-help">
							<span class="banco-php-field__help" id="bd-open-help">Da oggi; non di domenica.</span>
						</p>
						<p class="banco-php-field">
							<label for="bd-from">Apre alle</label>
							<input type="time" id="bd-from" name="banco_demo[from]" value="<?php echo esc_attr( $val( 'from', '09:00' ) ); ?>" min="07:00" max="12:00" step="900">
						</p>
						<p class="banco-php-field">
							<label for="bd-seats">Poltrone</label>
							<input type="number" id="bd-seats" name="banco_demo[seats]" value="<?php echo esc_attr( $val( 'seats', '3' ) ); ?>" min="1" max="20">
						</p>
						<p class="banco-php-field">
							<label for="bd-mail">Email</label>
							<input type="email" id="bd-mail" name="banco_demo[mail]" value="<?php echo esc_attr( $val( 'mail', 'studio@example.com' ) ); ?>" aria-invalid="true" aria-describedby="bd-mail-error">
							<span class="banco-php-field__error" id="bd-mail-error">Usa un indirizzo del dominio dello studio.</span>
						</p>
						<p class="banco-php-field">
							<label for="bd-code">Codice (sola lettura)</label>
							<input type="text" id="bd-code" value="STD-0042" readonly>
						</p>
						<fieldset class="banco-php-choices">
							<legend>Promemoria</legend>
							<label class="banco-php-field__check"><input type="radio" name="banco_demo[remind]" value="day" <?php checked( $val( 'remind', 'day' ), 'day' ); ?>> Il giorno prima</label>
							<label class="banco-php-field__check"><input type="radio" name="banco_demo[remind]" value="hour" <?php checked( $val( 'remind' ), 'hour' ); ?>> Un’ora prima</label>
						</fieldset>
						<p class="banco-php-field">
							<label class="banco-php-field__check"><input type="checkbox" name="banco_demo[copy]" value="1" <?php checked( $val( 'copy' ), '1' ); ?>> Mandami una copia</label>
						</p>
						<p class="banco-php-field is-wide">
							<label for="bd-note">Nota</label>
							<textarea id="bd-note" name="banco_demo[note]" rows="3"><?php echo esc_textarea( $val( 'note' ) ); ?></textarea>
						</p>
					</div>
					<p class="banco-php-actions"><?php submit_button( 'Salva', 'primary', 'submit', false ); ?></p>
				</div>
			</form>
		</div>
	</div>
	<?php
}
