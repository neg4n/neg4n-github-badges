import { describe, expect, it } from 'vitest'
import { availableVariantsMap, BadgeGenerationError, buildCoverageBadge } from '../src/index.js'
import type { CoverageBadgeOptions } from '../src/index.js'

const DARK_QUERY = 'style=flat&color=111111&labelColor=050505'
const LIGHT_QUERY = 'style=flat&color=f5f5f5&labelColor=e5e5e5'

function errorOf(build: () => unknown): BadgeGenerationError {
  try {
    build()
  } catch (error) {
    if (error instanceof BadgeGenerationError) {
      return error
    }
    throw error
  }
  throw new Error('expected a BadgeGenerationError')
}

describe(buildCoverageBadge, () => {
  it('builds a Codecov badge for both presets, with the dark one as src', () => {
    const dark = `https://img.shields.io/codecov/c/github/codecov/codecov-api?${DARK_QUERY}`

    expect(buildCoverageBadge({ repository: 'codecov/codecov-api' })).toStrictEqual({
      alt: 'Test coverage for codecov/codecov-api',
      href: 'https://app.codecov.io/gh/codecov/codecov-api',
      src: dark,
      srcDark: dark,
      srcLight: `https://img.shields.io/codecov/c/github/codecov/codecov-api?${LIGHT_QUERY}`,
    })
  })

  it('accepts the repository forms the license badge accepts', () => {
    const paths = [
      'jekyll/jekyll',
      ' https://github.com/jekyll/jekyll.git ',
      'https://github.com/jekyll/jekyll',
    ].map(repository => new URL(buildCoverageBadge({ repository }).srcDark).pathname)

    expect(paths).toStrictEqual(Array.from({ length: 3 }, () => '/codecov/c/github/jekyll/jekyll'))
  })

  it('puts a Codecov branch in the path, encoded as one segment, and the flag in the query', () => {
    const asset = buildCoverageBadge({
      repository: 'codecov/codecov-api',
      branch: ' gio/task_router ',
      flag: ' unit ',
    })

    expect(asset.srcDark).toBe(
      `https://img.shields.io/codecov/c/github/codecov/codecov-api/gio%2Ftask_router?${DARK_QUERY}&flag=unit`
    )
  })

  it('builds a Coveralls badge with the branch in the query', () => {
    const asset = buildCoverageBadge({
      repository: 'jekyll/jekyll',
      provider: 'coveralls',
      branch: 'master',
    })

    expect(asset).toStrictEqual({
      alt: 'Test coverage for jekyll/jekyll',
      href: 'https://coveralls.io/github/jekyll/jekyll',
      src: `https://img.shields.io/coverallsCoverage/github/jekyll/jekyll?${DARK_QUERY}&branch=master`,
      srcDark: `https://img.shields.io/coverallsCoverage/github/jekyll/jekyll?${DARK_QUERY}&branch=master`,
      srcLight: `https://img.shields.io/coverallsCoverage/github/jekyll/jekyll?${LIGHT_QUERY}&branch=master`,
    })
  })

  it('omits a blank branch and flag', () => {
    const urls = (['codecov', 'coveralls'] as const).map(
      provider =>
        buildCoverageBadge({ repository: 'jekyll/jekyll', provider, branch: ' ', flag: '' }).srcDark
    )

    expect(urls).toStrictEqual([
      `https://img.shields.io/codecov/c/github/jekyll/jekyll?${DARK_QUERY}`,
      `https://img.shields.io/coverallsCoverage/github/jekyll/jekyll?${DARK_QUERY}`,
    ])
  })

  it('encodes the owner and repository name', () => {
    const asset = buildCoverageBadge({ repository: 'a b/c#d' })

    expect(asset.srcDark).toBe(`https://img.shields.io/codecov/c/github/a%20b/c%23d?${DARK_QUERY}`)
  })

  it('lets extraQuery entries replace the ones the variant sets, and skips undefined ones', () => {
    const urls = [
      buildCoverageBadge({
        repository: 'codecov/codecov-api',
        flag: 'unit',
        extraQuery: { flag: 'api', cacheSeconds: '3600' },
      }).srcDark,
      buildCoverageBadge({
        repository: 'jekyll/jekyll',
        provider: 'coveralls',
        branch: 'master',
        extraQuery: { branch: undefined },
      }).srcDark,
    ]

    expect(urls).toStrictEqual([
      `https://img.shields.io/codecov/c/github/codecov/codecov-api?${DARK_QUERY}&flag=api&cacheSeconds=3600`,
      `https://img.shields.io/coverallsCoverage/github/jekyll/jekyll?${DARK_QUERY}&branch=master`,
    ])
  })

  it('passes the common Shields options through', () => {
    const asset = buildCoverageBadge({
      repository: 'jekyll/jekyll',
      alt: 'Coverage',
      href: 'https://example.com/coverage',
      label: 'tests',
      logo: 'codecov',
      style: 'flat-square',
      baseTheme: 'light',
      baseUrl: 'https://shields.example.com',
    })

    expect([asset.alt, asset.href, asset.src]).toStrictEqual([
      'Coverage',
      'https://example.com/coverage',
      'https://shields.example.com/codecov/c/github/jekyll/jekyll?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=tests&logo=codecov&logoColor=111111',
    ])
  })

  it('throws UNSUPPORTED_VARIANT for an unknown provider, inherited keys included', () => {
    const errors = ['coverity', 'toString'].map(provider =>
      errorOf(() =>
        buildCoverageBadge({ repository: 'a/b', provider } as unknown as CoverageBadgeOptions)
      )
    )

    expect(errors.map(error => [error.status, error.context?.variant])).toStrictEqual([
      ['UNSUPPORTED_VARIANT', 'coverage'],
      ['UNSUPPORTED_VARIANT', 'coverage'],
    ])
  })

  it('throws INVALID_INPUT for a flag on Coveralls', () => {
    const error = errorOf(() =>
      buildCoverageBadge({ repository: 'a/b', provider: 'coveralls', flag: 'unit' })
    )

    expect([error.status, error.context?.variant]).toStrictEqual(['INVALID_INPUT', 'coverage'])
  })

  it('throws INVALID_INPUT for a blank or unparsable repository', () => {
    const errors = [' ', 'owner'].map(repository =>
      errorOf(() => buildCoverageBadge({ repository }))
    )

    expect(errors.map(error => [error.status, error.context?.variant])).toStrictEqual([
      ['INVALID_INPUT', 'coverage'],
      ['INVALID_INPUT', 'coverage'],
    ])
  })

  it('is the coverage entry of availableVariantsMap', () => {
    expect(availableVariantsMap.coverage).toBe(buildCoverageBadge)
  })
})
