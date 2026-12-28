<?php
/**
 * Theme feature registry.
 *
 * @package rtCamp\Theme\Elementary\Core
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Utils\FeatureSelector;

/**
 * Class FeatureRegistry
 *
 * Each theme feature registers its flag here on construction, and the
 * settings page lists whatever is registered.
 *
 * Shared option:      elementary_features  (one row; value is {flag_key => bool})
 * Override constants: ELEMENTARY_FEATURE_{FLAG}
 *
 * @since 1.0.0
 */
final class FeatureRegistry extends FeatureSelector implements Shareable {

	/**
	 * Constructor.
	 */
	public function __construct() {
		parent::__construct( 'elementary' );
	}
}
