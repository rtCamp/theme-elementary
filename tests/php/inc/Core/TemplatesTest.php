<?php
/**
 * Test Templates loader.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

use rtCamp\Theme\Elementary\Core\Templates;
use rtCamp\Theme\Elementary\Main;
use rtCamp\Theme\Elementary\Tests\TestCase;

/**
 * Class TemplatesTest
 *
 * @since 1.0.0
 */
class TemplatesTest extends TestCase {

	/**
	 * Templates instance.
	 *
	 * @var Templates
	 */
	private Templates $instance;

	/**
	 * Setup test.
	 */
	public function set_up(): void {
		parent::set_up();

		$this->instance = new Templates();
	}

	/**
	 * It is registered in Main and resolvable from the container.
	 */
	public function test_registered_and_shared_in_main(): void {
		$this->assertContains( Templates::class, Main::CLASSES );
		$this->assertInstanceOf( Templates::class, Main::get_instance()->get_shared( Templates::class ) );
	}

	/**
	 * A missing part resolves to false rather than erroring.
	 */
	public function test_missing_part_returns_false(): void {
		$this->assertFalse( $this->instance->locate( 'no-such-part' ) );
	}
}
