/**
 * Bolt problem 1: environment variables that only exist in the preview.
 *
 * FIXED (main): a required key that is missing throws immediately, with a
 * message that names the key. No silent undefined limping three layers down.
 *
 * On `bug/bolt-production-fixes` this reads process.env directly and returns
 * undefined when the key is absent, so the failure surfaces far from its cause.
 */
export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error('Missing required env var: ' + name)
  return value
}
