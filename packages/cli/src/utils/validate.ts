/**
 * Validate a project name: lowercase letters, numbers, and hyphens only.
 */
const PROJECT_NAME_REGEX = /^[a-z0-9-_]+$/;
const VERSION_REGEX = /^\d+\.\d+\.\d+$/;
const IDENTIFIER_REGEX = /^[a-z][a-z0-9]+(\.[a-z][a-z0-9]+){2,}$/;
const NON_ALPHANUMERIC_REGEX = /[^a-z0-9]/g;
const STARTS_WITH_LETTER_REGEX = /^[a-z]/;
const MIN_IDENTIFIER_PART = 2;
export function validateProjectName(
  value: string | undefined
): string | undefined {
  if (!value || value.length === 0) {
    return "Project name cannot be empty.";
  }
  if (!PROJECT_NAME_REGEX.test(value)) {
    return "Use only lowercase letters, numbers, hyphens, and underscores.";
  }
  if (
    value.startsWith("-") ||
    value.endsWith("-") ||
    value.startsWith("_") ||
    value.endsWith("_")
  ) {
    return "Cannot start or end with a hyphen or underscore.";
  }
  return;
}

/**
 * Validate a semver version string (e.g. 0.1.0).
 */
export function validateVersion(value: string | undefined): string | undefined {
  if (!value) {
    return;
  }
  if (!VERSION_REGEX.test(value)) {
    return "Must be a valid semver version (e.g. 0.1.0).";
  }
  return;
}

/**
 * Convert kebab-case to snake_case for Android package paths.
 */
export function toSnakeCase(name: string): string {
  return name.replace(/-/g, "_");
}

/**
 * Convert kebab-case to PascalCase (e.g. "my-app" → "MyApp").
 */
export function toPascalCase(name: string): string {
  return name
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");
}

/**
 * Turn a project name into one part of the default app identifier
 * ("my-app" → "myapp"). Tauri allows no underscores and Android no hyphens.
 */
export function toIdentifierPart(name: string): string {
  const part = name.toLowerCase().replace(NON_ALPHANUMERIC_REGEX, "");
  const startsWithLetter = STARTS_WITH_LETTER_REGEX.test(part);
  return startsWithLetter && part.length >= MIN_IDENTIFIER_PART
    ? part
    : `app${part}`;
}

/** The default app identifier for a project name, e.g. com.myapp.app. */
export function defaultIdentifier(name: string): string {
  return `com.${toIdentifierPart(name)}.app`;
}

/**
 * Validate a reverse-domain app identifier (e.g. com.myapp.app).
 * Lowercase letters and digits only: Tauri rejects underscores in bundle
 * identifiers and Android package names cannot contain hyphens.
 * Requires at least 3 parts (e.g. com.company.app).
 * Each part must start with a letter and be at least 2 characters long.
 */
export function validateIdentifier(
  value: string | undefined
): string | undefined {
  if (!value) {
    return "Identifier cannot be empty.";
  }
  if (!IDENTIFIER_REGEX.test(value)) {
    return "Must be a reverse-domain identifier such as com.myapp.app: at least 3 parts of lowercase letters and digits, each starting with a letter and at least 2 characters long. No hyphens or underscores.";
  }
  return;
}
