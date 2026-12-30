<?php
/**
 * Theme template loader.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\TemplateLoader;

/**
 * Class Templates
 *
 * Loads PHP template parts from template-parts/, which a child theme can
 * override. Render them with Util::render_template() or Util::get_template().
 *
 * @since 1.0.0
 */
final class Templates extends TemplateLoader implements Shareable {

	/**
	 * Hook prefix for this loader's filters and actions.
	 */
	private const HOOK_PREFIX = 'elementary';

	/**
	 * Template-parts directory, under both the theme root and child-theme override.
	 */
	private const TEMPLATE_DIR = 'template-parts';

	/**
	 * Point the loader at the theme's template-parts directory.
	 */
	public function __construct() {
		parent::__construct(
			self::HOOK_PREFIX,
			ELEMENTARY_THEME_PATH . '/' . self::TEMPLATE_DIR,
			self::TEMPLATE_DIR
		);
	}
}
