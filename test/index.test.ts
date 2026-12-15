import { describe, expect, it } from 'vitest'
import {
  BadgeGenerationError,
  buildGithubLicenseBadge,
  buildNpmDownloadsBadge,
  buildStaticBadge,
  buildTechStackBadge,
} from '../src/index.js'

function pathOf(url: string): string {
  return url.slice(0, url.indexOf('?style='))
}

describe(buildNpmDownloadsBadge, () => {
  it('builds a badge with default settings', () => {
    const asset = buildNpmDownloadsBadge({ packageName: 'react' })
    console.log(asset)

    expect(asset.alt).toBe('Yearly npm downloads for the react library')
    expect(asset.href).toBe('https://www.npmjs.com/package/react')
    expect(asset.srcDark).toContain('npm/dy/react')
    expect(asset.srcLight).toContain('npm/dy/react')
  })

  it('throws when npm period unsupported', () => {
    expect(() => buildNpmDownloadsBadge({ packageName: 'react', period: 'month' })).toThrow(
      BadgeGenerationError
    )
  })
})

describe(buildGithubLicenseBadge, () => {
  it('composes badge data for a repository', () => {
    const asset = buildGithubLicenseBadge({ repository: 'foo/bar' })
    console.log(asset)

    expect(asset.alt).toBe('License information for foo/bar')
    expect(asset.href).toBe('https://github.com/foo/bar/blob/HEAD/LICENSE')
    expect(new URL(asset.srcDark).pathname).toBe('/github/license/foo/bar')
  })

  it('throws for missing repository value', () => {
    expect(() => buildGithubLicenseBadge({ repository: ' ' })).toThrow(BadgeGenerationError)
  })
})

describe(buildStaticBadge, () => {
  it('builds a badge from label and message', () => {
    const asset = buildStaticBadge({ label: 'tests', message: 'passing' })
    console.log(asset)

    expect(asset.alt).toBe('tests: passing')
    expect(asset.href).toBe('#')
    expect(asset.srcDark).toContain('badge/tests')
  })

  it('throws when label missing', () => {
    expect(() => buildStaticBadge({ label: ' ' })).toThrow(BadgeGenerationError)
  })

  it('percent-encodes characters that would end or break the path', () => {
    const paths = ['97%', 'a?b', 'a#b', 'a/b', '%25'].map(message =>
      pathOf(buildStaticBadge({ label: 'coverage', message }).srcDark)
    )

    expect(paths).toStrictEqual([
      'https://img.shields.io/badge/coverage-97%25-111111',
      'https://img.shields.io/badge/coverage-a%3Fb-111111',
      'https://img.shields.io/badge/coverage-a%23b-111111',
      'https://img.shields.io/badge/coverage-a%2Fb-111111',
      'https://img.shields.io/badge/coverage-%2525-111111',
    ])
  })

  it('leaves other text as it was', () => {
    const asset = buildStaticBadge({ label: 'node_js', message: 'v20-22, ESM: ✓  ok' })

    expect(pathOf(asset.srcDark)).toBe(
      'https://img.shields.io/badge/node__js-v20--22,%20ESM:%20✓%20%20ok-111111'
    )
  })
})

describe(buildTechStackBadge, () => {
  it('defaults message to the technology name', () => {
    const asset = buildTechStackBadge({ name: 'Astro' })

    expect(asset.alt).toBe('Astro in the tech stack')
    expect(asset.href).toContain('google.com/search')
    expect(asset.srcLight).toContain('badge/stack-Astro')
  })

  it('percent-encodes reserved characters in the name', () => {
    expect(pathOf(buildTechStackBadge({ name: 'C#' }).srcDark)).toBe(
      'https://img.shields.io/badge/stack-C%23-111111'
    )
  })

  it('throws for missing tech name', () => {
    expect(() => buildTechStackBadge({ name: ' ' })).toThrow(BadgeGenerationError)
  })
})
