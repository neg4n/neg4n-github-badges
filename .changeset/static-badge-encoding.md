---
'@igorklepacki/github-badges': patch
---

`buildStaticBadge` and `buildTechStackBadge` now percent-encode `%`, `?`, `#`, and `/` in the badge path. Before, a message such as `97%` produced a URL that Shields answered with a 400, and `?` or `#` cut the path short. URLs for text without those characters do not change.
