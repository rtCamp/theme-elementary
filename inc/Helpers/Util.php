<?php
/**
 * General-purpose theme utility helpers.
 *
 * The service accessors return the theme's shared services, so call their API
 * directly:
 *
 *   Util::logger()->info( 'Cache warmed', [ 'items' => 42 ] );
 *   $cipher = Util::encryption()->encrypt( $secret );
 *   Util::templates()->render( 'content', 'card', [ 'title' => 'Hi' ] );
 *
 * To add a shared service, add a Core\<Service> class implementing Shareable
 * to Main::CLASSES and a one-line accessor here. Put new helper classes
 * (string, cache, url) next to this one in `inc/Helpers/`.
 *
 * @package rtCamp\Theme\Elementary\Helpers
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Helpers;

use rtCamp\Theme\Elementary\Core\Components;
use rtCamp\Theme\Elementary\Core\Encryption;
use rtCamp\Theme\Elementary\Core\FeatureRegistry;
use rtCamp\Theme\Elementary\Core\Logger;
use rtCamp\Theme\Elementary\Core\Templates;
use rtCamp\Theme\Elementary\Main;

/**
 * Class - Util
 *
 * Cross-cutting theme helpers. Drop theme-wide bits here as the need arises.
 */
final class Util {

	/**
	 * Static helpers only.
	 */
	private function __construct() {}

	/**
	 * The theme's shared Logger. Silent unless WP_DEBUG.
	 *
	 * @return Logger Shared logger.
	 */
	public static function logger(): Logger {
		return self::shared( Logger::class );
	}

	/**
	 * The theme's shared Encryptor.
	 *
	 * @return Encryption Shared encryptor.
	 */
	public static function encryption(): Encryption {
		return self::shared( Encryption::class );
	}

	/**
	 * The theme's shared template loader (child theme > parent theme).
	 *
	 * @return Templates Shared template loader.
	 */
	public static function templates(): Templates {
		return self::shared( Templates::class );
	}

	/**
	 * Render a component by name.
	 *
	 * @param string               $name    Component name (e.g. 'Button', 'Card').
	 * @param array<string, mixed> $args    Arguments to pass to the component.
	 * @param array<string, mixed> $options Optional. Resolution options. See ComponentLoader::render().
	 */
	public static function component( string $name, array $args = [], array $options = [] ): void {
		self::components()->render( $name, $args, $options );
	}

	/**
	 * Get the rendered HTML of a component as a string.
	 *
	 * @param string               $name    Component name (e.g. 'Button', 'Card').
	 * @param array<string, mixed> $args    Arguments to pass to the component.
	 * @param array<string, mixed> $options Optional. Resolution options. See ComponentLoader::get().
	 *
	 * @return string Rendered component HTML.
	 */
	public static function get_component( string $name, array $args = [], array $options = [] ): string {
		return self::components()->get( $name, $args, $options );
	}

	/**
	 * The theme's shared component loader.
	 *
	 * @return Components Shared component loader.
	 */
	public static function components(): Components {
		return self::shared( Components::class );
	}

	/**
	 * Render a theme template part, echoing its output.
	 *
	 * @param string               $slug Template slug.
	 * @param string|null          $name Optional. Template variation name.
	 * @param array<string, mixed> $args Optional. Data passed to the template.
	 */
	public static function render_template( string $slug, ?string $name = null, array $args = [] ): void {
		self::templates()->render( $slug, $name, $args );
	}

	/**
	 * Get a rendered theme template part as a string.
	 *
	 * @param string               $slug Template slug.
	 * @param string|null          $name Optional. Template variation name.
	 * @param array<string, mixed> $args Optional. Data passed to the template.
	 *
	 * @return string Rendered template output, or '' if not found.
	 */
	public static function get_template( string $slug, ?string $name = null, array $args = [] ): string {
		return self::templates()->get( $slug, $name, $args );
	}

	/**
	 * Encrypt a value with the theme's shared Encryptor.
	 *
	 * @param string $value Plaintext to encrypt.
	 *
	 * @return string|false Encrypted value, or false on failure.
	 *
	 * @throws \RuntimeException If ELEMENTARY_ENCRYPTION_KEY is not configured.
	 */
	public static function encrypt( string $value ): string|false {
		return self::encryption()->encrypt( $value );
	}

	/**
	 * Decrypt a value produced by Util::encrypt().
	 *
	 * @param string $value Encrypted value.
	 *
	 * @return string|false Decrypted value, or false on failure/tampering.
	 *
	 * @throws \RuntimeException If ELEMENTARY_ENCRYPTION_KEY is not configured.
	 */
	public static function decrypt( string $value ): string|false {
		return self::encryption()->decrypt( $value );
	}

	/**
	 * Resolve a shared service from the container.
	 *
	 * @template T of object
	 *
	 * @param string $service Service class name.
	 *
	 * @phpstan-param class-string<T> $service
	 *
	 * @return object Shared instance.
	 *
	 * @phpstan-return T
	 */
	private static function shared( string $service ): object {
		return Main::get_instance()->get_shared( $service );
	}

	/**
	 * Whether a theme feature flag is enabled.
	 *
	 * Don't call it from a constructor during Main::load(): flags of features
	 * loaded later aren't registered yet, so it returns false. Features should
	 * rely on AbstractFeature::can_register().
	 *
	 * @param string $flag Feature-flag slug, e.g. 'author-bio'.
	 *
	 * @return bool True if enabled, false otherwise.
	 */
	public static function is_feature_enabled( string $flag ): bool {
		/**
		 * Shared feature registry.
		 * 
		 * @var FeatureRegistry $features
		 */
		$features = Main::get_instance()->get_shared( FeatureRegistry::class );

		return $features->is_enabled( $flag );
	}
}
