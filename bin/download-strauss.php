<?php
/**
 * Downloads the pinned Strauss phar to tests/_output/ and checks its digest.
 *
 * To upgrade Strauss, change both constants (the digest is on the release page).
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

const STRAUSS_VERSION = '0.32.0';
const STRAUSS_SHA256  = '9315eda6276c0dc1bf4f485109762346e240c52ca874fde600876d132a061a93';

$phar = dirname( __DIR__ ) . '/tests/_output/strauss.phar';

if ( is_file( $phar ) && hash_file( 'sha256', $phar ) === STRAUSS_SHA256 ) {
	exit( 0 );
}

$data = file_get_contents( 'https://github.com/BrianHenryIE/strauss/releases/download/' . STRAUSS_VERSION . '/strauss.phar' );

if ( false === $data || hash( 'sha256', $data ) !== STRAUSS_SHA256 ) {
	fwrite( STDERR, 'Could not download Strauss ' . STRAUSS_VERSION . " or its checksum did not match.\n" );
	exit( 1 );
}

if ( ! is_dir( dirname( $phar ) ) ) {
	mkdir( dirname( $phar ), 0755, true );
}

file_put_contents( $phar, $data );
