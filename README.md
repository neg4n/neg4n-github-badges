# Badge Data & Shields URL Builders

Badge Data & Shields URL Builders is a small, typed helper I use across my personal projects to generate themed Shields.io badge assets for Markdown or HTML embeds.


## Usage

Install it with your package manager of choice:

```bash
pnpm add @igorklepacki/github-badges
# or
npm install @igorklepacki/github-badges
# or
yarn add @igorklepacki/github-badges
```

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

`buildCoverageBadge` shows the test coverage that Codecov or Coveralls reports for a GitHub repository:

```ts
import { buildCoverageBadge } from "@igorklepacki/github-badges"

const coverage = buildCoverageBadge({
  repository: "codecov/codecov-api",
  branch: "main",
  flag: "unit",
})
// coverage.alt: "Test coverage for codecov/codecov-api"
// coverage.href: "https://app.codecov.io/gh/codecov/codecov-api"
```

The badge takes these options, plus the common Shields options such as `label`, `style`, `logo`, and `extraQuery`:

| Option | Meaning |
| --- | --- |
| `repository` | Required. `owner/name` or a GitHub URL, as for `buildGithubLicenseBadge`. |
| `provider` | `codecov` (default) or `coveralls`. |
| `branch` | The branch to report. Without it, the provider reports its default branch. |
| `flag` | A Codecov flag, such as `unit`. Coveralls has no flags, so `flag` with `coveralls` throws. |

The builder trims `branch` and `flag` and ignores them when blank. An `extraQuery` entry replaces the `branch` or `flag` parameter the builder sets. An unknown `provider` throws a `BadgeGenerationError`.

When Codecov has no data for the repository, branch, or flag, Shields shows `unknown`. Coveralls shows the repository's figure for a branch it does not know.

The default link goes to the repository's page on the provider: `https://app.codecov.io/gh/OWNER/REPO` or `https://coveralls.io/github/OWNER/REPO`.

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

## License

<!-- promat:spec:license legal
config|license=MIT|holder="Igor Klepacki, trading as Enfour Digital"|since=2025
-->
<!-- promat:begin:license legal -->

Released under the [MIT](LICENSE) license. Copyright © 2025–2026 Igor Klepacki, trading as Enfour Digital.

<!-- promat:end:license legal -->
