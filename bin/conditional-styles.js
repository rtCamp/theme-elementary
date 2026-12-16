/**
 * Conditional styles: build-time manifest for selective style loading.
 *
 * Reads the conditional stylesheets under `src/css/frontend/`:
 *
 * - `patterns/<pattern>.scss`, triggered by `<prefix><pattern>`;
 * - `blocks/<namespace>/<block>/<style>.scss`, triggered by `is-style-<style>`,
 *   plus an optional `blocks/<namespace>/<block>/base.scss` that every
 *   instance of the block needs.
 *
 * A `// Loads on: class-a, class-b*` comment at the top of a sheet replaces
 * its default trigger. Webpack already builds each of these files on its own
 * (see readAllFileEntries() in webpack.config.js); this module only describes
 * them, writing `assets/build/css/conditional-styles.php` for
 * `Core\ConditionalStyles` to read at runtime. The manifest is a PHP array so
 * opcache keeps it, with no JSON decoding per request.
 *
 * The build fails when a sheet is missing from its folder's `index.scss`
 * (the editor canvas and the default mode load `index.css`, so the sheet's
 * rules would be missing there), when a trigger is not a valid class name, or
 * when a block folder has `base.scss` but no conditional sheet.
 *
 * Trigger matching must stay identical to
 * `Core\ConditionalStyles::matches_trigger()`; both are tested against
 * tests/fixtures/conditional-styles/trigger-matches.json.
 */

/**
 * External dependencies
 */
const fs = require('fs');
const path = require('path');

/**
 * Manifest file, relative to the build directory (assets/build).
 *
 * @type {string}
 */
const MANIFEST_FILE = 'css/conditional-styles.php';

/**
 * Sheet and folder names: lowercase letters, digits and dashes.
 *
 * @type {RegExp}
 */
const SLUG = /^[a-z0-9][a-z0-9-]*$/;

/**
 * A CSS class name, optionally ending in `*` to match any class with that prefix.
 *
 * @type {RegExp}
 */
const TRIGGER = /^-?[_a-zA-Z][_a-zA-Z0-9-]*\*?$/;

/**
 * File names in a folder with a role other than "conditional sheet".
 *
 * @type {string[]}
 */
const RESERVED = ['index', 'base'];

/**
 * Whether a class on a block matches a trigger.
 *
 * A trigger matches the class itself and its BEM children (`<trigger>__…`,
 * `<trigger>--…`). A trigger ending in `*` matches any class starting with
 * the part before the `*`.
 *
 * @param {string} className A single class from the block's className attribute.
 * @param {string} trigger   Trigger class.
 * @return {boolean} Whether the class matches.
 */
const matchesTrigger = (className, trigger) => {
	if (!className || !trigger) {
		return false;
	}

	if (trigger.endsWith('*')) {
		return className.startsWith(trigger.slice(0, -1));
	}

	return (
		className === trigger ||
		className.startsWith(`${trigger}__`) ||
		className.startsWith(`${trigger}--`)
	);
};

/**
 * Read the `Loads on:` header of a sheet.
 *
 * Only the leading comment lines count: a header after the first rule is
 * ignored, so a comment further down cannot change when a sheet loads.
 *
 * @param {string} source Sheet source.
 * @return {string[]|null} Trigger classes, or null without a header.
 */
const readTriggerHeader = (source) => {
	for (const rawLine of source.split(/\r?\n/)) {
		const line = rawLine.trim();

		if ('' === line) {
			continue;
		}

		if (!/^(\/\/|\/\*|\*)/.test(line)) {
			return null;
		}

		const match = line.match(/Loads on:(.*?)(\*\/)?$/);

		if (match) {
			return match[1]
				.split(',')
				.map((trigger) => trigger.trim())
				.filter(Boolean);
		}
	}

	return null;
};

/**
 * Read the sheets an index.scss pulls in with `@use`, in order.
 *
 * Only sibling sheets count (`@use 'card'`, `@use './card'`, `@use '_card'`);
 * paths into other folders are skipped.
 *
 * @param {string} source index.scss source.
 * @return {string[]} Sheet names without underscore or extension.
 */
const readUseOrder = (source) => {
	const names = [];
	const pattern = /@use\s+['"]([^'"]+)['"]/g;
	let match;

	while ((match = pattern.exec(source))) {
		const request = match[1].replace(/^\.\//, '');

		if (request.includes('/') || request.includes(':')) {
			continue;
		}

		names.push(request.replace(/^_/, '').replace(/\.s[ac]ss$/, ''));
	}

	return names;
};

/**
 * Format a path for messages, relative to the source directory.
 *
 * @param {string} srcDir Source directory.
 * @param {string} file   Absolute path.
 * @return {string} Relative path with forward slashes.
 */
const display = (srcDir, file) =>
	path.relative(srcDir, file).split(path.sep).join('/');

/**
 * Describe the conditional sheets of one folder.
 *
 * @param {Object}                   args                Arguments.
 * @param {string}                   args.srcDir         Source directory, for messages.
 * @param {string}                   args.dir            Folder to read.
 * @param {(name: string) => string} args.defaultTrigger Maps a sheet name to its default trigger.
 * @param {boolean}                  args.allowBase      Whether base.scss has a meaning here.
 * @param {string[]}                 args.errors         Collected errors (appended to).
 * @param {string[]}                 args.dependencies   Files read (appended to).
 * @return {{sheets: Array<{name: string, triggers: string[]}>, base: boolean}} Folder description.
 */
const describeFolder = ({
	srcDir,
	dir,
	defaultTrigger,
	allowBase,
	errors,
	dependencies,
}) => {
	const files = fs
		.readdirSync(dir, { withFileTypes: true })
		.filter(
			(entry) =>
				entry.isFile() &&
				/\.scss$/.test(entry.name) &&
				!entry.name.startsWith('_') &&
				!entry.name.startsWith('.')
		)
		.map((entry) => entry.name.replace(/\.scss$/, ''))
		.sort();

	const hasBase = allowBase && files.includes('base');
	const names = files.filter((name) => !RESERVED.includes(name));

	if (0 === names.length) {
		if (hasBase) {
			errors.push(
				`${display(srcDir, path.join(dir, 'base.scss'))}: base.scss only applies when the folder has a conditional sheet; move its rules into index.scss.`
			);
		}

		return { sheets: [], base: false };
	}

	const indexFile = path.join(dir, 'index.scss');
	let useOrder = [];

	if (fs.existsSync(indexFile)) {
		dependencies.push(indexFile);
		useOrder = readUseOrder(fs.readFileSync(indexFile, 'utf8'));
	}

	const sheets = [];

	for (const name of names) {
		const file = path.join(dir, `${name}.scss`);
		const shown = display(srcDir, file);

		dependencies.push(file);

		if (!SLUG.test(name)) {
			errors.push(
				`${shown}: sheet names must be lowercase letters, digits and dashes.`
			);
			continue;
		}

		if (!useOrder.includes(name)) {
			errors.push(
				`${shown}: add \`@use '${name}';\` to ${display(srcDir, indexFile)}, which the editor and the default loading mode use.`
			);
			continue;
		}

		const header = readTriggerHeader(fs.readFileSync(file, 'utf8'));

		if (header && 0 === header.length) {
			errors.push(
				`${shown}: the Loads on: header lists no trigger classes.`
			);
			continue;
		}

		const triggers = header || [defaultTrigger(name)];
		const invalid = triggers.filter((trigger) => !TRIGGER.test(trigger));

		for (const trigger of invalid) {
			errors.push(
				`${shown}: "${trigger}" is not a valid trigger class (a class name, optionally ending in *).`
			);
		}

		if (0 === invalid.length) {
			sheets.push({ name, triggers });
		}
	}

	sheets.sort((a, b) => useOrder.indexOf(a.name) - useOrder.indexOf(b.name));

	return { sheets, base: hasBase };
};

/**
 * List the subfolders of a directory with valid slug names.
 *
 * @param {string} dir Directory.
 * @return {string[]} Folder names, sorted.
 */
const subfolders = (dir) =>
	fs.existsSync(dir)
		? fs
				.readdirSync(dir, { withFileTypes: true })
				.filter((entry) => entry.isDirectory() && SLUG.test(entry.name))
				.map((entry) => entry.name)
				.sort()
		: [];

/**
 * Collect the conditional styles manifest from the frontend CSS sources.
 *
 * @param {Object} options               Options.
 * @param {string} options.srcDir        The `src/css/frontend` directory.
 * @param {string} options.patternPrefix Class prefix of pattern triggers.
 * @return {{manifest: Object, errors: string[], dependencies: string[], directories: string[]}} Result.
 */
const collectConditionalStyles = ({ srcDir, patternPrefix }) => {
	const errors = [];
	const dependencies = [];
	const manifest = { patterns: [], blocks: {} };
	const patternsDir = path.join(srcDir, 'patterns');
	const blocksDir = path.join(srcDir, 'blocks');
	const directories = [patternsDir, blocksDir];

	if (fs.existsSync(patternsDir)) {
		manifest.patterns = describeFolder({
			srcDir,
			dir: patternsDir,
			defaultTrigger: (name) => `${patternPrefix}${name}`,
			allowBase: false,
			errors,
			dependencies,
		}).sheets;
	}

	for (const namespace of subfolders(blocksDir)) {
		for (const block of subfolders(path.join(blocksDir, namespace))) {
			const dir = path.join(blocksDir, namespace, block);
			directories.push(dir);

			const { sheets, base } = describeFolder({
				srcDir,
				dir,
				defaultTrigger: (name) => `is-style-${name}`,
				allowBase: true,
				errors,
				dependencies,
			});

			if (sheets.length > 0) {
				manifest.blocks[`${namespace}/${block}`] = {
					base,
					styles: sheets,
				};
			}
		}
	}

	return { manifest, errors, dependencies, directories };
};

/**
 * Export a JSON-like value as PHP array syntax.
 *
 * @param {Object|Array|string|number|boolean} value  Value to export.
 * @param {number}                             indent Current indent depth.
 * @return {string} PHP source.
 */
const toPhp = (value, indent = 0) => {
	if (typeof value === 'string') {
		return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
	}

	if (typeof value === 'boolean' || typeof value === 'number') {
		return String(value);
	}

	const isList = Array.isArray(value);
	const keys = isList ? value.map((_, i) => i) : Object.keys(value);

	if (0 === keys.length) {
		return 'array()';
	}

	const pad = '\t'.repeat(indent + 1);
	const lines = keys.map((key) => {
		const item = toPhp(value[key], indent + 1);

		return isList
			? `${pad}${item},`
			: `${pad}${toPhp(String(key))} => ${item},`;
	});

	return `array(\n${lines.join('\n')}\n${'\t'.repeat(indent)})`;
};

/**
 * Webpack plugin that writes the conditional styles manifest.
 *
 * Add it to the compiler that builds `src/css`. Validation problems are
 * reported as compilation errors, which fail `npm run build:*`.
 */
class ConditionalStylesPlugin {
	/**
	 * @param {Object} options               Options.
	 * @param {string} options.srcDir        The `src/css/frontend` directory.
	 * @param {string} options.buildDir      The build directory (assets/build).
	 * @param {string} options.patternPrefix Class prefix of pattern triggers.
	 */
	constructor({ srcDir, buildDir, patternPrefix }) {
		this.srcDir = srcDir;
		this.buildDir = buildDir;
		this.patternPrefix = patternPrefix;
	}

	/**
	 * @param {import('webpack').Compiler} compiler Webpack compiler.
	 */
	apply(compiler) {
		const { webpack } = compiler;

		compiler.hooks.thisCompilation.tap(
			'ConditionalStylesPlugin',
			(compilation) => {
				compilation.hooks.processAssets.tap(
					{
						name: 'ConditionalStylesPlugin',
						stage: webpack.Compilation
							.PROCESS_ASSETS_STAGE_ADDITIONS,
					},
					() => {
						const { manifest, errors, dependencies, directories } =
							collectConditionalStyles({
								srcDir: this.srcDir,
								patternPrefix: this.patternPrefix,
							});

						dependencies.forEach((file) =>
							compilation.fileDependencies.add(file)
						);
						directories.forEach((dir) =>
							compilation.contextDependencies.add(dir)
						);

						for (const message of errors) {
							compilation.errors.push(
								new webpack.WebpackError(
									`Conditional styles: ${message}`
								)
							);
						}

						if (errors.length > 0) {
							return;
						}

						const outputFile = path.relative(
							compilation.outputOptions.path,
							path.join(this.buildDir, MANIFEST_FILE)
						);

						compilation.emitAsset(
							outputFile.split(path.sep).join('/'),
							new webpack.sources.RawSource(
								`<?php\n// Generated by bin/conditional-styles.js. Do not edit.\nreturn ${toPhp(manifest)};\n`
							)
						);
					}
				);
			}
		);
	}
}

module.exports = {
	ConditionalStylesPlugin,
	MANIFEST_FILE,
	collectConditionalStyles,
	matchesTrigger,
	readTriggerHeader,
	toPhp,
};
