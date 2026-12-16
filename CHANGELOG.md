# @igorklepacki/github-badges

## 1.4.1

### Patch Changes

- 2e81903: The README now shows badges for downloads, license, coverage and dependencies, install commands for each package manager, and the contributors.

## 1.4.0

### Minor Changes

- c285d0e: Add `buildCoverageBadge`, which builds a Shields dynamic JSON badge for the test coverage of a public GitHub repository. Shields reads the figure from a JSON file in the repository, by default `coverage.json` on the `badges` branch, such as `{"lines":88,"statements":87,"functions":90,"branches":75}`. `metric` picks the figure to show, and an unknown metric throws a `BadgeGenerationError`. The package only builds the URL, so a CI job or similar has to write the file. `coverageBadgeOptionsSchema` validates the options, and the `CoverageBadgeOptions` and `CoverageMetric` types are exported.

### Patch Changes

- 46e29e8: `buildStaticBadge` and `buildTechStackBadge` now percent-encode `%`, `?`, `#`, and `/` in the badge path. Before, a message such as `97%` produced a URL that Shields answered with a 400, and `?` or `#` cut the path short. URLs for text without those characters do not change.

## 1.3.0

### Minor Changes

- c9bce86: Add `buildMaintenanceCompleteBadge`, which builds URLs for a card that says a project is not abandoned but complete. The image comes from the generator at `https://neg4n.dev/badges/v1/complete.svg`. `scope` picks what the card says the project still receives: `dependencies` (the default), `first-party`, or `security`. The default alt text is the text on the card. Theme presets, `baseTheme`, `baseUrl`, and `extraQuery` work as they do for the other badges, and an unknown `scope` throws a `BadgeGenerationError`. `maintenanceCompleteBadgeOptionsSchema` validates the options, and the `MaintenanceCompleteScope` type is exported.

## 1.2.0

### Minor Changes

- 1467411: Add Standard Schema v1 validators for badge options: `staticBadgeOptionsSchema`, `techStackBadgeOptionsSchema`, `npmDownloadsBadgeOptionsSchema` and `githubLicenseBadgeOptionsSchema`. Each one accepts exactly the options its builder accepts, and reports wrong field types with a `path`. The `StandardSchemaV1` type is exported as well.

### Patch Changes

- f951faa: Remove the zod dependency. Installing the package no longer pulls in zod (6.15 MB). Validation and error messages are unchanged.

## 1.1.1

### Patch Changes

- dbb822e: Depend on zod 4 instead of zod 3, which is affected by GHSA-mrhx-c7xc-m3w5. Badge output and the public API are unchanged. The exported object types are now interfaces.

## 1.1.0 (2025-11-02)

[Compare changes](https://github.com/neg4n/neg4n-github-badges/compare/v1.0.3...v1.1.0)

### Features

* add available variants map ([2711844](https://github.com/neg4n/neg4n-github-badges/commit/2711844d285c95b4472a78aada55722440667d52))

## 1.0.3 (2025-10-10)

[Compare changes](https://github.com/neg4n/neg4n-github-badges/compare/v1.0.2...v1.0.3)

### Bug Fixes

* trigger release ([2ddd614](https://github.com/neg4n/neg4n-github-badges/commit/2ddd6142f55d850d00beb16fefdcca35d95b933a))

## 1.0.2 (2025-10-10)

[Compare changes](https://github.com/neg4n/neg4n-github-badges/compare/v1.0.1...v1.0.2)

### Bug Fixes

* remove postinstall script due to npm error ([70fc5fa](https://github.com/neg4n/neg4n-github-badges/commit/70fc5faefe4cb2a95d57e1f33c01f67e1bb65421))

## 1.0.1 (2025-10-07)

[Compare changes](https://github.com/neg4n/neg4n-github-badges/compare/v1.0.0...v1.0.1)

### Bug Fixes

* change package name ([7fac6ec](https://github.com/neg4n/neg4n-github-badges/commit/7fac6ece4f5b962e0b1a16ce6bb01ad523335483))

## 1.0.0 (2025-10-07)

### Features

* upload base library ([3cb2b84](https://github.com/neg4n/neg4n-github-badges/commit/3cb2b8441a357ba8bf7105096a7877425336ca6f))
