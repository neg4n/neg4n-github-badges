import { describe, expect, it } from 'vitest'
import {
  availableVariantsMap,
  BadgeGenerationError,
  buildMaintenanceCompleteBadge,
} from '../src/index.js'
import type { MaintenanceCompleteBadgeOptions } from '../src/index.js'

const DARK_URL =
  'https://neg4n.dev/badges/v1/complete.svg?color=111111&labelColor=050505&logoColor=f5f5f5&scope=dependencies'
const LIGHT_URL =
  'https://neg4n.dev/badges/v1/complete.svg?color=f5f5f5&labelColor=e5e5e5&logoColor=111111&scope=dependencies'

describe(buildMaintenanceCompleteBadge, () => {
  it('builds the dependencies card for both presets, with the dark one as src', () => {
    expect(buildMaintenanceCompleteBadge({})).toStrictEqual({
      alt: 'This software is not abandoned. It is complete. It only receives security updates for its dependencies.',
      href: '#',
      src: DARK_URL,
      srcDark: DARK_URL,
      srcLight: LIGHT_URL,
    })
  })

  it('sends each scope and describes it in the alt text', () => {
    const assets = (['dependencies', 'first-party', 'security'] as const).map(scope => {
      const { alt, srcDark } = buildMaintenanceCompleteBadge({ scope })
      return { alt, srcDark }
    })

    expect(assets).toStrictEqual([
      {
        alt: 'This software is not abandoned. It is complete. It only receives security updates for its dependencies.',
        srcDark: DARK_URL,
      },
      {
        alt: 'This software is not abandoned. It is complete. It only receives fixes for security vulnerabilities found in its own code.',
        srcDark:
          'https://neg4n.dev/badges/v1/complete.svg?color=111111&labelColor=050505&logoColor=f5f5f5&scope=first-party',
      },
      {
        alt: 'This software is not abandoned. It is complete. It only receives security fixes.',
        srcDark:
          'https://neg4n.dev/badges/v1/complete.svg?color=111111&labelColor=050505&logoColor=f5f5f5&scope=security',
      },
    ])
  })

  it('uses the light preset as src when baseTheme is light', () => {
    expect(buildMaintenanceCompleteBadge({ baseTheme: 'light' }).src).toBe(LIGHT_URL)
  })

  it('uses a custom theme preset as src', () => {
    const asset = buildMaintenanceCompleteBadge({
      baseTheme: 'sepia',
      themePresets: { sepia: { color: '704214', labelColor: 'f4ecd8', logoColor: '3b2410' } },
    })

    expect(asset.src).toBe(
      'https://neg4n.dev/badges/v1/complete.svg?color=704214&labelColor=f4ecd8&logoColor=3b2410&scope=dependencies'
    )
  })

  it('trims a trailing slash from a baseUrl override', () => {
    expect(buildMaintenanceCompleteBadge({ baseUrl: 'https://badges.example.com/' }).srcLight).toBe(
      'https://badges.example.com/badges/v1/complete.svg?color=f5f5f5&labelColor=e5e5e5&logoColor=111111&scope=dependencies'
    )
  })

  it('sends hex colours as lowercase six-digit hex and other values unchanged', () => {
    const asset = buildMaintenanceCompleteBadge({
      themePresets: {
        dark: { color: 'ABC', labelColor: '0A0B0C', logoColor: 'fff' },
        light: { color: 'red', labelColor: 'e5e5e5', logoColor: '12345' },
      },
    })

    expect([asset.srcDark, asset.srcLight]).toStrictEqual([
      'https://neg4n.dev/badges/v1/complete.svg?color=aabbcc&labelColor=0a0b0c&logoColor=ffffff&scope=dependencies',
      'https://neg4n.dev/badges/v1/complete.svg?color=red&labelColor=e5e5e5&logoColor=12345&scope=dependencies',
    ])
  })

  it('appends extraQuery entries after the canonical parameters and skips undefined ones', () => {
    const asset = buildMaintenanceCompleteBadge({
      scope: 'security',
      extraQuery: { v: '2', skipped: undefined },
    })

    expect(asset.srcDark).toBe(
      'https://neg4n.dev/badges/v1/complete.svg?color=111111&labelColor=050505&logoColor=f5f5f5&scope=security&v=2'
    )
  })

  it('throws a BadgeGenerationError for an unknown scope', () => {
    const options = { scope: 'bugfixes' } as unknown as MaintenanceCompleteBadgeOptions

    expect(() => buildMaintenanceCompleteBadge(options)).toThrow(BadgeGenerationError)
  })

  it('uses a provided alt text and href', () => {
    const asset = buildMaintenanceCompleteBadge({
      alt: 'Complete.',
      href: ' https://github.com/neg4n/bitf ',
    })

    expect([asset.alt, asset.href]).toStrictEqual(['Complete.', 'https://github.com/neg4n/bitf'])
  })

  it('is the maintenance-complete entry of availableVariantsMap', () => {
    expect(availableVariantsMap['maintenance-complete']).toBe(buildMaintenanceCompleteBadge)
  })
})
