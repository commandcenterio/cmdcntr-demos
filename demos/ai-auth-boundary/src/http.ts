/**
 * Framework-agnostic request/response shapes so the handler is trivially
 * testable and also wrappable in a real HTTP server (see src/server.ts).
 * This mirrors how a Nitro / Command Center route reads: identity is derived
 * from the request on the server, never trusted from the client.
 */

export interface ApiRequest {
  method: string
  path: string
  headers: Record<string, string | undefined>
}

export interface ApiResponse {
  status: number
  body: unknown
}

/** Thrown when a request has no valid session. Mapped to 401 by the handler. */
export class UnauthorizedError extends Error {}

/**
 * Resolve the caller's identity from the request, on the server.
 * This is the step AI-generated code skips: it protects the UI and assumes
 * whoever reaches the endpoint is allowed to.
 */
export function requireUser(
  req: ApiRequest,
  sessions: { token: string; userId: string }[],
): string {
  const header = req.headers['authorization'] ?? ''
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : ''
  const session = sessions.find((s) => s.token === token)
  if (!session) throw new UnauthorizedError('Not authenticated')
  return session.userId
}
