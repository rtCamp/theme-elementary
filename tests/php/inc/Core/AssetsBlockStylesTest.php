<?php
/**
 * Test per-block stylesheet registration: Assets::register_block_styles().
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

use rtCamp\Theme\Elementary\Core\Assets;
use rtCamp\Theme\Elementary\Tests\TestCase;

/**
 * Class AssetsBlockStylesTest
 *
 * Each test writes built stylesheets under
 * assets/build/css/frontend/blocks/<namespace>/<block>/ and runs against fresh
 * script/style registries. WP_UnitTestCase restores hooks after each test, so
 * the render_block callbacks core adds for wp_enqueue_block_style() do not leak.
 *
 * @since 2.1.0
 */
class AssetsBlockStylesTest extends TestCase {

	/**
	 * Built files written for a test, removed in tear_down().
	 *
	 * @var string[]
	 */
	private array $fixture_files = [];

	/**
	 * Directories created for a test, removed (when empty) in tear_down().
	 *
	 * @var string[]
	 */
	private array $fixture_dirs = [];

	/**
	 * Registries in place before the test.
	 *
	 * @var array{0: mixed, 1: mixed}
	 */
	private array $saved_registries = [];

	/**
	 * Swap in empty script/style registries.
	 */
	public function set_up(): void {
		parent::set_up();

		$this->saved_registries = [ $GLOBALS['wp_scripts'] ?? null, $GLOBALS['wp_styles'] ?? null ];
		$GLOBALS['wp_scripts']  = new WP_Scripts();
		$GLOBALS['wp_styles']   = new WP_Styles();
	}

	/**
	 * Restore registries and remove fixtures.
	 */
	public function tear_down(): void {
		[ $GLOBALS['wp_scripts'], $GLOBALS['wp_styles'] ] = $this->saved_registries;

		foreach ( $this->fixture_files as $file ) {
			if ( file_exists( $file ) ) {
				unlink( $file );
			}
		}
		$this->fixture_files = [];

		// Deepest first, so a parent is empty by the time it is reached.
		rsort( $this->fixture_dirs );
		foreach ( array_unique( $this->fixture_dirs ) as $dir ) {
			if ( is_dir( $dir ) && [] === array_diff( (array) scandir( $dir ), [ '.', '..' ] ) ) {
				rmdir( $dir );
			}
		}
		$this->fixture_dirs = [];

		parent::tear_down();
	}

	/**
	 * Block style registration is hooked to init.
	 */
	public function test_register_hooks_adds_init_action(): void {
		$assets = new Assets();
		$assets->register_hooks();

		$this->assertGreaterThan( 0, has_action( 'init', [ $assets, 'register_block_styles' ] ) );
	}

	/**
	 * Each built blocks/<namespace>/<block>/index.css registers under
	 * elementary-theme-<namespace>-<block> without being enqueued up front.
	 */
	public function test_registers_a_handle_per_block_folder(): void {
		$this->write_block_style( 'core/group' );
		$this->write_block_style( 'acme/card-grid' );

		( new Assets() )->register_block_styles();

		$this->assertTrue( wp_style_is( 'elementary-theme-core-group', 'registered' ) );
		$this->assertTrue( wp_style_is( 'elementary-theme-acme-card-grid', 'registered' ) );
		$this->assertFalse( wp_style_is( 'elementary-theme-core-group', 'enqueued' ) );
		$this->assertFalse( wp_style_is( 'elementary-theme-acme-card-grid', 'enqueued' ) );
	}

	/**
	 * The registered source points at the built file.
	 */
	public function test_handle_source_points_at_built_file(): void {
		$this->write_block_style( 'core/group' );

		( new Assets() )->register_block_styles();

		$this->assertStringEndsWith(
			'/assets/build/css/frontend/blocks/core/group/index.css',
			(string) wp_styles()->registered['elementary-theme-core-group']->src
		);
	}

	/**
	 * Rendering a block enqueues its sheet, and only its own.
	 */
	public function test_rendering_a_block_enqueues_only_its_sheet(): void {
		$this->require_on_demand_loading();

		$this->write_block_style( 'core/group' );
		$this->write_block_style( 'core/quote' );

		( new Assets() )->register_block_styles();

		$this->render_filter( '<div class="wp-block-group"></div>', 'core/group' );

		$this->assertTrue( wp_style_is( 'elementary-theme-core-group', 'enqueued' ) );
		$this->assertFalse( wp_style_is( 'elementary-theme-core-quote', 'enqueued' ) );
	}

	/**
	 * Enqueued sheets carry path data, so core can inline small ones.
	 */
	public function test_enqueued_sheet_has_path_data(): void {
		$this->require_on_demand_loading();

		$file = $this->write_block_style( 'core/group' );

		( new Assets() )->register_block_styles();
		$this->render_filter( '', 'core/group' );

		$this->assertSame( wp_normalize_path( $file ), wp_normalize_path( (string) wp_styles()->get_data( 'elementary-theme-core-group', 'path' ) ) );
	}

	/**
	 * A built -rtl.css sibling marks the handle for RTL replacement.
	 */
	public function test_rtl_sibling_is_served_on_rtl_sites(): void {
		$this->require_on_demand_loading();

		$this->write_block_style( 'core/group' );
		$this->write_build_file( 'css/frontend/blocks/core/group/index-rtl.css' );

		( new Assets() )->register_block_styles();
		$this->render_filter( '', 'core/group' );

		$this->assertSame( 'replace', wp_styles()->get_data( 'elementary-theme-core-group', 'rtl' ) );
	}

	/**
	 * Folders that are not a valid namespace/block pair, partials, other file
	 * names and deeper nesting are ignored.
	 */
	public function test_ignores_files_outside_the_convention(): void {
		$this->write_build_file( 'css/frontend/blocks/core/bad_name/index.css' );
		$this->write_build_file( 'css/frontend/blocks/core/group/style.css' );
		$this->write_build_file( 'css/frontend/blocks/core/group/nested/index.css' );
		$this->write_build_file( 'css/frontend/blocks/core/index.css' );

		( new Assets() )->register_block_styles();

		foreach ( [ 'elementary-theme-core-bad_name', 'elementary-theme-core-group', 'elementary-theme-core-group-nested', 'elementary-theme-core' ] as $handle ) {
			$this->assertFalse( wp_style_is( $handle, 'registered' ), $handle );
		}
	}

	/**
	 * Without any built block sheets the method is a no-op.
	 */
	public function test_no_block_sheets_is_a_no_op(): void {
		$before = array_keys( wp_styles()->registered );

		// Point at an assets directory with no build, whatever the checkout holds.
		$assets = new class() extends Assets {

			/**
			 * Constructor.
			 */
			public function __construct() {
				parent::__construct();

				$this->assets_dir = 'tests/no-build';
			}
		};
		$assets->register_block_styles();

		$this->assertSame( $before, array_keys( wp_styles()->registered ) );
	}

	/**
	 * The starter's navigation sheet loads through the block folder, keeping
	 * its historical handle, while the navigation script still loads on render.
	 */
	public function test_navigation_sheet_loads_through_its_block_folder(): void {
		$this->require_on_demand_loading();

		$this->write_block_style( 'core/navigation' );
		$this->write_build_file( 'js/frontend/core-navigation.js' );
		$this->write_build_file( 'css/frontend/styles.css' );

		$assets = new Assets();
		$assets->register_hooks();
		$assets->register_block_styles();
		$assets->register_assets();

		$this->render_filter( '<nav></nav>', 'core/navigation' );

		$this->assertTrue( wp_style_is( 'elementary-theme-core-navigation', 'enqueued' ) );
		$this->assertTrue( wp_script_is( 'elementary-theme-core-navigation', 'enqueued' ) );
		$this->assertStringEndsWith(
			'/css/frontend/blocks/core/navigation/index.css',
			(string) wp_styles()->registered['elementary-theme-core-navigation']->src
		);
	}

	/**
	 * Run the render_block filter for a block, as block rendering does.
	 *
	 * @param string $markup     Block markup.
	 * @param string $block_name Block name.
	 *
	 * @return string Filtered markup.
	 */
	private function render_filter( string $markup, string $block_name ): string {
		$block = [
			'blockName'    => $block_name,
			'attrs'        => [],
			'innerBlocks'  => [],
			'innerHTML'    => $markup,
			'innerContent' => [ $markup ],
		];

		return (string) apply_filters( 'render_block', $markup, $block, new WP_Block( $block ) );
	}

	/**
	 * Skip when core loads block assets for every page instead of on render.
	 */
	private function require_on_demand_loading(): void {
		if ( ! wp_should_load_block_assets_on_demand() ) {
			$this->markTestSkipped( 'Block assets are not loaded on demand in this environment.' );
		}
	}

	/**
	 * Write a built block stylesheet.
	 *
	 * @param string $block_name Block name, e.g. core/group.
	 *
	 * @return string Absolute path of the written file.
	 */
	private function write_block_style( string $block_name ): string {
		return $this->write_build_file( 'css/frontend/blocks/' . $block_name . '/index.css' );
	}

	/**
	 * Write a fixture file under the theme's built-assets directory.
	 *
	 * @param string $relative Path relative to assets/build.
	 *
	 * @return string Absolute path of the written file.
	 */
	private function write_build_file( string $relative ): string {
		$build = untrailingslashit( ELEMENTARY_THEME_PATH ) . '/assets/build';
		$file  = $build . '/' . $relative;
		$dir   = dirname( $file );

		// Record every directory this fixture creates, so tear_down() can remove them.
		$walk = $dir;
		while ( $walk !== $build && str_starts_with( $walk, $build ) && ! is_dir( $walk ) ) {
			$this->fixture_dirs[] = $walk;
			$walk                 = dirname( $walk );
		}

		if ( ! is_dir( $dir ) ) {
			wp_mkdir_p( $dir );
		}

		if ( ! file_exists( $file ) ) {
			file_put_contents( $file, '/* test fixture */' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- Test fixture.
			$this->fixture_files[] = $file;
		}

		return $file;
	}
}
