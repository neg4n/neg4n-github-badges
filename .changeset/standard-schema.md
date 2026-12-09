---
'@igorklepacki/github-badges': minor
---

Add Standard Schema v1 validators for badge options: `staticBadgeOptionsSchema`, `techStackBadgeOptionsSchema`, `npmDownloadsBadgeOptionsSchema` and `githubLicenseBadgeOptionsSchema`. Each one accepts exactly the options its builder accepts, and reports wrong field types with a `path`. The `StandardSchemaV1` type is exported as well.
