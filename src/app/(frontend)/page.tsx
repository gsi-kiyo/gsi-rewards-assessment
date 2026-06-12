'use client'

import React, { useEffect, useState } from 'react'

type Member = { id: number; name: string; email: string; pointsBalance: number }
type Reward = {
  id: number
  title: string
  description?: string
  pointsCost: number
  stock: number
  active: boolean
  imageUrl?: string
  category?: string
}

export default function Storefront() {
  const [members, setMembers] = useState<Member[]>([])
  const [rewards, setRewards] = useState<Reward[]>([])
  const [memberId, setMemberId] = useState<string>('')
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const [m, r] = await Promise.all([
      fetch('/api/members?limit=100&depth=0').then((x) => x.json()),
      fetch('/api/rewards?limit=100&depth=0').then((x) => x.json()),
    ])
    setMembers(m.docs || [])
    setRewards(r.docs || [])
    if (!memberId && m.docs?.length) setMemberId(String(m.docs[0].id))
  }

  useEffect(() => {
    load()
  }, [])

  const member = members.find((x) => String(x.id) === memberId)

  const redeem = async (rewardId: number) => {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, rewardId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMsg({ kind: 'err', text: data.error || 'Redemption failed' })
      } else {
        setMsg({ kind: 'ok', text: 'Redeemed! Reference recorded.' })
        await load()
      }
    } catch (e) {
      setMsg({ kind: 'err', text: 'Network error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap">
      <h1>GSI Rewards</h1>
      <p className="sub">Choose a member, then redeem a reward. (Deliberately unstyled — replacing this UI is requirement #4.)</p>

      <div className="bar">
        <label htmlFor="member">Acting as</label>
        <select id="member" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <span className="balance">{member ? `${member.pointsBalance} pts` : '—'}</span>
      </div>

      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}

      <div className="grid">
        {rewards.map((r) => {
          const cannot = !r.active || r.stock <= 0 || !member || member.pointsBalance < r.pointsCost
          return (
            <div className="card" key={r.id}>
              {r.imageUrl && <img className="thumb" src={r.imageUrl} alt={r.title} />}
              <h3>{r.title}</h3>
              {r.category && <div className="cat">{r.category}</div>}
              <div className="desc">{r.description}</div>
              <div className="meta">
                <span className="cost">{r.pointsCost} pts</span>
                <span>{r.stock > 0 ? `${r.stock} left` : 'Out of stock'}</span>
              </div>
              <button disabled={busy || cannot} onClick={() => redeem(r.id)}>
                Redeem
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
