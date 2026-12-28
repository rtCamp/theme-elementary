<?php
/**
 * Example Settings Page: Theme Options.
 *
 * A settings page on AbstractSettingsPage and the Settings API. Every option
 * and its label live in get_fields(), so adding a field is one entry there.
 * Copy this class to start a new settings page.
 *
 * @package rtCamp\Theme\Elementary\Modules\Settings
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Modules\Settings;

use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Abstracts\AbstractSettingsPage;

/**
 * Class ThemeOptions
 */
class ThemeOptions extends AbstractSettingsPage {

	/**
	 * Prefix for every option name on this page.
	 */
	private const PREFIX = 'elementary_';

	/**
	 * Settings section ID.
	 */
	private const SECTION = 'elementary_main_section';

	/**
	 * {@inheritDoc}
	 */
	public static function get_slug(): string {
		return 'elementary-settings';
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_page_title(): string {
		return __( 'Elementary Theme Settings', 'elementary-theme' );
	}

	/**
	 * {@inheritDoc}
	 */
	protected function get_menu_title(): string {
		return __( 'Elementary', 'elementary-theme' );
	}

	/**
	 * Fields on this page: register_setting() args plus a label and description.
	 *
	 * @return array<string, array{
	 *   label: string,
	 *   description?: string,
	 *   type: string,
	 *   default: mixed,
	 *   sanitize_callback?: callable|string,
	 *   show_in_rest?: bool|array<string, mixed>,
	 * }>
	 */
	protected function get_fields(): array {
		return [
			self::PREFIX . 'example_text' => [
				'label'             => __( 'Example Text', 'elementary-theme' ),
				'description'       => __( 'A demo text field saved as a WordPress option.', 'elementary-theme' ),
				'type'              => 'string',
				'default'           => '',
				'sanitize_callback' => 'sanitize_text_field',
				'show_in_rest'      => true,
			],
		];
	}

	/**
	 * {@inheritDoc}
	 *
	 * Derives the register_setting() args from get_fields() by stripping
	 * the UI-only keys.
	 * 
	 * @return array<string, array<string, mixed>> Array of option names to their register_setting() args.
	 */
	protected function get_settings(): array {
		$settings = [];

		foreach ( $this->get_fields() as $name => $field ) {
			unset( $field['label'], $field['description'] );
			$settings[ $name ] = $field;
		}

		return $settings;
	}

	/**
	 * {@inheritDoc}
	 */
	public function register_settings(): void {
		parent::register_settings();

		if ( ! is_admin() ) {
			return;
		}

		add_settings_section(
			self::SECTION,
			__( 'Theme Options', 'elementary-theme' ),
			[ $this, 'render_section' ],
			static::get_slug()
		);

		foreach ( $this->get_fields() as $name => $field ) {
			add_settings_field(
				$name,
				$field['label'],
				[ $this, 'render_field' ],
				static::get_slug(),
				self::SECTION,
				[
					'name'        => $name,
					'default'     => $field['default'] ?? '',
					'description' => $field['description'] ?? '',
					'label_for'   => $name,
				]
			);
		}
	}

	/**
	 * Optional section blurb shown above the fields.
	 */
	public function render_section(): void {
		echo '<p>' . esc_html__( 'Theme-wide options exposed to the editor and front-end.', 'elementary-theme' ) . '</p>';
	}

	/**
	 * Render a single text input. To support other input types (checkbox,
	 * select), branch on a `type` arg here.
	 *
	 * @param array<string, mixed> $args Field args passed via add_settings_field().
	 */
	public function render_field( array $args ): void {
		$name  = $args['name'];
		$value = get_option( $name, $args['default'] );

		printf(
			'<input type="text" id="%1$s" name="%1$s" value="%2$s" class="regular-text" />',
			esc_attr( $name ),
			esc_attr( (string) $value )
		);

		if ( '' !== $args['description'] ) {
			printf( ' <p class="description">%s</p>', esc_html( $args['description'] ) );
		}
	}

	/**
	 * {@inheritDoc}
	 */
	public function render(): void {
		?>
		<div class="wrap">
			<h1><?php echo esc_html( $this->get_page_title() ); ?></h1>
			<form method="post" action="options.php">
				<?php
				settings_fields( static::get_slug() );
				do_settings_sections( static::get_slug() );
				submit_button();
				?>
			</form>
		</div>
		<?php
	}
}
