import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/slugify'

const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'owner']
  },
  access: {
    read: () => true,
    create: () => true,
    update: ({ req }) => Boolean(req.user)
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true
    },
    {
      name: 'content',
      type: 'textarea'
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      label: 'Owner',
      required: false,
      admin: {
        position: 'sidebar'
      }
    }
  ],
  hooks: {
    beforeValidate: [
      async ({ data }) => {
        if (data?.title && !data.slug) {
          data.slug = slugify(data.title)
        }
        return data
      }
    ],
    beforeChange: [
      async ({ req, data }) => {
        if (req.user) {
          data.owner = req.user.id
        }
        return data
      }
    ]
  }
}

export default Posts
