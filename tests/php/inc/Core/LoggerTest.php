<?php
/**
 * Test Logger service.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

use rtCamp\Theme\Elementary\Core\Logger;
use rtCamp\Theme\Elementary\Helpers\Util;
use rtCamp\Theme\Elementary\Main;
use rtCamp\Theme\Elementary\Tests\TestCase;
use rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;
use rtCamp\WPPrimitives\Utils\Logger as FrameworkLogger;

/**
 * Class LoggerTest
 *
 * @since 1.0.0
 */
class LoggerTest extends TestCase {

	/**
	 * The class exists and extends the framework Logger.
	 */
	public function test_extends_framework_logger(): void {
		$this->assertInstanceOf( FrameworkLogger::class, new Logger() );
	}

	/**
	 * It is shareable, so the container hands out a single instance.
	 */
	public function test_is_shareable(): void {
		$this->assertInstanceOf( Shareable::class, new Logger() );
	}

	/**
	 * It is registered in Main and resolvable from the container.
	 */
	public function test_registered_and_shared_in_main(): void {
		$this->assertContains( Logger::class, Main::CLASSES );
		$this->assertInstanceOf( Logger::class, Main::get_instance()->get_shared( Logger::class ) );
	}

	/**
	 * The container instance and Util::logger() resolve to the SAME shared instance.
	 */
	public function test_util_logger_returns_the_shared_instance(): void {
		$from_container = Main::get_instance()->get_shared( Logger::class );

		$this->assertSame( $from_container, Util::logger() );
		$this->assertSame( Util::logger(), Util::logger() );
	}
}
