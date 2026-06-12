import type { CollectionConfig } from 'payload'

// A rewards member with a redeemable points balance.
// NOTE: read is public here only to keep the take-home auth-free. Don't copy this to prod.
export const Members: CollectionConfig = {
  slug: 'members',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'pointsBalance'],
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true, unique: true },
    {
      name: 'pointsBalance',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { description: 'Current redeemable points balance. Must never go negative.' },
    },
    // Core requirement #3 lives here: introduce tenant / currency / locale so the
    // displayed cost can adapt to the member's context. Left out on purpose.
  ],
}
