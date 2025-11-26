import type { CollectionSlug, Payload } from 'payload'
import { slugify } from './slugify'

export async function ensureUniqueSlug(
  payload: Payload,
  collection: CollectionSlug,
  titleOrSlug: string
): Promise<string> {
  const baseSlug = slugify(titleOrSlug)
  let slug = baseSlug
  let attempt = 1

  while (true) {
    const existing = await payload.find({
      collection,
      where: { slug: { equals: slug } },
      limit: 1
    })

    if (!existing.totalDocs) {
      return slug
    }

    attempt += 1
    slug = `${baseSlug}-${attempt}`
  }
}
