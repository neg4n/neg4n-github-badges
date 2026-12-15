---
'@igorklepacki/github-badges': minor
---

Add `buildCoverageBadge`, which builds a Shields dynamic JSON badge for the test coverage of a public GitHub repository. Shields reads the figure from a JSON file in the repository, by default `coverage.json` on the `badges` branch, such as `{"lines":88,"statements":87,"functions":90,"branches":75}`. `metric` picks the figure to show, and an unknown metric throws a `BadgeGenerationError`. The package only builds the URL, so a CI job or similar has to write the file. `coverageBadgeOptionsSchema` validates the options, and the `CoverageBadgeOptions` and `CoverageMetric` types are exported.
