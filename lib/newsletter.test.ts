import test from 'node:test'
import assert from 'node:assert/strict'
import { attributionFromSearch, pickAttribution, subscribe } from './newsletter.ts'

const tagged = {
  email: 'reader@example.com',
  utm_source: 'medium',
  utm_medium: 'article',
  utm_campaign: 'surface-area',
}

/** Stands in for Buttondown and records what it was sent. */
function buttondown(status: number, body: unknown = {}) {
  const requests: { url: string; init: RequestInit }[] = []
  const fetchImpl = (async (url: string, init: RequestInit) => {
    requests.push({ url, init })
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  }) as unknown as typeof fetch
  return { requests, fetchImpl }
}

test('reads the UTM values from a tagged link and ignores other parameters', () => {
  assert.deepEqual(
    attributionFromSearch('?utm_source=medium&utm_medium=article&utm_campaign=surface-area&x=1'),
    { utm_source: 'medium', utm_medium: 'article', utm_campaign: 'surface-area' }
  )
  assert.deepEqual(attributionFromSearch(''), {})
})

test('drops blank and non-text UTM values, and shortens long ones', () => {
  assert.deepEqual(pickAttribution({ utm_source: '  ', utm_medium: 7, tags: ['a'] }), {})
  assert.deepEqual(pickAttribution(null), {})
  assert.deepEqual(pickAttribution({ utm_source: ' medium ' }), { utm_source: 'medium' })
  assert.equal(pickAttribution({ utm_source: 'a'.repeat(400) }).utm_source?.length, 300)
})

test('sends the email and its source to Buttondown, and nothing else', async () => {
  const { requests, fetchImpl } = buttondown(201)
  const result = await subscribe(
    { ...tagged, type: 'regular', tags: ['x'], ip_address: '192.0.2.1' },
    { apiKey: 'key', ipAddress: '203.0.113.7' },
    fetchImpl
  )

  assert.equal(result.status, 201)
  assert.equal(requests.length, 1)
  assert.equal(requests[0].url, 'https://api.buttondown.com/v1/subscribers')
  assert.equal(requests[0].init.method, 'POST')
  assert.ok(requests[0].init.signal instanceof AbortSignal, 'gives up if Buttondown hangs')
  const headers = new Headers(requests[0].init.headers)
  assert.equal(headers.get('authorization'), 'Token key')
  assert.equal(headers.get('content-type'), 'application/json')
  assert.deepEqual(JSON.parse(requests[0].init.body as string), {
    email_address: 'reader@example.com',
    ip_address: '203.0.113.7',
    utm_source: 'medium',
    utm_medium: 'article',
    utm_campaign: 'surface-area',
  })
})

test('signs up a reader who came without a tagged link', async () => {
  const { requests, fetchImpl } = buttondown(201)
  await subscribe({ email: ' reader@example.com ' }, { apiKey: 'key' }, fetchImpl)
  assert.deepEqual(JSON.parse(requests[0].init.body as string), {
    email_address: 'reader@example.com',
  })
})

test('rejects a missing email without calling Buttondown', async () => {
  const { requests, fetchImpl } = buttondown(201)
  for (const payload of [null, {}, { email: '' }, { email: { a: 1 } }, 'text']) {
    assert.equal((await subscribe(payload, { apiKey: 'key' }, fetchImpl)).status, 400)
  }
  assert.equal(requests.length, 0)
})

test('blames the address only when Buttondown does', async (t) => {
  t.mock.method(console, 'error', () => {})
  for (const [upstream, code, expected] of [
    [400, 'email_invalid', 400],
    [400, 'subscriber_already_exists', 400],
    [409, undefined, 400],
    [400, 'newsletter_not_accepting_subscribers', 502],
    [400, undefined, 502],
    [401, 'authentication_invalid', 502],
    [403, 'feature_disabled', 502],
    [404, undefined, 502],
    [429, 'rate_limited', 502],
    [500, undefined, 502],
  ] as const) {
    const { fetchImpl } = buttondown(upstream, { code })
    const result = await subscribe(tagged, { apiKey: 'key' }, fetchImpl)
    assert.equal(result.status, expected, `${upstream} ${code}`)
  }
})

test('reports our fault when the key is missing, Buttondown is down, or the reply is not JSON', async (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const down = (async () => {
    throw new TypeError('fetch failed')
  }) as unknown as typeof fetch
  assert.equal(
    (await subscribe(tagged, { apiKey: undefined }, buttondown(201).fetchImpl)).status,
    502
  )
  assert.equal((await subscribe(tagged, { apiKey: 'key' }, down)).status, 502)
  assert.equal(
    (await subscribe(tagged, { apiKey: 'key' }, buttondown(503, '<html>').fetchImpl)).status,
    502
  )
  assert.equal(log.mock.callCount(), 3, 'every lost signup leaves a log line')
})

test('never logs the email address', async (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const { fetchImpl } = buttondown(400, {
    code: 'email_invalid',
    detail: 'reader@example.com is invalid',
  })
  await subscribe(tagged, { apiKey: 'key' }, fetchImpl)
  assert.equal(log.mock.callCount(), 1)
  assert.doesNotMatch(JSON.stringify(log.mock.calls[0].arguments), /reader@example\.com/)
})
