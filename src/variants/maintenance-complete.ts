import { mergeThemePresets, requireThemePreset, resolveBaseUrl } from '../config.js'
import { BadgeGenerationError } from '../errors.js'
import { appendQueryParam, selectThemeSources } from '../helpers.js'
import type { BadgeAsset, BadgeErrorContext, ThemeKey, ThemePreset } from '../types.js'
import { applyVariantContext } from '../utils.js'

const DEFAULT_GENERATOR_BASE_URL = 'https://neg4n.dev'
const COMPLETE_BADGE_PATH = 'badges/v1/complete.svg'

const SCOPE_ALT_TEXT = {
  dependencies: 'It only receives security updates for its dependencies.',
  'first-party': 'It only receives fixes for security vulnerabilities found in its own code.',
  security: 'It only receives security fixes.',
} as const

export type MaintenanceCompleteScope = keyof typeof SCOPE_ALT_TEXT

export interface MaintenanceCompleteBadgeOptions {
  scope?: MaintenanceCompleteScope
  alt?: string
  href?: string
  baseTheme?: ThemeKey
  extraQuery?: Record<string, string | undefined>
  baseUrl?: string
  themePresets?: Partial<Record<string, ThemePreset>>
  context?: BadgeErrorContext
}

const HEX_COLOR = /^(?:[\da-f]{3}|[\da-f]{6})$/iu

function isMaintenanceCompleteScope(value: string): value is MaintenanceCompleteScope {
  return Object.hasOwn(SCOPE_ALT_TEXT, value)
}

function normalizeColor(value: string): string {
  if (!HEX_COLOR.test(value)) {
    return value
  }
  const lower = value.toLowerCase()
  if (lower.length === 6) {
    return lower
  }
  return [...lower].map(digit => digit + digit).join('')
}

function resolveHref(provided?: string): string {
  const trimmed = provided?.trim()
  if (!trimmed) {
    return '#'
  }
  return trimmed
}

function resolveAlt(scope: MaintenanceCompleteScope, provided?: string): string {
  if (provided) {
    return provided
  }
  return `This software is not abandoned. It is complete. ${SCOPE_ALT_TEXT[scope]}`
}

interface ComposeCompleteUrlOptions {
  baseUrl: string
  preset: ThemePreset
  scope: MaintenanceCompleteScope
  extraQuery: Record<string, string | undefined> | undefined
}

function composeCompleteUrl({
  baseUrl,
  preset,
  scope,
  extraQuery,
}: ComposeCompleteUrlOptions): string {
  // The generator serves only this exact parameter order with a 200. Any other
  // query costs a 308 redirect to it.
  const params = new URLSearchParams()
  params.set('color', normalizeColor(preset.color))
  params.set('labelColor', normalizeColor(preset.labelColor))
  params.set('logoColor', normalizeColor(preset.logoColor))
  params.set('scope', scope)

  for (const [key, value] of Object.entries(extraQuery ?? {})) {
    appendQueryParam(params, key, value)
  }

  return `${baseUrl}/${COMPLETE_BADGE_PATH}?${params.toString()}`
}

export function buildMaintenanceCompleteBadge(
  options: MaintenanceCompleteBadgeOptions
): BadgeAsset {
  const context = applyVariantContext(options.context, 'maintenance-complete')
  const scope: string = options.scope ?? 'dependencies'
  if (!isMaintenanceCompleteScope(scope)) {
    throw new BadgeGenerationError(
      'INVALID_INPUT',
      `Unsupported maintenance-complete scope '${scope}'.`,
      context
    )
  }

  const baseUrl = resolveBaseUrl(options.baseUrl, DEFAULT_GENERATOR_BASE_URL)
  const themePresets = mergeThemePresets(options.themePresets)

  return {
    alt: resolveAlt(scope, options.alt),
    href: resolveHref(options.href),
    ...selectThemeSources({
      baseTheme: options.baseTheme,
      themePresets,
      composeUrl: theme =>
        composeCompleteUrl({
          baseUrl,
          preset: requireThemePreset(themePresets, theme),
          scope,
          extraQuery: options.extraQuery,
        }),
    }),
  }
}
