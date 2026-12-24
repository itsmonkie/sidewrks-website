import NewsletterSignup from '@/components/NewsletterSignup'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Newsletter',
  description: 'Get each new piece by email on the day it is published.',
})

export default function Newsletter() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14 dark:text-gray-100">
          Newsletter
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          Get each new piece by email on the day it's published.
        </p>
      </div>
      <div className="space-y-8 pt-8 pb-8">
        <div className="prose dark:prose-invert max-w-none">
          <p>
            I write about leading engineering teams, building software with AI, and the side
            projects I work on around my day job. Sign up and each new piece comes to you the day it
            goes out, along with occasional news of what I'm building.
          </p>
          <p>There's no fixed schedule, and you can unsubscribe from any email.</p>
        </div>
        <NewsletterSignup showHeading={false} />
      </div>
    </div>
  )
}
