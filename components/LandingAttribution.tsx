'use client'

import { attributionFromSearch } from '@/lib/newsletter'

/**
 * The UTM values of the link that brought the reader here, read once when the
 * site first loads. The root layout renders the component below so this runs on
 * every landing page, including pages with no signup form. It is kept in memory
 * only: a reload or a new tab starts again, and nothing is stored on the device.
 */
export const landingAttribution =
  typeof window === 'undefined' ? {} : attributionFromSearch(window.location.search)

export default function LandingAttribution() {
  return null
}
