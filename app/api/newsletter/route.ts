import { isIP } from 'node:net'
import { NextResponse } from 'next/server'
import { subscribe } from '@/lib/newsletter'

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null)

  // Vercel sets x-real-ip itself, so a visitor can't forge it.
  const realIp = request.headers.get('x-real-ip') ?? ''
  const ipAddress = isIP(realIp) ? realIp : undefined

  const { status, body } = await subscribe(payload, {
    apiKey: process.env.BUTTONDOWN_API_KEY,
    ipAddress,
  })
  return NextResponse.json(body, { status })
}
