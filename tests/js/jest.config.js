module.exports = {
	rootDir: '../../',
	// Stands in for @wordpress/jest-preset-default, which @wordpress/scripts 36 dropped.
	testEnvironment: 'jsdom',
	testMatch: [
		'**/__tests__/**/*.[jt]s?(x)',
		'**/test/*.[jt]s?(x)',
		'**/?(*.)test.[jt]s?(x)',
	],
	moduleNameMapper: {
		'\\.(scss|css)$': '<rootDir>/tests/js/mocks/style-mock.js',
	},
	testPathIgnorePatterns: [
		'<rootDir>/.git',
		'<rootDir>/node_modules',
		'<rootDir>/assets/build',
		'<rootDir>/vendor',
		// Add more specific patterns here if needed.
	],
	coveragePathIgnorePatterns: [
		'<rootDir>/node_modules',
		'<rootDir>/assets/build/',
		// Add more specific patterns here if needed.
	],
	modulePathIgnorePatterns: [
		// Add more specific patterns here if needed.
	],
	// css-what 8 (svgo > css-select) is ESM-only, and Jest only runs
	// require(esm) under --experimental-vm-modules, so babel-jest compiles it.
	transformIgnorePatterns: ['/node_modules/(?!css-what/)'],
	coverageReporters: ['lcov'],
	coverageDirectory: '<rootDir>/tests/logs',
	reporters: [['jest-silent-reporter', { useDots: true }], 'github-actions'],
};
