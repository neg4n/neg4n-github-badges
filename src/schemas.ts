import { BadgeGenerationError } from './errors.js'
import type { StandardSchemaV1 } from './standard-schema.js'
import type { BadgeAsset } from './types.js'
import { describeType } from './validation.js'
import type { CoverageBadgeOptions } from './variants/coverage.js'
import { buildCoverageBadge } from './variants/coverage.js'
import type { GithubLicenseBadgeOptions } from './variants/github-license.js'
import { buildGithubLicenseBadge } from './variants/github-license.js'
import type { MaintenanceCompleteBadgeOptions } from './variants/maintenance-complete.js'
import { buildMaintenanceCompleteBadge } from './variants/maintenance-complete.js'
import type { NpmDownloadsBadgeOptions } from './variants/npm-downloads.js'
import { buildNpmDownloadsBadge } from './variants/npm-downloads.js'
import type { StaticBadgeOptions } from './variants/static.js'
import { buildStaticBadge } from './variants/static.js'
import type { TechStackBadgeOptions } from './variants/tech-stack.js'
import { buildTechStackBadge } from './variants/tech-stack.js'

type Issue = StandardSchemaV1.Issue
type Path = readonly PropertyKey[]
type Check = (value: unknown, path: Path, issues: Issue[]) => void

const VENDOR = '@igorklepacki/github-badges'

function expected(type: string, value: unknown, path: Path): Issue {
  return { message: `Invalid input: expected ${type}, received ${describeType(value)}`, path }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const string: Check = (value, path, issues) => {
  if (typeof value !== 'string') {
    issues.push(expected('string', value, path))
  }
}

const stringOrNumber: Check = (value, path, issues) => {
  if (typeof value !== 'string' && typeof value !== 'number') {
    issues.push(expected('string | number', value, path))
  }
}

const record: Check = (value, path, issues) => {
  if (!isRecord(value)) {
    issues.push(expected('object', value, path))
  }
}

function recordOf(check: Check): Check {
  return (value, path, issues) => {
    if (!isRecord(value)) {
      issues.push(expected('object', value, path))
      return
    }
    for (const [key, entry] of Object.entries(value)) {
      if (entry !== undefined) {
        check(entry, [...path, key], issues)
      }
    }
  }
}

// Keys a value may hold, and the check for each one. `required` keys must be
// present; the others may be absent or undefined.
function objectOf(fields: Record<string, Check>, required: readonly string[] = []): Check {
  return (value, path, issues) => {
    if (!isRecord(value)) {
      issues.push(expected('object', value, path))
      return
    }
    for (const [key, check] of Object.entries(fields)) {
      const entry = value[key]
      if (entry !== undefined || required.includes(key)) {
        check(entry, [...path, key], issues)
      }
    }
  }
}

const themePreset = objectOf({ color: string, labelColor: string, logoColor: string }, [
  'color',
  'labelColor',
  'logoColor',
])

const context = objectOf({ rowId: stringOrNumber, variant: string, details: record })

const commonFields = {
  alt: string,
  href: string,
  label: string,
  message: string,
  logo: string,
  style: string,
  baseTheme: string,
  baseUrl: string,
  extraQuery: recordOf(string),
  themePresets: recordOf(themePreset),
  context,
} satisfies Record<string, Check>

// The schema accepts exactly the options its builder accepts, so `fields` lists
// every option the builder reads and nothing else. Field types are
// checked first, so issues carry a path. The builder then applies its own
// rules (empty values, unknown styles, themes or periods), and its errors
// become issues without a path.
function createOptionsSchema<Options>(
  fields: Record<string, Check>,
  required: readonly string[],
  build: (options: Options) => BadgeAsset
): StandardSchemaV1<Options> {
  const checkOptions = objectOf(fields, required)
  return {
    '~standard': {
      version: 1,
      vendor: VENDOR,
      validate(value) {
        const issues: Issue[] = []
        checkOptions(value, [], issues)
        if (issues.length > 0) {
          return { issues }
        }
        const options = value as Options
        try {
          build(options)
        } catch (error) {
          if (error instanceof BadgeGenerationError) {
            return { issues: [{ message: error.message }] }
          }
          throw error
        }
        return { value: options }
      },
    },
  }
}

export const staticBadgeOptionsSchema = createOptionsSchema<StaticBadgeOptions>(
  commonFields,
  ['label'],
  buildStaticBadge
)

export const techStackBadgeOptionsSchema = createOptionsSchema<TechStackBadgeOptions>(
  { ...commonFields, name: string },
  ['name'],
  buildTechStackBadge
)

export const npmDownloadsBadgeOptionsSchema = createOptionsSchema<NpmDownloadsBadgeOptions>(
  { ...commonFields, packageName: string, period: string },
  ['packageName'],
  buildNpmDownloadsBadge
)

export const githubLicenseBadgeOptionsSchema = createOptionsSchema<GithubLicenseBadgeOptions>(
  { ...commonFields, repository: string },
  ['repository'],
  buildGithubLicenseBadge
)

export const coverageBadgeOptionsSchema = createOptionsSchema<CoverageBadgeOptions>(
  {
    repository: string,
    metric: string,
    branch: string,
    path: string,
    alt: string,
    href: string,
    label: string,
    logo: string,
    style: string,
    baseTheme: string,
    baseUrl: string,
    extraQuery: recordOf(string),
    themePresets: recordOf(themePreset),
    context,
  },
  ['repository'],
  buildCoverageBadge
)

export const maintenanceCompleteBadgeOptionsSchema =
  createOptionsSchema<MaintenanceCompleteBadgeOptions>(
    {
      scope: string,
      alt: string,
      href: string,
      baseTheme: string,
      extraQuery: recordOf(string),
      baseUrl: string,
      themePresets: recordOf(themePreset),
      context,
    },
    [],
    buildMaintenanceCompleteBadge
  )
