"""Writes wordpress/pods-kit-deal.php, the WooCommerce side of "pods + kit, 15% off both", from data/pairs.json. It writes a file only: nothing is sent to the shop."""
import json
K = json.load(open('data/pairs.json'))['kits']; L = json.load(open('data/catalogue.json')); N = {x['id']: x['n'] for x in L}
rows = '\n'.join(f"\t\t{k} => array( {', '.join(map(str, v))} ), // {N[int(k)]}: {', '.join(N[o] for o in v)}" for k, v in K.items())
open('wordpress/pods-kit-deal.php', 'w').write('''<?php
/**
 * PURE VAPER - PODS + KIT, 15% OFF BOTH
 *
 * NOT LIVE. Paste into Code Snippets without the first line (<?php), and only after the shop owner's OK.
 *
 * - One kit and one pack of its own pods in the basket: both get 15% off. Two kits and two packs: two pairs, and so on.
 *   A kit or a pack without a partner stays at its normal price.
 * - Never on top of another offer. The shop's rule stays "one discount at a time": this runs after the
 *   MULTI-BUY OFFER ENGINE (1000), the PREMIUM PRODUCT BUNDLE OFFERS (1900) and the CATEGORY / BRAND OFFER MANAGER (2000) and only takes over when it saves the shopper more.
 *   When a shopper has picked an offer by hand at the checkout, that choice stays.
 * - To stop the deal: switch this snippet off. Nothing else has to be put back.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function pvpk_percent() { return 15; }

/** kit product => its own pods. Made from the shop's upsell and cross-sell links. */
function pvpk_pairs() {
	return array(
''' + rows + '''
	);
}

/** How many of each basket line are part of a kit + pods pair. Pure sum, no WooCommerce needed. */
function pvpk_match( $lines, $pairs ) {
	$left = array(); $used = array();
	foreach ( $lines as $key => $line ) { $left[ $key ] = max( 0, (int) $line['qty'] ); $used[ $key ] = 0; }
	foreach ( $lines as $a => $kit ) {
		if ( empty( $pairs[ $kit['id'] ] ) ) { continue; }
		foreach ( $lines as $b => $pod ) {
			if ( ! in_array( $pod['id'], $pairs[ $kit['id'] ], true ) ) { continue; }
			$n = min( $left[ $a ], $left[ $b ] );
			$left[ $a ] -= $n; $left[ $b ] -= $n; $used[ $a ] += $n; $used[ $b ] += $n;
		}
	}
	return $used;
}

function pvpk_apply( $cart ) {
	if ( ( is_admin() && ! wp_doing_ajax() ) || ! $cart || ! is_a( $cart, 'WC_Cart' ) ) { return; }
	static $running = false; if ( $running ) { return; } $running = true;

	$lines = array(); $saved_now = 0;
	foreach ( $cart->get_cart() as $key => $item ) {
		unset( $cart->cart_contents[ $key ]['_pvpk_units'] );
		if ( empty( $item['data'] ) || ! is_a( $item['data'], 'WC_Product' ) ) { continue; }
		// The normal price: the one the shop's own engine keeps, or the catalogue price.
		$base = isset( $item['_pv_mb_base_price'] ) ? (float) $item['_pv_mb_base_price'] : 0;
		if ( $base <= 0 ) { $fresh = wc_get_product( $item['variation_id'] ? $item['variation_id'] : $item['product_id'] ); $base = $fresh ? (float) $fresh->get_price() : 0; }
		if ( $base <= 0 ) { continue; }
		$lines[ $key ] = array( 'id' => (int) $item['product_id'], 'qty' => (int) $item['quantity'], 'base' => $base );
		$saved_now += ( $base - (float) $item['data']->get_price() ) * (int) $item['quantity'];
	}

	$mode = WC()->session ? (string) WC()->session->get( 'pvco_discount_mode', 'auto' ) : 'auto';
	$used = pvpk_match( $lines, pvpk_pairs() ); $saving = 0; $off = array();
	foreach ( $used as $key => $n ) { $off[ $key ] = round( $lines[ $key ]['base'] * ( 100 - pvpk_percent() ) / 100, 2 ); $saving += $n * ( $lines[ $key ]['base'] - $off[ $key ] ); }

	if ( in_array( $mode, array( 'auto', '' ), true ) && $saving > $saved_now + 0.004 ) {
		foreach ( $lines as $key => $line ) {
			$n = $used[ $key ];
			$cart->cart_contents[ $key ]['data']->set_price( ( $n * $off[ $key ] + ( $line['qty'] - $n ) * $line['base'] ) / max( 1, $line['qty'] ) );
			unset( $cart->cart_contents[ $key ]['_pvco_offer_name'], $cart->cart_contents[ $key ]['_pvco_discount_percent'], $cart->cart_contents[ $key ]['_pvco_quantity_label'], $cart->cart_contents[ $key ]['_pvco_offer_type'], $cart->cart_contents[ $key ]['_pvbo_active_tier'], $cart->cart_contents[ $key ]['_pvbo_active_unit'], $cart->cart_contents[ $key ]['_pvbo_group_quantity'] );
			if ( $n ) { $cart->cart_contents[ $key ]['_pvpk_units'] = $n; }
		}
		if ( WC()->session ) {
			WC()->session->set( 'pvco_active_offer_state', array( 'active' => false, 'mode' => 'category' ) );
			WC()->session->__unset( 'pv_mb_offer_state' );
		}
	}
	$running = false;
}
add_action( 'woocommerce_before_calculate_totals', 'pvpk_apply', 3000 );

/** Says why the price is lower, in the basket, at the checkout and on the order. */
function pvpk_label( $data, $item ) {
	if ( ! empty( $item['_pvpk_units'] ) ) { $data[] = array( 'key' => 'Offer', 'value' => 'Pods + kit, ' . pvpk_percent() . '% off' . ( (int) $item['_pvpk_units'] < (int) $item['quantity'] ? ' (' . (int) $item['_pvpk_units'] . ' of ' . (int) $item['quantity'] . ')' : '' ) ); }
	return $data;
}
add_filter( 'woocommerce_get_item_data', 'pvpk_label', 10000, 2 );
function pvpk_order_line( $line, $key, $values, $order ) { if ( ! empty( $values['_pvpk_units'] ) ) { $line->add_meta_data( 'Offer', 'Pods + kit, ' . pvpk_percent() . '% off', true ); } }
add_action( 'woocommerce_checkout_create_order_line_item', 'pvpk_order_line', 30, 4 );
''')
print(len(K), 'kits written to wordpress/pods-kit-deal.php')
