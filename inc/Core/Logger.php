<?php
/**
 * Theme logger service.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Utils\Logger as FrameworkLogger;

/**
 * Class Logger
 *
 * Shared logger, prefixed with the theme slug. Silent unless WP_DEBUG.
 * Use it through Util::logger().
 *
 * @since 1.0.0
 */
final class Logger extends FrameworkLogger implements Shareable {

	/**
	 * Constructor.
	 */
	public function __construct() {
		parent::__construct( 'elementary_theme' );
	}
}
