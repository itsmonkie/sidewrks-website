import Link from '@/components/Link'
import siteMetadata from '@/data/siteMetadata'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="flex flex-col items-start justify-start md:mt-24 md:flex-row md:items-center md:justify-center md:space-x-6">
      {/* Next drops the metadata title when a page calls notFound(), so set it here too. */}
      <title>{`Page not found | ${siteMetadata.title}`}</title>
      <div className="space-x-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-6xl leading-9 font-extrabold tracking-tight text-gray-900 md:border-r-2 md:px-6 md:text-8xl md:leading-14 dark:text-gray-100">
          404
        </h1>
      </div>
      <div className="max-w-md">
        <p className="mb-4 text-xl leading-normal font-bold md:text-2xl">
          Sorry we couldn't find this page.
        </p>
        <p className="mb-8">
          But don&apos;t worry, you can find plenty of other things on our homepage.
        </p>
        <Link
          href="/"
          className="focus:shadow-outline-primary bg-primary-500 hover:bg-primary-600 dark:hover:bg-primary-600 inline rounded-lg border border-transparent px-4 py-2 text-sm leading-5 font-medium text-white shadow-xs transition-colors duration-150 focus:outline-hidden"
        >
          Back to homepage
        </Link>
      </div>
    </div>
  )
}
