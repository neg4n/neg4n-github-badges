import { resolveConfig } from './config.js'
import type { BadgeContextOverrides, BadgeErrorContext } from './types.js'
import { expectString, invalidInput } from './validation.js'

export function formatStaticSegment(value: string): string {
  const trimmed = expectString(value).trim()
  return trimmed
    .replaceAll('%', '%25')
    .replaceAll('?', '%3F')
    .replaceAll('#', '%23')
    .replaceAll('/', '%2F')
    .replaceAll('-', '--')
    .replaceAll('_', '__')
    .replaceAll(/\s/gu, '%20')
}

function getDarkColor(overrides?: BadgeContextOverrides): string {
  const { themePresets } = resolveConfig(overrides)
  return themePresets.dark.color
}

export function buildStaticPath(
  label: string,
  message?: string,
  overrides?: BadgeContextOverrides
): string {
  const color = getDarkColor(overrides)
  const safeLabel = formatStaticSegment(label)
  const trimmedMessage = message?.trim() ?? ''
  const safeMessage = trimmedMessage ? formatStaticSegment(trimmedMessage) : '%20'
  return `badge/${safeLabel}-${safeMessage}-${color}`
}

export function buildSingleSegmentPath(text: string, overrides?: BadgeContextOverrides): string {
  const color = getDarkColor(overrides)
  const segment = formatStaticSegment(text)
  return `badge/${segment}-${color}`
}

export function normalizePackageName(packageName: string): string {
  const normalized = expectString(packageName).trim()
  if (normalized.length === 0) {
    invalidInput('Package name cannot be empty.')
  }
  return normalized
}

export function encodePackagePath(packageName: string, context?: BadgeErrorContext): string {
  const normalized = normalizePackageName(packageName)

  if (normalized.startsWith('@')) {
    const withoutAt = normalized.slice(1)
    const segments = withoutAt.split('/')
    if (segments.length < 2 || segments.some(segment => segment.length === 0)) {
      invalidInput(`Scoped package '${packageName}' must include both scope and name.`, context)
    }

    const [scope, ...rest] = segments as [string, ...string[]]
    const encodedScope = encodeURIComponent(scope)
    const encodedRest = rest.map(segment => encodeURIComponent(segment)).join('/')
    return `%40${encodedScope}/${encodedRest}`
  }

  return normalized
    .split('/')
    .map(segment => encodeURIComponent(segment))
    .join('/')
}

export interface GithubRepository {
  owner: string
  name: string
}

export function parseGithubRepository(
  input: string,
  context?: BadgeErrorContext
): GithubRepository {
  const raw = expectString(input, context).trim()
  if (raw.length === 0) {
    invalidInput('Repository reference cannot be empty.', context)
  }

  let path = raw
  try {
    if (raw.includes('://')) {
      const url = new URL(raw)
      path = url.pathname
    }
  } catch {
    // ignore, treat as owner/name format
  }

  const sanitized = path.replace(/^\/+/u, '').replace(/\.git$/u, '')
  const [owner, name] = sanitized.split('/')

  if (!owner || !name) {
    invalidInput(`Could not parse GitHub repository from '${input}'.`, context)
  }

  return { owner, name }
}

export function buildDocsAlt(href: string): string {
  try {
    const url = new URL(href)
    if (url.hostname) {
      return `View the docs at ${url.hostname}`
    }
  } catch {
    // ignore parse failure
  }
  return 'View the documentation'
}

export function buildTechHrefFallback(name: string): string {
  const query = encodeURIComponent(`${name} docs`)
  return `https://www.google.com/search?q=${query}`
}

export function applyVariantContext(
  context: BadgeErrorContext | undefined,
  variant: string
): BadgeErrorContext | undefined {
  if (!context) {
    return { variant }
  }

  if (context.variant) {
    return context
  }

  return { ...context, variant }
}
