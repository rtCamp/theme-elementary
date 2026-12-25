/**
 * ESLint configuration.
 *
 * Uses the shared `@rtcamp/eslint-config`.
 */
import rtCampConfig from '@rtcamp/eslint-config';

export default [
	...rtCampConfig,
	{
		ignores: [
			'**/*.min.js',
			'**/node_modules/**',
			'**/vendor/**',
			'assets/build/**',
			'coverage/**',
			'tests/logs/**',
		],
	},
];
