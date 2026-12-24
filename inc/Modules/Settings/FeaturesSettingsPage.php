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
use rtCamp\WPPrimitives\Utils\FeatureSelectorSettingsPage;

/**
 * Class FeaturesSettingsPage
 *
 * Feature flags page at Settings > Features. The framework renders it; this
 * class only sets the titles in the theme text domain.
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
