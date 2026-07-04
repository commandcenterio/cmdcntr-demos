import { describe, it, expect } from 'vitest'
import { getDocument } from '../src/auth'

describe('getDocument (Bolt problem 2: auth protects the screen, not the data)', () => {
  it('rejects an unauthenticated request', () => {
    const res = getDocument(undefined, 'doc_alice')
    expect(res.status).toBe(401)
    expect(res.doc).toBeNull()
  })

  it('lets a user read their own document', () => {
    const res = getDocument('alice-token', 'doc_alice')
    expect(res.status).toBe(200)
    expect(res.doc?.title).toBe('Alice roadmap')
  })

  it('does not let a user read another user\'s document', () => {
    const res = getDocument('alice-token', 'doc_bob')
    expect(res.status).toBe(404)
    expect(res.doc).toBeNull()
  })
})
