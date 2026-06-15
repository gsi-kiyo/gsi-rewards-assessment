# Full Stack Take-Home — Reward Redemption Engine

Welcome, and thanks for taking the time to do this. This exercise is a small but
realistic slice of the work we actually do at GSI. We care far more about how you
think and the decisions you make than about how many boxes you tick.

You have **up to one week** from the day you receive this — but sooner is better, and finishing early counts in your favour rather than against you. Work at your own pace, on your
own machine, using whatever tools you like — **AI assistants are allowed and
encouraged.** When you are done you will **deploy to Vercel** and **present your
solution to us in person**, so be ready to explain and defend every decision.

---

## The scenario

This is a stripped-down **corporate rewards portal** — the same shape as the
platform our team builds. Members earn points and spend them on rewards (gift
cards, merchandise, vouchers). The app is built on our stack:

- **Next.js + React + TypeScript**
- **PayloadCMS** (Payload 3, running inside Next.js) for the backend and admin
- **PostgreSQL**

It works today, but only barely — and it has a serious bug hiding in plain sight.

## Current state

- A storefront at `/` lists rewards and lets you act as a member and redeem. It is
  a bare-bones placeholder — redesigning it is requirement #4.
- The Payload admin panel is at `/admin` (data: members, rewards, redemptions).
- Redeeming calls `POST /api/redeem`, which checks the member's balance and the
  reward's stock, then deducts points and decrements stock.

That redeem endpoint (`src/app/(frontend)/api/redeem/route.ts`) is **intentionally
naive**. Read it — the comments point out exactly where it falls down.

---

## Getting your copy

This is a **template repository** — don't fork or clone it directly:

1. On GitHub, click **"Use this template" → "Create a new repository"** and create a
   **private** repo under your own account.
2. Clone *your* repo and follow **Getting started** below.
3. Do your work on a **feature branch** — at the end you'll open a pull request
   inside your own repo, and we'll review it there.

Please keep your repository **private** and don't publish your solution anywhere
public (repos, blog posts, gists) — this exercise is reused for other candidates.

---

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start a local Postgres (or point DATABASE_URI at your own)
docker compose up -d

# 3. Configure env
cp .env.example .env        # then set a real PAYLOAD_SECRET

# 4. Generate Payload types, then seed the database
npm run generate:types
npm run seed                # creates admin@gsi.test / password, members, rewards

# 5. Run the app and the mock fulfilment service (separate terminals)
npm run dev                 # http://localhost:3000
npm run mock                # http://localhost:4000/fulfill
```

The seed data is chosen to make the hard cases reachable: **Alice has exactly 100
points** (one $50 Gift Card costs 100), and the **Limited Mug has stock 1**.

---

## What we want you to build

### Core requirements (please do all four)

1. **Integrate the third-party fulfilment service.**
   When a redemption succeeds, call the mock provider (`FULFILLMENT_URL`), store
   the reference it returns on the redemption, and handle the cases where it is
   slow or fails. The provider is deliberately unreliable. The integration itself
   is backend work, but surfacing the resulting state to the member (pending?
   failed? confirmed?) is part of requirement #4.

2. **Prevent double-spend.** A member must never be able to spend points they
   don't have, and stock must never go negative — **even under concurrent
   requests** (double-clicks, two tabs, two API calls at once). This is the heart
   of the exercise. Think about transactions, locking, atomic updates, and
   idempotency. Be ready to prove it holds up under concurrency.

3. **Handle member context (tenant / currency / locale).** Let the cost or
   display of a reward adapt to the member's context, rather than assuming a single
   global setting. How you model and surface this is up to you.

4. **Design the storefront experience.** The current UI is a deliberately ugly
   placeholder — replace it with something you'd be proud to ship. The visual and
   interaction direction is entirely yours; surprise us. What we'll be looking at:
   - **Visual design & hierarchy** — typography, spacing, and colour used
     deliberately, not by accident.
   - **Responsive layout** — genuinely usable on a phone, not just "doesn't break".
   - **State handling** — loading, empty, error, out-of-stock, can't-afford, and
     the pending / failed fulfilment states from requirement #1. A real member
     should always know what just happened and what to do next.
   - **A confirmation step** before irreversibly spending points.
   - **Accessibility basics** — keyboard navigation, visible focus states,
     sufficient contrast, semantic HTML.
   - Polish such as optimistic updates, transitions, or micro-interactions is a
     bonus, not a requirement.

   Bring Tailwind, shadcn/ui, a component library, or hand-rolled CSS — we grade
   the judgment, not the toolchain.

### Stretch goals (bonus — none are required)

- Send a confirmation (email or a queued job) with a receipt for the redemption.
- Reminder / expiry handling, or auto-releasing reserved stock for incomplete redemptions.
- Business rules, e.g. one redemption per member per day, or per-reward caps.
- A **redemption history page** for the member — past redemptions, statuses, and
  receipts, designed to the same standard as the storefront.
- **Automated tests** — tests around the concurrency path are the most valuable
  thing you can add here, and are explicitly rewarded.

We've deliberately left the *how* open. Firm requirements are the four core items
and the Vercel deploy; everything else is your call — surprise us.

---

## Submitting

When you're done:

1. **Deploy to Vercel** and make sure the live app works end to end. You'll need a
   hosted, pooled Postgres (e.g. Neon or Vercel Postgres) and to set the same env
   vars there. Note: the serverless filesystem is ephemeral, so plan accordingly.
2. **Open a pull request in your own repo** — your feature branch into your `main` —
   with a description containing:
   - a short write-up of your approach and the trade-offs you made,
   - anything you'd do next given more time,
   - the **live Vercel URL**.
3. **Invite `gsi-kiyo` as a collaborator** (repo **Settings → Collaborators**) and
   send us the link to your pull request so we can review it inline.
4. We'll book a session for you to **walk us through it in person** — code and
   design alike; be ready to explain the UI decisions as well as the locking
   strategy.

---

## How we evaluate

| Criterion | Weight | What we look for |
|---|---|---|
| Code Quality | 20% | Clean, idiomatic TypeScript; sensible Payload structure; clear naming; the right amount of abstraction. |
| Problem Solving & Concurrency | 30% | Double-spend genuinely prevented under concurrent calls; clear reasoning about transactions, locking, idempotency. |
| UI/UX & Design | 15% | A storefront you'd ship: visual hierarchy, responsive, every state handled (loading / empty / error / pending fulfilment), confirmation before spending, accessibility basics. |
| Scalability & Performance | 10% | Efficient queries, sensible indexes, no obvious N+1; can speak to behaviour at higher volume. |
| Testing & Reliability | 15% | Graceful handling of the flaky fulfilment call; bonus credit for tests covering the concurrency path and edge cases. |
| Communication | 10% | A clear PR write-up and walkthrough; honest about trade-offs and what's unfinished. |

An honest "I finished three of the four and here's my plan for the last one" is
good signal too. We'd rather see something working and well-reasoned than
everything half-done.

Good luck — we're looking forward to seeing what you build.

---

### Troubleshooting

- **Postgres auth fails even though the container is up?** Something else may own
  port 5432 (a local Postgres install, WSL, another project's container). Try
  `127.0.0.1` instead of `localhost` in `DATABASE_URI`, and check what's actually
  listening on 5432. Changing the published port in `docker-compose.yml` (e.g.
  `'5433:5432'`) also works — just update `DATABASE_URI` to match.
- **Stale build weirdness in dev?** `npm run devsafe` clears `.next` and restarts.

### Project layout (for orientation)

```
src/
  payload.config.ts                 # Payload config (collections, db, admin)
  collections/                      # Users, Members, Rewards, Redemptions
  seed.ts                           # Seed script (npm run seed)
  app/
    (payload)/                      # Payload admin + auto-generated REST/GraphQL API
    (frontend)/
      page.tsx                      # The storefront
      api/redeem/route.ts           # ⚠️ the naive endpoint you will harden
mock-fulfillment/server.mjs         # The flaky third-party service (npm run mock)
docker-compose.yml                  # Local Postgres
```
