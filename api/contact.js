// Vercel serverless function: the contact form on Home and on /contact/.
// POST /api/contact { email, phone, message, page, website } -> 200 { ok: true }
// The message is sent as an email to the team through Resend; nothing is stored here. Settings (Vercel → Environment
// Variables): RESEND_API_KEY (needed), CONTACT_TO (optional, default team@sobanattari.com), CONTACT_FROM (optional,
// once the domain is verified at Resend). Without the key it answers 503 and the form opens the visitor's email app.

const TO = process.env.CONTACT_TO || 'team@sobanattari.com';
const FROM = process.env.CONTACT_FROM || 'Soban Attari Website <onboarding@resend.dev>';
const MAX = { email: 200, phone: 30, message: 5000, page: 200 };
const PER_HOUR = 5;
const recent = new Map();   // visitor -> times of the last messages (kept only while this function stays warm)

function tooMany(who) {
  const now = Date.now(), times = (recent.get(who) || []).filter(function (t) { return now - t < 36e5; });
  if (recent.size > 500) recent.clear();
  recent.set(who, times.concat(now));
  return times.length >= PER_HOUR;
}
function ownSite(origin) {
  try { return /(^|\.)sobanattari\.com$|^localhost$|\.vercel\.app$/.test(new URL(origin).hostname); } catch (e) { return false; }
}
function field(body, name) {
  const v = typeof body[name] === 'string' ? body[name].trim() : '';
  return name === 'message' ? v : v.replace(/\s+/g, ' ');
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'post only' }); }
  if (!ownSite(req.headers.origin)) return res.status(403).json({ error: 'not allowed' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ error: 'not configured' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'bad request' });
  if (field(body, 'website')) return res.status(200).json({ ok: true });   // a hidden field: only robots fill it in

  const email = field(body, 'email'), phone = field(body, 'phone'), message = field(body, 'message'), page = field(body, 'page');
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(email) || !message ||
      email.length > MAX.email || phone.length > MAX.phone || message.length > MAX.message || page.length > MAX.page) {
    return res.status(400).json({ error: 'bad request' });
  }
  const who = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (tooMany(who)) return res.status(429).json({ error: 'too many' });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: 'Website message from ' + email,
        text: message + '\n\n---\nEmail: ' + email + '\nPhone: ' + (phone || '-') + '\nPage: ' + (page || '-')
      })
    });
    if (!r.ok) throw new Error('Resend ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('contact:', e.message);
    return res.status(502).json({ error: 'not sent' });
  }
};
