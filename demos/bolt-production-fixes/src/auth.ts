/**
 * Bolt problem 2: authentication that protects the screen, not the data.
 *
 * A documents endpoint. FIXED (main) verifies identity on the server and
 * scopes the lookup to the owner. On `bug/bolt-production-fixes` it returns the
 * document by id to anyone, the same class of hole covered in depth by the
 * ai-auth-boundary demo.
 */

export interface Doc {
  id: string
  ownerId: string
  title: string
}

const docs: Doc[] = [
  { id: 'doc_alice', ownerId: 'user_alice', title: 'Alice roadmap' },
  { id: 'doc_bob', ownerId: 'user_bob', title: 'Bob salary review' },
]

const sessions: Record<string, string> = {
  'alice-token': 'user_alice',
  'bob-token': 'user_bob',
}

export interface DocResult {
  status: number
  doc: Doc | null
}

/** GET /api/docs/:id, with identity + ownership enforced server-side. */
export function getDocument(token: string | undefined, id: string): DocResult {
  const userId = token ? sessions[token] : undefined
  if (!userId) return { status: 401, doc: null }
  // Ownership is part of the lookup. A doc you do not own is a 404.
  const doc = docs.find((d) => d.id === id && d.ownerId === userId)
  if (!doc) return { status: 404, doc: null }
  return { status: 200, doc }
}
