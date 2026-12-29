<?php
/**
 * Test Tailwind CSS enqueue gating in the Assets class.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

use rtCamp\Theme\Elementary\Core\Assets;
use rtCamp\Theme\Elementary\Tests\TestCase;

/**
 * Class AssetsTailwindTest
 *
 * Tailwind is off by default; the elementary_theme_tailwind_enabled filter
 * turns it on or off at enqueue time.
 *
 * @since 1.0.0
 */
class AssetsTailwindTest extends TestCase {

	private const TAILWIND_HANDLE = 'elementary-theme-tailwind';
	private const TAILWIND_FILTER = 'elementary_theme_tailwind_enabled';

	/**
	 * Assets instance.
	 *
	 * @var Assets
	 */
	private Assets $instance;

	/**
	 * Saved styles registry, restored after each test.
	 *
	 * @var WP_Styles|null
	 */
	private ?WP_Styles $old_wp_styles;

	/**
	 * Setup test.
	 */
	public function set_up(): void {
		parent::set_up();

		// Isolate the style queue so enqueues don't leak across tests.
		$this->old_wp_styles  = $GLOBALS['wp_styles'] ?? null;
		$GLOBALS['wp_styles'] = new WP_Styles();

		$this->instance = new Assets();

		// Tests have no build output, so register the handle directly.
		wp_register_style( self::TAILWIND_HANDLE, 'https://example.org/tailwind.css', [], '1.0.0' );
	}

	/**
	 * Teardown test.
	 */
	public function tear_down(): void {
		$GLOBALS['wp_styles'] = $this->old_wp_styles;

		parent::tear_down();
	}

	/**
	 * Off by default: with the constant at its false default and no filter, the
	 * Tailwind style is not enqueued.
	 */
	public function test_not_enqueued_by_default(): void {
		$this->instance->enqueue_assets();

		$this->assertFalse( wp_style_is( self::TAILWIND_HANDLE, 'enqueued' ) );
	}

	/**
	 * A filter added after construction still enables Tailwind, so the flag is
	 * read at enqueue time.
	 */
	public function test_enqueued_when_filter_enables(): void {
		add_filter( self::TAILWIND_FILTER, '__return_true' );

		$this->instance->enqueue_assets();

		$this->assertTrue( wp_style_is( self::TAILWIND_HANDLE, 'enqueued' ) );
	}

	/**
	 * The filter force-disables Tailwind: the style is not enqueued even though
	 * the handle is registered.
	 */
	public function test_not_enqueued_when_filter_disables(): void {
		add_filter( self::TAILWIND_FILTER, '__return_false' );

		$this->instance->enqueue_assets();

		$this->assertFalse( wp_style_is( self::TAILWIND_HANDLE, 'enqueued' ) );
	}
}
