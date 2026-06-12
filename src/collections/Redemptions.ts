import type { CollectionConfig } from 'payload'

// A record of a member spending points on a reward.
export const Redemptions: CollectionConfig = {
  slug: 'redemptions',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['member', 'reward', 'pointsSpent', 'status', 'createdAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'member', type: 'relationship', relationTo: 'members', required: true },
    { name: 'reward', type: 'relationship', relationTo: 'rewards', required: true },
    { name: 'pointsSpent', type: 'number', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'confirmed',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    // Suggested additions for the core requirements:
    //  - fulfilmentReference (text)  -> store the third-party reference (req #1)
    //  - idempotencyKey (text, unique) -> make redeem safe to retry (req #2)
  ],
}
