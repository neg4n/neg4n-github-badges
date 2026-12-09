import type { StandardSchemaV1 as OfficialStandardSchemaV1 } from '@standard-schema/spec'
import { describe, expectTypeOf, it } from 'vitest'
import {
  githubLicenseBadgeOptionsSchema,
  npmDownloadsBadgeOptionsSchema,
  staticBadgeOptionsSchema,
  techStackBadgeOptionsSchema,
} from '../src/index.js'
import type {
  GithubLicenseBadgeOptions,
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
  })
})
