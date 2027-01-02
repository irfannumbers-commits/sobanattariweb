// Vercel serverless function: live YouTube numbers for the website.
// GET /api/youtube -> { updated, channels: [{ handle, subs, views, videos }], v: [[id, title, duration, views, date, ch, reel?], ...] }  (reel = 1 for Shorts)
// The API key stays on the server (Vercel env var YOUTUBE_API_KEY); the browser never sees it.
// Vercel's edge cache keeps one copy for 2 days, so YouTube is asked at most about once every 2 days.

const CHANNELS = ['SobanAttari26', 'SobanAttariSpeeches26', 'sobanattarishorts26']; // same order as the site (0 main, 1 speeches, 2 shorts)
const LATEST_PER_CHANNEL = 50; // one page of a list, so it costs the same as 15
const tidy = require('./_title');
const API = 'https://www.googleapis.com/youtube/v3/';
const CACHE_SECONDS = 2 * 24 * 60 * 60;

async function yt(path, params, key) {
  const qs = new URLSearchParams(Object.assign({}, params, { key: key }));
  const r = await fetch(API + path + '?' + qs.toString());
  if (!r.ok) throw new Error('YouTube ' + path + ' ' + r.status);
  return r.json();
}

// "PT1H2M3S" -> "1:02:03", "PT4M5S" -> "4:05"
function secondsOf(iso) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : 0;
}
function duration(iso) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  if (!m) return '';
  const h = +(m[1] || 0), min = +(m[2] || 0), s = +(m[3] || 0);
  const pad = function (n) { return String(n).padStart(2, '0'); };
  return h ? h + ':' + pad(min) + ':' + pad(s) : min + ':' + pad(s);
}

module.exports = async function handler(req, res) {
  // One address only: a made-up "?x=1" would miss the saved copy and use up the day's units
  if ((req.url || '').indexOf('?') !== -1) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Location', '/api/youtube');
    return res.status(308).end();
  }
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'not configured' });
  }
  try {
    // 1 unit per channel: subscribers, total views, video count, uploads playlist
    const chans = await Promise.all(CHANNELS.map(function (handle) {
      return yt('channels', { part: 'statistics,contentDetails', forHandle: '@' + handle }, key).then(function (d) {
        const c = (d.items || [])[0];
        if (!c) return { handle: handle };
        const st = c.statistics || {};
        return {
          handle: handle,
          subs: st.hiddenSubscriberCount ? null : Number(st.subscriberCount || 0),
          views: Number(st.viewCount || 0),
          videos: Number(st.videoCount || 0),
          uploads: c.contentDetails && c.contentDetails.relatedPlaylists && c.contentDetails.relatedPlaylists.uploads
        };
      });
    }));

    // 2 units per channel: the newest uploads, and the newest Shorts (reels).
    // Every channel has a Shorts-only list whose id is the uploads id with "UU" changed to "UUSH".
    const pull = function (playlistId, ch) {
      return yt('playlistItems', { part: 'contentDetails', playlistId: playlistId, maxResults: LATEST_PER_CHANNEL }, key)
        .then(function (d) { return (d.items || []).map(function (it) { return { id: it.contentDetails.videoId, ch: ch }; }); })
        .catch(function () { return []; });
    };
    const lists = await Promise.all(chans.map(function (c, i) { return c.uploads ? pull(c.uploads, i) : []; }));
    const shortLists = await Promise.all(chans.map(function (c, i) { return c.uploads ? pull('UUSH' + c.uploads.slice(2), i) : []; }));
    const isShort = {};
    [].concat.apply([], shortLists).forEach(function (x) { isShort[x.id] = true; });
    const seen = {};
    const latest = [].concat.apply([], lists.concat(shortLists)).filter(function (x) { return seen[x.id] ? false : (seen[x.id] = true); });

    // 1 unit per 50 videos: titles, length, views and dates
    let rows = [];
    if (latest.length) {
      const ids = latest.map(function (x) { return x.id; });
      const chunks = [];
      for (let k = 0; k < ids.length; k += 50) chunks.push(ids.slice(k, k + 50));
      const pages = await Promise.all(chunks.map(function (c) { return yt('videos', { part: 'snippet,contentDetails,statistics', id: c.join(',') }, key); }));
      const items = [].concat.apply([], pages.map(function (d) { return d.items || []; }));
      const chOf = {};
      latest.forEach(function (x) { chOf[x.id] = x.ch; });
      // A short video missing from the Shorts list is still a reel if YouTube has a tall (9:16) cover for it
      await Promise.all(items.map(function (v) {
        if (isShort[v.id] || secondsOf(v.contentDetails && v.contentDetails.duration) > 180) return null;
        return fetch('https://i.ytimg.com/vi/' + v.id + '/oar2.jpg', { method: 'HEAD' })
          .then(function (r) { if (r.ok) isShort[v.id] = true; }).catch(function () {});
      }));
      rows = items
        .filter(function (v) { return v.snippet && v.snippet.liveBroadcastContent === 'none'; })
        .map(function (v) {
          return [v.id, tidy(v.snippet.title).title, duration(v.contentDetails && v.contentDetails.duration),
            Number((v.statistics && v.statistics.viewCount) || 0), (v.snippet.publishedAt || '').slice(0, 10), chOf[v.id]]
            .concat(isShort[v.id] ? [1] : []);
        })
        .sort(function (a, b) { return a[4] < b[4] ? 1 : a[4] > b[4] ? -1 : 0; });
    }

    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=' + CACHE_SECONDS + ', stale-while-revalidate=86400');
    return res.status(200).json({
      updated: new Date().toISOString(),
      channels: chans.map(function (c) { return { handle: c.handle, subs: c.subs == null ? null : c.subs, views: c.views || 0, videos: c.videos || 0 }; }),
      v: rows
    });
  } catch (e) {
    // Short cache on failure so it retries soon; the site keeps showing its saved numbers.
    res.setHeader('Cache-Control', 'public, s-maxage=600');
    return res.status(502).json({ error: 'youtube unavailable' });
  }
};
