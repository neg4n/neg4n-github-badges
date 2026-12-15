import { buildCoverageBadge } from './coverage.js'
import { buildGithubLicenseBadge } from './github-license.js'
import { buildMaintenanceCompleteBadge } from './maintenance-complete.js'
import { buildNpmDownloadsBadge } from './npm-downloads.js'
import { buildStaticBadge } from './static.js'
import { buildTechStackBadge } from './tech-stack.js'

export const availableVariantsMap = {
  coverage: buildCoverageBadge,
  'github-license': buildGithubLicenseBadge,
  'maintenance-complete': buildMaintenanceCompleteBadge,
  'npm-downloads': buildNpmDownloadsBadge,
  static: buildStaticBadge,
  'tech-stack': buildTechStackBadge,
}
