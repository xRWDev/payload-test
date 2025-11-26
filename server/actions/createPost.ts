'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { getPayloadClient } from '@/lib/payloadClient'
import { ensureUniqueSlug } from '@/lib/ensureUniqueSlug'
import { slugify } from '@/lib/slugify'

export type CreatePostState = {
  ok: boolean
  message?: string
}

export async function createPost(
  _prevState: CreatePostState,
  formData: FormData
): Promise<CreatePostState> {
  const title = (formData.get('title') as string | null)?.trim() || ''
  const content = (formData.get('content') as string | null)?.trim() || ''
  const selectedCategoryIds = formData.getAll('categories').map((value) => String(value))
  const newCategoriesRaw = (formData.get('newCategories') as string | null)?.trim() || ''

  if (!title) {
    return { ok: false, message: 'Нужен заголовок' }
  }

  const cookieStore = await cookies()
  const ownerId = cookieStore.get('user-id')?.value
  const ownerName = cookieStore.get('user-name')?.value

  if (!ownerId) {
    return { ok: false, message: 'Сначала войдите (логин/пароль test / test)' }
  }

  try {
    const payload = await getPayloadClient()
    const categories: string[] = [...selectedCategoryIds]

    if (newCategoriesRaw) {
      const newTitles = newCategoriesRaw
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)

      for (const catTitle of newTitles) {
        const slug = slugify(catTitle)
        const existing = await payload.find({
          collection: 'categories',
          where: { slug: { equals: slug } },
          limit: 1
        })

        let categoryId = existing.docs?.[0]?.id as string | undefined

        if (!categoryId) {
          const created = await payload.create({
            collection: 'categories',
            data: {
              title: catTitle,
              slug,
              content: `Категория ${catTitle}`,
              owner: ownerId
            },
            overrideAccess: true
          })

          categoryId = created.id as string
        }

        if (categoryId && !categories.includes(categoryId)) {
          categories.push(categoryId)
        }
      }
    }

    if (categories.length === 0) {
      const fallback = await payload.find({
        collection: 'categories',
        where: { slug: { equals: 'general' } },
        limit: 1
      })

      if (fallback.docs?.[0]?.id) {
        categories.push(fallback.docs[0].id as string)
      }
    }

    const slug = await ensureUniqueSlug(payload, 'posts', title)

    await payload.create({
      collection: 'posts',
      data: {
        title,
        slug,
        content,
        categories,
        owner: ownerId
      },
      overrideAccess: true
    })

    revalidatePath('/')

    return {
      ok: true,
      message: `Пост \"${title}\" создан${ownerName ? ` для ${ownerName}` : ''}`
    }
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message || 'Не удалось создать пост'
    }
  }
}
