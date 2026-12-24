/**
 * ESLint configuration.
 *
 * Uses the Jest entry of the shared `@rtcamp/eslint-config`.
 */
import rtCampConfig from '@rtcamp/eslint-config/jest';

export default [
	...rtCampConfig,
	{
		ignores: [
			'**/*.min.js',
			'**/node_modules/**',
			'**/vendor/**',
			'assets/build/**',
			// Jest coverage output (coverageDirectory in tests/js/jest.config.js).
			'coverage/**',
			'tests/logs/**',
		],
	},
];
