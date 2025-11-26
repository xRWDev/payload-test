import type { CollectionConfig } from 'payload'

const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'displayName'
  },
  access: {
    read: () => true
  },
  fields: [
    {
      name: 'displayName',
      type: 'text',
      label: 'Name',
      required: true
    }
  ]
}

export default Users
