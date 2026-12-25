import ListLayout from '@/layouts/ListLayoutWithTags'
import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import NewsletterSignup from '@/components/NewsletterSignup'
import { genPageMetadata } from 'app/seo'

const POSTS_PER_PAGE = 5

// allCoreContent leaves out drafts in production, so they don't add a page.
const posts = allCoreContent(sortPosts(allBlogs))
const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE)

// parseInt would read "2-anything" as page 2, so only plain numbers count.
// (Vercel ignores dynamicParams = false on this route, so it can't do this job.)
const getPageNumber = (page: string) => {
  const pageNumber = /^[1-9]\d*$/.test(page) ? Number(page) : 0
  return pageNumber <= totalPages ? pageNumber : 0
}

export const generateStaticParams = async () => {
  const paths = Array.from({ length: totalPages }, (_, i) => ({ page: (i + 1).toString() }))

  return paths
}

export async function generateMetadata(props: {
  params: Promise<{ page: string }>
}): Promise<Metadata> {
  const { page } = await props.params
  const pageNumber = getPageNumber(page)
  if (!pageNumber) {
    notFound()
  }
  return genPageMetadata({ title: `Blog, page ${pageNumber}` })
}

export default async function Page(props: { params: Promise<{ page: string }> }) {
  const params = await props.params
  const pageNumber = getPageNumber(params.page)

  if (!pageNumber) {
    return notFound()
  }
  const initialDisplayPosts = posts.slice(
    POSTS_PER_PAGE * (pageNumber - 1),
    POSTS_PER_PAGE * pageNumber
  )
  const pagination = {
    currentPage: pageNumber,
    totalPages: totalPages,
  }

  return (
    <>
      <ListLayout
        posts={posts}
        initialDisplayPosts={initialDisplayPosts}
        pagination={pagination}
        title="All Posts"
      />
      <div className="border-t border-gray-200 pt-8 dark:border-gray-700">
        <NewsletterSignup />
      </div>
    </>
  )
}
