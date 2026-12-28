// Vercel serverless function: every video of the three channels, with the words of its description and tags (for the search on /videos/).
// GET /api/library -> { updated, v: [[id, title, duration, views, date, ch, reel?], ...], w: { id: ['tag|tag|tag', 'words of the description'] } }
// The API key stays on the server (Vercel env var YOUTUBE_API_KEY). One full read costs about 160 of the 10,000 free units a day,
// and Vercel's edge cache keeps the answer for 2 days, so visitors get a ready copy.

const CHANNELS = ['SobanAttari26', 'SobanAttariSpeeches26', 'sobanattarishorts26']; // same order as the site (0 main, 1 speeches, 2 shorts)
const tidy = require('./_title');
const API = 'https://www.googleapis.com/youtube/v3/';
const CACHE_SECONDS = 2 * 24 * 60 * 60;
const MAX_PAGES = 100;     // 50 videos a page

async function yt(path, params, key) {
  const qs = new URLSearchParams(Object.assign({}, params, { key: key })).toString();
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path + '?' + qs).catch(function () { return null; });
    if (r && r.ok) return r.json();
    if (attempt >= 2 || (r && r.status < 500 && r.status !== 429)) { const e = new Error('YouTube ' + path + ' ' + (r ? r.status : 'network')); e.status = r ? r.status : 0; throw e; }
    await new Promise(function (ok) { setTimeout(ok, 300 * (attempt + 1)); });
  }
}

async function allIds(playlistId, key) {
  const ids = [];
  let token = '';
  for (let page = 0; page < MAX_PAGES; page++) {
    const d = await yt('playlistItems', Object.assign({ part: 'contentDetails', playlistId: playlistId, maxResults: 50, fields: 'nextPageToken,items/contentDetails/videoId' }, token ? { pageToken: token } : {}), key);
    (d.items || []).forEach(function (it) { ids.push(it.contentDetails.videoId); });
    token = d.nextPageToken;
    if (!token) break;
  }
  return ids;
}

// "PT1H2M3S" -> "1:02:03", "PT4M5S" -> "4:05", also "P1DT2H"
function duration(iso) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso || '');
  if (!m) return '';
  const h = (+(m[1] || 0)) * 24 + (+(m[2] || 0)), min = +(m[3] || 0), s = +(m[4] || 0);
  if (!h && !min && !s) return '';
  const pad = function (n) { return String(n).padStart(2, '0'); };
  return h ? h + ':' + pad(min) + ':' + pad(s) : min + ':' + pad(s);
}

// ---------- description -> search words ----------
// Links, e-mails, @names and phone numbers never leave the server.
function clean(text) {
  return String(text || '').normalize('NFC')
    .replace(/(?:https?:\/\/|www\.)\S+/gi, ' ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/[@＠][\w.]+/g, ' ')
    .replace(/\+?\d(?:[\s().-]*\d){6,}/g, ' ')
    .replace(/\b[\w-]+\.(?:com|net|org|pk|me|ly|gle|be)\b\S*/gi, ' ');
}
function tokens(text) { return text.toLowerCase().replace(/['’‘`]/g, '').match(/[\p{L}\p{M}\p{N}]+/gu) || []; }
const SMALL = new Set(('the and are for with that this what how why who when where which will can could should would you your our his her him she they them their its was were been being has have had not but from into about more most just than then there here all any every some one two only also very much many get gets make makes take way out over after before while through these those own too off let lets dont cant youre its ' +
  'hai hain aur mein main nahi nahin kya kaise kese kyun karne karna karen karein hota hoti hote wala wali wale apni apna apne yeh woh jo jab tak liye iss uss agar bhi').split(' '));
function searchWords(items) {
  const n = items.length;
  // A line (or a tag, or a word) that many videos share is channel furniture ("Subscribe...", "Follow us..."): it says nothing about one video
  const lineCount = new Map(), tagCount = new Map(), wordCount = new Map();
  const bump = function (map, k) { map.set(k, (map.get(k) || 0) + 1); };
  const lineKey = function (l) { return tokens(l).join(' '); };
  const each = items.map(function (v) {
    const lines = clean(v.snippet.description).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    const tags = (v.snippet.tags || []).map(function (t) { return tokens(clean(t)).join(' '); }).filter(Boolean);
    new Set(lines.map(lineKey)).forEach(function (k) { bump(lineCount, k); });
    new Set(tags).forEach(function (t) { bump(tagCount, t); });
    const t = tidy(v.snippet.title);
    return { id: v.id, title: t.title, rest: t.rest.map(function (p) { return tokens(p).join(' '); }), lines: lines, tags: tags };
  });
  const commonLine = Math.max(8, n * 0.015), commonTag = Math.max(8, n * 0.025), commonWord = Math.max(8, n * 0.06);
  each.forEach(function (x) {
    x.words = Array.from(new Set(tokens(x.lines.filter(function (l) { return lineCount.get(lineKey(l)) < commonLine; }).join(' '))));
    x.words.forEach(function (w) { bump(wordCount, w); });
  });
  const out = {};
  each.forEach(function (x) {
    const inTitle = new Set(tokens(x.title));
    // the parts of a long title that are not shown count like tags
    const tags = Array.from(new Set(x.rest.concat(x.tags.filter(function (t) { return tagCount.get(t) < commonTag; })))).filter(Boolean).slice(0, 20);
    const words = x.words.filter(function (w) { return w.length > 2 && !SMALL.has(w) && !/^\d+$/.test(w) && !inTitle.has(w) && wordCount.get(w) < commonWord; }).slice(0, 70);
    if (tags.length || words.length) out[x.id] = [tags.join('|'), words.join(' ')];
  });
  return out;
}

module.exports = async function handler(req, res) {
  // One address only: a made-up "?x=1" would miss the saved copy and use up the day's units
  if ((req.url || '').indexOf('?') !== -1) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Location', '/api/library');
    return res.status(308).end();
  }
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'not configured' });
  }
  try {
    const uploads = await Promise.all(CHANNELS.map(function (handle) {
      return yt('channels', { part: 'contentDetails', forHandle: '@' + handle }, key).then(function (d) { return d.items[0].contentDetails.relatedPlaylists.uploads; });
    }));
    // Every channel has a Shorts-only list whose id is the uploads id with "UU" changed to "UUSH" (a channel without Shorts has none)
    const lists = await Promise.all(uploads.map(function (u) { return allIds(u, key); }).concat(uploads.map(function (u) {
      return allIds('UUSH' + u.slice(2), key).catch(function (e) { if (e.status === 404) return []; throw e; });
    })));
    const chOf = {}, isShort = {}, ids = [];
    lists.forEach(function (list, i) {
      list.forEach(function (id) {
        if (i >= CHANNELS.length) isShort[id] = true;
        if (chOf[id] == null) { chOf[id] = i % CHANNELS.length; ids.push(id); }
      });
    });
    const chunks = [];
    for (let k = 0; k < ids.length; k += 50) chunks.push(ids.slice(k, k + 50));
    const pages = new Array(chunks.length);
    let at = 0;
    await Promise.all(Array.from({ length: 8 }, async function () {
      while (at < chunks.length) {
        const i = at++;
        pages[i] = await yt('videos', { part: 'snippet,contentDetails,statistics', id: chunks[i].join(','), maxResults: 50,
          fields: 'items(id,snippet(title,description,tags,publishedAt,liveBroadcastContent),contentDetails/duration,statistics/viewCount)' }, key);
      }
    }));
    const items = [].concat.apply([], pages.map(function (d) { return d.items || []; }))
      .filter(function (v) { return v.snippet && v.snippet.liveBroadcastContent === 'none'; });
    if (items.length < 100) throw new Error('too few videos');

    const rows = items.map(function (v) {
      return [v.id, tidy(v.snippet.title).title, duration(v.contentDetails && v.contentDetails.duration),
        Number((v.statistics && v.statistics.viewCount) || 0), (v.snippet.publishedAt || '').slice(0, 10), chOf[v.id]]
        .concat(isShort[v.id] ? [1] : []);
    }).sort(function (a, b) { return a[4] < b[4] ? 1 : a[4] > b[4] ? -1 : 0; });

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=' + CACHE_SECONDS + ', stale-while-revalidate=604800');
    return res.status(200).json({ updated: new Date().toISOString(), v: rows, w: searchWords(items) });
  } catch (e) {
    // Short cache on failure so it retries soon; the page keeps working with its saved list
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    return res.status(502).json({ error: 'youtube unavailable' });
  }
};
