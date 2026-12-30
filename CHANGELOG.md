# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!-- In the starter, release-please writes each release below from the Conventional Commit pull request titles merged to main, so don't add entries under `## Unreleased` here. Projects made from the starter keep `## Unreleased` for `npm run release:changelog`. -->

## Unreleased

## [3.0.0](https://github.com/rtCamp/theme-elementary/compare/v2.0.1...v3.0.0) (2026-12-30)


### ⚠ BREAKING CHANGES

* **test:** generated themes no longer include the Jest config and packages.
* **init:** replace the starter docs during setup ([#907](https://github.com/rtCamp/theme-elementary/issues/907))

### Added

* **init:** replace the starter docs during setup ([#907](https://github.com/rtCamp/theme-elementary/issues/907)) ([9f43966](https://github.com/rtCamp/theme-elementary/commit/9f43966ad2e4ce1a49829602a41cf304bb8e95e3))


### Fixed

* **i18n:** include theme.json and built block strings in the POT ([#849](https://github.com/rtCamp/theme-elementary/issues/849)) ([c05c7f6](https://github.com/rtCamp/theme-elementary/commit/c05c7f660a9b2ef4bf252843fc26516bca2a7a03))
* **init:** drop the docs workflow and starter descriptions ([#848](https://github.com/rtCamp/theme-elementary/issues/848)) ([616d377](https://github.com/rtCamp/theme-elementary/commit/616d377a799dba631a65629eb5d7cb046a98bffe))
* **lint:** resolve @wordpress/block-editor in scaffolded blocks ([#913](https://github.com/rtCamp/theme-elementary/issues/913)) ([ac1d2cd](https://github.com/rtCamp/theme-elementary/commit/ac1d2cddf2a530449e91402b14ceaf44a0e25294))
* resolve WordPress VIP code analysis findings ([#868](https://github.com/rtCamp/theme-elementary/issues/868)) ([1a35e22](https://github.com/rtCamp/theme-elementary/commit/1a35e22345383792a57331e3ecb1fcd247c9a406))


### Changed

* **deps-dev:** Bump @babel/core from 7.29.7 to 7.29.13 ([#857](https://github.com/rtCamp/theme-elementary/issues/857)) ([0c641de](https://github.com/rtCamp/theme-elementary/commit/0c641de34bbb8c983b767de4fcd56adda4bbbfc6))
* **deps-dev:** Bump @rtcamp/stylelint-config from 1.1.0 to 2.0.0 ([#858](https://github.com/rtCamp/theme-elementary/issues/858)) ([685a8cf](https://github.com/rtCamp/theme-elementary/commit/685a8cf0e0bc8a780996ef0ea25bb8d308bf9546))
* **deps-dev:** Bump browserslist from 4.29.5 to 4.29.6 ([#861](https://github.com/rtCamp/theme-elementary/issues/861)) ([0377e53](https://github.com/rtCamp/theme-elementary/commit/0377e536203d615b6a5ae5c2af0365768235268c))
* **deps-dev:** Bump cross-spawn from 7.0.6 to 7.1.2 ([#869](https://github.com/rtCamp/theme-elementary/issues/869)) ([8b115ab](https://github.com/rtCamp/theme-elementary/commit/8b115ab96012077b0b58790adbef6d0d9ad5a722))
* **deps-dev:** Bump dotenv from 18.0.9 to 18.0.10 ([#855](https://github.com/rtCamp/theme-elementary/issues/855)) ([079af87](https://github.com/rtCamp/theme-elementary/commit/079af87ec4bb96f3672d99bcce6e9149509eef1f))
* **deps-dev:** Bump eslint-plugin-jest from 29.17.0 to 29.17.5 ([#864](https://github.com/rtCamp/theme-elementary/issues/864)) ([7af0d87](https://github.com/rtCamp/theme-elementary/commit/7af0d87cafaeb6719ba7754376845aa70101618a))
* **deps-dev:** Bump lint-staged from 17.6.0 to 17.6.2 ([#859](https://github.com/rtCamp/theme-elementary/issues/859)) ([9d23e68](https://github.com/rtCamp/theme-elementary/commit/9d23e6885ae57c7b2412051a0ba096b94736ca81))
* **deps-dev:** Bump phpstan/phpstan-phpunit from 2.1.1 to 2.1.7 ([#854](https://github.com/rtCamp/theme-elementary/issues/854)) ([fee4ce1](https://github.com/rtCamp/theme-elementary/commit/fee4ce1e97b37afe721b6c19eae23125b15574b5))
* **deps-dev:** Bump rtlcss from 4.3.0 to 4.4.0 ([#863](https://github.com/rtCamp/theme-elementary/issues/863)) ([1ab7955](https://github.com/rtCamp/theme-elementary/commit/1ab7955efff52e0057e18f044fefe3707e44b6ea))
* **deps-dev:** Bump terser from 5.51.2 to 5.51.4 ([#870](https://github.com/rtCamp/theme-elementary/issues/870)) ([d2ca825](https://github.com/rtCamp/theme-elementary/commit/d2ca825ef29582cb50ce79928a23c7c5b8a3cec0))
* **deps-dev:** Bump webpack from 5.112.2 to 5.113.0 ([#862](https://github.com/rtCamp/theme-elementary/issues/862)) ([ac14626](https://github.com/rtCamp/theme-elementary/commit/ac1462684d2262bb7395854b82d67846c380f1ba))
* **deps-dev:** Bump webpack-dev-server from 6.0.0 to 6.2.1 ([#865](https://github.com/rtCamp/theme-elementary/issues/865)) ([5cc0b1a](https://github.com/rtCamp/theme-elementary/commit/5cc0b1ab25877ae23d036cd579a9429737779a00))
* **deps-dev:** move to @rtcamp/eslint-config 2 and its Jest entry ([#847](https://github.com/rtCamp/theme-elementary/issues/847)) ([dc96b6f](https://github.com/rtCamp/theme-elementary/commit/dc96b6fb8dabb8f3a6845e55c0740f827bb7066d))
* **deps-dev:** update rtcamp/wp-phpstan and rtcamp/wp-phpcs to 2.0 ([#867](https://github.com/rtCamp/theme-elementary/issues/867)) ([4588519](https://github.com/rtCamp/theme-elementary/commit/4588519b2e227351e5a9d86a844713e9df1d49c3))
* **deps:** Bump amannn/action-semantic-pull-request ([30fc7bf](https://github.com/rtCamp/theme-elementary/commit/30fc7bfd5d30f1e762173aef11aae1683d32792e))
* **deps:** Bump amannn/action-semantic-pull-request from 6.1.1 to 6.1.4 ([#852](https://github.com/rtCamp/theme-elementary/issues/852)) ([30fc7bf](https://github.com/rtCamp/theme-elementary/commit/30fc7bfd5d30f1e762173aef11aae1683d32792e))
* **deps:** match package versions with plugin-elementary and WordPress 6.9 ([#888](https://github.com/rtCamp/theme-elementary/issues/888)) ([8351048](https://github.com/rtCamp/theme-elementary/commit/8351048f1daa13ef6444e3b5adf1a98bf64326a9))
* require WordPress 6.9 or newer ([#886](https://github.com/rtCamp/theme-elementary/issues/886)) ([c95281f](https://github.com/rtCamp/theme-elementary/commit/c95281f5868115b13aeaea99492f51ec43f2ac08))
* **test:** move JS tests from Jest to Vitest ([#905](https://github.com/rtCamp/theme-elementary/issues/905)) ([a3723ff](https://github.com/rtCamp/theme-elementary/commit/a3723fff149b268806550aabe652ae2dd54f0e87))
* **test:** reuse a running wp-env test environment ([#850](https://github.com/rtCamp/theme-elementary/issues/850)) ([7c87a15](https://github.com/rtCamp/theme-elementary/commit/7c87a156c003b41dbfd6c63119df3fec554f629b))

## [2.0.1](https://github.com/rtCamp/theme-elementary/compare/v2.0.0...v2.0.1) (2026-11-11)


### Fixed

* **ci:** separate file and project lint commands ([#834](https://github.com/rtCamp/theme-elementary/issues/834)) ([0bb2118](https://github.com/rtCamp/theme-elementary/commit/0bb211824cb7cad5ba802cb4662fa86534f0fcf6))
* **deps:** pin webpack-dev-server to 6.0.0 to stop the block editor reload loop ([#846](https://github.com/rtCamp/theme-elementary/issues/846)) ([c908371](https://github.com/rtCamp/theme-elementary/commit/c908371b699b280fcee6fd3603b0ba3b25e4288a))
* **deps:** require patched Node for CVE-2026-111497 ([#820](https://github.com/rtCamp/theme-elementary/issues/820)) ([58aaf12](https://github.com/rtCamp/theme-elementary/commit/58aaf12c2795414c6d6e95fe75ffdaece910cfce))
* **deps:** update @wordpress/scripts to 37 and refresh stale npm overrides ([#842](https://github.com/rtCamp/theme-elementary/issues/842)) ([3aa32b9](https://github.com/rtCamp/theme-elementary/commit/3aa32b948da54756f704c565b3a18f186ac4ed1b))
* **deps:** update dev dependencies with security advisories ([#839](https://github.com/rtCamp/theme-elementary/issues/839)) ([d09415e](https://github.com/rtCamp/theme-elementary/commit/d09415e0151116c1480c6cf0c68a2f0a8777c8e8))


### Changed

* **deps-dev:** Bump browserslist from 4.29.3 to 4.29.5 ([#832](https://github.com/rtCamp/theme-elementary/issues/832)) ([84a51b1](https://github.com/rtCamp/theme-elementary/commit/84a51b104b8ef6218f5caa38f3fa59f33a393579))
* **deps-dev:** Bump dotenv from 18.0.4 to 18.0.9 ([#829](https://github.com/rtCamp/theme-elementary/issues/829)) ([6e0f0b5](https://github.com/rtCamp/theme-elementary/commit/6e0f0b57f6e1446f19a56c6a1742d02c113326a3))
* **deps-dev:** Bump eslint from 10.11.0 to 10.14.0 ([#837](https://github.com/rtCamp/theme-elementary/issues/837)) ([9629c1e](https://github.com/rtCamp/theme-elementary/commit/9629c1e10a99a1007e569a24acefa4a9351d67d8))
* **deps-dev:** Bump eslint-plugin-jest from 29.16.6 to 29.17.0 ([#831](https://github.com/rtCamp/theme-elementary/issues/831)) ([e3158bc](https://github.com/rtCamp/theme-elementary/commit/e3158bc05d9569d06b2b13aee158341c9502ce88))
* **deps-dev:** Bump globals from 17.6.0 to 17.14.0 ([#838](https://github.com/rtCamp/theme-elementary/issues/838)) ([4ad8bc6](https://github.com/rtCamp/theme-elementary/commit/4ad8bc6e20278e8481726d4158baa3bf4728f012))
* **deps-dev:** Bump phpstan/phpstan-phpunit from 2.0.21 to 2.1.1 ([#826](https://github.com/rtCamp/theme-elementary/issues/826)) ([c0ad46a](https://github.com/rtCamp/theme-elementary/commit/c0ad46a66c7754a2f0514e6749b6f32468baa8f9))
* **deps-dev:** Bump wp-phpunit/wp-phpunit from 7.1.1 to 7.1.3 ([#825](https://github.com/rtCamp/theme-elementary/issues/825)) ([07bdb0b](https://github.com/rtCamp/theme-elementary/commit/07bdb0b245773372fb0790bce722c6a434243bfb))

## 2.0.0 - 2026-10-01

v2 rebuilds the starter on rtCamp's shared WordPress stack: runtime code from [`rtcamp/wp-primitives`](https://github.com/rtCamp/wp-primitives), and setup, scaffolding, releases and lint configs from [`@rtcamp/wp-tooling`](https://github.com/rtCamp/wp-tooling) and the `@rtcamp` npm packages. It is a new starter, not an in-place upgrade: themes built on 1.x keep working as they are.

### Added

- `npm run init` turns the starter into your theme: name, namespace, text domain and prefixes, which example sets to keep, and which optional features to enable. Run it again later to manage features.
- Feature scaffolding with `npx wp-tooling add` (custom post types, blocks, REST controllers, WP-CLI commands, settings pages and more), with tests for what it generates.
- Optional development features: HMR (BrowserSync live reload for the frontend and React Fast Refresh for blocks) and Tailwind CSS v4 with theme tokens generated from `theme.json`.
- Theme services on `rtcamp/wp-primitives` ^2.1: asset loading, components, template parts, runtime feature flags under Settings → Features, logging and encryption.
- Example sets that init can keep or remove: button and card components, an interactive media-text block extension, a theme options settings page, an author bio shortcode and a page-creation pattern.
- PHPUnit and Jest suites, PHPCS with `rtcamp/wp-phpcs`, PHPStan with `rtcamp/wp-phpstan`, and ESLint and Stylelint with `@rtcamp/eslint-config` and `@rtcamp/stylelint-config`.
- CI through [rtCamp/wp-shared-workflows](https://github.com/rtCamp/wp-shared-workflows) (`@v1`): lint, Jest, build, and PHPUnit across PHP 8.2 to 8.4 and WordPress 6.5 to 7.0.
- AI tooling: shared conventions in `AGENTS.md`, Claude Code skills (`/init`, `/scaffold`, `/setup`), GitHub Copilot prompts and instructions synced from wp-primitives, and a committed knowledge graph in `graphify-out/`.
- Documentation, published at [opensource.rtcamp.com/theme-elementary](https://opensource.rtcamp.com/theme-elementary/).
- This changelog, and `release:bump` / `release:changelog` scripts provided by `@rtcamp/wp-tooling`.

### Changed

- **Breaking:** PSR-4 PHP under `inc/` (`Core/`, `Modules/`, `Abstracts/`, `Helpers/`) in the `rtCamp\Theme\Elementary` namespace, with a `Main` bootstrap and an `Autoloader`. Replaces 1.x's `inc/classes`, `inc/helpers` and `inc/traits`.
- **Breaking:** sources live in `src/` and build to `assets/build/`, with blocks under `assets/build/blocks/`. Builds use `@wordpress/scripts` 36.
- **Breaking:** requires PHP 8.2+, WordPress 6.6+ and Node.js 22.22.2+.
- **Breaking:** the Composer package is now `rtcamp/theme-elementary`.
- PHP tests run in their own wp-env environment (`.wp-env.tests.json`), so they never touch the development site.

## 1.0.1 - 2022-08-29

### Added

- Script and style injection samples.
- Theme screenshot images.

## 1.0.0 - 2022-08-26

First release: block templates, template parts and patterns, asset bundling with the WordPress coding standards, PHPCS and PHPCBF scripts, PHPUnit and Jest setups, and theme initialization.
