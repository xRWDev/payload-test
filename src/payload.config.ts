import path from 'path'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { buildConfig } from 'payload'
import Categories from './collections/Categories'
import Posts from './collections/Posts'
import Users from './collections/Users'

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  secret: process.env.PAYLOAD_SECRET || 'changeme-super-secret',
  collections: [Users, Categories, Posts],
  routes: {
    admin: '/admin'
  },
  admin: {
    user: Users.slug
  },
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || ''
  }),
  typescript: {
    outputFile: path.resolve(process.cwd(), 'src/payload-types.ts')
  },
  onInit: async (payload) => {
    const email = 'test@test.local'
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1
    })

    if (!existing.totalDocs) {
      await payload.create({
        collection: 'users',
        data: {
          email,
          password: 'test',
          displayName: 'test'
        }
      })
    }

    const defaultCategorySlug = 'general'
    const existingCategory = await payload.find({
      collection: 'categories',
      where: { slug: { equals: defaultCategorySlug } },
      limit: 1
    })

    if (!existingCategory.totalDocs) {
      await payload.create({
        collection: 'categories',
        data: {
          title: 'General',
          slug: defaultCategorySlug,
          content: 'Базовая категория создана автоматически'
        }
      })
    }
  }
})
