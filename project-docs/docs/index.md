# Elementary Theme documentation

Guides for developers working on this theme. If you are new to it, start with [Local development](local-development.md).

| I want to… | Read |
| --- | --- |
| Run WordPress, check a change, build for delivery | [Local development](local-development.md) |
| Find the supplied infrastructure and examples | [Included features](features.md) |
| Generate one feature with the CLI or AI | [Scaffolding](scaffolding.md) |
| Extend the theme by hand | [Development guide](../DEVELOPMENT.md) |
| Add scripts, styles or components | [Asset builds](asset-building-process.md) |
| Rename the theme or turn a feature on or off | [Manage the theme](initialization.md) |
| Set up live reload and block HMR | [Live reload](hmr.md) |
| Use Tailwind CSS | [Tailwind](tailwind.md) |

## Shared libraries

The theme was created from [theme-elementary](https://github.com/rtCamp/theme-elementary) and uses these shared rtCamp libraries.

- [`rtcamp/wp-primitives`](https://github.com/rtCamp/wp-primitives/blob/main/docs/index.md) provides the PHP base classes, the class loader, and the asset, component and template loaders.
- [`@rtcamp/wp-tooling`](https://github.com/rtCamp/wp-tooling/blob/main/node-packages/wp-tooling/README.md) provides `npm run init`, `npx wp-tooling add` and the release scripts.

## Command reference

| Task | Command |
| --- | --- |
| Start / stop WordPress | `npm run wp-env start` / `npm run wp-env stop` |
| Watch and build assets | `npm start` / `npm run build:prod` |
| Generate a feature (AI) | `/scaffold <description>` |
| Preview a feature (CLI) | `npx wp-tooling add wp/<kind> ... --dry-run` |
| Check identity and feature state | `npm run init -- --list` |
| Run PHP tests | `npm run test:php` |
| Run PHP checks | `composer phpcs && composer phpstan` |
| Run JS and CSS checks | `npm run lint:js && npm run lint:css && npm run test:js` |
| Regenerate the translation template | `npm run pot` |
