import Link from '@/components/Link'
import NewsletterSignup from '@/components/NewsletterSignup'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({
  title: 'Newsletter',
  description: 'New pieces by email, plus occasional news of what I am building.',
})

export default function Newsletter() {
  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14 dark:text-gray-100">
          Newsletter
        </h1>
        <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
          New pieces by email, plus occasional news of what I'm building.
        </p>
      </div>
      <div className="space-y-8 pt-8 pb-8">
        <div className="prose dark:prose-invert max-w-none">
          <p>
            I write about leading engineering teams, building software with AI, and the side
            projects I work on around my day job. Sign up and I'll email you new pieces.
          </p>
          <p>There's no fixed schedule, and you can unsubscribe from any email.</p>
        </div>
        <NewsletterSignup showHeading={false} />
        <p className="text-gray-600 dark:text-gray-400">
          Past pieces are on{' '}
          <Link
            href="/blog"
            className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 font-medium underline"
          >
            the blog
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
