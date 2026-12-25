<?php
/**
 * Theme assets registration.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\WPPrimitives\AssetLoader;
use rtCamp\WPPrimitives\Contracts\Interfaces\Registrable;
use rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;

/**
 * Class Assets
 *
 * Registers the theme's scripts and styles. Shared so components register
 * their assets through the same instance.
 *
 * @since 1.0.0
 */
class Assets extends AssetLoader implements Registrable, Shareable {

	/**
	 * Prefix for this theme's asset handles, read by AssetLoader::handle().
	 */
	public const HANDLE_PREFIX = 'elementary-theme-';

	/**
	 * Built per-block stylesheet folders, relative to the assets directory.
	 * Each `<namespace>/<block>/index.css` under it is attached to its block.
	 *
	 * @since 2.1.0
	 */
	public const BLOCK_STYLES_DIR = 'css/frontend/blocks';

	/**
	 * Constructor.
	 */
	public function __construct() {
		parent::__construct(
			ELEMENTARY_THEME_PATH,
			get_template_directory_uri(),
			'assets/build'
		);
	}

	/**
	 * Whether Tailwind CSS is enabled for this theme.
	 *
	 * Off by default; the scaffold's Tailwind feature sets
	 * ELEMENTARY_THEME_ENABLE_TAILWIND to true in functions.php. Read at enqueue
	 * time so child themes and plugins that load later can still filter it.
	 *
	 * To force it before the theme loads, define the constant in wp-config.php
	 * or a must-use plugin:
	 *
	 *   define( 'ELEMENTARY_THEME_ENABLE_TAILWIND', true );
	 *   define( 'ELEMENTARY_THEME_ENABLE_TAILWIND', false );
	 *
	 * To override at runtime (e.g. from a child theme or plugin):
	 *
	 *   add_filter( 'elementary_theme_tailwind_enabled', '__return_true' );
	 *   add_filter( 'elementary_theme_tailwind_enabled', '__return_false' );
	 */
	private function is_tailwind_enabled(): bool {
		return (bool) apply_filters(
			'elementary_theme_tailwind_enabled',
			ELEMENTARY_THEME_ENABLE_TAILWIND
		);
	}

	/**
	 * Register hooks.
	 *
	 * @since 1.0.0
	 */
	public function register_hooks(): void {
		add_action( 'init', [ $this, 'register_block_styles' ] );
		add_action( 'wp_enqueue_scripts', [ $this, 'register_assets' ] );
		add_action( 'wp_enqueue_scripts', [ $this, 'enqueue_assets' ] );
		add_action( 'wp_enqueue_scripts', [ $this, 'enqueue_browser_sync' ] );
		add_filter( 'render_block', [ $this, 'enqueue_block_specific_assets' ], 10, 2 );
	}

	/**
	 * Register assets.
	 *
	 * @since 1.0.0
	 *
	 * @action wp_enqueue_scripts
	 */
	public function register_assets(): void {
		$this->register_script( $this->handle( 'core-navigation' ), 'js/frontend/core-navigation' );
		$this->register_style( $this->handle( 'styles' ), 'css/frontend/styles' );

		if ( $this->is_tailwind_enabled() ) {
			$this->register_style( $this->handle( 'tailwind' ), 'css/frontend/tailwind' );
		}
	}

	/**
	 * Attach each built per-block stylesheet to its block.
	 *
	 * Every `src/css/frontend/blocks/<namespace>/<block>/index.scss` builds to
	 * `assets/build/css/frontend/blocks/<namespace>/<block>/index.css`, which is
	 * registered as `elementary-theme-<namespace>-<block>` and handed to
	 * wp_enqueue_block_style(). Core then loads it only on pages that render the
	 * block (block themes load block assets on demand), loads it in the editor
	 * canvas, inlines it when small (`path` data), and serves the `-rtl.css`
	 * sibling on RTL sites. Adding a block stylesheet needs no PHP.
	 *
	 * Runs on `init`, so the block does not have to be registered yet: core
	 * matches on the block name at render time, which covers blocks from
	 * plugins too.
	 *
	 * @since 2.1.0
	 *
	 * @action init
	 */
	public function register_block_styles(): void {
		foreach ( $this->get_block_style_files() as $block_name => $filename ) {
			$handle = $this->handle( str_replace( '/', '-', $block_name ) );

			if ( ! $this->register_style( $handle, $filename ) ) {
				continue;
			}

			wp_enqueue_block_style(
				$block_name,
				[
					'handle' => $handle,
					'path'   => $this->base_dir . $this->assets_dir . '/' . $filename . '.css',
				]
			);
		}
	}

	/**
	 * Find the built per-block stylesheets.
	 *
	 * Only `<namespace>/<block>/index.css` directly under BLOCK_STYLES_DIR
	 * counts, where both folder names are valid block name parts (lowercase
	 * letters, digits and dashes, starting with a letter or digit).
	 *
	 * @since 2.1.0
	 *
	 * @return array<string, string> Block name => stylesheet path relative to the assets directory, without the extension.
	 */
	protected function get_block_style_files(): array {
		$root  = $this->base_dir . $this->assets_dir . '/' . static::BLOCK_STYLES_DIR;
		$files = glob( $root . '/*/*/index.css' );

		if ( empty( $files ) ) {
			return [];
		}

		$styles = [];

		foreach ( $files as $file ) {
			$block = basename( dirname( $file ) );
			$ns    = basename( dirname( $file, 2 ) );

			if ( ! preg_match( '/^[a-z0-9][a-z0-9-]*$/', $ns ) || ! preg_match( '/^[a-z0-9][a-z0-9-]*$/', $block ) ) {
				continue;
			}

			$styles[ $ns . '/' . $block ] = static::BLOCK_STYLES_DIR . '/' . $ns . '/' . $block . '/index';
		}

		return $styles;
	}

	/**
	 * Enqueue block specific assets.
	 *
	 * Block stylesheets do not belong here: put them in a block style folder
	 * (see register_block_styles()). This is for other assets, such as scripts.
	 *
	 * @param string               $markup Markup of the block.
	 * @param array<string, mixed> $block  Array with block information.
	 *
	 * @return string Updated markup.
	 *
	 * @since 1.0.0
	 *
	 * @action render_block
	 */
	public function enqueue_block_specific_assets( string $markup, array $block ): string {
		if ( ! empty( $block['blockName'] ) && 'core/navigation' === $block['blockName'] ) {
			wp_enqueue_script( $this->handle( 'core-navigation' ) );
		}

		return $markup;
	}

	/**
	 * Enqueue JS and CSS in frontend.
	 *
	 * @since 1.0.0
	 *
	 * @action wp_enqueue_scripts
	 */
	public function enqueue_assets(): void {
		wp_enqueue_style( $this->handle( 'styles' ) );

		if ( $this->is_tailwind_enabled() ) {
			wp_enqueue_style( $this->handle( 'tailwind' ) );
		}
	}

	/**
	 * Enqueue the BrowserSync client script for local live reload.
	 *
	 * Runs only in the local environment, with ENABLE_HMR on and DISABLE_BS off.
	 * ELEMENTARY_THEME_BROWSER_SYNC_URL, when defined, replaces the URL built from
	 * the site host and BS_PORT.
	 *
	 * @since 1.0.0
	 *
	 * @action wp_enqueue_scripts
	 */
	public function enqueue_browser_sync(): void {
		if ( 'local' !== wp_get_environment_type() || ! $this->is_hmr_enabled() || $this->is_browser_sync_disabled() ) {
			return;
		}

		if ( defined( 'ELEMENTARY_THEME_BROWSER_SYNC_URL' ) ) {
			$bs_url = ELEMENTARY_THEME_BROWSER_SYNC_URL;
		} else {
			$scheme = is_ssl() ? 'https' : 'http';
			$host   = wp_parse_url( home_url(), PHP_URL_HOST );
			$host   = $host ? $host : 'localhost';
			$port   = $this->get_browser_sync_port();
			$bs_url = "{$scheme}://{$host}:{$port}/browser-sync/browser-sync-client.js";
		}

		wp_enqueue_script( $this->handle( 'browser-sync' ), $bs_url, [], ELEMENTARY_THEME_VERSION, true );
	}

	/**
	 * Read the BrowserSync port from .env.local (BS_PORT), defaulting to 3001.
	 *
	 * The build reads the same file, so the client URL matches the port
	 * BrowserSync binds to.
	 *
	 * THIS METHOD IS INTENDED FOR LOCAL DEVELOPMENT ENVIRONMENTS ONLY.
	 *
	 * @return int BrowserSync port.
	 */
	private function get_browser_sync_port(): int {
		$default = 3001;
		$value   = $this->get_env_value( 'BS_PORT' );

		if ( null !== $value && preg_match( '/^\d+$/', $value ) ) {
			$port = (int) $value;

			if ( $port >= 1 && $port <= 65535 ) {
				return $port;
			}
		}

		return $default;
	}

	/**
	 * Whether HMR (BrowserSync live reload) is enabled via ENABLE_HMR in .env.local.
	 *
	 * The build reads the same key to decide whether to start BrowserSync.
	 * On when the key is absent.
	 *
	 * THIS METHOD IS INTENDED FOR LOCAL DEVELOPMENT ENVIRONMENTS ONLY.
	 *
	 * @return bool True when HMR is enabled.
	 */
	private function is_hmr_enabled(): bool {
		$value = $this->get_env_value( 'ENABLE_HMR' );

		if ( null === $value ) {
			return true;
		}

		return ! in_array( strtolower( $value ), [ '0', 'false', 'no', 'off' ], true );
	}

	/**
	 * Whether BrowserSync is disabled via DISABLE_BS in .env.local.
	 *
	 * Only skips the client script; the BrowserSync server still runs.
	 *
	 * THIS METHOD IS INTENDED FOR LOCAL DEVELOPMENT ENVIRONMENTS ONLY.
	 *
	 * @return bool True when BrowserSync should be disabled.
	 */
	private function is_browser_sync_disabled(): bool {
		$value = $this->get_env_value( 'DISABLE_BS' );

		if ( null === $value ) {
			return false;
		}

		return in_array( strtolower( $value ), [ '1', 'true', 'yes', 'on' ], true );
	}

	/**
	 * Read a single key's value from .env.local.
	 *
	 * THIS METHOD IS INTENDED FOR LOCAL DEVELOPMENT ENVIRONMENTS ONLY.
	 *
	 * @param string $key Environment variable name to read.
	 *
	 * @return string|null The value, or null when not found.
	 */
	private function get_env_value( string $key ): ?string {
		$env_file = $this->env_file_path();

		if ( ! is_readable( $env_file ) ) {
			return null;
		}

		// phpcs:ignore WordPressVIPMinimum.Performance.FetchingRemoteData.FileGetContentsUnknown -- Local dev only; reading a small project file, not remote.
		$contents = file_get_contents( $env_file );

		if ( false === $contents ) {
			return null;
		}

		if ( preg_match( '/^\s*' . preg_quote( $key, '/' ) . '\s*=\s*(.*)$/m', $contents, $matches ) ) {
			return trim( $matches[1], " \t\"'" );
		}

		return null;
	}

	/**
	 * Absolute path to the .env.local file read for local-dev flags.
	 *
	 * A separate method so tests can point it at a temp file.
	 *
	 * @return string Absolute path to .env.local in the theme root.
	 */
	protected function env_file_path(): string {
		return $this->base_dir . '.env.local';
	}
}
