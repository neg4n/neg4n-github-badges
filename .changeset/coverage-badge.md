---
'@igorklepacki/github-badges': minor
---

Add `buildCoverageBadge`, which builds Shields URLs for the test coverage of a GitHub repository. `provider` picks `codecov` (the default) or `coveralls`. `branch` picks a branch, and `flag` picks a Codecov flag. A flag with Coveralls, or an unknown provider, throws a `BadgeGenerationError`. The link goes to the repository's page on the provider. `coverageBadgeOptionsSchema` validates the options, and the `CoverageBadgeOptions` and `CoverageProvider` types are exported.
