import { describe, expect, it } from 'vitest'
import {
  BadgeGenerationError,
  buildCoverageBadge,
  buildGithubLicenseBadge,
  buildMaintenanceCompleteBadge,
  buildNpmDownloadsBadge,
  buildStaticBadge,
  buildTechStackBadge,
  coverageBadgeOptionsSchema,
  githubLicenseBadgeOptionsSchema,
  maintenanceCompleteBadgeOptionsSchema,
  npmDownloadsBadgeOptionsSchema,
  staticBadgeOptionsSchema,
  techStackBadgeOptionsSchema,
} from '../src/index.js'
import type { StandardSchemaV1 } from '../src/index.js'

// These validators never return a promise. Assert that, so a change that makes
// one async fails here instead of returning a promise to consumers.
function validate<Output>(
  schema: StandardSchemaV1<Output>,
  value: unknown
): StandardSchemaV1.Result<Output> {
  const result = schema['~standard'].validate(value)
  if (result instanceof Promise) {
    throw new TypeError('validate returned a promise')
  }
  return result
}

function builderAccepts(build: (options: never) => unknown, input: unknown): boolean {
  try {
    build(input as never)
    return true
  } catch (error) {
    if (error instanceof BadgeGenerationError) {
      return false
    }
    throw error
  }
}

describe('Standard Schema validators', () => {
  it('identify as version 1 from this package', () => {
    const props = [
      staticBadgeOptionsSchema,
      techStackBadgeOptionsSchema,
      npmDownloadsBadgeOptionsSchema,
      githubLicenseBadgeOptionsSchema,
      coverageBadgeOptionsSchema,
      maintenanceCompleteBadgeOptionsSchema,
    ].map(schema => [schema['~standard'].version, schema['~standard'].vendor])

    expect(props).toStrictEqual(Array.from({ length: 6 }, () => [1, '@igorklepacki/github-badges']))
  })

  it('returns valid options unchanged', () => {
    const options = {
      label: 'build',
      message: 'passing',
      style: 'flat-square',
      baseTheme: 'light',
      extraQuery: { cacheSeconds: '60', skipped: undefined },
      themePresets: { sepia: { color: 'aa0000', labelColor: '111111', logoColor: 'ffffff' } },
      context: { rowId: 3, variant: 'static', details: { source: 'test' } },
    }

    expect(validate(staticBadgeOptionsSchema, options)).toStrictEqual({ value: options })
  })

  it('reports wrong field types with their paths', () => {
    const result = validate(npmDownloadsBadgeOptionsSchema, {
      packageName: 42,
      period: 'yearly',
      logo: null,
      extraQuery: { cacheSeconds: 60 },
      themePresets: { sepia: { color: 'aa0000', labelColor: '111111' } },
      context: { rowId: true },
    })

    expect(result.issues).toStrictEqual([
      { message: 'Invalid input: expected string, received null', path: ['logo'] },
      {
        message: 'Invalid input: expected string, received number',
        path: ['extraQuery', 'cacheSeconds'],
      },
      {
        message: 'Invalid input: expected string, received undefined',
        path: ['themePresets', 'sepia', 'logoColor'],
      },
      {
        message: 'Invalid input: expected string | number, received boolean',
        path: ['context', 'rowId'],
      },
      { message: 'Invalid input: expected string, received number', path: ['packageName'] },
    ])
  })

  it('accepts every maintenance-complete option', () => {
    const options = {
      scope: 'first-party',
      alt: 'Complete.',
      href: 'https://github.com/neg4n/bitf',
      baseTheme: 'sepia',
      extraQuery: { v: '2', skipped: undefined },
      baseUrl: 'https://badges.example.com',
      themePresets: { sepia: { color: '704214', labelColor: 'f4ecd8', logoColor: '3b2410' } },
      context: { rowId: 3, variant: 'maintenance-complete', details: { source: 'test' } },
    }

    expect(validate(maintenanceCompleteBadgeOptionsSchema, options)).toStrictEqual({
      value: options,
    })
  })

  it('reports wrong maintenance-complete field types with their paths', () => {
    const result = validate(maintenanceCompleteBadgeOptionsSchema, {
      scope: 1,
      href: 42,
      extraQuery: { v: 2 },
      context: { variant: 1 },
    })

    expect(result.issues).toStrictEqual([
      { message: 'Invalid input: expected string, received number', path: ['scope'] },
      { message: 'Invalid input: expected string, received number', path: ['href'] },
      {
        message: 'Invalid input: expected string, received number',
        path: ['extraQuery', 'v'],
      },
      {
        message: 'Invalid input: expected string, received number',
        path: ['context', 'variant'],
      },
    ])
  })

  it('ignores shields fields that the maintenance-complete builder ignores', () => {
    const options = { label: 42, style: 'bogus', logo: null }

    expect(builderAccepts(buildMaintenanceCompleteBadge, options)).toBeTruthy()
    expect(validate(maintenanceCompleteBadgeOptionsSchema, options)).toStrictEqual({
      value: options,
    })
  })

  it('reports wrong coverage field types with their paths', () => {
    const result = validate(coverageBadgeOptionsSchema, {
      repository: 'a/b',
      metric: 1,
      branch: null,
      path: ['coverage.json'],
    })

    expect(result.issues).toStrictEqual([
      { message: 'Invalid input: expected string, received number', path: ['metric'] },
      { message: 'Invalid input: expected string, received null', path: ['branch'] },
      { message: 'Invalid input: expected string, received array', path: ['path'] },
    ])
  })

  it('ignores a message, which the coverage builder does not read', () => {
    const options = { repository: 'a/b', message: 42 }

    expect(builderAccepts(buildCoverageBadge, options)).toBeTruthy()
    expect(validate(coverageBadgeOptionsSchema, options)).toStrictEqual({ value: options })
  })

  it('reports a missing required field', () => {
    expect(validate(githubLicenseBadgeOptionsSchema, {}).issues).toStrictEqual([
      { message: 'Invalid input: expected string, received undefined', path: ['repository'] },
    ])
  })

  it('reports input that is not an object', () => {
    const issues = [null, 'react', ['react']].map(
      value => validate(techStackBadgeOptionsSchema, value).issues
    )

    expect(issues).toStrictEqual([
      [{ message: 'Invalid input: expected object, received null', path: [] }],
      [{ message: 'Invalid input: expected object, received string', path: [] }],
      [{ message: 'Invalid input: expected object, received array', path: [] }],
    ])
  })

  it("reports the builder's own rules as issues", () => {
    const cases: [StandardSchemaV1, unknown, string][] = [
      [staticBadgeOptionsSchema, { label: '  ' }, 'A static badge requires a non-empty label.'],
      [
        staticBadgeOptionsSchema,
        { label: 'x', style: 'bogus' },
        "Unsupported badge style 'bogus'.",
      ],
      [
        techStackBadgeOptionsSchema,
        { name: 'Zod', baseTheme: 'unknown-theme' },
        "Unknown theme 'unknown-theme' requested.",
      ],
      [
        npmDownloadsBadgeOptionsSchema,
        { packageName: 'react', period: 'weekly' },
        "Unsupported npm downloads period 'weekly'.",
      ],
      [
        githubLicenseBadgeOptionsSchema,
        { repository: 'owner' },
        "Could not parse GitHub repository from 'owner'.",
      ],
      [
        coverageBadgeOptionsSchema,
        { repository: 'a/b', metric: 'percent' },
        "Unsupported coverage metric 'percent'.",
      ],
      [
        maintenanceCompleteBadgeOptionsSchema,
        { scope: 'bugfixes' },
        "Unsupported maintenance-complete scope 'bugfixes'.",
      ],
    ]

    expect(cases.map(([schema, value]) => validate(schema, value))).toStrictEqual(
      cases.map(testCase => ({ issues: [{ message: testCase[2] }] }))
    )
  })

  it('accepts exactly what the builders accept', () => {
    const cases: [StandardSchemaV1, (options: never) => unknown, unknown][] = [
      [staticBadgeOptionsSchema, buildStaticBadge, { label: 'a' }],
      [staticBadgeOptionsSchema, buildStaticBadge, { label: '' }],
      [techStackBadgeOptionsSchema, buildTechStackBadge, { name: 'TS' }],
      [techStackBadgeOptionsSchema, buildTechStackBadge, { name: ' ' }],
      [npmDownloadsBadgeOptionsSchema, buildNpmDownloadsBadge, { packageName: '@a/b' }],
      [npmDownloadsBadgeOptionsSchema, buildNpmDownloadsBadge, { packageName: '@a' }],
      [githubLicenseBadgeOptionsSchema, buildGithubLicenseBadge, { repository: 'a/b' }],
      [githubLicenseBadgeOptionsSchema, buildGithubLicenseBadge, { repository: '/a/' }],
      [coverageBadgeOptionsSchema, buildCoverageBadge, { repository: 'a/b', branch: 'main' }],
      [coverageBadgeOptionsSchema, buildCoverageBadge, { repository: 'a/b', metric: 'x' }],
      [maintenanceCompleteBadgeOptionsSchema, buildMaintenanceCompleteBadge, {}],
      [maintenanceCompleteBadgeOptionsSchema, buildMaintenanceCompleteBadge, { scope: 'bugfixes' }],
    ]

    const schemaAccepts = cases.map(([schema, , input]) => !validate(schema, input).issues)
    const buildersAccept = cases.map(([, build, input]) => builderAccepts(build, input))

    expect(schemaAccepts).toStrictEqual(buildersAccept)
    expect(schemaAccepts).toStrictEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
    ])
  })
})
