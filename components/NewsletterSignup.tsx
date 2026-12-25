'use client'

import { FormEvent, useEffect, useState } from 'react'
import siteMetadata from '@/data/siteMetadata'
import { landingAttribution } from '@/components/LandingAttribution'

const ERROR_MESSAGES = {
  rejected:
    'You may already be signed up with that address. If not, check it for typos, and look for a confirmation email, including in spam.',
  unavailable: `Sign up is not working at the moment. Please try again later, or email ${siteMetadata.email}.`,
}

type State = 'idle' | 'sending' | 'subscribed' | keyof typeof ERROR_MESSAGES

/** `showHeading` is off on /newsletter, where the page itself says all this. */
export default function NewsletterSignup({ showHeading = true }: { showHeading?: boolean }) {
  const [state, setState] = useState<State>('idle')

  // Until React is attached, submitting would reload the page with the email in
  // the URL and lose the signup. A disabled button also stops Enter submitting.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const email = new FormData(event.currentTarget).get('email')
    setState('sending')
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, ...landingAttribution }),
      })
      if (response.ok) setState('subscribed')
      else setState(response.status === 400 ? 'rejected' : 'unavailable')
    } catch {
      setState('unavailable')
    }
  }

  const error = state === 'rejected' || state === 'unavailable' ? ERROR_MESSAGES[state] : null

  return (
    <section aria-label="Newsletter sign up" className="max-w-md">
      {showHeading && (
        <>
          <h2 className="pb-1 text-lg font-semibold text-gray-800 dark:text-gray-100">
            Sign up to the newsletter
          </h2>
          <p className="pb-3 text-gray-600 dark:text-gray-400">
            New Sidewrks posts by email, plus occasional news of what I'm building.
          </p>
        </>
      )}
      {state !== 'subscribed' && (
        <form className="flex flex-col gap-2 sm:flex-row sm:gap-3" onSubmit={handleSubmit}>
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            required
            readOnly={state === 'sending'}
            aria-describedby="newsletter-status"
            className="focus:ring-primary-600 w-full rounded-md px-4 focus:border-transparent focus:ring-2 focus:outline-none dark:bg-black"
          />
          <button
            type="submit"
            disabled={!ready || state === 'sending'}
            className="bg-primary-500 hover:bg-primary-700 dark:hover:bg-primary-400 focus:ring-primary-600 rounded-md px-4 py-2 font-medium whitespace-nowrap text-white focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:opacity-60 dark:ring-offset-black"
          >
            {state === 'sending' ? 'Signing up' : 'Sign up'}
          </button>
        </form>
      )}
      <div id="newsletter-status" role="status">
        {state === 'subscribed' && (
          <p className="text-gray-800 dark:text-gray-100">
            Thanks. Check your inbox for an email asking you to confirm.
          </p>
        )}
        {error && (
          <p
            className={`pt-2 text-sm ${state === 'rejected' ? 'text-gray-800 dark:text-gray-100' : 'text-red-600 dark:text-red-400'}`}
          >
            {error}
          </p>
        )}
      </div>
    </section>
  )
}
