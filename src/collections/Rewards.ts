import type { CollectionConfig } from 'payload'

// A redeemable reward in the catalogue.
export const Rewards: CollectionConfig = {
  slug: 'rewards',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'pointsCost', 'stock', 'active'],
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'imageUrl',
      type: 'text',
      admin: {
        description:
          'URL of the reward image. A plain URL rather than an upload: the Vercel filesystem is ephemeral.',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Gift Cards', value: 'gift-cards' },
        { label: 'Merchandise', value: 'merchandise' },
        { label: 'Vouchers', value: 'vouchers' },
        { label: 'Experiences', value: 'experiences' },
      ],
    },
    { name: 'pointsCost', type: 'number', required: true, min: 0 },
    {
      name: 'stock',
      type: 'number',
      required: true,
      defaultValue: 0,
      admin: { description: 'Remaining units available to redeem. Must never go negative.' },
    },
    { name: 'active', type: 'checkbox', defaultValue: true },
  ],
}
