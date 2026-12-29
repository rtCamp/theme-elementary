# Elementary Theme

The WordPress block theme for Elementary Theme. It holds the site's templates, patterns, styles and front-end code.

## Requirements

- WordPress 6.9+ and PHP 8.2+
- Composer 2, and Node 24 (see [`.nvmrc`](.nvmrc))
- Docker, for the local site and the PHP tests

## Run it locally

Clone the repository into a folder named `elementary-theme`, then run:

```bash
composer install       # also runs npm install
npm run wp-env start
npm run wp-env run cli -- wp theme activate elementary-theme
npm run build:dev
```

Open <http://localhost:5890/wp-admin/> and log in with `admin` / `password`.

[Local development](docs/local-development.md) covers watchers, tests, code checks and production builds.

## Guides

| I want to… | Read |
| --- | --- |
| Run WordPress, check a change, build for delivery | [Local development](docs/local-development.md) |
| Find the theme's infrastructure and examples | [Included features](docs/features.md) |
| Generate a feature with the CLI or AI | [Scaffolding](docs/scaffolding.md) |
| Add a feature by hand | [Development guide](DEVELOPMENT.md) |
| Add scripts, styles or components | [Asset builds](docs/asset-building-process.md) |
| Rename the theme or turn a feature on or off | [Manage the theme](docs/initialization.md) |

The full index is [docs/index.md](docs/index.md). Conventions for people and AI assistants are in [AGENTS.md](AGENTS.md).

## Folder structure

```
functions.php               # entry: constants → Autoloader::autoload() → Main::get_instance()
style.css  theme.json       # theme header, and the block settings and styles
inc/                        # PSR-4 root: rtCamp\Theme\Elementary\ → inc/
├── Main.php                # Main::CLASSES, the list of everything the theme loads
├── Abstracts/              # base class for features that can be switched on and off
├── Core/                   # always loaded: assets, menus, components, templates, theme setup
├── Helpers/                # stateless static utilities
└── Modules/                # feature classes, grouped by kind
templates/ parts/ patterns/ # block templates, template parts and patterns
styles/                     # theme.json style variations
template-parts/             # PHP templates
src/{blocks,components,css,js}/ # editable sources, built into assets/build/
tests/{php,js}/             # PHPUnit and Vitest tests
bin/                        # setup scripts
docs/                       # developer guides
vendor/rtcamp/wp-primitives/ # the framework, installed by Composer (never edit)
```

## Credits

Created from rtCamp's [theme-elementary](https://github.com/rtCamp/theme-elementary) starter.

## License

[GPL-2.0-or-later](LICENSE)
