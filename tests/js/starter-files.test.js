/** Check what a new theme gets from the starter, by both install routes. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');
// First setup removes this test; skip it in case a theme kept it.
const inStarter = !fs.existsSync(path.join(root, '.wp-scaffold.json'));

const read = (...segments) => fs.readFileSync(path.join(...segments), 'utf8');

const clonedFiles = () =>
	execFileSync(
		'git',
		['ls-files', '--cached', '--others', '--exclude-standard'],
		{ cwd: root, encoding: 'utf8' }
	)
		.trim()
		.split('\n')
		.filter((file) => fs.existsSync(path.join(root, file)));

// `composer create-project` downloads a git archive, which leaves out the
// export-ignore paths.
const createProjectFiles = () => {
	const ignored = read(root, '.gitattributes')
		.match(/^\/\S+(?=\s+export-ignore$)/gm)
		.map((line) => line.slice(1));
	return clonedFiles().filter(
		(file) =>
			!ignored.some(
				(entry) => file === entry || file.startsWith(`${entry}/`)
			)
	);
};

const copies = [];
const copy = (files) => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elementary-'));
	copies.push(dir);
	files.forEach((file) => {
		fs.mkdirSync(path.dirname(path.join(dir, file)), {
			recursive: true,
		});
		fs.copyFileSync(path.join(root, file), path.join(dir, file));
	});
	return dir;
};

// First setup with the copy's own config, without the Composer and Git steps.
const runSetup = (dir, ...flags) => {
	execFileSync(
		process.execPath,
		[
			'-e',
			`require( '@rtcamp/wp-tooling/init' ).run(
				{ ...require( process.argv[ 1 ] + '/bin/scaffold.config.js' ), steps: { cleanup: true } },
				{ root: process.argv[ 1 ], argv: process.argv.slice( 2 ) }
			);`,
			dir,
			'--yes',
			'--name=Acme Blog',
			...flags,
		],
		{ cwd: root, stdio: 'pipe' }
	);
	return dir;
};
const setUp = (files, ...flags) => runSetup(copy(files), ...flags);

const listFiles = (dir) =>
	fs
		.readdirSync(dir, { recursive: true })
		.filter((file) => fs.statSync(path.join(dir, file)).isFile())
		.sort();

const brokenLinks = (dir) =>
	listFiles(dir)
		.filter((file) => file.endsWith('.md'))
		.flatMap((file) =>
			[
				...read(dir, file).matchAll(
					/(?:\]\(|href=")(?![a-z]+:|#)([^)#"\s]+)/g
				),
			]
				.map(([, link]) => link)
				.filter(
					(link) =>
						!fs.existsSync(path.join(dir, path.dirname(file), link))
				)
				.map((link) => `${file} -> ${link}`)
		);

const sections = (markdown) =>
	new Map(
		markdown
			.split(/^## /m)
			.slice(1)
			.map((section) => section.split(/\n([^]*)/))
			.map(([heading, body]) => [heading, body.trim()])
	);

describe.runIf(inStarter)('a new theme', () => {
	let theme;

	beforeAll(() => {
		theme = setUp(clonedFiles());
	}, 60000);

	afterAll(() => {
		copies.forEach((dir) => fs.rmSync(dir, { recursive: true }));
	});

	test('has the same files from a git clone and from create-project', () => {
		expect(listFiles(setUp(createProjectFiles()))).toEqual(
			listFiles(theme)
		);
	}, 60000);

	test('has no broken links before or after setup', () => {
		// Links in project-docs/ work once setup has moved the files.
		const beforeSetup = brokenLinks(copy(createProjectFiles())).filter(
			(link) => !link.startsWith('project-docs/')
		);

		expect(beforeSetup).toEqual([]);
		expect(brokenLinks(theme)).toEqual([]);
		expect(brokenLinks(setUp(clonedFiles(), '--remove-examples'))).toEqual(
			[]
		);
	}, 60000);

	test('has none of the starter-only files', () => {
		const leftovers = listFiles(theme).filter((file) =>
			/project-docs|CONTRIBUTING|SECURITY|CODEOWNERS|ISSUE_TEMPLATE|labels\.yml|gitattributes|getting-started|internal|graphify|evals|languages|documentation\.yml|release-starter|starter-files/.test(
				file
			)
		);

		expect(leftovers).toEqual([]);
	});

	test('has docs and metadata about itself', () => {
		const projectDocs = path.join(root, 'project-docs');
		listFiles(projectDocs).forEach((file) =>
			expect(read(theme, file)).toBe(
				read(projectDocs, file)
					.replaceAll('Elementary Theme', 'Acme Blog')
					.replaceAll('elementary-theme', 'acme-blog')
					.replaceAll('Theme\\Elementary', 'Theme\\Acme_Blog')
			)
		);
		expect(read(theme, 'README.md')).toMatch(/^# Acme Blog\n/);
		expect(read(theme, 'README.md')).toContain(
			'https://github.com/rtCamp/theme-elementary'
		);
		expect(read(theme, 'CHANGELOG.md')).toMatch(/\n## Unreleased\n$/);
		expect(read(theme, '.github/copilot-instructions.md')).toMatch(
			/^# Copilot instructions — Acme Blog\n/
		);
		expect(read(theme, 'package.json')).not.toContain(
			'github.com/rtCamp/theme-elementary'
		);
	});

	test('passes the package.json lint', () => {
		const dir = setUp(clonedFiles());
		fs.symlinkSync(
			path.join(root, 'node_modules'),
			path.join(dir, 'node_modules')
		);

		expect(() =>
			execFileSync('npm', ['run', 'lint:package-json'], {
				cwd: dir,
				stdio: 'pipe',
			})
		).not.toThrow();
	}, 60000);

	test('has guides that still read as English', () => {
		// Init replaces "elementary theme" even in ordinary sentences, but it never
		// replaces "Theme Elementary".
		const garbled = listFiles(theme).filter(
			(file) =>
				file.endsWith('.md') &&
				/acme blog|Theme Elementary/.test(read(theme, file))
		);

		expect(garbled).toEqual([]);
	});

	test('has a features guide that uses its own names', () => {
		// The other guides use "Acme Blog" as an example on purpose.
		const dir = setUp(clonedFiles(), '--name=Nova Press');

		expect(read(dir, 'docs/features.md')).not.toMatch(
			/acme|Theme\\Elementary|elementary-theme/i
		);
	}, 60000);

	test('keeps its own files when setup runs again', () => {
		const dir = setUp(clonedFiles());
		const pkg = JSON.parse(read(dir, 'package.json'));
		const ours = {
			'README.md': 'Our readme',
			'SECURITY.md': 'Our policy',
			'package.json': JSON.stringify({
				...pkg,
				homepage: 'https://example.com',
			}),
		};
		Object.entries(ours).forEach(([file, content]) =>
			fs.writeFileSync(path.join(dir, file), content)
		);

		runSetup(dir, '--reinit');
		// Without its record, init takes the theme for a fresh clone.
		fs.rmSync(path.join(dir, '.wp-scaffold.json'));
		runSetup(dir);

		expect(read(dir, 'README.md')).toBe(ours['README.md']);
		expect(read(dir, 'SECURITY.md')).toBe(ours['SECURITY.md']);
		expect(JSON.parse(read(dir, 'package.json')).homepage).toBe(
			'https://example.com'
		);
	}, 60000);

	test('follows the same AI rules as the starter', () => {
		const starter = sections(read(root, 'AGENTS.md'));
		const shared = [...sections(read(root, 'project-docs/AGENTS.md'))];

		expect(shared.length).toBeGreaterThan(0);
		shared.forEach(([heading, body]) =>
			expect(body).toBe(starter.get(heading))
		);
	});
});
