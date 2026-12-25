import { fingerprintSalt } from './private-config.js'

async function notify(e, t) {
  const msg = 'New visit to Ronak Agarwal portfolio at ' + new Date(t).toISOString()
  const send = async (url, authorization, body, type) => {
    const r = await fetch(url, { method: 'POST', headers: { authorization, 'Content-Type': type }, body })
    if (!r.ok) console.error('Notification delivery failed', r.status)
  }
  const tasks = []
  if (e.RESEND_API_KEY)
    tasks.push(
      send(
        'https://api.resend.com/emails',
        'Bearer ' + e.RESEND_API_KEY,
        JSON.stringify({
          from: e.EMAIL_FROM || 'Portfolio <onboarding@resend.dev>',
          to: ['ronakagarwal9772@gmail.com'],
          subject: 'Portfolio visit',
          text: msg,
        }),
        'application/json',
      ),
    )
  if (e.TWILIO_SID && e.TWILIO_TOKEN && e.TWILIO_FROM)
    tasks.push(
      send(
        'https://api.twilio.com/2010-04-01/Accounts/' + e.TWILIO_SID + '/Messages.json',
        'Basic ' + btoa(e.TWILIO_SID + ':' + e.TWILIO_TOKEN),
        new URLSearchParams({ From: e.TWILIO_FROM, To: '+919772042740', Body: msg }),
        'application/x-www-form-urlencoded',
      ),
    )
  await Promise.allSettled(tasks)
}
// The destination is fixed. Never accept forwarding options from visitors.
async function forwardContact([name, email, subject, message]) {
  const site = 'https://ronakagarwal.tech'
  try {
    const response = await fetch('https://formsubmit.co/ajax/ronakagarwal9772@gmail.com', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Origin: site,
        Referer: site + '/',
      },
      body: JSON.stringify({
        name, email, subject, message,
        _subject: '[Portfolio] ' + subject,
        _captcha: 'false',
      }),
      signal: AbortSignal.timeout(15000),
    })
    const result = await response.json().catch(() => null)
    if (response.ok && (result?.success === true || result?.success === 'true')) return true
    console.error('Contact email declined', response.status, /activation/i.test(result?.message || '') ? 'activation' : 'provider')
  } catch {
    console.error('Contact email service unreachable')
  }
  return false
}

export default {
  async fetch(req, e, ctx) {
    const p = new URL(req.url).pathname.slice(5),
      post = req.method === 'POST',
      sql = (q, ...args) => e.DB.prepare(q).bind(...args),
      json = (v, s = 200) => Response.json(v, { status: s, headers: { 'Cache-Control': 'no-store' } })
    if (p === 'visit' && post) {
      if (req.headers.get('Origin') !== new URL(req.url).origin) return json(false, 403)
      const now = Date.now()
      await sql('INSERT OR REPLACE INTO visits VALUES(1,?)', now).run()
      if (e.RESEND_API_KEY || e.TWILIO_SID) {
        const r = await sql(
          'INSERT INTO visits VALUES(2,?) ON CONFLICT(id) DO UPDATE SET t=excluded.t WHERE visits.t < ?',
          now,
          now - 60000,
        ).run()
        if (r.meta.changes) ctx.waitUntil(notify(e, now))
      }
      return json(true)
    }
    if (p === 'message' && post) {
      if (
        req.headers.get('Origin') !== new URL(req.url).origin ||
        Number(req.headers.get('Content-Length')) > 30000
      )
        return json(false, 403)
      const d = await req.json().catch(() => null)
      const a = ['sender', 'email', 'subject', 'body'].map((k) =>
        typeof d?.[k] === 'string' ? d[k].trim() : '',
      )
      if (a.some((v, i) => !v || v.length > [80, 254, 150, 4000][i]) || !/^\S+@[^@\s]+\.\S+$/.test(a[1]))
        return json(false, 400)
      if (a.slice(0, 3).some(value => /[\x00-\x1f\x7f]/.test(value)) ||
          !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(a[1])) return json(false, 400)
      const now = Date.now(),
        fp = await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(
            fingerprintSalt + req.headers.get('CF-Connecting-IP') + Math.floor(now / 86400000),
          ),
        )
      const r = await sql(
        'INSERT INTO messages(created,sender,email,subject,body,fingerprint) SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM messages WHERE fingerprint=? AND created>?)<5',
        now,
        ...a,
        fp,
        fp,
        now - 600000,
      ).run()
      if (!r.meta.changes) return json(false, 429)
      return (await forwardContact(a)) ? json(true) : json(false, 503)
    }
    return json(false, 404)
  },
}
