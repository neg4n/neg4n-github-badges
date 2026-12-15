import type { StandardSchemaV1 as OfficialStandardSchemaV1 } from '@standard-schema/spec'
import { describe, expectTypeOf, it } from 'vitest'
import {
  coverageBadgeOptionsSchema,
  githubLicenseBadgeOptionsSchema,
  maintenanceCompleteBadgeOptionsSchema,
  npmDownloadsBadgeOptionsSchema,
  staticBadgeOptionsSchema,
  techStackBadgeOptionsSchema,
} from '../src/index.js'
import type {
  CoverageBadgeOptions,
  CoverageMetric,
  GithubLicenseBadgeOptions,
  MaintenanceCompleteBadgeOptions,
  MaintenanceCompleteScope,
  NpmDownloadsBadgeOptions,
  StandardSchemaV1,
  StaticBadgeOptions,
  TechStackBadgeOptions,
} from '../src/index.js'

describe('Standard Schema types', () => {
  it('match the official Standard Schema v1 interface', () => {
    expectTypeOf(staticBadgeOptionsSchema).toExtend<OfficialStandardSchemaV1<StaticBadgeOptions>>()
    expectTypeOf(techStackBadgeOptionsSchema).toExtend<
      OfficialStandardSchemaV1<TechStackBadgeOptions>
    >()
    expectTypeOf(npmDownloadsBadgeOptionsSchema).toExtend<
      OfficialStandardSchemaV1<NpmDownloadsBadgeOptions>
    >()
    expectTypeOf(githubLicenseBadgeOptionsSchema).toExtend<
      OfficialStandardSchemaV1<GithubLicenseBadgeOptions>
    >()
    expectTypeOf(coverageBadgeOptionsSchema).toExtend<
      OfficialStandardSchemaV1<CoverageBadgeOptions>
    >()
    expectTypeOf(maintenanceCompleteBadgeOptionsSchema).toExtend<
      OfficialStandardSchemaV1<MaintenanceCompleteBadgeOptions>
    >()
  })

  it('infer the builder option types', () => {
    expectTypeOf<
      OfficialStandardSchemaV1.InferOutput<typeof staticBadgeOptionsSchema>
    >().toEqualTypeOf<StaticBadgeOptions>()
    expectTypeOf<
      OfficialStandardSchemaV1.InferInput<typeof npmDownloadsBadgeOptionsSchema>
    >().toEqualTypeOf<NpmDownloadsBadgeOptions>()
    expectTypeOf<
      StandardSchemaV1.InferOutput<typeof techStackBadgeOptionsSchema>
    >().toEqualTypeOf<TechStackBadgeOptions>()
    expectTypeOf<
      StandardSchemaV1.InferOutput<typeof githubLicenseBadgeOptionsSchema>
    >().toEqualTypeOf<GithubLicenseBadgeOptions>()
    expectTypeOf<
      StandardSchemaV1.InferOutput<typeof coverageBadgeOptionsSchema>
    >().toEqualTypeOf<CoverageBadgeOptions>()
    expectTypeOf<
      StandardSchemaV1.InferOutput<typeof maintenanceCompleteBadgeOptionsSchema>
    >().toEqualTypeOf<MaintenanceCompleteBadgeOptions>()
  })

  it('type the maintenance-complete scope as the three generator scopes', () => {
    expectTypeOf<
      StandardSchemaV1.InferInput<typeof maintenanceCompleteBadgeOptionsSchema>['scope']
    >().toEqualTypeOf<MaintenanceCompleteScope | undefined>()
    expectTypeOf<MaintenanceCompleteScope>().toEqualTypeOf<
      'dependencies' | 'first-party' | 'security'
    >()
  })

  it('type the coverage metric as the four keys of the data file', () => {
    expectTypeOf<
      StandardSchemaV1.InferInput<typeof coverageBadgeOptionsSchema>['metric']
    >().toEqualTypeOf<CoverageMetric | undefined>()
    expectTypeOf<CoverageMetric>().toEqualTypeOf<
      'lines' | 'statements' | 'functions' | 'branches'
    >()
  })

  it('leave message out of the coverage options', () => {
    expectTypeOf<CoverageBadgeOptions>().not.toHaveProperty('message')
  })
})
