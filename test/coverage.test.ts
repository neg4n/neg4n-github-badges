import { describe, expect, it } from 'vitest'
import { availableVariantsMap, BadgeGenerationError, buildCoverageBadge } from '../src/index.js'
import type { CoverageBadgeOptions } from '../src/index.js'

const RAW = 'https://raw.githubusercontent.com'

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

function queryOf(url: string): Record<string, string> {
  return Object.fromEntries(new URL(url).searchParams)
}

describe(buildCoverageBadge, () => {
  it('reads the lines figure from coverage.json on the badges branch, for both presets', () => {
    const query =
      'label=coverage&url=https%3A%2F%2Fraw.githubusercontent.com%2Fneg4n%2Fbitf%2Fbadges%2Fcoverage.json&query=%24.lines&suffix=%25'
    const dark = `https://img.shields.io/badge/dynamic/json?style=flat&color=111111&labelColor=050505&${query}`

    expect(buildCoverageBadge({ repository: 'neg4n/bitf' })).toStrictEqual({
      alt: 'Test coverage for neg4n/bitf',
      href: 'https://github.com/neg4n/bitf/blob/badges/coverage.json',
      src: dark,
      srcDark: dark,
      srcLight: `https://img.shields.io/badge/dynamic/json?style=flat&color=f5f5f5&labelColor=e5e5e5&${query}`,
    })
  })

  it('accepts the repository forms the license badge accepts', () => {
    const urls = [
      'neg4n/bitf',
      ' https://github.com/neg4n/bitf.git ',
      'https://github.com/neg4n/bitf',
    ].map(repository => queryOf(buildCoverageBadge({ repository }).srcDark)['url'])

    expect(urls).toStrictEqual(
      Array.from({ length: 3 }, () => `${RAW}/neg4n/bitf/badges/coverage.json`)
    )
  })

  it('reads each metric by its key', () => {
    const queries = (['lines', 'statements', 'functions', 'branches'] as const).map(
      metric => queryOf(buildCoverageBadge({ repository: 'a/b', metric }).srcDark)['query']
    )

    expect(queries).toStrictEqual(['$.lines', '$.statements', '$.functions', '$.branches'])
  })

  it('reads the file from a custom branch and path, encoding each segment once', () => {
    const asset = buildCoverageBadge({
      repository: 'a b/c',
      branch: ' data/ci ',
      path: '//reports/cov #1.json ',
    })

    expect([queryOf(asset.srcDark)['url'], asset.href]).toStrictEqual([
      `${RAW}/a%20b/c/data/ci/reports/cov%20%231.json`,
      'https://github.com/a%20b/c/blob/data/ci/reports/cov%20%231.json',
    ])
    expect(asset.srcDark).toContain(
      'url=https%3A%2F%2Fraw.githubusercontent.com%2Fa%2520b%2Fc%2Fdata%2Fci%2Freports%2Fcov%2520%25231.json'
    )
  })

  it('uses the defaults for a blank branch and path', () => {
    const asset = buildCoverageBadge({ repository: 'a/b', branch: ' ', path: ' / ' })

    expect(queryOf(asset.srcDark)['url']).toBe(`${RAW}/a/b/badges/coverage.json`)
  })

  it('lets defined extraQuery entries replace the ones the variant sets', () => {
    const asset = buildCoverageBadge({
      repository: 'a/b',
      extraQuery: { query: '$.lines.pct', suffix: undefined, cacheSeconds: '3600' },
    })

    expect(queryOf(asset.srcDark)).toStrictEqual({
      style: 'flat',
      color: '111111',
      labelColor: '050505',
      label: 'coverage',
      url: `${RAW}/a/b/badges/coverage.json`,
      query: '$.lines.pct',
      suffix: '%',
      cacheSeconds: '3600',
    })
  })

  it('passes the common Shields options through', () => {
    const asset = buildCoverageBadge({
      repository: 'a/b',
      alt: 'Coverage',
      href: 'https://example.com/coverage',
      label: 'tests',
      logo: 'vitest',
      style: 'flat-square',
      baseTheme: 'light',
      baseUrl: 'https://shields.example.com',
    })

    expect([asset.alt, asset.href, asset.src.split('&url=')[0]]).toStrictEqual([
      'Coverage',
      'https://example.com/coverage',
      'https://shields.example.com/badge/dynamic/json?style=flat-square&color=f5f5f5&labelColor=e5e5e5&label=tests&logo=vitest&logoColor=111111',
    ])
  })

  it('throws UNSUPPORTED_VARIANT for an unknown metric, inherited keys included', () => {
    const errors = ['percent', 'toString'].map(metric =>
      errorOf(() =>
        buildCoverageBadge({ repository: 'a/b', metric } as unknown as CoverageBadgeOptions)
      )
    )

    expect(errors.map(error => [error.status, error.context?.variant])).toStrictEqual([
      ['UNSUPPORTED_VARIANT', 'coverage'],
      ['UNSUPPORTED_VARIANT', 'coverage'],
    ])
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
