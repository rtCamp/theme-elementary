<?php
/**
 * Prefixes the packages in `extra.strauss.packages` with Strauss. Runs on
 * Composer's `post-autoload-dump`.
 *
 * A package that still carries an old prefix (after `npm run init` renames the
 * project) is reinstalled from the Composer cache first, because Strauss would
 * prefix the old prefix again.
 *
 * To upgrade Strauss, change both constants (the digest is on the release page).
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

const STRAUSS_VERSION = '0.32.0';
const STRAUSS_SHA256  = '9315eda6276c0dc1bf4f485109762346e240c52ca874fde600876d132a061a93';

// Never run inside itself, whatever a nested Composer or Strauss call triggers.
if ( getenv( 'PREFIX_NAMESPACES_RUNNING' ) ) {
	exit( 0 );
}
putenv( 'PREFIX_NAMESPACES_RUNNING=1' );

$root   = dirname( __DIR__ );
$config = json_decode( (string) file_get_contents( $root . '/composer.json' ), true )['extra']['strauss'];

$needs_strauss = false;

foreach ( $config['packages'] as $package ) {
	$dir   = $root . '/vendor/' . $package;
	$state = namespace_state( $dir, $config['namespace_prefix'] );

	if ( 'stale' === $state ) {
		run( composer_command() . ' reinstall --no-scripts --no-autoloader ' . escapeshellarg( $package ) );
		reset_installed_autoload( $root . '/vendor/composer/installed.json', $package, $dir );
		$state = 'unprefixed';
	}

	$needs_strauss = $needs_strauss || 'unprefixed' === $state;
}

if ( ! $needs_strauss ) {
	exit( 0 );
}

run( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( strauss_phar() ) );
// Strauss's own autoloader leaves out the project's root namespace.
run( composer_command() . ' dump-autoload --no-scripts' );

/**
 * Puts a package's original autoload rules back in installed.json, which a
 * reinstall keeps and Strauss only rewrites when they are unprefixed.
 *
 * @param string $installed_json Path to vendor/composer/installed.json.
 * @param string $package        Package name.
 * @param string $dir            Package directory.
 */
function reset_installed_autoload( string $installed_json, string $package, string $dir ): void {
	$installed = json_decode( (string) file_get_contents( $installed_json ), true );
	$autoload  = json_decode( (string) file_get_contents( $dir . '/composer.json' ), true )['autoload'];

	foreach ( $installed['packages'] as &$entry ) {
		if ( $package === $entry['name'] ) {
			$entry['autoload'] = $autoload;
		}
	}
	unset( $entry );

	file_put_contents( $installed_json, json_encode( $installed, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . "\n" );
}

/**
 * Whether a package's namespace is unprefixed, has the configured prefix, or has another one.
 *
 * @param string $dir    Package directory.
 * @param string $prefix Configured namespace prefix.
 * @return string 'unprefixed', 'prefixed', 'stale', or 'missing' when the package isn't installed.
 */
function namespace_state( string $dir, string $prefix ): string {
	if ( ! is_file( $dir . '/composer.json' ) ) {
		return 'missing';
	}

	$psr4     = json_decode( (string) file_get_contents( $dir . '/composer.json' ), true )['autoload']['psr-4'];
	$original = (string) array_key_first( $psr4 );
	$files    = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $dir . '/' . $psr4[ $original ] ) );

	foreach ( $files as $file ) {
		if ( 'php' !== $file->getExtension() ) {
			continue;
		}
		if ( ! preg_match( '/^namespace\s+([^;{\s]+)/m', (string) file_get_contents( $file->getPathname() ), $match ) ) {
			continue;
		}
		$namespace = $match[1] . '\\';

		if ( str_starts_with( $namespace, $prefix . $original ) ) {
			return 'prefixed';
		}
		return str_starts_with( $namespace, $original ) ? 'unprefixed' : 'stale';
	}

	return 'missing';
}

/**
 * Downloads the pinned Strauss phar to bin/strauss.phar unless it is already there.
 *
 * @return string Path to the phar.
 */
function strauss_phar(): string {
	$phar = __DIR__ . '/strauss.phar';

	if ( is_file( $phar ) && hash_file( 'sha256', $phar ) === STRAUSS_SHA256 ) {
		return $phar;
	}

	$data = file_get_contents( 'https://github.com/BrianHenryIE/strauss/releases/download/' . STRAUSS_VERSION . '/strauss.phar' );

	if ( false === $data || hash( 'sha256', $data ) !== STRAUSS_SHA256 ) {
		fwrite( STDERR, 'Could not download Strauss ' . STRAUSS_VERSION . " or its checksum did not match.\n" );
		exit( 1 );
	}

	file_put_contents( $phar, $data );

	return $phar;
}

/**
 * The command that runs the Composer executing this script.
 *
 * @return string
 */
function composer_command(): string {
	$binary = getenv( 'COMPOSER_BINARY' );

	return $binary ? escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( $binary ) : 'composer';
}

/**
 * Runs a shell command and exits with its code if it fails.
 *
 * @param string $command Command to run.
 */
function run( string $command ): void {
	passthru( $command, $code );

	if ( 0 !== $code ) {
		exit( $code );
	}
}
