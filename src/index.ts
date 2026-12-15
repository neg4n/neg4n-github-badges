export { BadgeGenerationError } from './errors.js'
export type { BadgeAsset } from './types.js'
export { availableVariantsMap } from './variants/available-variants-map.js'
export type {
  CoverageBadgeOptions,
  CoverageProvider,
  GithubLicenseBadgeOptions,
  MaintenanceCompleteBadgeOptions,
  MaintenanceCompleteScope,
  NpmDownloadsBadgeOptions,
  NpmDownloadsPeriod,
  StaticBadgeOptions,
  TechStackBadgeOptions,
} from './variants/index.js'
export {
  buildCoverageBadge,
  buildGithubLicenseBadge,
  buildMaintenanceCompleteBadge,
  buildNpmDownloadsBadge,
  buildStaticBadge,
  buildTechStackBadge,
} from './variants/index.js'
export {
  coverageBadgeOptionsSchema,
  githubLicenseBadgeOptionsSchema,
  maintenanceCompleteBadgeOptionsSchema,
  npmDownloadsBadgeOptionsSchema,
  staticBadgeOptionsSchema,
  techStackBadgeOptionsSchema,
} from './schemas.js'
export type { StandardSchemaV1 } from './standard-schema.js'
