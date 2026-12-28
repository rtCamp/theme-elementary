<?php
/**
 * Theme feature base class.
 *
 * @package rtCamp\Theme\Elementary\Abstracts
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Abstracts;

use rtCamp\Theme\Elementary\Core\FeatureRegistry;
use rtCamp\Theme\Elementary\Main;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Abstracts\AbstractFeature;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Utils\FeatureSelector;

/**
 * Class AbstractThemeFeature
 *
 * Points AbstractFeature at the theme's shared FeatureRegistry.
 *
 * @since 1.0.0
 */
abstract class AbstractThemeFeature extends AbstractFeature {

	/**
	 * {@inheritDoc}
	 */
	protected function get_feature_registry(): FeatureSelector {
		return Main::get_instance()->get_shared( FeatureRegistry::class );
	}
}
