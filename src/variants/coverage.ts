import { BadgeGenerationError } from '../errors.js'
import { buildAsset } from '../helpers.js'
import type { BadgeAsset, BadgeErrorContext, BadgeStyle, ThemeKey, ThemePreset } from '../types.js'
import { applyVariantContext, parseGithubRepository } from '../utils.js'

const METRIC_QUERY = {
  lines: '$.lines',
  statements: '$.statements',
  functions: '$.functions',
  branches: '$.branches',
} as const

export type CoverageMetric = keyof typeof METRIC_QUERY

const DEFAULT_BRANCH = 'badges'
const DEFAULT_PATH = 'coverage.json'

export interface CoverageBadgeOptions {
  repository: string
  metric?: CoverageMetric
  branch?: string
  path?: string
  alt?: string
  href?: string
  label?: string
  logo?: string
  style?: BadgeStyle
  baseTheme?: ThemeKey
  extraQuery?: Record<string, string | undefined>
  baseUrl?: string
  themePresets?: Partial<Record<string, ThemePreset>>
  context?: BadgeErrorContext
}

function isCoverageMetric(value: string): value is CoverageMetric {
  return Object.hasOwn(METRIC_QUERY, value)
}

function encodeSegments(value: string): string {
  return value
    .split('/')
    .map(segment => encodeURIComponent(segment))
    .join('/')
}

function mergeQuery(
  variantQuery: Record<string, string>,
  extraQuery: Record<string, string | undefined> | undefined
): Record<string, string> {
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

  const metric = options.metric ?? 'lines'
  if (!isCoverageMetric(metric)) {
    throw new BadgeGenerationError(
      'UNSUPPORTED_VARIANT',
      `Unsupported coverage metric '${metric}'.`,
      context
    )
  }

  const repository = `${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}`
  const branch = encodeSegments(options.branch?.trim() || DEFAULT_BRANCH)
  const filePath = encodeSegments(options.path?.trim().replace(/^\/+/u, '') || DEFAULT_PATH)

  return buildAsset({
    path: 'badge/dynamic/json',
    alt: options.alt || `Test coverage for ${repo.owner}/${repo.name}`,
    href: options.href || `https://github.com/${repository}/blob/${branch}/${filePath}`,
    label: options.label ?? 'coverage',
    extraQuery: mergeQuery(
      {
        url: `https://raw.githubusercontent.com/${repository}/${branch}/${filePath}`,
        query: METRIC_QUERY[metric],
        suffix: '%',
      },
      options.extraQuery
    ),
    ...(options.logo === undefined ? {} : { logo: options.logo }),
    ...(options.style === undefined ? {} : { style: options.style }),
    ...(options.baseTheme === undefined ? {} : { baseTheme: options.baseTheme }),
    ...(options.baseUrl === undefined ? {} : { baseUrl: options.baseUrl }),
    ...(options.themePresets === undefined ? {} : { themePresets: options.themePresets }),
  })
}
