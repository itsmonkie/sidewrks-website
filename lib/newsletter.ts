/**
 * Shared by the signup form (reads the landing URL) and the API route (checks
 * what it was sent). Kept free of React and Next imports so `yarn test` can run
 * it directly.
 */

export const UTM_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign'] as const

export type Attribution = Partial<Record<(typeof UTM_FIELDS)[number], string>>

/** Buttondown rejects the whole signup if a UTM value is longer than this. */
const MAX_UTM_LENGTH = 300

/** Buttondown's error codes that are about the reader's address. */
const ADDRESS_ERRORS = [
  'email_already_exists',
  'email_blocked',
  'email_empty',
  'email_invalid',
  'subscriber_already_exists',
  'subscriber_already_premium',
  'subscriber_blocked',
  'subscriber_suppressed',
]

/** Keeps the UTM fields that hold usable text and drops everything else. */
export function pickAttribution(input: unknown): Attribution {
  const attribution: Attribution = {}
  if (typeof input !== 'object' || input === null) return attribution

  for (const field of UTM_FIELDS) {
    const value = (input as Record<string, unknown>)[field]
    if (typeof value !== 'string') continue
    const trimmed = value.trim().slice(0, MAX_UTM_LENGTH)
    if (trimmed) attribution[field] = trimmed
  }
  return attribution
}

export function attributionFromSearch(search: string): Attribution {
  return pickAttribution(Object.fromEntries(new URLSearchParams(search)))
}

export interface SignupResult {
  status: number
  body: { message: string } | { error: 'invalid_email' | 'rejected' | 'unavailable' }
}

/**
 * Adds a subscriber in Buttondown with the UTM values they arrived with.
 *
 * The source goes in Buttondown's own utm_* fields and not in tags, because
 * creating a tag on a plan without them returns 403 and loses the signup.
 *
 * `ipAddress` is the reader's own. Without it Buttondown's firewall sees every
 * signup coming from the same few servers and may block real readers.
 */
export async function subscribe(
  payload: unknown,
  { apiKey, ipAddress }: { apiKey: string | undefined; ipAddress?: string },
  fetchImpl: typeof fetch = fetch
): Promise<SignupResult> {
  const rawEmail = (payload as { email?: unknown } | null)?.email
  const email = typeof rawEmail === 'string' ? rawEmail.trim() : ''
  if (!email) return { status: 400, body: { error: 'invalid_email' } }

  if (!apiKey) {
    console.error('Newsletter signup failed: BUTTONDOWN_API_KEY is not set')
    return { status: 502, body: { error: 'unavailable' } }
  }

  let response: Response
  try {
    response = await fetchImpl('https://api.buttondown.com/v1/subscribers', {
      method: 'POST',
      headers: { Authorization: `Token ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email_address: email,
        ip_address: ipAddress,
        ...pickAttribution(payload),
      }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    console.error('Newsletter signup failed: could not reach Buttondown', (error as Error).name)
    return { status: 502, body: { error: 'unavailable' } }
  }

  if (response.ok) return { status: 201, body: { message: 'Subscribed' } }

  // The error code only: Buttondown's `detail` text can repeat the email address.
  const failure = await response.json().catch(() => null)
  console.error(
    `Newsletter signup failed: Buttondown ${response.status} ${failure?.code ?? 'no code'}`
  )

  // Go by the code, because Buttondown also answers 400 when the newsletter itself
  // is full or under review. Only its 409 (already exists) comes without a code.
  return response.status === 409 || ADDRESS_ERRORS.includes(failure?.code)
    ? { status: 400, body: { error: 'rejected' } }
    : { status: 502, body: { error: 'unavailable' } }
}
