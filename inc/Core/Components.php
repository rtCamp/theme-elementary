<?php
/**
 * Theme component loader.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\Theme\Elementary\Main;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\AssetLoader;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\ComponentLoader;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;

/**
 * Class Components
 *
 * Namespaces component handles under the theme and registers their assets
 * through the shared Assets instance.
 *
 * @since 1.0.0
 */
class Components extends ComponentLoader implements Shareable {

	/**
	 * Context slug used to namespace the theme's component asset handles.
	 */
	protected function get_context(): string {
		return 'elementary';
	}

	/**
	 * Resolve the theme's shared asset loader (its Assets instance).
	 *
	 * @return AssetLoader Shared theme asset loader.
	 */
	protected function get_asset_loader(): AssetLoader {
		/**
		 * Shared theme asset loader.
		 *
		 * @var Assets $assets
		 */
		$assets = Main::get_instance()->get_shared( Assets::class );

		return $assets;
	}
}
