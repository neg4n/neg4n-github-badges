import { requireThemePreset, resolveBadgeStyle, resolveConfig, resolveTheme } from './config.js'
import type {
  BadgeAsset,
  BadgeContextOverrides,
  BadgeStyle,
  ThemeKey,
  ThemePresetMap,
} from './types.js'
import { expectString, invalidInput } from './validation.js'

export type ComposeShieldsUrlOptions = BadgeContextOverrides & {
  path: string
  style?: BadgeStyle
  theme?: ThemeKey
  label?: string
  message?: string
  logo?: string
  extraQuery?: Record<string, string | undefined>
}

export type BuildShieldsUrlsOptions = BadgeContextOverrides & {
  path: string
  style?: BadgeStyle
  label?: string
  message?: string
  logo?: string
  extraQuery?: Record<string, string | undefined>
}

export type BuildAssetOptions = BuildShieldsUrlsOptions &
  Required<Pick<BadgeAsset, 'alt' | 'href'>> & {
    baseTheme?: ThemeKey
  }

interface ResolvedConfig {
  baseUrl: string
  themePresets: ThemePresetMap
}

function normalizePath(path: string): string {
  const normalized = expectString(path).trim().replace(/^\/+/u, '')
  if (normalized.length === 0) {
    invalidInput('Badge path cannot be empty.')
  }
  return normalized
}

export function appendQueryParam(
  params: URLSearchParams,
  key: string,
  value: string | undefined
): void {
  if (value === undefined) {
    return
  }
  params.set(key, value)
}

function extractContextOverrides(
  options: BadgeContextOverrides
): BadgeContextOverrides | undefined {
  const overrides: BadgeContextOverrides = {}

  if (options.baseUrl !== undefined) {
    overrides.baseUrl = options.baseUrl
  }

  if (options.themePresets !== undefined) {
    overrides.themePresets = options.themePresets
  }

  return Object.keys(overrides).length > 0 ? overrides : undefined
}

function composeWithResolved(options: ComposeShieldsUrlOptions, resolved: ResolvedConfig): string {
  const style = resolveBadgeStyle(options.style)
  const theme = resolveTheme(options.theme, resolved.themePresets)
  const preset = requireThemePreset(resolved.themePresets, theme)

  const path = normalizePath(options.path)
  const params = new URLSearchParams()
  params.set('style', style)
  params.set('color', preset.color)
  params.set('labelColor', preset.labelColor)

  appendQueryParam(params, 'label', options.label)
  appendQueryParam(params, 'message', options.message)

  if (options.logo) {
    params.set('logo', options.logo)
    appendQueryParam(params, 'logoColor', preset.logoColor)
  }

  if (options.extraQuery) {
    for (const [key, value] of Object.entries(options.extraQuery)) {
      appendQueryParam(params, key, value)
    }
  }

  return `${resolved.baseUrl}/${path}?${params.toString()}`
}

function createComposeOptions(
  options: BuildShieldsUrlsOptions,
  style: BadgeStyle,
  theme: ThemeKey
): ComposeShieldsUrlOptions {
  const composed: ComposeShieldsUrlOptions = {
    path: options.path,
    style,
    theme,
  }

  if (options.label !== undefined) {
    composed.label = options.label
  }
  if (options.message !== undefined) {
    composed.message = options.message
  }
  if (options.logo !== undefined) {
    composed.logo = options.logo
  }
  if (options.extraQuery !== undefined) {
    composed.extraQuery = options.extraQuery
  }
  if (options.baseUrl !== undefined) {
    composed.baseUrl = options.baseUrl
  }
  if (options.themePresets !== undefined) {
    composed.themePresets = options.themePresets
  }

  return composed
}

export function composeShieldsUrl(options: ComposeShieldsUrlOptions): string {
  const resolvedConfig = resolveConfig(extractContextOverrides(options))
  return composeWithResolved(options, resolvedConfig)
}

export function buildShieldsUrls(options: BuildShieldsUrlsOptions): {
  srcDark: string
  srcLight: string
} {
  const resolvedConfig = resolveConfig(extractContextOverrides(options))
  const style = resolveBadgeStyle(options.style)

  const darkOptions = createComposeOptions(options, style, 'dark')
  const lightOptions = createComposeOptions(options, style, 'light')

  const srcDark = composeWithResolved(darkOptions, resolvedConfig)
  const srcLight = composeWithResolved(lightOptions, resolvedConfig)

  return { srcDark, srcLight }
}

export interface SelectThemeSourcesOptions {
  baseTheme: ThemeKey | undefined
  themePresets: ThemePresetMap
  composeUrl: (theme: ThemeKey) => string
}

export function selectThemeSources({
  baseTheme,
  themePresets,
  composeUrl,
}: SelectThemeSourcesOptions): Pick<BadgeAsset, 'src' | 'srcDark' | 'srcLight'> {
  const srcDark = composeUrl('dark')
  const srcLight = composeUrl('light')
  const theme = resolveTheme(baseTheme, themePresets)

  let src: string
  if (theme === 'dark') {
    src = srcDark
  } else if (theme === 'light') {
    src = srcLight
  } else {
    src = composeUrl(theme)
  }

  return { src, srcDark, srcLight }
}

export function buildAsset(options: BuildAssetOptions): BadgeAsset {
  const resolvedConfig = resolveConfig(extractContextOverrides(options))
  const style = resolveBadgeStyle(options.style)

  return {
    alt: options.alt,
    href: options.href,
    ...selectThemeSources({
      baseTheme: options.baseTheme,
      themePresets: resolvedConfig.themePresets,
      composeUrl: theme =>
        composeWithResolved(createComposeOptions(options, style, theme), resolvedConfig),
    }),
  }
}
