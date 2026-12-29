/**
 * ESLint configuration.
 *
 * Uses the shared `@rtcamp/eslint-config`.
 */
import rtCampConfig from '@rtcamp/eslint-config';

export default [
	...rtCampConfig,
	{
		settings: {
			// WP 6.9's `@wordpress/block-editor` has a broken `types` path, so fall back to `main`.
			'import/resolver': { node: true },
		},
	},
	{
		ignores: [
			'**/*.min.js',
			'**/node_modules/**',
			'**/vendor/**',
			'vendor-prefixed/**',
			'assets/build/**',
			'coverage/**',
			'tests/logs/**',
		],
	},
];
