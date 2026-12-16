/**
 * External dependencies
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

/**
 * Internal dependencies
 */
const {
	collectConditionalStyles,
	matchesTrigger,
	readTriggerHeader,
	toPhp,
} = require('../../bin/conditional-styles');
const triggerTable = require('../fixtures/conditional-styles/trigger-matches.json');

const PREFIX = 'elementary-theme-';

/**
 * Write a file (and its parent directories) under a base directory.
 *
 * @param {string} base     Base directory.
 * @param {string} relative Relative file path.
 * @param {string} contents File contents.
 */
const write = (base, relative, contents = '') => {
	const file = path.join(base, relative);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, contents);
};

describe('matchesTrigger', () => {
	it.each(triggerTable)(
		'$class against $trigger is $matches',
		({ class: className, trigger, matches }) => {
			expect(matchesTrigger(className, trigger)).toBe(matches);
		}
	);
});

describe('readTriggerHeader', () => {
	it('returns null without a header', () => {
		expect(readTriggerHeader('.a { color: red; }')).toBeNull();
	});

	it('reads a comma-separated list from a line comment', () => {
		expect(
			readTriggerHeader(
				'// Card variations.\n// Loads on: is-style-card*, is-style-tile\n.a {}'
			)
		).toEqual(['is-style-card*', 'is-style-tile']);
	});

	it('reads a block comment header', () => {
		expect(
			readTriggerHeader('/* Loads on: elementary-theme-hero */\n.a {}')
		).toEqual(['elementary-theme-hero']);
	});

	it('ignores a header that follows code', () => {
		expect(
			readTriggerHeader('.a {}\n// Loads on: elementary-theme-hero\n')
		).toBeNull();
	});
});

describe('toPhp', () => {
	it('exports nested arrays, booleans and escaped strings', () => {
		expect(
			toPhp({ list: ['a', "it's \\ ok"], map: { 'x/y': { on: true } } })
		).toBe(
			[
				'array(',
				"\t'list' => array(",
				"\t\t'a',",
				"\t\t'it\\'s \\\\ ok',",
				'\t),',
				"\t'map' => array(",
				"\t\t'x/y' => array(",
				"\t\t\t'on' => true,",
				'\t\t),',
				'\t),',
				')',
			].join('\n')
		);
	});

	it('exports empty arrays inline', () => {
		expect(toPhp({ patterns: [], blocks: {} })).toBe(
			"array(\n\t'patterns' => array(),\n\t'blocks' => array(),\n)"
		);
	});
});

describe('collectConditionalStyles', () => {
	let src;

	beforeEach(() => {
		src = fs.mkdtempSync(path.join(os.tmpdir(), 'elementary-cond-'));
	});

	afterEach(() => {
		fs.rmSync(src, { recursive: true, force: true });
	});

	const collect = () =>
		collectConditionalStyles({ srcDir: src, patternPrefix: PREFIX });

	it('returns an empty manifest when there are no folders', () => {
		expect(collect()).toEqual({
			manifest: { patterns: [], blocks: {} },
			errors: [],
			dependencies: [],
			directories: expect.any(Array),
		});
	});

	it('lists pattern sheets in their index.scss @use order with default triggers', () => {
		write(src, 'patterns/hero.scss', '.elementary-theme-hero {}');
		write(
			src,
			'patterns/cta-banner.scss',
			'.elementary-theme-cta-banner {}'
		);
		write(src, 'patterns/_shared.scss', '');
		write(
			src,
			'patterns/index.scss',
			"@use 'shared';\n@use './cta-banner';\n@use \"hero\" as *;\n"
		);

		const { manifest, errors } = collect();

		expect(errors).toEqual([]);
		expect(manifest.patterns).toEqual([
			{ name: 'cta-banner', triggers: ['elementary-theme-cta-banner'] },
			{ name: 'hero', triggers: ['elementary-theme-hero'] },
		]);
	});

	it('takes triggers from a Loads on header', () => {
		write(
			src,
			'patterns/agenda.scss',
			'// Loads on: elementary-theme-agenda, elementary-theme-schedule\n'
		);
		write(src, 'patterns/index.scss', "@use 'agenda';\n");

		expect(collect().manifest.patterns).toEqual([
			{
				name: 'agenda',
				triggers: [
					'elementary-theme-agenda',
					'elementary-theme-schedule',
				],
			},
		]);
	});

	it('lists block style sheets and flags base.scss', () => {
		write(src, 'blocks/core/group/_layout.scss', '');
		write(src, 'blocks/core/group/base.scss', '');
		write(
			src,
			'blocks/core/group/card.scss',
			'// Loads on: is-style-card*\n'
		);
		write(src, 'blocks/core/group/callout.scss', '');
		write(
			src,
			'blocks/core/group/index.scss',
			"@use 'layout';\n@use 'base';\n@use 'callout';\n@use 'card';\n"
		);
		write(src, 'blocks/core/navigation/index.scss', '.x {}');

		const { manifest, errors } = collect();

		expect(errors).toEqual([]);
		expect(manifest.blocks).toEqual({
			'core/group': {
				base: true,
				styles: [
					{ name: 'callout', triggers: ['is-style-callout'] },
					{ name: 'card', triggers: ['is-style-card*'] },
				],
			},
		});
	});

	it('fails when a sheet is not used by its index.scss', () => {
		write(src, 'patterns/hero.scss', '');
		write(src, 'patterns/orphan.scss', '');
		write(src, 'patterns/index.scss', "@use 'hero';\n");
		write(src, 'blocks/core/group/card.scss', '');

		const { errors } = collect();

		expect(errors).toEqual([
			expect.stringContaining('patterns/orphan.scss'),
			expect.stringContaining('blocks/core/group/card.scss'),
		]);
		expect(errors[0]).toContain('patterns/index.scss');
		expect(errors[1]).toContain('blocks/core/group/index.scss');
	});

	it('fails on an invalid trigger class', () => {
		write(
			src,
			'patterns/hero.scss',
			'// Loads on: 9lives, a*b, ok-class\n'
		);
		write(src, 'patterns/index.scss', "@use 'hero';\n");

		const { errors } = collect();

		expect(errors).toHaveLength(2);
		expect(errors[0]).toContain('"9lives"');
		expect(errors[1]).toContain('"a*b"');
	});

	it('fails on an empty Loads on header', () => {
		write(src, 'patterns/hero.scss', '// Loads on:\n');
		write(src, 'patterns/index.scss', "@use 'hero';\n");

		expect(collect().errors).toEqual([
			expect.stringContaining('no trigger classes'),
		]);
	});

	it('fails on base.scss without a conditional sheet', () => {
		write(src, 'blocks/core/group/base.scss', '');
		write(src, 'blocks/core/group/index.scss', "@use 'base';\n");

		expect(collect().errors).toEqual([
			expect.stringContaining('blocks/core/group/base.scss'),
		]);
	});

	it('fails on a sheet name that is not a valid slug', () => {
		write(src, 'patterns/Hero_Banner.scss', '');
		write(src, 'patterns/index.scss', "@use 'Hero_Banner';\n");

		expect(collect().errors).toEqual([
			expect.stringContaining('patterns/Hero_Banner.scss'),
		]);
	});

	it('reports every source file it read as a dependency', () => {
		write(src, 'patterns/hero.scss', '');
		write(src, 'patterns/index.scss', "@use 'hero';\n");

		expect(collect().dependencies).toEqual(
			expect.arrayContaining([
				path.join(src, 'patterns', 'hero.scss'),
				path.join(src, 'patterns', 'index.scss'),
			])
		);
	});
});
