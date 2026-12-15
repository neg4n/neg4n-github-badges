import { BadgeGenerationError } from '../errors.js'
import { buildAsset } from '../helpers.js'
import type { BadgeAsset, BadgeErrorContext, BadgeStyle, ThemeKey, ThemePreset } from '../types.js'
import { applyVariantContext, parseGithubRepository } from '../utils.js'

interface ProviderTarget {
  repository: string
  branch: string | undefined
  flag: string | undefined
}

interface CoverageProviderRoute {
  path: (target: ProviderTarget) => string
  query: (target: ProviderTarget) => Record<string, string | undefined>
  href: (repository: string) => string
  acceptsFlag: boolean
}

const PROVIDER_ROUTES = {
  codecov: {
    path: ({ repository, branch }) =>
      branch === undefined
        ? `codecov/c/github/${repository}`
        : `codecov/c/github/${repository}/${encodeURIComponent(branch)}`,
    query: ({ flag }) => ({ flag }),
    href: repository => `https://app.codecov.io/gh/${repository}`,
    acceptsFlag: true,
  },
  coveralls: {
    path: ({ repository }) => `coverallsCoverage/github/${repository}`,
    query: ({ branch }) => ({ branch }),
    href: repository => `https://coveralls.io/github/${repository}`,
    acceptsFlag: false,
  },
} as const satisfies Record<string, CoverageProviderRoute>

export type CoverageProvider = keyof typeof PROVIDER_ROUTES

export interface CoverageBadgeOptions {
  repository: string
  provider?: CoverageProvider
  branch?: string
  flag?: string
  alt?: string
  href?: string
  label?: string
  message?: string
  logo?: string
  style?: BadgeStyle
  baseTheme?: ThemeKey
  extraQuery?: Record<string, string | undefined>
  baseUrl?: string
  themePresets?: Partial<Record<string, ThemePreset>>
  context?: BadgeErrorContext
}

function isCoverageProvider(value: string): value is CoverageProvider {
  return Object.hasOwn(PROVIDER_ROUTES, value)
}

function trimToOptional(value: string | undefined): string | undefined {
  return value?.trim() || undefined
}

function mergeQuery(
  variantQuery: Record<string, string | undefined>,
  extraQuery: Record<string, string | undefined> | undefined
): Record<string, string | undefined> {
  const merged = { ...variantQuery }
  for (const [key, value] of Object.entries(extraQuery ?? {})) {
    if (value !== undefined) {
      merged[key] = value
    }
  }
  return merged
}

export function buildCoverageBadge(options: CoverageBadgeOptions): BadgeAsset {
  const context = applyVariantContext(options.context, 'coverage')
  const trimmed = options.repository.trim()
  if (!trimmed) {
    throw new BadgeGenerationError(
      'INVALID_INPUT',
      'A repository identifier is required to build a coverage badge.',
      context
    )
  }

  const repo = parseGithubRepository(trimmed, context)

  const provider = options.provider ?? 'codecov'
  if (!isCoverageProvider(provider)) {
    throw new BadgeGenerationError(
      'UNSUPPORTED_VARIANT',
      `Unsupported coverage provider '${provider}'.`,
      context
    )
  }
  const route: CoverageProviderRoute = PROVIDER_ROUTES[provider]

  const flag = trimToOptional(options.flag)
  if (flag !== undefined && !route.acceptsFlag) {
    throw new BadgeGenerationError(
      'INVALID_INPUT',
      `The ${provider} coverage badge does not support flags.`,
      context
    )
  }

  const target: ProviderTarget = {
    repository: `${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}`,
    branch: trimToOptional(options.branch),
    flag,
  }

  return buildAsset({
    path: route.path(target),
    alt: options.alt || `Test coverage for ${repo.owner}/${repo.name}`,
    href: options.href || route.href(target.repository),
    extraQuery: mergeQuery(route.query(target), options.extraQuery),
    ...(options.label === undefined ? {} : { label: options.label }),
    ...(options.message === undefined ? {} : { message: options.message }),
    ...(options.logo === undefined ? {} : { logo: options.logo }),
    ...(options.style === undefined ? {} : { style: options.style }),
    ...(options.baseTheme === undefined ? {} : { baseTheme: options.baseTheme }),
    ...(options.baseUrl === undefined ? {} : { baseUrl: options.baseUrl }),
    ...(options.themePresets === undefined ? {} : { themePresets: options.themePresets }),
  })
}
