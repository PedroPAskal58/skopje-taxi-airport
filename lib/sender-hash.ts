import 'server-only'
import { createHash } from 'node:crypto'
import { headers } from 'next/headers'

// Hashed so rate limits can count requests per address without storing the address itself.
export async function senderHashFor(scope: 'contact' | 'booking') {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  return createHash('sha256').update(`${scope}:${ip}`).digest('hex')
}
