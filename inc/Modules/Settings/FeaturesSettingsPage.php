<?php
/**
 * Features settings page.
 *
 * @package rtCamp\Theme\Elementary\Modules\Settings
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Modules\Settings;

use rtCamp\Theme\Elementary\Core\FeatureRegistry;
use rtCamp\Theme\Elementary\Main;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Utils\FeatureSelectorSettingsPage;

/**
 * Class FeaturesSettingsPage
 *
 * Feature flags page at Settings > Features, rendered by the framework. This
 * class supplies the theme's FeatureRegistry and the page titles.
 *
 * @since 1.0.0
 */
final class FeaturesSettingsPage extends FeatureSelectorSettingsPage {

	/**
	 * {@inheritDoc}
	 */
	protected function get_selector(): FeatureRegistry {
		return Main::get_instance()->get_shared( FeatureRegistry::class );
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_page_title(): string {
		return __( 'Elementary Features', 'elementary-theme' );
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_menu_title(): string {
		return __( 'Features', 'elementary-theme' );
	}
}
