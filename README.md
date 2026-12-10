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

## Extending

This build wraps a private collection of helpers and intentionally exposes only the four badge builders. If you need additional badge shapes, copy one of the existing variants and tailor it in your project – each variant is a thin layer over `buildAsset` inside this package.

You can still pass `baseUrl`, `themePresets`, `baseTheme`, `extraQuery`, `logo`, and `style` overrides to the public builders to suit custom Shields instances or colour palettes.

## License

<!-- promat:spec:license legal
config|license=MIT|holder="Igor Klepacki, trading as Enfour Digital"|since=2025
-->
<!-- promat:begin:license legal -->

Released under the [MIT](LICENSE) license. Copyright © 2025–2026 Igor Klepacki, trading as Enfour Digital.

<!-- promat:end:license legal -->
