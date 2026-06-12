import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

/**
 * POST /api/redeem  { memberId, rewardId }
 *
 * ⚠️ INTENTIONALLY NAIVE — this is the "current state" you are asked to improve.
 *
 * It reads the member and reward, checks the balance/stock, then writes — with
 * NO transaction and NO locking. This is a classic check-then-act (TOCTOU) race:
 * two concurrent requests can BOTH pass the balance check and BOTH spend, driving
 * the balance (or stock) negative. That is the double-spend bug at the heart of
 * core requirement #2.
 *
 * It also does NOT call the external fulfilment service (core requirement #1) and
 * has no notion of tenant/currency (core requirement #3).
 *
 * Harden this however you think is best. The UI calls this endpoint, but you are
 * free to move the logic into a Payload hook, a custom endpoint, or elsewhere.
 */
export async function POST(req: Request) {
  const payload = await getPayload({ config })

  let body: { memberId?: string; rewardId?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // IDs are numeric in Postgres; relationship fields reject string IDs, so coerce.
  const memberId = Number(body.memberId)
  const rewardId = Number(body.rewardId)
  if (!memberId || !rewardId) {
    return NextResponse.json({ error: 'memberId and rewardId are required' }, { status: 400 })
  }

  const member = await payload.findByID({ collection: 'members', id: memberId })
  const reward = await payload.findByID({ collection: 'rewards', id: rewardId })

  if (!reward.active || reward.stock <= 0) {
    return NextResponse.json({ error: 'Reward is unavailable' }, { status: 409 })
  }
  if (member.pointsBalance < reward.pointsCost) {
    return NextResponse.json({ error: 'Insufficient points' }, { status: 409 })
  }

  // TODO (req #1): call FULFILLMENT_URL here, handle failure, store the reference.

  // ⚠️ Non-atomic writes — the race window is between the reads above and here.
  await payload.update({
    collection: 'members',
    id: memberId,
    data: { pointsBalance: member.pointsBalance - reward.pointsCost },
  })
  await payload.update({
    collection: 'rewards',
    id: rewardId,
    data: { stock: reward.stock - 1 },
  })

  const redemption = await payload.create({
    collection: 'redemptions',
    data: {
      member: memberId,
      reward: rewardId,
      pointsSpent: reward.pointsCost,
      status: 'confirmed',
    },
  })

  return NextResponse.json({ redemption })
}
