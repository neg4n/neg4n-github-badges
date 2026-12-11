---
'@igorklepacki/github-badges': minor
---

Add `buildMaintenanceCompleteBadge`, which builds URLs for a card that says a project is not abandoned but complete. The image comes from the generator at `https://neg4n.dev/badges/v1/complete.svg`. `scope` picks what the card says the project still receives: `dependencies` (the default), `first-party`, or `security`. The default alt text is the text on the card. Theme presets, `baseTheme`, `baseUrl`, and `extraQuery` work as they do for the other badges, and an unknown `scope` throws a `BadgeGenerationError`. `maintenanceCompleteBadgeOptionsSchema` validates the options, and the `MaintenanceCompleteScope` type is exported.
