import { getPayload } from 'payload'
import config from './payload.config'

/**
 * Seeds the database with an admin user, members, a reward catalogue, and a
 * couple of pre-existing redemptions. Re-running clears the rewards/members/
 * redemptions first so it is idempotent. Run with: `npm run seed`.
 */
const run = async () => {
  const payload = await getPayload({ config })

  // Admin user for the Payload control panel (/admin)
  const existingAdmins = await payload.find({ collection: 'users', limit: 1 })
  if (existingAdmins.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: { email: 'admin@gsi.test', password: 'password' },
    })
    console.log('Created admin user: admin@gsi.test / password')
  }

  // Clean slate for domain data
  for (const slug of ['redemptions', 'members', 'rewards'] as const) {
    const all = await payload.find({ collection: slug, limit: 1000 })
    for (const doc of all.docs) {
      await payload.delete({ collection: slug, id: doc.id })
    }
  }

  // Members — balances chosen to make edge cases reachable
  const alice = await payload.create({
    collection: 'members',
    data: { name: 'Alice (exact balance)', email: 'alice@example.com', pointsBalance: 100 },
  })
  const bob = await payload.create({
    collection: 'members',
    data: { name: 'Bob', email: 'bob@example.com', pointsBalance: 250 },
  })
  await payload.create({
    collection: 'members',
    data: { name: 'Carla (low balance)', email: 'carla@example.com', pointsBalance: 40 },
  })
  await payload.create({
    collection: 'members',
    data: { name: 'Dan (whale)', email: 'dan@example.com', pointsBalance: 1000 },
  })

  // Rewards — note the exact-cost and single-stock items used for race testing.
  // Image URLs are seeded picsum.photos links: stable, keyless, license-free.
  const giftCard = await payload.create({
    collection: 'rewards',
    data: {
      title: '$50 Gift Card',
      description: 'Digital gift card delivered by email.',
      pointsCost: 100,
      stock: 5,
      active: true,
      imageUrl: 'https://picsum.photos/seed/gift-card/600/400',
      category: 'gift-cards',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Branded Hoodie',
      description: 'Premium cotton hoodie with the company logo.',
      pointsCost: 250,
      stock: 2,
      active: true,
      imageUrl: 'https://picsum.photos/seed/hoodie/600/400',
      category: 'merchandise',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Coffee Voucher',
      description: 'One free coffee at participating cafes.',
      pointsCost: 40,
      stock: 10,
      active: true,
      imageUrl: 'https://picsum.photos/seed/coffee/600/400',
      category: 'vouchers',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Limited Mug (1 in stock)',
      description: 'Collectors mug — only one unit available.',
      pointsCost: 60,
      stock: 1,
      active: true,
      imageUrl: 'https://picsum.photos/seed/mug/600/400',
      category: 'merchandise',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Premium Bundle',
      description: 'High-value bundle for top redeemers.',
      pointsCost: 1000,
      stock: 1,
      active: true,
      imageUrl: 'https://picsum.photos/seed/bundle/600/400',
      category: 'merchandise',
    },
  })

  // Extra variety for the storefront design (requirement #4): a cheap voucher,
  // an experience, a sold-out item, and an inactive item so every card state
  // (affordable, pricey, out of stock, hidden/disabled) is reachable in the UI.
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Movie Night for Two',
      description: 'Two cinema tickets plus snacks at any partner theatre.',
      pointsCost: 80,
      stock: 8,
      active: true,
      imageUrl: 'https://picsum.photos/seed/movie/600/400',
      category: 'experiences',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Weekend Getaway',
      description: 'One-night stay for two at a partner hotel.',
      pointsCost: 800,
      stock: 3,
      active: true,
      imageUrl: 'https://picsum.photos/seed/getaway/600/400',
      category: 'experiences',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Wireless Earbuds (sold out)',
      description: 'Noise-cancelling earbuds — restock coming soon.',
      pointsCost: 300,
      stock: 0,
      active: true,
      imageUrl: 'https://picsum.photos/seed/earbuds/600/400',
      category: 'merchandise',
    },
  })
  await payload.create({
    collection: 'rewards',
    data: {
      title: 'Retired Tote Bag (inactive)',
      description: 'Discontinued reward — kept for history, not redeemable.',
      pointsCost: 30,
      stock: 4,
      active: false,
      imageUrl: 'https://picsum.photos/seed/tote/600/400',
      category: 'merchandise',
    },
  })

  // A pre-existing redemption, so the data looks lived-in
  await payload.create({
    collection: 'redemptions',
    data: { member: bob.id, reward: giftCard.id, pointsSpent: 100, status: 'confirmed' },
  })

  console.log('Seed complete.')
  console.log('Try: Alice has exactly 100 pts — fire two concurrent $50 Gift Card redemptions.')
  console.log('Or:  the Limited Mug has stock 1 — fire two concurrent redemptions.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
