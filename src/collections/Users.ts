import type { CollectionConfig } from 'payload'

// Admin users for the Payload control panel. Not the same as rewards "members".
export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email' },
  fields: [],
}
