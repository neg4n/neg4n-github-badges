# Badge Data & Shields URL Builders

<!-- promat:spec:badges top
config|style=flat-square
npm-downloads|package=@igorklepacki/github-badges|period=year
github-license|repository=neg4n/neg4n-github-badges
coverage|repository=neg4n/neg4n-github-badges
static|label=dependencies|message=0|href="https://www.npmjs.com/package/@igorklepacki/github-badges?activeTab=dependencies"
-->
<!-- promat:begin:badges top -->

<a href="https://www.npmjs.com/package/@igorklepacki/github-badges"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/npm/dy/%40igorklepacki/github-badges?style=flat-square&color=f5f5f5&labelColor=e5e5e5" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/npm/dy/%40igorklepacki/github-badges?style=flat-square&color=111111&labelColor=050505" /><img alt="Yearly npm downloads for the @igorklepacki/github-badges library" src="https://img.shields.io/npm/dy/%40igorklepacki/github-badges?style=flat-square&color=111111&labelColor=050505" /></picture></a> <a href="https://github.com/neg4n/neg4n-github-badges/blob/HEAD/LICENSE"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/license/neg4n/neg4n-github-badges?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=license&logo=github&logoColor=111111" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/license/neg4n/neg4n-github-badges?style=flat-square&color=111111&labelColor=050505&label=license&logo=github&logoColor=f5f5f5" /><img alt="License information for neg4n/neg4n-github-badges" src="https://img.shields.io/github/license/neg4n/neg4n-github-badges?style=flat-square&color=111111&labelColor=050505&label=license&logo=github&logoColor=f5f5f5" /></picture></a> <a href="https://github.com/neg4n/neg4n-github-badges/blob/badges/coverage.json"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/dynamic/json?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fneg4n-github-badges%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/dynamic/json?style=flat-square&color=111111&labelColor=050505&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fneg4n-github-badges%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /><img alt="Test coverage for neg4n/neg4n-github-badges" src="https://img.shields.io/badge/dynamic/json?style=flat-square&color=111111&labelColor=050505&label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fneg4n-github-badges%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25" /></picture></a> <a href="https://www.npmjs.com/package/@igorklepacki/github-badges?activeTab=dependencies"><picture><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=dependencies&message=0" /><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=111111&labelColor=050505&label=dependencies&message=0" /><img alt="dependencies: 0" src="https://img.shields.io/badge/dependencies-0-111111?style=flat-square&color=111111&labelColor=050505&label=dependencies&message=0" /></picture></a>

<!-- promat:end:badges top -->

Badge Data & Shields URL Builders is a small, typed helper I use across my personal projects to generate themed Shields.io badge assets for Markdown or HTML embeds.

## Installation

<!-- promat:spec:install install
config|from=package.json
-->
<!-- promat:begin:install install -->

```sh
npm install @igorklepacki/github-badges
```

<details>
<summary>pnpm, yarn, bun</summary>

```sh
pnpm add @igorklepacki/github-badges
```

```sh
yarn add @igorklepacki/github-badges
```

```sh
bun add @igorklepacki/github-badges
```

</details>

<!-- promat:end:install install -->

## Usage

Create a badge by importing one of the builders. Each builder returns a `BadgeAsset` with alt text, href, and dark/light image sources ready to drop into documentation.

```ts
import { buildNpmDownloadsBadge } from "@igorklepacki/github-badges"

const downloads = buildNpmDownloadsBadge({
  packageName: "react",
})

console.log(downloads.alt)
console.log(downloads.src)
```

## Validating options

Each builder has a matching [Standard Schema](https://standardschema.dev) validator, so libraries and tools that accept Standard Schema can validate badge options before you build a badge:

| Builder | Validator |
| --- | --- |
| `buildStaticBadge` | `staticBadgeOptionsSchema` |
| `buildTechStackBadge` | `techStackBadgeOptionsSchema` |
| `buildNpmDownloadsBadge` | `npmDownloadsBadgeOptionsSchema` |
| `buildGithubLicenseBadge` | `githubLicenseBadgeOptionsSchema` |
| `buildCoverageBadge` | `coverageBadgeOptionsSchema` |
| `buildMaintenanceCompleteBadge` | `maintenanceCompleteBadgeOptionsSchema` |

A validator accepts exactly the options its builder accepts. Wrong field types come back as issues with a `path`. The builder's own rules, such as an empty label or an unknown style, come back as issues without one. Validation is synchronous.

```ts
import { buildStaticBadge, staticBadgeOptionsSchema } from "@igorklepacki/github-badges"

const result = staticBadgeOptionsSchema["~standard"].validate(input)

if (result.issues) {
  console.error(result.issues) // [{ message, path }]
} else {
  const badge = buildStaticBadge(result.value)
}
```

The `StandardSchemaV1` type is exported too. The package has no runtime dependencies.

## Coverage badge

`buildCoverageBadge` shows a test coverage figure that a repository publishes itself. Shields reads the figure from a JSON file in the repository, so no coverage service is involved:

```ts
import { buildCoverageBadge } from "@igorklepacki/github-badges"

const coverage = buildCoverageBadge({
  repository: "neg4n/bitf",
  metric: "branches",
})
// coverage.alt: "Test coverage for neg4n/bitf"
// coverage.href: "https://github.com/neg4n/bitf/blob/badges/coverage.json"
```

The badge is a Shields dynamic JSON badge. Its `url` parameter points at `https://raw.githubusercontent.com/OWNER/REPO/BRANCH/PATH`, and its `query` parameter reads one metric from that file.

| Option | Meaning |
| --- | --- |
| `repository` | Required. `owner/name` or a GitHub URL, as for `buildGithubLicenseBadge`. |
| `metric` | `lines` (default), `statements`, `functions`, or `branches`. |
| `branch` | The branch that holds the file. Defaults to `badges`. |
| `path` | The file's path on that branch. Defaults to `coverage.json`. |
| `label` | The badge label. Defaults to `coverage`. |

The builder trims `branch` and `path`, uses the default for a blank value, and drops leading slashes from `path`. The badge also takes `alt`, `href`, `logo`, `style`, `baseTheme`, `baseUrl`, `themePresets`, and `extraQuery`. It has no `message` option, because Shields takes the message from the file. A defined `extraQuery` entry replaces the `url`, `query`, or `suffix` parameter the builder sets. An unknown `metric` throws a `BadgeGenerationError`. The default link goes to the file on GitHub.

The package only builds the URL. Something else, such as a CI job, has to write the file and push it to the branch. The file holds each metric as a number from 0 to 100, and the badge adds the `%`:

```json
{"lines":88,"statements":87,"functions":90,"branches":75}
```

The repository must be public, because raw.githubusercontent.com does not serve files from private repositories. When the file is missing, Shields draws a red badge that says `resource not found`. When the file has no value for the metric, the badge says `no result`.

## Maintenance-complete card

`buildMaintenanceCompleteBadge` returns a card that says a project is not abandoned but complete, and names the only updates it still receives:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://neg4n.dev/badges/v1/complete.svg?color=111111&amp;labelColor=050505&amp;logoColor=f5f5f5&amp;scope=dependencies">
  <img alt="This software is not abandoned. It is complete. It only receives security updates for its dependencies." src="https://neg4n.dev/badges/v1/complete.svg?color=f5f5f5&amp;labelColor=e5e5e5&amp;logoColor=111111&amp;scope=dependencies">
</picture>

A generator hosted at neg4n.dev draws the image. The builder only composes its URLs, so the package ships no images.

```ts
import { buildMaintenanceCompleteBadge } from "@igorklepacki/github-badges"

const card = buildMaintenanceCompleteBadge({
  scope: "first-party",
  href: "https://github.com/neg4n/bitf",
})
// card.alt: "This software is not abandoned. It is complete. It only receives fixes for security vulnerabilities found in its own code."
```

`scope` picks the last sentence on the card:

| `scope` | The card says |
| --- | --- |
| `dependencies` (default) | It only receives security updates for its dependencies. |
| `first-party` | It only receives fixes for security vulnerabilities found in its own code. |
| `security` | It only receives security fixes. |

The default alt text is the text on the card. Without `href` the link is `#`. An unknown `scope` throws a `BadgeGenerationError`. The validator is `maintenanceCompleteBadgeOptionsSchema`.

`themePresets`, `baseTheme`, `baseUrl`, and `extraQuery` work as they do for the other badges. The preset's `color`, `labelColor`, and `logoColor` become the query parameters of the same names. Give them as hex without `#`. The generator replaces any other value with its default. `baseUrl` replaces `https://neg4n.dev`. Each `extraQuery` entry goes after the four parameters the generator expects. The generator answers such a URL with one cached redirect to the URL without the entry. The card has no `style`, `label`, `message`, or `logo` option.

To float the card to the right of a README, put `srcDark` and `srcLight` in a `<picture>` element. Keep `<a>` and `</a>` on their own lines, or GitHub drops the dark image. With the default options:

```html
<a href="https://github.com/neg4n/bitf">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://neg4n.dev/badges/v1/complete.svg?color=111111&amp;labelColor=050505&amp;logoColor=f5f5f5&amp;scope=dependencies">
  <img align="right" width="340" alt="This software is not abandoned. It is complete. It only receives security updates for its dependencies." src="https://neg4n.dev/badges/v1/complete.svg?color=f5f5f5&amp;labelColor=e5e5e5&amp;logoColor=111111&amp;scope=dependencies">
</picture>
</a>
```

## Extending

This build wraps a private collection of helpers and exposes only the builders above. If you need additional badge shapes, copy one of the existing variants and tailor it in your project. Each Shields variant is a thin layer over `buildAsset` inside this package.

You can still pass `baseUrl`, `themePresets`, `baseTheme`, `extraQuery`, `logo`, and `style` overrides to the Shields builders to suit custom Shields instances or colour palettes.

## Contributors

<!-- promat:spec:contributors people
config|repository=neg4n/neg4n-github-badges
-->
<!-- promat:begin:contributors people -->

[![Contributors to neg4n/neg4n-github-badges](https://contrib.rocks/image?repo=neg4n%2Fneg4n-github-badges)](https://github.com/neg4n/neg4n-github-badges/graphs/contributors)

<!-- promat:end:contributors people -->

## License

<!-- promat:spec:license legal
config|license=MIT|holder="Igor Klepacki, trading as Enfour Digital"|since=2025
-->
<!-- promat:begin:license legal -->

Released under the [MIT](LICENSE) license. Copyright © 2025–2026 Igor Klepacki, trading as Enfour Digital.

<!-- promat:end:license legal -->
