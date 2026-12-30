<?php
/**
 * Theme encryption service.
 *
 * @package rtCamp\Theme\Elementary
 */

declare( strict_types = 1 );

namespace rtCamp\Theme\Elementary\Core;

use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Contracts\Interfaces\Shareable;
use rtCamp\Theme\Elementary\Vendor\rtCamp\WPPrimitives\Utils\Encryptor;

/**
 * Class Encryption
 *
 * Reads the key from ELEMENTARY_ENCRYPTION_KEY (define it in wp-config.php).
 * Without it, encrypt() and decrypt() throw. There is no salt fallback: a salt
 * shouldn't double as a key, and rotating salts must not break encrypted data.
 * Use it through Util::encrypt() and Util::decrypt().
 *
 * @since 1.0.0
 */
final class Encryption extends Encryptor implements Shareable {

	/**
	 * Resolve the theme's encryption key.
	 *
	 * @return string The encryption key.
	 *
	 * @throws \RuntimeException If ELEMENTARY_ENCRYPTION_KEY is not defined or is empty.
	 */
	protected function key(): string {
		if ( defined( 'ELEMENTARY_ENCRYPTION_KEY' ) && '' !== ELEMENTARY_ENCRYPTION_KEY ) {
			return (string) ELEMENTARY_ENCRYPTION_KEY;
		}

		return parent::key();
	}
}
