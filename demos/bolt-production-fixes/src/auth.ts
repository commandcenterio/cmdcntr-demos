/**
 * Bolt problem 2: authentication that protects the screen, not the data.
 *
 * BUG (bug/bolt-production-fixes): the UI hid the page from logged-out users,
 * so the generated endpoint just returns the document by id. It never checks
 * who is asking or whether they own it, so any caller reads any document.
 *
 * The fix on `main` enforces identity and ownership on the server.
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

export interface DocResult {
  status: number
  doc: Doc | null
}

/** GET /api/docs/:id, as generated: by id alone, no identity, no ownership. */
export function getDocument(_token: string | undefined, id: string): DocResult {
  const doc = docs.find((d) => d.id === id)
  if (!doc) return { status: 404, doc: null }
  return { status: 200, doc }
}
