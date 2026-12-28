/**
 * Scaffold config for theme-elementary, consumed by bin/init.js and handed to
 * the shared init engine in @rtcamp/wp-tooling.
 *
 * Search tokens are embedded verbatim; safe because the engine never
 * search-replaces files under bin/.
 */

// The Tailwind feature flips this constant in functions.php (false by default).
const tailwindEntry = () => 'functions.php';
const tailwindConst = (api) => `${api.identity.constantPrefix}_ENABLE_TAILWIND`;

const fs = require('fs');
const path = require('path');

// theme-elementary's own files, removed on first setup. `.gitattributes` also
// keeps some of them out of the `composer create-project` archive; the rest ship
// in it because the starter needs them until setup.
const STARTER_FILES = [
	'.gitattributes',
	'.claude/skills/scaffold/evals',
	'.claude/skills/setup/evals',
	'.github/CODEOWNERS',
	'.github/ISSUE_TEMPLATE/bug.yml',
	'.github/ISSUE_TEMPLATE/config.yml',
	'.github/ISSUE_TEMPLATE/feature.yml',
	'.github/labels.yml',
	'.github/release-starter',
	'.github/workflows/documentation.yml',
	'.github/workflows/release-starter.yml',
	'CONTRIBUTING.md',
	'SECURITY.md',
	'docs/getting-started.md',
	'docs/internal',
	'graphify-out',
	'languages',
	'scripts/graphify',
	'tests/js/starter-files.test.js',
];

// Files with a version for the new theme in project-docs/, at the same path.
const PROJECT_DOCS = [
	'AGENTS.md',
	'CHANGELOG.md',
	'CLAUDE.md',
	'README.md',
	'docs/index.md',
	'docs/initialization.md',
];

module.exports = {
	kind: 'theme',
	vendor: 'rtcamp',

	// Placeholder identity. Namespace and package are explicit since they don't follow the name pattern.
	source: {
		name: 'Elementary Theme',
		namespace: 'rtCamp\\Theme\\Elementary',
		package: 'rtcamp/theme-elementary',
	},

	// Derive the namespace and composer package from the chosen name.
	namespace: (id) => `rtCamp\\Theme\\${id.pascalSnake}`,
	package: (id) => `rtcamp/${id.kebab}`,

	version: '1.0.0',

	// Identity fields shown in the review table and offered in the editor.
	fields: [
		{ key: 'name', label: 'Theme Name' },
		{ key: 'version', label: 'Version' },
		{ key: 'textDomain', label: 'Text Domain' },
		{ key: 'package', label: 'Package' },
		{ key: 'namespace', label: 'Namespace' },
		{ key: 'functionPrefix', label: 'Function Prefix' },
		{ key: 'constantPrefix', label: 'Constant Prefix' },
		{ key: 'cssPrefix', label: 'CSS Prefix' },
	],

	versionFiles: [
		{ path: 'style.css', kind: 'css-header' },
		{ path: 'package.json', kind: 'json', key: 'version' },
	],

	steps: { composer: true, cleanup: true, git: true, hooks: true },

	// Optional features, toggled in manage mode.
	featuresDir: 'bin/features',
	features: [
		{
			key: 'tailwind',
			label: 'Tailwind CSS',
			description:
				'Tailwind v4 (opt-in). Adds the entry CSS, PostCSS config and deps, and flips the ENABLE_TAILWIND constant that gates the enqueue.',
			apply: {
				files: [
					{
						from: 'tailwind/tailwind.css',
						to: 'src/css/frontend/tailwind.css',
					},
					{
						from: 'tailwind/postcss.config.js',
						to: 'postcss.config.js',
					},
				],
				devDependencies: {
					'@rtcamp/tailwind-config': '^1.1.0',
					tailwindcss: '^4.3.0',
					'@tailwindcss/postcss': '^4.3.0',
				},
			},
			onEnable: (api) =>
				api.setDefine(tailwindEntry(api), tailwindConst(api), true),
			onDisable: (api) =>
				api.setDefine(tailwindEntry(api), tailwindConst(api), false),
			detect: (api) =>
				true === api.readDefine(tailwindEntry(api), tailwindConst(api)),
		},
		{
			key: 'hmr',
			defaultOn: true,
			label: 'HMR (BrowserSync live reload)',
			description:
				'Live reload in watch mode. Toggling flips ENABLE_HMR in .env.local, which webpack (BrowserSync server) and PHP (client enqueue) both honour. Default on; deps stay installed.',
			// No files or deps: webpack.config.js and Assets.php always ship the
			// code and read the flag. A missing ENABLE_HMR counts as on.
			onEnable: (api) => api.setEnv('.env.local', 'ENABLE_HMR', 'true'),
			onDisable: (api) => api.setEnv('.env.local', 'ENABLE_HMR', 'false'),
			detect: (api) => {
				const value = api.readEnv('.env.local', 'ENABLE_HMR');
				return (
					null === value ||
					!['false', '0', 'no', 'off'].includes(value.toLowerCase())
				);
			},
		},
	],

	// Example sets offered for removal on first run. The module groups share
	// inc/Main.php, so each marks its region with wp:example:<key>. Markers are
	// stripped either way; code and files go only when a set is removed.
	examples: {
		marker: 'wp:example',
		groups: [
			{
				key: 'block-extension',
				label: 'Media-text block extension',
				marker: 'wp:example:block-extension',
				strip: ['inc/Main.php'],
				remove: [
					'inc/Modules/BlockExtensions',
					'patterns/media-text-interactive.php',
					'src/js/frontend/modules/media-text.js',
					'tests/php/inc/Modules/BlockExtensions',
					'tests/js/media-text.test.js',
				],
			},
			{
				key: 'settings',
				label: 'Theme options settings page',
				marker: 'wp:example:settings',
				strip: ['inc/Main.php'],
				// Only the example page: FeaturesSettingsPage in the same directory is
				// core (Settings -> Features) and stays registered in Main::CLASSES.
				remove: [
					'inc/Modules/Settings/ThemeOptions.php',
					'tests/php/inc/Modules/Settings/ThemeOptionsTest.php',
				],
			},
			{
				key: 'shortcode',
				label: 'Author bio shortcode',
				marker: 'wp:example:shortcode',
				strip: ['inc/Main.php'],
				remove: [
					'inc/Modules/Shortcodes',
					'template-parts/author-bio.php',
					'tests/php/inc/Modules/Shortcodes',
				],
			},
			{
				key: 'components',
				label: 'Example components (button, card)',
				remove: ['src/components/button', 'src/components/card'],
			},
			{
				key: 'patterns',
				label: 'Page-creation pattern',
				remove: ['patterns/page-creation-pattern.php'],
			},
		],
	},

	// The engine runs this on first setup only. Setup deletes `project-docs/`, so a
	// theme that lost its `.wp-scaffold.json` skips it too and keeps its own files.
	cleanup: fs.existsSync(path.join(__dirname, '../project-docs'))
		? {
				replace: PROJECT_DOCS.map((file) => ({
					from: `project-docs/${file}`,
					to: file,
				})),
				unset: [
					{
						file: 'package.json',
						keys: ['homepage', 'repository', 'bugs'],
					},
				],
				targets: ['project-docs', ...STARTER_FILES],
			}
		: {},

	docsUrl: 'https://github.com/rtCamp/theme-elementary/blob/main/README.md',
	repoUrl: 'https://github.com/rtCamp/theme-elementary',
};
