/**
 * External dependencies
 */
const fs = require('fs');
const path = require('path');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');
const webpack = require('webpack');
const rtlcss = require('rtlcss');
const { optimize: svgoOptimize } = require('svgo');

/**
 * Internal dependencies
 */
const { ConditionalStylesPlugin } = require('./bin/conditional-styles');

/**
 * Tailwind (opt-in). The theme.json token plugin is wired only when the entry
 * file exists; the build skips it otherwise. Runtime enqueue is gated separately
 * on ELEMENTARY_THEME_ENABLE_TAILWIND (see functions.php / Assets.php).
 */
const tailwindEntry = path.resolve(
	process.cwd(),
	'src',
	'css',
	'frontend',
	'tailwind.css'
);
let GenerateTailwindThemePlugin = null;
if (fs.existsSync(tailwindEntry)) {
	try {
		({ GenerateTailwindThemePlugin } = require('@rtcamp/tailwind-config'));
	} catch {
		// @rtcamp/tailwind-config not installed; skip the theme.json token plugin
		// (Tailwind utilities still compile via PostCSS).
	}
}

const isHot = process.argv.includes('--hot');
const isWatch =
	process.argv.includes('--watch') || process.argv.includes('watch') || isHot;

if (isWatch) {
	/*
	 * `quiet: true` suppresses dotenv's per-run "injecting env" banner, which is
	 * noisy on every rebuild in watch mode.
	 */
	require('dotenv').config({ path: '.env.local', quiet: true });
}

// HMR (BrowserSync) master switch read from .env.local (ENABLE_HMR), defaulting
// on; only an explicit off value disables it. Mirrors is_hmr_enabled() in
// inc/Core/Assets.php so one flag controls both the BrowserSync server (here)
// and its client enqueue (PHP).
const hmrFlag = String(process.env.ENABLE_HMR || '').toLowerCase();
const isHmrEnabled = !['false', '0', 'no', 'off'].includes(hmrFlag);

const DEFAULT_BS_PORT = 3001;

/**
 * Parse a TCP port from an env value, falling back when it is missing or not a
 * valid port number (1–65535).
 *
 * @param {string|undefined} value    Raw env value.
 * @param {number}           fallback Port to use when `value` is invalid.
 * @return {number} A valid port.
 */
const toPort = (value, fallback) => {
	// Digits only: parseInt would read '8888foo' as 8888, and Number would accept hex.
	const port = /^\d+$/.test(String(value ?? '')) ? Number(value) : NaN;
	return Number.isInteger(port) && port >= 1 && port <= 65535
		? port
		: fallback;
};

const bsPort = toPort(process.env.BS_PORT, DEFAULT_BS_PORT);

/**
 * WordPress dependencies
 */
const [
	scriptConfig,
	moduleConfig,
] = require('@wordpress/scripts/config/webpack.config');

/**
 * Resolve a project-relative path from the current working directory.
 *
 * @param {...string} parts Path segments.
 * @return {string} Absolute path.
 */
const rootPath = (...parts) => path.resolve(process.cwd(), ...parts);

/**
 * Get a webpack plugin constructor name.
 *
 * The config filters by constructor name when it needs to remove or adjust a
 * plugin supplied by `@wordpress/scripts`.
 *
 * @param {Object} plugin Webpack plugin instance.
 * @return {string} Plugin constructor name.
 */
const getPluginName = (plugin) => plugin.constructor.name;

/**
 * Create a predicate that matches one webpack plugin constructor name.
 *
 * @param {string} pluginName Plugin constructor name to match.
 * @return {Function} Predicate for `Array.prototype.filter`.
 */
const isPlugin = (pluginName) => (plugin) =>
	getPluginName(plugin) === pluginName;

/**
 * Create a predicate that excludes one webpack plugin constructor name.
 *
 * @param {string} pluginName Plugin constructor name to exclude.
 * @return {Function} Predicate for `Array.prototype.filter`.
 */
const isNotPlugin = (pluginName) => (plugin) =>
	getPluginName(plugin) !== pluginName;

/**
 * Create a predicate that excludes multiple webpack plugin constructor names.
 *
 * @param {string[]} pluginNames Plugin constructor names to exclude.
 * @return {Function} Predicate for `Array.prototype.filter`.
 */
const isNotOneOfPlugins = (pluginNames) => (plugin) =>
	!pluginNames.includes(getPluginName(plugin));

/**
 * Context subdirectories scanned for entry points.
 *
 * @type {string[]}
 */
const CONTEXT_DIRS = ['frontend', 'admin', 'editor'];
const ASSETS_BUILD_DIR = rootPath('assets', 'build');
const JS_BUILD_DIR = rootPath('assets', 'build', 'js');
const CSS_FILENAME = '../css/[name].css';
const FRONTEND_AND_ADMIN_DIRS = ['frontend', 'admin'];
const EDITOR_DIRS = ['editor'];
const MODULES_DIR = 'modules';
const COMPONENTS_DIR = rootPath('src', 'components');

/**
 * Class prefix of pattern style triggers: `src/css/frontend/patterns/hero.scss`
 * loads on `elementary-theme-hero`. `npm run init` renames it with the theme.
 *
 * @type {string}
 */
const PATTERN_TRIGGER_PREFIX = 'elementary-theme-';
const STYLE_ONLY_IGNORED_PLUGINS = [
	'DependencyExtractionWebpackPlugin',
	'RtlCssPlugin',
];
const BROWSER_SYNC_FILES = [
	'assets/build/css/**/*.css',
	'assets/build/js/frontend/**/*.js',
	'assets/build/js/modules/**/*.js',
	'**/*.php',
	'!vendor/**',
	'!assets/build/**/*.php',
	'**/*.html',
	'!assets/build/**/*.map',
	'!assets/build/**/*.hot-update.*',
];

/**
 * Read all file entries by scanning context subdirectories.
 *
 * Recursively scans each context subdirectory (frontend/, admin/, editor/)
 * inside the given directory, collecting files whose names do not start with
 * `_` or `.`. If none of the context subdirectories exist, the directory
 * itself is scanned recursively instead.
 *
 * If two files resolve to the same entry key, the first file is kept and a
 * warning is emitted. This covers same-name files differing only by extension
 * (e.g. `foo.js` + `foo.ts`).
 *
 * Note: directory entries are read with `withFileTypes`, whose dirents do not
 * resolve symlinks — a symlinked subdirectory reports `isDirectory() === false`
 * and is silently skipped rather than walked. Use real directories under `src/`.
 *
 * @param {string}   dir                 Base directory to scan.
 * @param {Object}   options             Options.
 * @param {string[]} options.excludeDirs Directory names to skip during recursion.
 * @param {string[]} options.contextDirs Context directory names to scan.
 * @return {Object} Object mapping entry names to file paths.
 */
const readAllFileEntries = (
	dir,
	{ contextDirs = CONTEXT_DIRS, excludeDirs = [] } = {}
) => {
	const entries = {};

	if (!fs.existsSync(dir)) {
		return entries;
	}

	const resolvedDir = path.resolve(dir);

	const contextPaths = contextDirs
		.map((ctx) => path.join(resolvedDir, ctx))
		.filter((ctxPath) => fs.existsSync(ctxPath));

	const dirsToScan = contextPaths.length > 0 ? contextPaths : [resolvedDir];

	const useNamespace = contextPaths.length > 0;

	const addEntry = (entryName, fullPath) => {
		if (entries[entryName]) {
			// Keep first discovery stable, but surface collisions for debugging.
			// eslint-disable-next-line no-console
			console.warn(
				`Duplicate webpack entry "${entryName}" ignored: ${fullPath} (keeping ${entries[entryName]})`
			);
			return;
		}

		entries[entryName] = fullPath;
	};

	const scanDirectory = (scanRoot, currentDir, entryPrefix = '') => {
		fs.readdirSync(currentDir, { withFileTypes: true }).forEach((entry) => {
			if (entry.name.startsWith('_') || entry.name.startsWith('.')) {
				return;
			}

			if (entry.isDirectory() && excludeDirs.includes(entry.name)) {
				return;
			}

			const fullPath = path.join(currentDir, entry.name);

			if (entry.isDirectory()) {
				scanDirectory(scanRoot, fullPath, entryPrefix);
				return;
			}

			const relativePath = path
				.relative(scanRoot, fullPath)
				.replace(/\.[^/.]+$/, '')
				.split(path.sep)
				.join('/');

			addEntry(`${entryPrefix}${relativePath}`, fullPath);
		});
	};

	for (const scanDir of dirsToScan) {
		const prefix = useNamespace ? `${path.basename(scanDir)}/` : '';
		scanDirectory(scanDir, scanDir, prefix);
	}

	return entries;
};

/**
 * Read component entry files from src/components/{component}/{component}.{ext}.
 *
 * Note: if more than one file matches the component basename (e.g. both
 * `card.js` and `card.ts` exist), the first match returned by `readdirSync`
 * wins — keep one entry file per component. Component directories are read with
 * `withFileTypes`, so a symlinked component folder is skipped (reported as a
 * non-directory) rather than scanned.
 *
 * @param {string} dir     Component source directory.
 * @param {RegExp} pattern File extension pattern to match.
 * @return {Object} Object mapping component entry names to file paths.
 */
const getComponentEntries = (
	dir = COMPONENTS_DIR,
	pattern = /\.(js|s[ac]ss)$/
) => {
	const entries = {};

	if (!fs.existsSync(dir)) {
		return entries;
	}

	fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
		if (
			!entry.isDirectory() ||
			entry.name.startsWith('_') ||
			entry.name.startsWith('.')
		) {
			return;
		}

		const componentFile = path.join(dir, entry.name, entry.name);
		const matchedFile = fs
			.readdirSync(path.join(dir, entry.name), { withFileTypes: true })
			.find((file) => {
				if (!file.isFile() || !pattern.test(file.name)) {
					return false;
				}

				return (
					path
						.join(dir, entry.name, file.name)
						.replace(/\.[^/.]+$/, '') === componentFile
				);
			});

		if (matchedFile) {
			entries[`components/${entry.name}`] = path.join(
				dir,
				entry.name,
				matchedFile.name
			);
		}
	});

	return entries;
};

class CleanBuildPlugin {
	static cleaned = false;

	/**
	 * Clean the full build directory once when webpack starts.
	 *
	 * Multiple compilers share this plugin through `sharedConfig`; the static
	 * flag prevents watch rebuilds or sibling compilers from deleting each
	 * other's freshly emitted assets.
	 *
	 * @param {import('webpack').Compiler} compiler Webpack compiler.
	 */
	apply(compiler) {
		const clean = () => {
			if (CleanBuildPlugin.cleaned) {
				return;
			}

			CleanBuildPlugin.cleaned = true;
			fs.rmSync(ASSETS_BUILD_DIR, {
				force: true,
				recursive: true,
			});
		};

		compiler.hooks.beforeRun.tap('CleanBuildPlugin', clean);
		compiler.hooks.watchRun.tap('CleanBuildPlugin', clean);
	}
}

class CssAssetRtlPlugin {
	/**
	 * Emit an RTL counterpart next to every compiled CSS asset.
	 *
	 * The stock WordPress RTL plugin writes `[name]-rtl.css` relative to the
	 * JavaScript output path. This plugin derives the RTL filename from the
	 * actual emitted CSS asset path, keeping files under `assets/build/css`.
	 *
	 * @param {import('webpack').Compiler} compiler Webpack compiler.
	 */
	apply(compiler) {
		compiler.hooks.compilation.tap('CssAssetRtlPlugin', (compilation) => {
			compilation.hooks.processAssets.tap(
				{
					name: 'CssAssetRtlPlugin',
					stage: compilation.PROCESS_ASSETS_STAGE_OPTIMIZE,
				},
				() => {
					for (const filename of Object.keys(compilation.assets)) {
						if (
							path.extname(filename) !== '.css' ||
							filename.endsWith('-rtl.css')
						) {
							continue;
						}

						const rtlFilename = filename.replace(
							/\.css$/,
							'-rtl.css'
						);

						if (compilation.assets[rtlFilename]) {
							continue;
						}

						compilation.assets[rtlFilename] =
							new webpack.sources.RawSource(
								rtlcss.process(
									compilation.assets[filename].source()
								)
							);
					}
				}
			);
		});
	}
}

class CssAssetMetadataPlugin {
	/**
	 * Emit a minimal WordPress asset metadata file next to each component CSS file.
	 *
	 * @param {import('webpack').Compiler} compiler Webpack compiler.
	 */
	apply(compiler) {
		compiler.hooks.compilation.tap(
			'CssAssetMetadataPlugin',
			(compilation) => {
				compilation.hooks.processAssets.tap(
					{
						name: 'CssAssetMetadataPlugin',
						stage: compilation.PROCESS_ASSETS_STAGE_ADDITIONS,
					},
					() => {
						for (const filename of Object.keys(
							compilation.assets
						)) {
							if (
								path.extname(filename) !== '.css' ||
								filename.endsWith('-rtl.css') ||
								!filename.includes('/components/')
							) {
								continue;
							}

							const assetFilename = filename.replace(
								/\.css$/,
								'.asset.php'
							);

							compilation.assets[assetFilename] =
								new webpack.sources.RawSource(
									`<?php return array('dependencies' => array(), 'version' => '${compilation.hash}');\n`
								);
						}
					}
				);
			}
		);
	}
}

/**
 * Force MiniCssExtractPlugin to emit CSS into the sibling CSS build directory.
 *
 * @param {Object} plugin Webpack plugin instance.
 * @return {Object} The same plugin instance.
 */
const setCssOutputPath = (plugin) => {
	if (isPlugin('MiniCssExtractPlugin')(plugin)) {
		plugin.options.filename = CSS_FILENAME;
	}

	return plugin;
};

/**
 * Disable WDS/Fast Refresh behavior for compilers that should write files only.
 *
 * `wp-scripts --hot` injects webpack-dev-server and React Refresh into the
 * base script config. Frontend JS, standalone CSS, and module builds need to
 * keep writing files to disk without subscribing to editor HMR.
 *
 * @param {Object} config Webpack config.
 * @return {Object} Webpack config without Fast Refresh/WDS behavior.
 */
const withoutFastRefresh = (config) => ({
	...config,
	devServer: false,
	optimization: {
		...config.optimization,
		runtimeChunk: false,
	},
	plugins: config.plugins.filter(isNotPlugin('ReactRefreshPlugin')),
});

/**
 * Copy static theme assets into the build directory.
 *
 * SVG files are optimized during copy; invalid or unsupported SVGs fall back to
 * their original content so a bad asset does not break the whole build.
 *
 * @return {CopyWebpackPlugin} Copy plugin instance.
 */
const getCopyPlugin = () =>
	new CopyWebpackPlugin({
		patterns: [
			{
				from: rootPath('src', 'fonts'),
				to: rootPath('assets', 'build', 'fonts'),
				noErrorOnMissing: true,
				globOptions: { ignore: ['**/.*'] },
			},
			{
				from: rootPath('src', 'images', 'svg'),
				to: rootPath('assets', 'build', 'images', 'svg'),
				noErrorOnMissing: true,
				filter: (resourcePath) =>
					path.extname(resourcePath).toLowerCase() === '.svg',
				transform: {
					transformer(content, absoluteFrom) {
						try {
							const result = svgoOptimize(content.toString());

							if (
								typeof result?.data === 'string' &&
								result.data.length > 0
							) {
								return result.data;
							}

							// eslint-disable-next-line no-console
							console.warn(
								`SVGO produced no optimized output for ${absoluteFrom}. Copying original content instead.`
							);
							return content;
						} catch (error) {
							// eslint-disable-next-line no-console
							console.warn(
								`SVGO failed for ${absoluteFrom}: ${error.message}. Copying original content instead.`
							);
							return content;
						}
					},
				},
			},
		],
	});

/**
 * Create BrowserSync only for watch mode.
 *
 * BrowserSync watches frontend-facing build files and template files. Generated
 * PHP asset manifests are excluded so CSS changes can be injected without a
 * full page reload.
 *
 * @return {Array} BrowserSync plugin instances.
 */
const getBrowserSyncPlugins = () => {
	if (!isWatch || !isHmrEnabled) {
		return [];
	}

	const BrowserSyncPlugin = require('browser-sync-webpack-plugin');

	return [
		new BrowserSyncPlugin(
			{
				port: bsPort,
				...(process.env.WP_HOST ? { host: process.env.WP_HOST } : {}),
				...(process.env.WP_SSL_KEY && process.env.WP_SSL_CERT
					? {
							https: {
								key: process.env.WP_SSL_KEY,
								cert: process.env.WP_SSL_CERT,
							},
						}
					: {}),
				files: BROWSER_SYNC_FILES,
				notify: false,
				open: false,
				logSnippet: false,
				ghostMode: false,
			},
			{
				injectCss: true,
			}
		),
	];
};

// Extend the default config.
const sharedConfig = {
	...scriptConfig,
	watchOptions: {
		...(scriptConfig.watchOptions || {}),
		/*
		 * assets/build/** must be ignored to prevent an infinite rebuild loop:
		 * Tailwind v4's content detection treats build output as potential template
		 * files, so without this, each webpack emit triggers another rebuild.
		 */
		ignored: [
			'**/node_modules/**',
			path.resolve(process.cwd(), 'assets', 'build', '**'),
		],
	},
	output: {
		path: JS_BUILD_DIR,
		filename: '[name].js',
		chunkFilename: '[name].js',
	},
	plugins: [
		new CleanBuildPlugin(),
		/*
		 * Strip wp-scripts' inherited CopyPlugin (its actual class is `CopyPlugin`,
		 * not `CopyWebpackPlugin` — that's just wp-scripts' import alias). It would
		 * otherwise copy block.json/render.php from src/blocks/ into the JS output
		 * at assets/build/js/blocks/, which is redundant — block compilation is
		 * owned by the dedicated `build:blocks` script and lands in
		 * assets/build/blocks/. Keep all other inherited plugins.
		 */
		...scriptConfig.plugins
			.filter(isNotPlugin('CopyPlugin'))
			.map(setCssOutputPath),
		new RemoveEmptyScriptsPlugin(),
	],
	optimization: {
		...scriptConfig.optimization,
		splitChunks: {
			...scriptConfig.optimization.splitChunks,
		},
		minimizer: scriptConfig.optimization.minimizer.concat([
			new CssMinimizerPlugin(),
		]),
	},
};

const sharedNonHotConfig = withoutFastRefresh(sharedConfig);

// CSS / SCSS entry points from src/css/{frontend,admin,editor}/.
const styles = {
	...sharedNonHotConfig,
	entry: () => readAllFileEntries('./src/css'),
	module: {
		...sharedNonHotConfig.module,
	},
	plugins: [
		...sharedNonHotConfig.plugins.filter(
			isNotOneOfPlugins(STYLE_ONLY_IGNORED_PLUGINS)
		),
		...(GenerateTailwindThemePlugin
			? [new GenerateTailwindThemePlugin()]
			: []),
		new CssAssetRtlPlugin(),
		new ConditionalStylesPlugin({
			srcDir: rootPath('src', 'css', 'frontend'),
			buildDir: ASSETS_BUILD_DIR,
			patternPrefix: PATTERN_TRIGGER_PREFIX,
		}),
	],
};

// Standard JS entry points from src/js/{frontend,admin,editor}/.
const scripts = {
	...sharedNonHotConfig,
	entry: () =>
		readAllFileEntries('./src/js', {
			contextDirs: FRONTEND_AND_ADMIN_DIRS,
			excludeDirs: [MODULES_DIR],
		}),
	plugins: [
		...sharedNonHotConfig.plugins.filter(isNotPlugin('RtlCssPlugin')),
		getCopyPlugin(),
		new CssAssetRtlPlugin(),
		...getBrowserSyncPlugins(),
	],
};

// Component JS entry points from src/components/{component}/{component}.js.
const componentScripts = {
	...sharedNonHotConfig,
	entry: () => getComponentEntries(COMPONENTS_DIR, /\.js$/),
	plugins: [
		...sharedNonHotConfig.plugins.filter(isNotPlugin('RtlCssPlugin')),
	],
};

// Component SCSS entry points from src/components/{component}/{component}.scss.
const componentStyles = {
	...sharedNonHotConfig,
	entry: () => getComponentEntries(COMPONENTS_DIR, /\.s[ac]ss$/),
	module: {
		...sharedNonHotConfig.module,
	},
	plugins: [
		...sharedNonHotConfig.plugins.filter(
			isNotOneOfPlugins(STYLE_ONLY_IGNORED_PLUGINS)
		),
		new CssAssetMetadataPlugin(),
		new CssAssetRtlPlugin(),
	],
};

// Editor JS entry points keep webpack-dev-server HMR/Fast Refresh.
const editorScripts = {
	...sharedConfig,
	entry: () =>
		readAllFileEntries('./src/js', {
			contextDirs: EDITOR_DIRS,
			excludeDirs: [MODULES_DIR],
		}),
	plugins: [
		...sharedConfig.plugins.filter(isNotPlugin('RtlCssPlugin')),
		new CssAssetRtlPlugin(),
	],
};

// Interactivity API module entry points from src/js/frontend/modules/.
const moduleScripts = {
	...moduleConfig,
	devServer: false,
	entry: () => readAllFileEntries('./src/js/frontend/modules'),
	output: {
		...moduleConfig.output,
		path: rootPath('assets', 'build', 'js', 'modules'),
		filename: '[name].js',
		chunkFilename: '[name].js',
	},
};

const configs = [
	scripts,
	componentScripts,
	editorScripts,
	styles,
	componentStyles,
	moduleScripts,
];

module.exports = configs;
// Exposed for tests/js/webpack-config.test.js; webpack itself only reads `configs`.
module.exports.getComponentEntries = getComponentEntries;
module.exports.readAllFileEntries = readAllFileEntries;
module.exports.toPort = toPort;
