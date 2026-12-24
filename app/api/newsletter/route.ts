import { NextResponse } from 'next/server'
import { subscribe } from '@/lib/newsletter'

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const { status, body } = await subscribe(payload, process.env.BUTTONDOWN_API_KEY)
  return NextResponse.json(body, { status })
}
