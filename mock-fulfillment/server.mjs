import http from 'http'
import { randomUUID } from 'crypto'

/**
 * Mock third-party fulfilment service (the "gift-card provider").
 *
 * POST /fulfill  { rewardId, memberId }  ->  { reference, status: 'fulfilled' }
 *
 * It is deliberately unreliable so you have to handle real-world failure:
 *   - DELAY_MS  (default 400)  artificial latency before responding
 *   - FAIL_RATE (default 0.15) probability the call returns a 500
 *
 * Start with: `npm run mock`  (listens on PORT, default 4000)
 */
const PORT = process.env.PORT || 4000
const DELAY_MS = Number(process.env.DELAY_MS ?? 400)
const FAIL_RATE = Number(process.env.FAIL_RATE ?? 0.15)

const server = http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/fulfill') {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Not found' }))
    return
  }

  let raw = ''
  req.on('data', (c) => (raw += c))
  req.on('end', () => {
    setTimeout(() => {
      if (Math.random() < FAIL_RATE) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Fulfilment provider temporarily unavailable' }))
        return
      }
      let payload = {}
      try {
        payload = JSON.parse(raw || '{}')
      } catch {}
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          reference: `FUL-${randomUUID().slice(0, 8).toUpperCase()}`,
          status: 'fulfilled',
          echoed: payload,
        }),
      )
    }, DELAY_MS)
  })
})

server.listen(PORT, () => {
  console.log(`Mock fulfilment service on http://localhost:${PORT}/fulfill`)
  console.log(`  DELAY_MS=${DELAY_MS}  FAIL_RATE=${FAIL_RATE}`)
})
