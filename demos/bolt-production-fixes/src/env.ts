/**
 * Bolt problem 1: environment variables that only exist in the preview.
 *
 * BUG (bug/bolt-production-fixes): the generated code reads process.env
 * directly. When the key is not set on the host, this returns undefined and the
 * app limps on until it fails three layers deep, far from the missing key.
 *
 * The fix on `main` throws immediately and names the key.
 */
export function requireEnv(name: string): string {
  return process.env[name] as string
}
