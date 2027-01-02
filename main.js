// Every part of this file runs on its own: if one of them fails, the others still work, and the error is still printed in the console.
function part(fn) {
  try { fn(); } catch (e) { setTimeout(function () { throw e; }, 0); }
}
// Words that go into HTML
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

part(function () {
  // Home's loading screen: run something a while after it has gone (on every other page or visit, a while after now)
  function afterOpening(fn, ms) {
    if (!document.documentElement.classList.contains('film') || window.SA_OPEN_DONE) { setTimeout(fn, ms); return; }
    document.addEventListener('sa:opened', function () { setTimeout(fn, ms); }, { once: true });
  }

  // Absolute clean URLs (Vercel rewrites map these to the underlying .html
  // files) — they work identically no matter how deep the current page is,
  // so there's no more "root"/relative-path calculation needed.
  const home = '/';
  const about = '/soban-attari-biography/';
  const updates = '/updates/';
  const projects = '/activities/';
  const videos = '/videos/';
  const books = '/books/';

  // ---- Upcoming events: when each one ENDS (Pakistan time, +05:00) ----
  // Once that moment passes, every card linking to the event (Updates page,
  // "More Upcoming Events" strips, course spotlights) is removed on page
  // load and the remaining cards close up. Events listed in UPDATES.events
  // (below) are picked up from there by themselves: this list is only for
  // older events that are not in it. Events without a date never expire.
  const EVENT_ENDS = {
    '/events/youth-talks-lahore-sep-2026/':  '2026-09-23T21:30:00+05:00',
    '/events/females-session-oct-2026/':    '2026-11-06T23:00:00+05:00',
    '/events/deeni-tulba-mega-session-nov-2026/': '2026-11-22T23:00:00+05:00',
    '/events/youth-talks-faisalabad-nov-2026/': '2026-11-27T22:00:00+05:00',
    '/events/khatri-youth-seminar-nov-2026/': '2026-11-13T23:00:00+05:00',
    '/events/karachi-schedule-nov-2026/': '2026-11-16T17:00:00+05:00',
    '/events/suzuki-seerat-conference-nov-2026/': '2026-11-16T16:00:00+05:00',
    '/events/khawateen-session-5-dec-2026/': '2026-12-04T23:00:00+05:00',
    '/events/youth-talks-lahore-dec-2026/': '2026-12-02T21:30:00+05:00',
    '/events/baldia-youth-seminar-nov-2026/': '2026-11-15T00:00:00+05:00',
    '/events/ilma-university-genz-session-nov-2026/': '2026-11-15T15:00:00+05:00',
    '/events/dhoraji-youth-seminar-nov-2026/': '2026-11-15T22:45:00+05:00',
    '/events/gulshan-professionals-meetup-nov-2026/': '2026-11-14T23:00:00+05:00',
    '/events/fos-meetup-karachi-nov-2026/': '2026-11-15T21:00:00+05:00',
    'https://forms.gle/Vp3K99RhSAoMdHGQ8':   '2026-10-21T23:00:00+05:00'
  };

  // ---- Home page: horizontal rail of university session recaps ----
  // Each entry links to /blog/<slug>/ and uses brand_assets/sessions/<slug>-1-opt.webp.
  const HOME_RECAPS = [
    { slug: 'youth-talks-karachi', short: '800+ students and professionals', uni: 'Youth Talks · Karachi', title: 'Youth Talks Karachi with 800+ Students and Professionals', text: 'A full hall at Sadabahar Banquet for an evening on motivation, career and character.' },
    { slug: 'salim-habib-university', short: 'Noor-e-Risalat special session', uni: 'Salim Habib University · Karachi', title: 'Noor-e-Risalat Session at Salim Habib University', text: 'A special guest session in Auditorium A.' },
    { slug: 'uet-lahore', short: 'Seerat Seminar & Ilm-o-Iftar', uni: 'UET Lahore', title: 'Seerat Seminar and Ilm-o-Iftar at UET Lahore', text: 'A packed main auditorium of professors and students.' },
    { slug: 'bahria-university-karachi', img: '/brand_assets/sessions/bahria-university-karachi-2-opt.webp', short: 'Seerah Conference: Confusion to Clarity', uni: 'Bahria University Karachi', title: 'International Seerah Conference and “Confusion to Clarity”', text: 'Finding your purpose in life, with future doctors and faculty.' },
    { slug: 'arid-university-gujrat', short: 'Istiqbal-e-Ramadan Seminar', uni: 'Arid University Gujrat', title: 'Istiqbal-e-Ramadan Seminar at Arid University', text: 'Welcoming the holy month with professors and students.' },
    { slug: 'punjab-university', short: 'Seerah & Business Seminar', uni: 'Punjab University · Lahore', title: 'Seerah & Business Seminar, Milaad and Plantation Drive', text: 'Sessions across departments, from HCBF to Space Science.' }
  ];
  // Home "Session Highlights": latest first, then the clearest photos (LUMS, FAST, COMSATS, UCP, IUB and UoG stay on the Sessions page only)
  const HOME_RAIL = [
    { slug: 'youth-talks-karachi', mono: 'YT', uni: 'Youth Talks · Karachi', title: '800+ students and professionals' },
    { slug: 'bahria-university-karachi', img: '/brand_assets/sessions/bahria-university-karachi-2-opt.webp', logo: 'BAHRIA_logo-opt.webp', uni: 'Bahria University · Karachi', title: 'Seerah Conference: Confusion to Clarity' },
    { slug: 'salim-habib-university', logo: 'SHU_logo-opt.webp', uni: 'Salim Habib University · Karachi', title: 'Noor-e-Risalat Session' },
    { href: '/events/suzuki-seerat-conference-nov-2026/', img: '/brand_assets/suzuki-seerat-conference-card.webp', logo: 'SUZUKI_logo-opt.webp', uni: 'Suzuki Motors · Karachi', title: 'Seerat Conference' },
    { slug: 'uet-lahore', logo: 'UET_logo-opt.webp', uni: 'UET Lahore · Lahore', title: 'Seerat Seminar & Ilm-o-Iftar' },
    { slug: 'lahore-garrison-university', logo: 'LGU_logo.jpeg', uni: 'Lahore Garrison University · Lahore', title: 'Milaad & How to Stop Overthinking' },
    { slug: 'university-of-education', logo: 'UE_logo-opt.webp', uni: 'University of Education · Lahore', title: 'Time Management Seminar' },
    { slug: 'punjab-university', logo: 'PU_logo-opt.webp', uni: 'Punjab University · Lahore', title: 'Seerah & Business Seminar' },
    { slug: 'kemu', logo: 'KEMU_logo-opt.webp', uni: 'King Edward Medical University · Lahore', title: 'Seerat-un-Nabi Conference' },
    { slug: 'university-of-south-asia', logo: 'USA_logo-opt.webp', uni: 'University of South Asia · Lahore', title: 'Student Training Session' },
    { slug: 'punjab-university-of-technology-mandi-bahauddin', mono: 'PUT', uni: 'PUT Mandi Bahauddin · Mandi Bahauddin', title: 'Mehfil-e-Milaad' },
    { slug: 'ucp-gujrat', logo: 'UCP_logo-opt.webp', uni: 'UCP Gujrat · Gujrat', title: 'Youth Development Session' },
    { slug: 'arid-university-gujrat', mono: 'AU', uni: 'Arid University · Gujrat', title: 'Istiqbal-e-Ramadan Seminar' }
  ];
  part(function renderHomeRecaps() {
    const rail = document.getElementById('home-recaps');
    if (!rail) return;
    // Cards: photo, the host's logo, name and topic; the row slides by itself (autoRail below)
    rail.classList.add('auto-rail');
    rail.innerHTML = '<div class="auto-track">' + HOME_RAIL.map(function (r) {
      const img = r.img || '/brand_assets/sessions/' + r.slug + '-1-opt.webp';
      const logo = r.logo
        ? '<span class="rc-logo"><img src="/brand_assets/' + r.logo + '" alt="" width="40" height="40" loading="lazy" draggable="false" /></span>'
        : '<span class="rc-logo is-mono" aria-hidden="true">' + r.mono + '</span>';
      return '<a class="recap-card" role="listitem" href="' + (r.href || '/blog/' + r.slug + '/') + '">' +
        '<span class="recap-media"><img src="' + img + '" alt="Soban Attari at ' + r.uni + '" loading="lazy" draggable="false" /></span>' +
        '<span class="recap-body">' + logo + '<span class="recap-uni">' + r.uni + '</span>' +
        '<span class="recap-title">' + r.title + '</span></span></a>';
    }).join('') + '</div>';
  });

  // ---- Home "Areas of Expertise": photo-collage cards (Dec 2026) ----
  // Computers: three photos on each card (brand_assets/xp-<k>-1/2/3.webp: one tall, two wide), a still grid of 4 x 2.
  // Phones and tablets: all eight cards open, each in its own colour `c`, words first; only photo number `p` shows,
  // softly behind the top (`at` = its focus point).
  const EXPERTISE = [
    { k: 'science',     p: 2, at: '60% 50%',  c: '#0b5f5a', t: 'Islam & Science',            s: 'Faith meets facts, explained with logic.' },
    { k: 'youth-v4',    p: 2, at: '50% 100%', c: '#a83a08', t: 'Youth & Gen Z',              s: 'Purpose and direction for young minds.' },
    { k: 'skills-v2',   p: 1, at: '50% 40%',  c: '#3a2fb0', t: 'Soft Skills & Success',      s: 'Skills that turn effort into success.' },
    { k: 'family-v4',   p: 3, at: '50% 0',    c: '#22664a', t: 'Parenting & Family',         s: 'Confident kids and happy homes.' },
    { k: 'marriage-v2', p: 1, at: '60% 40%',  c: '#a3214e', t: 'Relationships & Marriage',   s: 'Love, trust and respect that lasts.' },
    { k: 'peace',       p: 1, at: '100% 60%', c: '#0c4550', t: 'Spirituality & Inner Peace', s: 'A calm heart and a stronger soul.' },
    { k: 'mind',        p: 1, at: '100% 20%', c: '#16306e', t: 'Psychology & the Mind',      s: 'Understand your mind, beat overthinking.' },
    { k: 'creation',    p: 3, at: '50% 50%',  c: '#5d4208', t: 'Wonders of Creation',        s: 'Signs of the Creator all around us.' }
  ];
  part(function renderExpertise() {
    const rail = document.getElementById('xp-rail');
    if (!rail) return;
    rail.innerHTML = '<div class="xp-grid">' + EXPERTISE.map(function (x, i) {
      const img = function (n, h) {
        return '<img' + (n === x.p ? ' class="xp-lead"' : '') + ' src="/brand_assets/xp-' + x.k + '-' + n + '.webp" alt="" width="400" height="' + h + '" loading="lazy" decoding="async" draggable="false" />';
      };
      return '<div class="xp-card" role="listitem" style="--at: ' + x.at + '; --xp: ' + x.c + '">' +
        '<div class="xp-mo" data-no-skeleton>' + img(1, 500) + img(2, 276) + img(3, 276) + '</div>' +
        '<div class="xp-tx"><span class="xp-num" aria-hidden="true">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="xp-say"><h3>' + esc(x.t) + '</h3><p>' + esc(x.s) + '</p></div></div></div>';
    }).join('') + '</div>';
  });

  // ---- Updates page: every event lives here; the page builds itself ----
  // Dated events are sorted by start time, grouped by month, and drop off
  // once `end` passes. `soon` holds confirmed events with no date yet.
  // `open`: registration is open and there is no date to show.
  // `city` drives the city filter; online events also match "Online".
  // `short` and `door` (both optional) are for Home's doors: the name on a closed door, and its two colours (a third one is the text colour on light doors).
  // All times are Pakistan time (+05:00).
  const UPDATES = {
    events: [
      { title: 'Online Mega Session for Deeni Tulba', href: '/events/deeni-tulba-mega-session-nov-2026/', image: '/brand_assets/deeni-tulba-mega-session-card.webp', start: '2026-11-22T21:00:00+05:00', end: '2026-11-22T23:00:00+05:00', mode: 'Online', note: 'Registration required' },
      { title: 'Youth Talks Faisalabad', href: '/events/youth-talks-faisalabad-nov-2026/', image: '/brand_assets/youth-talks-faisalabad-card-v2.webp', poster: '/brand_assets/youth-talks-faisalabad-poster-v2.webp', start: '2026-11-27T20:00:00+05:00', end: '2026-11-27T22:00:00+05:00', mode: 'Onsite', city: 'Faisalabad', place: 'Shahryar Restaurant, Jail Road, Faisalabad', venue: 'Shahryar Restaurant, Faisalabad', note: 'Registration required' },
      { title: 'Youth Talks Lahore', href: '/events/youth-talks-lahore-dec-2026/', image: '/brand_assets/youth-talks-lahore-dec-2026-card.webp', poster: '/brand_assets/youth-talks-lahore-dec-2026-poster.webp', start: '2026-12-02T19:30:00+05:00', end: '2026-12-02T21:30:00+05:00', mode: 'Onsite', city: 'Lahore', place: 'Jamia Masjid Sakina Siddique, Qaddafi Stadium, Lahore', venue: 'Jamia Masjid Sakina Siddique, Lahore' },
      { title: 'Khawateen Session · Part 5', href: '/events/khawateen-session-5-dec-2026/', image: '/brand_assets/khawateen-session-5-card.webp', poster: '/brand_assets/khawateen-session-5-poster.webp', start: '2026-12-04T21:00:00+05:00', end: '2026-12-04T23:00:00+05:00', mode: 'Online', note: 'Only for females', colour: ['#ffe4ef', '#fbc4dc'] },
      { title: 'Rijal-ul-Fajr · Fajar Youth Movement', href: '/events/rijal-ul-fajr-orangi-dec-2026/', image: '/brand_assets/rijal-ul-fajr-orangi-card.webp', poster: '/brand_assets/rijal-ul-fajr-orangi-poster.webp', start: '2026-12-20T05:45:00+05:00', end: '2026-12-20T07:30:00+05:00', mode: 'Onsite', city: 'Karachi', place: 'Jamia Masjid Ghaus-ul-Azam, Orangi Town No. 5, Karachi', venue: 'Jamia Masjid Ghaus-ul-Azam, Orangi Town', note: 'Reach the masjid by 5:45 AM · Gifts & breakfast' },
      { title: 'Youth Talks Karachi · Saddar', href: '/events/youth-talks-karachi-saddar-dec-2026/', image: '/brand_assets/youth-talks-karachi-saddar-card.webp', poster: '/brand_assets/youth-talks-karachi-saddar-poster.webp', start: '2026-12-20T20:45:00+05:00', end: '2026-12-20T23:00:00+05:00', mode: 'Onsite', city: 'Karachi', place: 'Cutchi Memon Community Hall, Saddar, Karachi', venue: 'Cutchi Memon Community Hall, Saddar', maps: 'https://share.google/boK6meyZCG5Nkofct', note: 'By Cutchi Memon Students Federation, Saddar Ward' },
      { title: 'Youth Qirat Competition · Grand Final', href: '/events/youth-qirat-competition/', image: '/brand_assets/youth-qirat-competition-card-v2.webp', poster: '/brand_assets/youth-qirat-competition-poster.webp', start: '2026-12-27T10:00:00+05:00', end: '2026-12-27T15:00:00+05:00', mode: 'Onsite', city: 'Lahore', place: 'Auditorium, Jamia Masjid Sakina Siddique, Qaddafi Stadium, Lahore', venue: 'Jamia Masjid Sakina Siddique, Lahore', note: 'Only for males · Registration closed' },
      { title: 'Grand Youth Talks · Karachi', href: '/events/grand-youth-talks-karachi-jan-2027/', image: '/brand_assets/grand-youth-talks-karachi-jan2027-card-v2.webp', poster: '/brand_assets/grand-youth-talks-karachi-jan2027-poster-v2.webp', start: '2027-01-07T20:45:00+05:00', end: '2027-01-07T23:00:00+05:00', showEnd: true, mode: 'Onsite', city: 'Karachi', place: 'Faysal Marquee, Main Shahrah-e-Faisal, Karachi', venue: 'Faysal Marquee, Karachi', maps: 'https://maps.app.goo.gl/Fyi6Z3yb4xkSVC9f8', note: 'Only for males · Free entry', short: 'Youth Talks', door: ['#5b2d91', '#1b0f3f'] },
      { title: 'Khawateen Session · Part 6', href: '/events/khawateen-session-6-jan-2027/', image: '/brand_assets/khawateen-session-6-card.webp', poster: '/brand_assets/khawateen-session-6-poster.webp', start: '2027-01-08T21:00:00+05:00', end: '2027-01-08T23:00:00+05:00', mode: 'Online', register: 'https://forms.gle/ig3CTybRmLhkQSV8A', note: 'Only for females · Registration required', colour: ['#ffe4ef', '#fbc4dc'], short: 'Khawateen', door: ['#fbf6e3', '#e9e2bf', '#2c3b06'] },
    ],
    open: [
      { title: 'Deeni Tulba Talks', href: '/events/deeni-tulba-session/', image: '/brand_assets/deeni-tulba-talks-card-v2.webp', poster: '/brand_assets/deeni-tulba-talks-poster-v2.webp', text: 'Online \u00b7 Special motivational session for Deeni Tulba', register: 'https://forms.gle/BZfUK8odhsSHiqoV8', cta: 'Register Now', colours: ['#e9b949', '#5a0c3d'], short: 'Deeni Tulba', door: ['#7c1552', '#35062a'] }
    ],
    soon: [
      { title: 'Youth Night Karachi', image: '/brand_assets/youth-night-karachi-card-v2.webp', city: 'Karachi' },
      { title: 'Youth Night Lahore', image: '/brand_assets/youth-night-lahore-card-v2.webp', city: 'Lahore' },
      { title: 'Lyari Youth Talks', image: '/brand_assets/lyari-youth-talks-card-v2.webp', city: 'Karachi' }
    ],
    book: {
      title: 'Seerat-un-Nabi ﷺ & Modern Science',
      urdu: 'سیرت النبی ﷺ اور جدید سائنس',
      cover: '/brand_assets/seerat-e-mustafa-book-title-opt.webp',
      price: 'Rs. 500',
      author: 'Soban Attari',
      facts: ['154 pages', 'Urdu'],
      register: 'https://forms.gle/jwZgS352GqtLy6Gr8',
      details: '/seerat-mustafa-modern-science/'
    }
  };
  // A mistake in one entry (a wrong date, no title or no picture) hides that entry only, and its name is printed in the console
  const usable = function (dated) {
    return function (e) {
      const ok = e.title && e.image && (!dated || Date.parse(e.start) < Date.parse(e.end));
      if (!ok) console.error('UPDATES: this entry is not shown, check its dates, title and image: ' + (e.title || e.href || e.start));
      return ok;
    };
  };
  UPDATES.events = UPDATES.events.filter(usable(true));
  UPDATES.open = UPDATES.open.filter(usable(false));
  UPDATES.soon = UPDATES.soon.filter(usable(false));
  window.SITE_UPDATES = UPDATES;   // the link popup (leaveNotice, below) takes event and book details from here

  // ---- Events that are over: their cards go from every page, and their own page leads to the next event ----
  part(function removeEndedEvents() {
    const now = Date.now();
    const ends = Object.assign({}, EVENT_ENDS);
    UPDATES.events.forEach(function (e) { if (e.href) ends[e.href] = e.end; });
    const ended = Object.keys(ends).filter(function (path) {
      return Date.parse(ends[path]) <= now;
    });
    const grids = new Set();

    // What is still to come, nearest first
    const coming = UPDATES.events
      .filter(function (e) { return e.href && Date.parse(e.end) > now; })
      .sort(function (a, c) { return Date.parse(a.start) - Date.parse(c.start); });
    const path = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    const onEventPage = path.indexOf('/events/') === 0 && path !== '/events/';
    const when = function (e) {
      const d = new Date(e.start), tz = { timeZone: 'Asia/Karachi' };
      return new Intl.DateTimeFormat('en-GB', Object.assign({ weekday: 'short', day: 'numeric', month: 'short' }, tz)).format(d) +
        ' \u00b7 ' + new Intl.DateTimeFormat('en-US', Object.assign({ hour: 'numeric', minute: '2-digit', hour12: true }, tz)).format(d) + ' PKT';
    };

    document.querySelectorAll('[data-event-end]').forEach(function (card) {
      if (Date.parse(card.dataset.eventEnd) <= now) {
        if (card.parentElement) grids.add(card.parentElement);
        card.remove();
      }
    });

    ended.forEach(function (path) {
      // Plain event cards are the link itself; a course spotlight holds the
      // link inside it, and may sit in a wrapper that only exists for it.
      document.querySelectorAll('body:not(.pd-page) a.event-teaser-link[href="' + path + '"]').forEach(function (card) {
        if (card.parentElement) grids.add(card.parentElement);
        card.remove();
      });
      document.querySelectorAll('.course-spotlight-media[href="' + path + '"]').forEach(function (link) {
        const card = link.closest('.course-spotlight');
        const wrap = card.closest('[data-event-wrap]');
        if (card.parentElement) grids.add(card.parentElement);
        (wrap || card).remove();
      });
    });

    // Event pages: "More Upcoming Events" always shows what is really coming, up to two cards
    const more = onEventPage && document.querySelector('.event-more-heading + .event-teasers');
    if (more) {
      const fresh = coming.filter(function (e) { return e.href !== path && !more.querySelector('a[href="' + e.href + '"]'); });
      const dated = more.querySelectorAll('.event-teaser-link:not(.is-soon)').length;
      const cards = fresh.slice(0, Math.max(0, 2 - dated)).map(function (e) {
        return '<a href="' + e.href + '" class="event-teaser-link"><article class="event-teaser">' +
          '<div class="event-teaser-image" style="background-image:url(\'' + e.image + '\')"></div>' +
          '<div class="event-teaser-body"><h3>' + esc(e.title) + '</h3>' +
          '<div class="event-teaser-time"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>' +
          esc(when(e) + ' \u00b7 ' + (e.city || e.mode)) + '</div><span class="event-teaser-cta">View Full Details</span></div></article></a>';
      }).join('');
      if (cards) {
        const soonCard = more.querySelector('.is-soon');
        if (soonCard) soonCard.insertAdjacentHTML('beforebegin', cards); else more.insertAdjacentHTML('beforeend', cards);
        while (more.children.length > 2) more.lastElementChild.remove();
        grids.add(more);
      }
    }

    // Close up the grids that lost or gained cards
    grids.forEach(function (grid) {
      if (!grid.classList.contains('event-teasers') || !document.contains(grid)) return;
      const left = grid.children.length;
      if (left === 0) {
        if (grid.closest('.updates-section')) {
          grid.outerHTML = '<p class="updates-empty">No upcoming events right now &mdash; check back soon.</p>';
        } else {
          // "More Upcoming Events" strip with nothing left to show
          const section = grid.closest('section');
          if (section) section.remove();
        }
      } else if (left === 1) {
        grid.classList.remove('event-teasers-2up');
        grid.classList.add('event-teasers-1up');
      } else if (left === 2 && (grid === more || !grid.classList.contains('event-teasers-1up'))) {
        grid.classList.remove('event-teasers-1up');
        grid.classList.add('event-teasers-2up');
      }
    });

    // The page of an event that is over: it says so, its Register / Directions buttons go, and it leads to the next
    // event. The end time comes from the lists above, else from the page's own event data (JSON-LD "endDate"), so
    // every new event page does this by itself.
    const header = onEventPage && document.querySelector('.event-header');
    if (header) {
      let end = ends[path];
      if (!end) {
        document.querySelectorAll('script[type="application/ld+json"]').forEach(function (j) {
          const m = /"endDate"\s*:\s*"([^"]+)"/.exec(j.textContent);
          if (m) end = m[1];
        });
      }
      if (end && Date.parse(end) <= now) {
        // sessions for women lead to the next session for women, all others to the next open event
        const forWomen = function (x) { return /khawateen|females/i.test(x); };
        const next = coming.find(function (e) { return forWomen(e.href + ' ' + (e.note || '')) === forWomen(path); });
        const label = header.querySelector('.section-label');
        header.classList.add('is-ended');
        if (label) label.textContent = 'Event Ended';
        const OLD = /forms\.gle|docs\.google\.com\/forms|google\.[a-z.]+\/maps|maps\.app\.goo\.gl|share\.google/;
        document.querySelectorAll('.event-hero-actions a, .event-info-body a.btn').forEach(function (a) {
          if (OLD.test(a.href)) a.remove(); else if (a.classList.contains('btn-primary')) a.classList.replace('btn-primary', 'btn-outline-dark');
        });
        document.querySelectorAll('.event-poster a').forEach(function (a) { if (OLD.test(a.href)) a.replaceWith.apply(a, a.childNodes); });
        header.querySelectorAll('.event-meta-pill').forEach(function (p) { if (/registration/i.test(p.textContent)) p.remove(); });
        // sentences that ask people to register make no sense any more
        const lede = header.querySelector('.event-lede');
        if (lede) {
          const kept = lede.innerHTML.replace(/[^.!?]*(please register|registration is required|registration required)[^.!?]*[.!?]/gi, '').trim();
          if (kept.replace(/<[^>]*>/g, '').trim()) lede.innerHTML = kept;
        }
        const actions = header.querySelector('.event-hero-actions');
        if (actions) {
          actions.insertAdjacentHTML('afterbegin', '<a href="' + (next ? next.href : '/updates/') + '" class="btn btn-primary">' + (next ? 'See Next Event' : 'See All Updates') + '</a>');
        }
        const grid = document.querySelector('.event-hero-grid');
        if (grid) {
          grid.insertAdjacentHTML('beforebegin', '<a class="event-ended" href="' + (next ? next.href : '/updates/') + '">' +
            (next ? '<picture>' + (next.poster ? '<source media="(max-width: 768px)" srcset="' + next.poster + '" />' : '') + '<img src="' + next.image + '" alt="" decoding="async" /></picture>' : '') +
            '<span class="event-ended-tx"><small>This event has ended</small><b>' + (next ? 'Next: ' + esc(next.title) : 'See what is coming next') + '</b>' +
            (next ? '<span>' + esc(when(next) + ' \u00b7 ' + (next.city || next.mode)) + '</span>' : '') + '</span><i aria-hidden="true">\u2192</i></a>');
        }
      }
    }

    // e.g. "1 upcoming · 9 coming soon" — cards with no date yet are "coming soon"
    const cards = document.querySelectorAll('.updates-section .event-teasers > :not(.is-book)');
    const soon = document.querySelectorAll('.updates-section .event-teasers > .is-disabled, .updates-section .event-teasers > .is-soon').length;
    const upcoming = cards.length - soon;
    const parts = [];
    if (upcoming) parts.push(upcoming + ' upcoming');
    if (soon) parts.push(soon + ' coming soon');
    document.querySelectorAll('[data-upcoming-count]').forEach(function (el) {
      el.textContent = parts.join(' \u00b7 ') || 'No upcoming events';
    });
  });

  part(function updatesPage() {
    const nextEl = document.getElementById('ue-next');
    if (!nextEl) return;

    const SITE = 'https://www.sobanattari.com';
    const TZ = 'Asia/Karachi';

    const fmt = function (opts) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, opts)); };
    const fWeekday = fmt({ weekday: 'short' });
    const fWeekdayLong = fmt({ weekday: 'long' });
    const fMonthYear = fmt({ month: 'long', year: 'numeric' });
    const fDayMonth = fmt({ day: 'numeric', month: 'long' });
    const fTime = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });
    const fYmd = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' });

    // Server time minus this device's clock. Stays 0 unless the device clock
    // is clearly wrong; then the countdown follows the server instead.
    let skew = 0;
    const nowMs = function () { return Date.now() + skew; };
    // Calendar day in Pakistan as a UTC-midnight timestamp, for "in N days"
    const pkDay = function (ms) { return Date.parse(fYmd.format(new Date(ms)).split('/').reverse().join('-')); };

    const ICON = {
      wa: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>',
      map: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
      cal: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/></svg>',
      clock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/></svg>',
      pin: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
    };

    const ALL = UPDATES.events
      .map(function (e) { const o = Object.assign({}, e, { s: Date.parse(e.start), x: Date.parse(e.end) }); o.src = o; return o; })
      .sort(function (a, b) { return a.s - b.s; });

    const inCity = function (e, c) { return c === 'All' || (c === 'Online' ? e.mode === 'Online' : e.city === c); };
    function daysAway(ms, now) {
      const d = Math.round((pkDay(ms) - pkDay(now)) / 86400000);
      return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : 'in ' + d + ' days';
    }
    function timeText(e) {
      const t = fTime.format(new Date(e.s));
      return (e.showEnd ? t.replace(/ (AM|PM)$/, '') + ' – ' + fTime.format(new Date(e.x)) : t) + ' PKT';
    }
    function factsHtml(e, now, featured) {
      const d = new Date(e.s);
      const row = function (icon, label, html) {
        return '<li><span class="ue-fact-ico">' + icon + '</span><span class="evf-sr">' + label + ': </span><span>' + html + '</span></li>';
      };
      return '<ul class="ue-facts">' +
        row(ICON.cal, 'Date', '<strong>' + fWeekdayLong.format(d) + ', ' + fDayMonth.format(d) + '</strong>') +
        row(ICON.clock, 'Time', '<strong>' + timeText(e) + '</strong>' + (featured ? '' : ' <span class="ue-away">' + daysAway(e.s, now) + '</span>')) +
        row(ICON.pin, 'Venue', '<strong>' + esc(e.mode === 'Online' ? 'Online' : (e.venue || e.place)) + '</strong>') +
      '</ul>' + (e.note ? '<p class="ue-note-line">' + esc(e.note) + '</p>' : '');
    }
    const fDayNum = fmt({ day: '2-digit' });
    const fMonShort = fmt({ month: 'short' });
    const CITY_COLOURS = { Lahore: ['#22c55e', '#065f46'], Karachi: ['#fb923c', '#c2410c'], Faisalabad: ['#38bdf8', '#1d4ed8'], Online: ['#c084fc', '#6d28d9'] };
    function cityKey(e) { return e.mode === 'Online' ? 'Online' : e.city; }
    function tint(e) { const c = (e.src || e).colour || CITY_COLOURS[cityKey(e)] || ['#feda75', '#d4a000']; return '--c1:' + c[0] + ';--c2:' + c[1]; }
    // Countdown as three rings: days/hours/minutes, or hours/minutes/seconds on the day
    function cdHtml(e, now) {
      if (now >= e.s) return '<p class="ued-now"><i aria-hidden="true"></i>Happening now</p>';
      const t = Math.max(0, Math.floor((e.s - now) / 1000));
      const d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60;
      const parts = d >= 1 ? [[d, 'days', Math.min(d / 30, 1)], [h, 'hrs', h / 24], [m, 'min', m / 60]] : [[h, 'hrs', h / 24], [m, 'min', m / 60], [sec, 'sec', sec / 60]];
      return '<div class="ued-rings" role="timer" aria-label="' + esc(untilText(e, now)) + '">' + parts.map(function (p) {
        return '<span style="--p:' + Math.round(p[2] * 100) + '%"><i><b>' + String(p[0]).padStart(2, '0') + '</b>' + p[1] + '</i></span>';
      }).join('') + '</div>';
    }
    function untilText(e, now) {
      if (now >= e.s) return 'Happening now';
      const m = Math.floor((e.s - now) / 60000);
      const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), mi = m % 60;
      const part = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
      if (d >= 1) return 'Starts in ' + part(d, 'day') + (h ? ' ' + part(h, 'hour') : '');
      if (h >= 1) return 'Starts in ' + part(h, 'hour') + (mi ? ' ' + part(mi, 'minute') : '');
      return mi >= 1 ? 'Starts in ' + part(mi, 'minute') : 'Starts in less than a minute';
    }
    function shareText(e) {
      const d = new Date(e.s);
      return '*' + e.title + '* with Soban Attari\n' +
        '\u{1F4C5} ' + fWeekdayLong.format(d) + ', ' + fDayMonth.format(d) + ' \u00b7 ' + timeText(e) + '\n' +
        '\u{1F4CD} ' + (e.mode === 'Online' ? 'Online' : e.place) + '\n' +
        (e.note ? e.note + '\n' : '') +
        '\nDetails: ' + SITE + (e.href || '/updates/');
    }
    function waLink(e) { return 'https://wa.me/?text=' + encodeURIComponent(shareText(e)); }
    function registerHtml(link, words, title) {   // one full line, above Details / Share / Directions
      return link ? '<a class="ue-rg" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(words) + '<span class="evf-sr">: ' + esc(title) + ' (opens in a new tab)</span></a>' : '';
    }
    function actionsHtml(e) {
      const out = [];
      if (e.href) out.push('<a class="ue-act ue-act-main" href="' + esc(e.href) + '">Details<span class="evf-sr">: ' + esc(e.title) + '</span></a>');
      out.push('<a class="ue-act ue-share" data-share="' + ALL.indexOf(e.src) + '" href="' + esc(waLink(e)) + '" target="_blank" rel="noopener">' + ICON.wa + 'Share<span class="evf-sr"> on WhatsApp (opens in a new tab)</span></a>');
      if (e.mode !== 'Online') out.push('<a class="ue-act" href="' + (e.src && e.src.maps ? esc(e.src.maps) : 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(e.place)) + '" target="_blank" rel="noopener">' + ICON.map + 'Directions<span class="evf-sr"> (opens Google Maps)</span></a>');
      return registerHtml(e.src && e.src.register, 'Register Now', e.title) + '<div class="ue-acts">' + out.join('') + '</div>';
    }
    const titleHtml = function (e, tagName, cls) {
      return '<' + tagName + ' class="' + cls + '">' + (e.href ? '<a href="' + esc(e.href) + '">' + esc(e.title) + '</a>' : esc(e.title)) + '</' + tagName + '>';
    };

    // City filter: cities that appear in the data, plus Online
    const cities = [];
    const counts = {};
    ALL.filter(function (e) { return e.x > nowMs(); }).concat(UPDATES.soon).forEach(function (e) {
      const c = e.mode === 'Online' ? 'Online' : e.city;
      if (!c) return;
      if (cities.indexOf(c) < 0) cities.push(c);
      counts[c] = (counts[c] || 0) + 1;
    });
    cities.sort(function (a, b) { return a === 'Online' ? 1 : b === 'Online' ? -1 : a.localeCompare(b); });
    const total = ALL.filter(function (e) { return e.x > nowMs(); }).length + UPDATES.soon.length;
    const city = 'All';
    // Small summary under the heading: total + per-city counts (no filtering)
    const sumEl = document.getElementById('ue-sum');
    if (sumEl && total) {
      sumEl.innerHTML = '<span class="ue-sum-total"><b>' + total + '</b> events</span>' + cities.map(function (c) {
        const col = (CITY_COLOURS[c] || ['#F5C518'])[0];
        return '<span class="ue-sum-city" style="--c:' + col + '"><i aria-hidden="true"></i>' + c + ' <b>' + counts[c] + '</b></span>';
      }).join('');
      sumEl.hidden = false;
    }

    let shown = { spot: null, live: false, day: 0, text: '' };
    let untilEl = null;

    function render() {
      const now = nowMs();
      const upcoming = ALL.filter(function (e) { return e.x > now; });
      const events = upcoming.filter(function (e) { return inCity(e, city); });
      const spot = events[0] || null;
      const live = !!spot && now >= spot.s;


      untilEl = null;
      if (spot) {
        const e = spot;
        const today = pkDay(e.s) === pkDay(now);
        const pic = e.poster || e.image;
        nextEl.innerHTML =
          '<article class="ued-hero-card' + ((e.src || e).colour ? ' is-light' : '') + '" id="ev-' + ALL.indexOf(e.src) + '"' + (e.href ? ' data-href="' + esc(e.href) + '"' : '') + ' style="' + tint(e) + '">' +
            (e.href ? '<a class="ued-poster" href="' + esc(e.href) + '" tabindex="-1" aria-hidden="true">' : '<div class="ued-poster">') +
              '<img src="' + esc(pic) + '" alt="' + esc(e.title) + ' poster" width="1080" height="1350" fetchpriority="high" />' +
              '<span class="ued-badge"><i aria-hidden="true"></i>' + (live ? 'Live now' : today ? 'Today' : 'Next event') + '</span>' +
            (e.href ? '</a>' : '</div>') +
            '<div class="ued-hero-body">' +
              titleHtml(e, 'h3', 'ued-hero-title') +
              factsHtml(e, now, true) +
              '<div id="ue-until">' + cdHtml(e, now) + '</div>' +
              actionsHtml(e) +
            '</div>' +
          '</article>';
        untilEl = document.getElementById('ue-until');
      } else {
        nextEl.innerHTML = '';
      }

      const rest = events.slice(1);
      const listEl = document.getElementById('ue-list');
      if (rest.length) {
        const groups = [];
        rest.forEach(function (e) {
          const key = fMonthYear.format(new Date(e.s));
          let g = groups[groups.length - 1];
          if (!g || g.key !== key) { g = { key: key, items: [] }; groups.push(g); }
          g.items.push(e);
        });
        listEl.innerHTML = '<div class="ued-tl">' + groups.map(function (g) {
          return '<h3 class="ued-month">' + esc(g.key) + '</h3>' +
            '<ol class="ued-list">' + g.items.map(function (e) {
              const d = new Date(e.s);
              return '<li class="ued-ev' + ((e.src || e).colour ? ' is-light' : '') + '" id="ev-' + ALL.indexOf(e.src) + '"' + (e.href ? ' data-href="' + esc(e.href) + '"' : '') + ' style="' + tint(e) + '">' +
                (e.href ? '<a class="ued-pic" href="' + esc(e.href) + '" tabindex="-1" aria-hidden="true">' : '<div class="ued-pic">') +
                  (e.src && e.src.poster ? '<picture><source media="(max-width: 759px)" srcset="' + esc(e.src.poster) + '" />' : '') +
                  '<img src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy" width="1000" height="500" />' +
                  (e.src && e.src.poster ? '</picture>' : '') +
                (e.href ? '</a>' : '</div>') +
                '<div class="ued-ticket">' +
                  '<p class="ued-stub"><small>' + fWeekday.format(d) + '</small><b>' + fDayNum.format(d) + '</b><small>' + fMonShort.format(d) + '</small></p>' +
                  '<div class="ued-ticket-body">' +
                    titleHtml(e, 'h4', 'ued-ev-title') +
                    '<p class="ued-ev-meta">' + timeText(e) + ' &middot; ' + esc(e.mode === 'Online' ? 'Online' : (e.venue || e.place)) + '</p>' +
                    (e.note ? '<p class="ued-ev-note">' + esc(e.note) + '</p>' : '') +
                    '<span class="ued-away">' + daysAway(e.s, now) + '</span>' +
                    actionsHtml(e) +
                  '</div>' +
                '</div>' +
              '</li>';
            }).join('') + '</ol>';
        }).join('') + '</div>' + openHtml();
      } else {
        listEl.innerHTML = openHtml();
      }

      const empty = document.getElementById('ue-empty');
      empty.hidden = !!spot;
      if (!spot) {
        empty.textContent = city === 'All'
          ? 'No dated events right now. See the confirmed events below; their dates are coming soon.'
          : 'No dated events ' + (city === 'Online' ? 'online' : 'in ' + city) + ' right now.';
      }

      shown = { spot: spot, live: live, day: pkDay(now), text: untilEl ? untilEl.innerHTML : '' };
      renderRail(upcoming);
    }

    // Small posters at the top: every dated upcoming event in one
    // swipeable row; a tap scrolls down to that event's detailed card.
    function renderRail(upcoming) {
      const rail = document.getElementById('ue-rail');
      if (!rail) return;
      const shortTitle = function (t) { return String(t).split(' \u00b7 ')[0]; };
      const items = upcoming.map(function (e) {
        const d = new Date(e.s);
        return { id: 'ev-' + ALL.indexOf(e.src), pic: e.poster || e.image, when: fWeekday.format(d) + ' ' + fDayNum.format(d) + ' ' + fMonShort.format(d), title: e.title, style: tint(e), soon: false };
      }).concat(UPDATES.open.map(function (e, i) {
        return { id: 'open-' + i, pic: e.poster, when: 'Register', title: e.title, style: '--c1:' + e.colours[0] + ';--c2:' + e.colours[1], soon: false };
      })); // dated events with a final poster, then sessions open for registration; coming-soon events stay in their own section below
      rail.innerHTML = items.map(function (it) {
        return '<a class="ue-rail-item' + (it.soon ? ' is-soon' : '') + '" role="listitem" href="#' + it.id + '" style="' + it.style + '">' +
          '<span class="ue-rail-pic"><img src="' + esc(it.pic) + '" alt="" width="240" height="300" decoding="async" /></span>' +
          '<small>' + esc(it.when) + '</small><b>' + esc(shortTitle(it.title)) + '</b>' +
          '<span class="evf-sr">: ' + esc(it.title) + ', see details below</span></a>';
      }).join('');
      rail.hidden = !items.length;
    }
    document.addEventListener('click', function (ev) {
      const a = ev.target.closest && ev.target.closest('.ue-rail-item');
      if (!a) return;
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      ev.preventDefault();
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      target.classList.remove('ue-flash');
      void target.offsetWidth;
      target.classList.add('ue-flash');
      setTimeout(function () { target.classList.remove('ue-flash'); }, 1800);
    });

    // Registration is open, no date: same card, "Registration open" in the strip, and a Register button. Right after the dated events.
    function openHtml() {
      if (!UPDATES.open.length) return '';
      return '<div class="ued-tl"><h3 class="ued-month">Registration open</h3><ul class="ued-list">' + UPDATES.open.map(function (e, i) {
        return '<li class="ued-ev" id="open-' + i + '" data-href="' + esc(e.href) + '" style="--c1:' + e.colours[0] + ';--c2:' + e.colours[1] + '">' +
          '<a class="ued-pic" href="' + esc(e.href) + '" tabindex="-1" aria-hidden="true"><picture><source media="(max-width: 759px)" srcset="' + esc(e.poster) + '" />' +
            '<img src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy" width="1000" height="500" /></picture></a>' +
          '<div class="ued-ticket">' +
            '<p class="ued-stub"><small>Registration open</small></p>' +
            '<div class="ued-ticket-body">' + titleHtml(e, 'h4', 'ued-ev-title') +
              '<p class="ued-ev-meta">' + esc(e.text) + '</p>' +
              registerHtml(e.register, e.cta, e.title) + '<div class="ue-acts"><a class="ue-act ue-act-main" href="' + esc(e.href) + '">Details<span class="evf-sr">: ' + esc(e.title) + '</span></a></div>' +
            '</div>' +
          '</div>' +
        '</li>';
      }).join('') + '</ul></div>';
    }

    function renderSoon() {
      const items = UPDATES.soon.filter(function (e) { return city === 'All' || e.city === city; });
      document.getElementById('ue-soon-list').innerHTML = items.map(function (e) {
        const img = '<img src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy" width="1000" height="500" />';
        return '<li class="ued-ev is-soon" id="soon-' + UPDATES.soon.indexOf(e) + '"' + (e.href ? ' data-href="' + esc(e.href) + '"' : '') + ' style="--c1:#feda75;--c2:#d4a000">' +
          (e.href ? '<a class="ued-pic" href="' + esc(e.href) + '" tabindex="-1" aria-hidden="true">' + img + '</a>' : '<div class="ued-pic">' + img + '</div>') +
          '<div class="ued-ticket">' +
            '<p class="ued-stub"><small>Date coming soon</small></p>' +
            '<div class="ued-ticket-body">' + titleHtml(e, 'h4', 'ued-ev-title') +
              '<p class="ued-ev-meta">' + esc([e.city, e.text].filter(Boolean).join(' · ') || 'Pakistan') + '</p>' +
              (e.href ? '<div class="ue-acts"><a class="ue-act ue-act-main" href="' + esc(e.href) + '">Details<span class="evf-sr">: ' + esc(e.title) + '</span></a></div>' : '') +
            '</div>' +
          '</div>' +
        '</li>';
      }).join('');
      document.getElementById('ue-soon').hidden = !items.length;
    }

    // Rebuild when the featured event starts or ends, or the date changes in
    // Pakistan; otherwise only refresh the "Starts in" line when it changes.
    // Every value comes from the clock, so a sleeping tab catches up on wake.
    let timer = 0;
    function tick() {
      clearTimeout(timer);
      const now = nowMs();
      const s = shown.spot;
      if ((s && (now >= s.x || (!shown.live && now >= s.s))) || pkDay(now) !== shown.day) {
        render();
      } else if (untilEl && s) {
        const t = cdHtml(s, now);
        if (t !== shown.text) { untilEl.innerHTML = t; shown.text = t; }
      }
      timer = setTimeout(tick, 1000 - (now % 1000) + 20);
    }

    // From recent sessions: the same recaps the home page shows
    const recent = HOME_RECAPS.slice(0, 4);
    if (recent.length) {
      document.getElementById('ue-recent-list').innerHTML = recent.map(function (r) {
        return '<li><a class="ue-recent-item" href="/blog/' + esc(r.slug) + '/">' +
          '<img src="' + esc(r.img || '/brand_assets/sessions/' + r.slug + '-1-opt.webp') + '" alt="Soban Attari at ' + esc(r.uni) + '" loading="lazy" width="600" height="450" />' +
          '<span class="ue-recent-uni">' + esc(r.uni) + '</span>' +
          '<span class="ue-recent-title">' + esc(r.title) + '</span></a></li>';
      }).join('');
      document.getElementById('ue-recent').hidden = false;
    }

    const bk = UPDATES.book;
    if (bk) {
      document.getElementById('ue-book-body').innerHTML =
        '<div class="ued-book">' +
          '<a class="ued-book-cover" href="' + esc(bk.details) + '" tabindex="-1" aria-hidden="true"><img src="/brand_assets/thumbs/' + esc(bk.cover.split('/').pop()) + '" alt="" width="140" height="210" decoding="async" /></a>' +
          '<div class="ued-book-text">' +
            '<p class="ued-book-kicker">New book</p>' +
            '<p class="ued-book-title"><a href="' + esc(bk.details) + '">' + esc(bk.title).replace('\uFDFA', '<span class="bkp-saw" lang="ar">\uFDFA</span>') + '</a></p>' +
            (bk.urdu ? '<p class="ued-book-urdu" lang="ur" dir="rtl">' + esc(bk.urdu) + '</p>' : '') +
            '<p class="ued-book-facts">' + esc(['By ' + bk.author].concat(bk.facts || []).join(' \u00b7 ')) + '</p>' +
          '</div>' +
          '<div class="ued-book-row"><p class="ued-book-price"><small>Price</small>' + esc(bk.price) + '</p>' +
            '<a class="ued-book-go" href="' + esc(bk.register) + '" target="_blank" rel="noopener">Register to Purchase<span aria-hidden="true"> \u2192</span><span class="evf-sr"> (opens in a new tab)</span></a></div>' +
        '</div>';
      document.getElementById('ue-book').hidden = false;
    }

    // Share: phones send the portrait poster with the text through the
    // system share sheet; everything else falls back to the WhatsApp link.
    const posterFiles = {};
    function loadPoster(e) {
      if (!e.poster) return Promise.resolve(null);
      if (!posterFiles[e.poster]) {
        posterFiles[e.poster] = fetch(e.poster).then(function (r) {
          if (!r.ok) throw new Error('poster');
          return r.blob();
        }).then(function (b) {
          return new File([b], e.poster.split('/').pop(), { type: b.type || 'image/webp' });
        }).catch(function () { delete posterFiles[e.poster]; return null; });
      }
      return posterFiles[e.poster];
    }
    const canShareFiles = !!(navigator.canShare && window.File);
    const shareEvent = function (el) { return ALL[Number(el.dataset.share)]; };
    if (canShareFiles) {
      const io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { loadPoster(shareEvent(en.target)); io.unobserve(en.target); }
        });
      }, { rootMargin: '200px' }) : null;
      const watch = function () { if (io) document.querySelectorAll('.ue-share').forEach(function (a) { io.observe(a); }); };
      new MutationObserver(watch).observe(nextEl.parentNode, { childList: true, subtree: true });
      watch();
      nextEl.parentNode.addEventListener('click', function (ev) {
        const a = ev.target.closest('.ue-share');
        if (!a) return;
        const e = shareEvent(a);
        if (!e || !e.poster) return;
        ev.preventDefault();
        loadPoster(e).then(function (file) {
          const data = { text: shareText(e) };
          if (file && navigator.canShare({ files: [file] })) data.files = [file];
          return navigator.share(data);
        }).catch(function (err) {
          if (!err || err.name !== 'AbortError') window.SA_LEAVE(a);
        });
      });
    }

    render();
    renderSoon();
    // Whole event card opens its page; buttons/links inside keep their own action,
    // and a click that ends a text selection is ignored.
    document.addEventListener('click', function (ev) {
      const card = ev.target.closest('[data-href]');
      if (!card || ev.defaultPrevented || ev.button !== 0) return;
      if (ev.target.closest('a, button, input, select, textarea, label')) return;
      if (String(window.getSelection ? window.getSelection() : '').length) return;
      if (ev.metaKey || ev.ctrlKey) { window.open(card.dataset.href, '_blank', 'noopener'); return; }
      window.location.href = card.dataset.href;
    });
    tick();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('pageshow', tick);

    // The server's Date header is the current time (Vercel sends it fresh
    // even for cached pages). Only a clearly wrong device clock is corrected.
    if (window.fetch) {
      const sent = Date.now();
      fetch(location.pathname + '?t=' + sent, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        const server = Date.parse(r.headers.get('date') || '');
        if (!server) return;
        const off = server - (sent + Date.now()) / 2;
        if (Math.abs(off) > 60000) { skew = off; render(); tick(); }
      }).catch(function () {});
    }
  });


  // Small pulsing live-dot next to "Updates" in the desktop nav, on every page.
  const updatesDot = `<span class="updates-dot" aria-hidden="true"></span>`;

  const nav = document.getElementById('navbar');
  const mobileMenu = document.getElementById('mobile-menu');

  part(function menus() {
  if (nav && mobileMenu) {
    const back = nav.querySelector('.pd-back');   // project and session pages: the Back button stays beside the logo
    nav.querySelector('.nav-inner').innerHTML = `
      <a href="${home}" class="site-logo" aria-label="Soban Attari Home">
        <span class="logo-mark"><span class="logo-line-1">SOBAN</span><span class="logo-line-2">ATTARI</span></span>
      </a>${back ? back.outerHTML : ''}
      <div class="nav-links" id="nav-links">
        <div class="nav-pill">
          <span class="nav-ind" aria-hidden="true"></span>
          <a href="${home}" data-nav="home">Home</a>
          <a href="${about}" data-nav="about">About</a>
          <a href="${updates}" data-nav="updates">Updates${updatesDot}</a>
          <a href="${projects}" data-nav="projects">Projects</a>
          <a href="${videos}" data-nav="videos">Videos</a>
          <a href="${books}" data-nav="books">Books</a>
          <a href="/contact/" data-nav="contact">Contact</a>
        </div>
        <a href="${home}#book-session" class="nav-cta">Book a Session</a>
      </div>
      <button class="nav-hamburger" id="nav-hamburger" onclick="toggleMenu()" aria-label="Open menu" aria-controls="mobile-menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>`;

    /* ---- Phones/tablets: the menu bar at the bottom (Home, Videos, Updates, Projects, More).
            The open page sits on a white pill; Updates carries a red dot. "More" and the small hamburger on top open the side menu (#mobile-menu).
            The same markup is also in every page's HTML, right before this script, so the bar shows even if this
            file is late or never arrives; here it is refreshed, so a change made here reaches every page ---- */
    const TABS = [   // icon: brand_assets/<icon or tab-nav>.webp
      { nav: 'home', label: 'Home', href: home },
      { nav: 'videos', label: 'Videos', href: videos },
      { nav: 'updates', label: 'Updates', href: updates, icon: 'tab-updates-v3' },   // a megaphone
      { nav: 'projects', label: 'Projects', href: projects },
      { nav: 'more', label: 'More' }
    ];
    const dock = document.querySelector('.sa-tab') || document.createElement('nav');
    dock.className = 'sa-tab';
    dock.setAttribute('aria-label', 'Quick menu');
    const tabsHTML = TABS.map(function (d, i) {
      const inner = '<span class="sa-tab-btn"><img src="/brand_assets/' + (d.icon || 'tab-' + d.nav) + '.webp" alt="" width="23" height="23" decoding="async">' + (d.nav === 'updates' ? '<i class="sa-tab-dot" aria-hidden="true"></i>' : '') + '</span><span>' + d.label + '</span>';
      return d.href
        ? '<a href="' + d.href + '" data-dock="' + i + '" data-nav-dock="' + d.nav + '">' + inner + '</a>'
        : '<button type="button" data-dock="' + i + '" data-nav-dock="more" aria-controls="mobile-menu" aria-expanded="false" aria-label="More pages">' + inner + '</button>';
    }).join('');
    // the page already holds the same bar: leave it alone, so its icons never blink
    if (dock.innerHTML.replace(/ (class="(is-on)?"|aria-current="page")/g, '') !== tabsHTML) dock.innerHTML = tabsHTML;
    if (!dock.parentNode) document.body.appendChild(dock);

    /* Videos page: the same complete menu as everywhere else, also while a video or reel is open. */

    /* ---- Side menu (phones/tablets): slides in from the right when "More" is tapped. Every page, then the most
            wanted places, contact, socials; "Book a Session" stays at the bottom ---- */
    const MOBILE_SOCIALS = [
      { label: 'YouTube', href: 'https://www.youtube.com/@SobanAttari26', path: 'M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z' },
      { label: 'Instagram', href: 'https://www.instagram.com/sobanattari26', path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z' },
      { label: 'Facebook', href: 'https://www.facebook.com/sobanattari', path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
      { label: 'X', href: 'https://twitter.com/SobanAttari26', path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sobanattari', path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' }
    ];
    const SIDE_MENU = [   // icon: brand_assets/<icon>.webp
      { links: [
        { href: home, nav: 'home', label: 'Home', icon: 'tab-home' },
        { href: videos, nav: 'videos', label: 'Videos', icon: 'tab-videos' },
        { href: updates, nav: 'updates', label: 'Updates', icon: 'tab-updates-v3', live: true },
        { href: projects, nav: 'projects', label: 'Projects', icon: 'tab-projects' },
        { href: about, nav: 'about', label: 'About Soban Attari', icon: 'menu-about' },
        { href: books, nav: 'books', label: 'Books', icon: 'menu-books' }
      ] },
      { title: 'Sessions & learning', links: [
        { href: '/blog/', nav: 'sessions', label: 'University Sessions', icon: 'menu-sessions' },
        { href: '/courses/', nav: 'courses', label: 'Online Courses', icon: 'menu-courses' },
        { href: '/programs/youth-talks/', label: 'Youth Talks', icon: 'menu-youth' },
        { href: '/programs/female-session/', label: 'Khawateen Session', icon: 'menu-khawateen' }
      ] },
      { title: 'Stay in touch', links: [
        { href: '/contact/', nav: 'contact', label: 'Contact', icon: 'menu-contact' },
        { href: 'https://whatsapp.com/channel/0029VaCXU29CxoB2JMf6Py1u', label: 'WhatsApp Channel', out: true, path: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z' }
      ] }
    ];
    const tabCal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/></svg>';
    const OUT = ' target="_blank" rel="noopener"';
    const CHEVRON = '<svg class="sd-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>';
    mobileMenu.classList.add('sd-menu');
    mobileMenu.setAttribute('aria-label', 'Menu');
    mobileMenu.innerHTML = `
      <div class="sd-head">
        <a class="sd-brand" href="${home}" onclick="closeMenu()" aria-label="Soban Attari, home page">SOBAN <span>ATTARI</span></a>
        <button class="sd-close" type="button" onclick="closeMenu()" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
      <nav class="sd-body" aria-label="All pages">
        ${SIDE_MENU.map(function (g) {
          return (g.title ? `<p class="sd-title">${g.title}</p>` : '') + '<div class="sd-links">' + g.links.map(function (l) {
            const icon = l.icon ? `<img src="/brand_assets/${l.icon}.webp" alt="" width="24" height="24" decoding="async">` : `<svg class="sd-wa" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${l.path}"/></svg>`;
            return `<a href="${l.href}"${l.nav ? ` data-nav="${l.nav}"` : ''}${l.out ? OUT : ''} onclick="closeMenu()">${icon}<span>${l.label}</span>${l.live ? '<i class="sd-dot" aria-hidden="true"></i>' : ''}${CHEVRON}</a>`;
          }).join('') + '</div>';
        }).join('')}
        <div class="sd-social">
          ${MOBILE_SOCIALS.map(function (s) { return `<a href="${s.href}"${OUT} onclick="closeMenu()" aria-label="${s.label}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${s.path}"/></svg></a>`; }).join('')}
        </div>
      </nav>
      <div class="sd-foot"><a class="sd-book" href="${home}#book-session" data-nav="book" onclick="closeMenu()">${tabCal}Book a Session</a></div>`;

    /* ---- Pages that open on a light breadcrumb bar (no dark hero) start
            with the solid white navbar so the links are readable. ---- */
    if (document.querySelector('.breadcrumb-bar') || document.body.classList.contains('pd-page')) nav.classList.add('scrolled');

    /* ---- active / current link ---- */
    // Read the first path segment. Works for clean URLs ("/programs/x/" ->
    // "programs") and still degrades safely for a raw "/programs/x.html"
    // fallback during local file testing.
    const segments = window.location.pathname.split('/').filter(Boolean);
    const first = (segments[0] || '').toLowerCase().replace(/\.html$/, '');
    const PAGE_NAV = {
      '': 'home',
      'soban-attari-biography': 'about',
      'updates': 'updates',
      'activities': 'projects',
      'programs': 'projects',
      'events': 'updates',
      'videos': 'videos',
      'books': 'books',
      'seerat-mustafa-modern-science': 'books',
      'contact': 'contact',
      'blog': 'sessions',
      'courses': 'courses',
      // local .html fallback (pre-rewrite / file:// testing)
      'index': 'home',
      'biography': 'about',
      'projects': 'projects'
    };
    const navKey = PAGE_NAV[first] || '';
    if (navKey) {
      document.querySelectorAll('[data-nav="' + navKey + '"]').forEach(function (el) {
        el.classList.add('active');
        el.setAttribute('aria-current', 'page');
      });
    }

    /* ---- Dock: highlight the current section (everything else lives under "More"),
            then open the page ---- */
    (function setupDock() {
      const items = dock.querySelectorAll('[data-dock]');
      const key = ['home', 'updates', 'videos', 'projects'].indexOf(navKey) !== -1 ? navKey : (navKey ? 'more' : '');
      function moveTo(i) {
        if (i < 0) return;
        items.forEach(function (el, j) { el.classList.toggle('is-on', j === i); });
      }
      let cur = -1;
      items.forEach(function (el, i) { if (el.dataset.navDock === key) cur = i; });
      if (cur >= 0) items[cur].setAttribute('aria-current', 'page');
      moveTo(cur);
      dock.addEventListener('click', function (e) {
        const it = e.target.closest('[data-dock]'); if (!it) return;
        const i = Number(it.dataset.dock);
        if (it.tagName === 'BUTTON') { window.toggleMenu && window.toggleMenu(); return; }
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
        const inVideo = document.body.classList.contains('vl-watching') || document.body.classList.contains('vl-reels-open'); // there, Videos leads back to the list
        if (i === cur && !inVideo && it.getAttribute('href').indexOf('#') === -1 && location.pathname === new URL(it.href).pathname) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        e.preventDefault();
        moveTo(i);
        try { if (navigator.vibrate) navigator.vibrate(8); } catch (err) { /* ignore */ }
        location.href = it.href;   // open right away, no waiting
      });
      // instant, soft feedback the moment a finger lands (before the click fires)
      dock.addEventListener('pointerdown', function (e) {
        const it = e.target.closest('[data-dock]'); if (!it) return;
        it.classList.add('is-press');
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
        dock.addEventListener(t, function () { items.forEach(function (el) { el.classList.remove('is-press'); }); });
      });
      // out of the way only while the phone's keyboard is really open: closing the keyboard brings the bar
      // back, also when the field stays selected
      const vv = window.visualViewport;
      let fullH = 0, fullW = 0, typeT = 0;
      const typing = function (el) { return !!(el && el.matches && el.matches('textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="button"]):not([type="submit"]):not([type="range"])')); };
      const away = function (on) { document.body.classList.toggle('dock-away', on); };
      const keyboardOpen = function () {
        const h = vv.height * (vv.scale || 1), w = Math.round(vv.width * (vv.scale || 1));
        if (Math.abs(w - fullW) > 40) { fullW = w; fullH = 0; }   // the phone was turned
        fullH = Math.max(fullH, h);
        return h < fullH - 120;
      };
      document.addEventListener('focusin', function (e) {
        if (!typing(e.target)) return;
        away(true);
        clearTimeout(typeT);
        if (vv) typeT = setTimeout(function () { away(typing(document.activeElement) && keyboardOpen()); }, 1000);
      });
      // It comes back a moment later: otherwise it slides over the Send button while the button is being pressed.
      document.addEventListener('focusout', function () { clearTimeout(typeT); typeT = setTimeout(function () { away(false); }, 350); });
      if (vv) {
        let up = keyboardOpen();
        vv.addEventListener('resize', function () { const o = keyboardOpen(); if (o !== up) { up = o; away(o && typing(document.activeElement)); } });
      }
      window.addEventListener('pageshow', function () { moveTo(cur); });
    })();

    /* ---- Desktop: gold pill slides under the hovered / current link ---- */
    (function setupPill() {
      const pill = nav.querySelector('.nav-pill'), ind = pill && pill.querySelector('.nav-ind');
      if (!pill || !ind) return;
      const links = pill.querySelectorAll('a');
      function place(a) {
        if (!a) { if (pill.classList.contains('has-ind')) pill.classList.remove('has-ind'); return; }
        if (!pill.classList.contains('has-ind')) pill.classList.add('has-ind');
        ind.style.width = a.offsetWidth + 'px';
        ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      }
      const current = function () { return pill.querySelector('a.active'); };
      links.forEach(function (a) {
        a.addEventListener('mouseenter', function () { pill.classList.add('is-hover'); place(a); links.forEach(function (x) { x.classList.toggle('is-hot', x === a); }); });
        a.addEventListener('focus', function () { place(a); });
      });
      pill.addEventListener('mouseleave', function () { pill.classList.remove('is-hover'); links.forEach(function (x) { x.classList.remove('is-hot'); }); place(current()); });
      // the home page's Contact scroll-spy moves .active between links: follow it
      const spy = new MutationObserver(function (recs) {
        if (pill.classList.contains('is-hover')) return;
        if (recs.some(function (r) { return r.oldValue !== null && (r.oldValue.indexOf('active') !== -1) !== r.target.classList.contains('active'); })) place(current());
      });
      links.forEach(function (a) { spy.observe(a, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }); });
      const settle = function () { pill.classList.add('no-anim'); place(current()); requestAnimationFrame(function () { pill.classList.remove('no-anim'); }); };
      settle();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
      window.addEventListener('resize', settle);
    })();

    /* ---- Home page only: "Contact" nav link takes over the active/underline
           state while the #contact section is in view, and hands it back to
           "Home" once the visitor scrolls elsewhere on the page. ---- */
    const contactSection = navKey === 'home' ? document.getElementById('contact') : null;
    if (contactSection) {
      const homeLinks = document.querySelectorAll('[data-nav="home"]');
      const contactLinks = document.querySelectorAll('[data-nav="contact"]');
      const setActiveGroup = function (links, isActive) {
        links.forEach(function (el) {
          el.classList.toggle('active', isActive);
          if (isActive) el.setAttribute('aria-current', 'page');
          else el.removeAttribute('aria-current');
        });
      };
      const contactSpy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          setActiveGroup(contactLinks, entry.isIntersecting);
          setActiveGroup(homeLinks, !entry.isIntersecting);
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
      contactSpy.observe(contactSection);
    }

    /* ---- Mobile drawer: single source of truth for open/close, with a focus
            trap, focus restore, inert page behind it, and auto-close when the
            viewport grows back to desktop. Overrides any per-page copies. ---- */
    (function setupMobileMenu() {
      const backdrop = document.getElementById('mobile-menu-backdrop');
      const hamburger = document.getElementById('nav-hamburger');
      const DESKTOP_BP = 880; // must match the CSS breakpoint
      let lastFocused = null;

      function setPageInert(on) {
        Array.prototype.forEach.call(document.body.children, function (el) {
          if (el === mobileMenu || el === backdrop || el.classList.contains('sa-tab')) return;
          if (on) el.setAttribute('inert', '');
          else el.removeAttribute('inert');
        });
      }

      function trapTab(e) {
        if (e.key === 'Escape') { closeMenu(); return; }
        if (e.key !== 'Tab') return;
        const items = mobileMenu.querySelectorAll('a[href], button:not([disabled])');
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }

      function openMenu() {
        if (mobileMenu.classList.contains('open')) return;
        lastFocused = document.activeElement;
        // Videos page with a video open: the menu starts right below the player, so nothing lies over it
        const player = document.body.classList.contains('vl-watching') && window.innerHeight > window.innerWidth && document.querySelector('.vl-app.is-watching .vp-wrap');
        const below = player ? Math.round(Math.max(0, Math.min(player.getBoundingClientRect().bottom, window.innerHeight - 320))) : 0;
        if (below) document.body.style.setProperty('--nm-top', below + 'px'); else document.body.style.removeProperty('--nm-top');
        mobileMenu.classList.add('open');
        if (backdrop) backdrop.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        if (hamburger) { hamburger.setAttribute('aria-expanded', 'true'); hamburger.setAttribute('aria-label', 'Close menu'); }
        document.body.classList.add('menu-open');
        const moreBtn = document.querySelector('.sa-tab [data-nav-dock="more"]');
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'true');
        setPageInert(true);
        document.addEventListener('keydown', trapTab, true);
        const close = mobileMenu.querySelector('.nav-mobile-close, a[href]');
        if (close) close.focus({ preventScroll: true });
      }

      function closeMenu() {
        if (!mobileMenu.classList.contains('open')) return;
        mobileMenu.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); hamburger.setAttribute('aria-label', 'Open menu'); }
        document.body.classList.remove('menu-open');
        const moreBtn = document.querySelector('.sa-tab [data-nav-dock="more"]');
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
        setPageInert(false);
        document.removeEventListener('keydown', trapTab, true);
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus({ preventScroll: true });
        else if (hamburger) hamburger.focus({ preventScroll: true });
      }

      function toggleMenu() {
        (mobileMenu.classList.contains('open') ? closeMenu : openMenu)();
      }

      window.toggleMenu = toggleMenu;
      window.closeMenu = closeMenu;

      // a tap or swipe anywhere outside the menu closes it
      function outsideClose(e) {
        if (!mobileMenu.classList.contains('open')) return;
        const t = e.target;
        if (mobileMenu.contains(t) || (t.closest && t.closest('[data-nav-dock="more"], .nav-hamburger, .vl-menu, .sa-tab a'))) return;
        if (e.type === 'click') { e.preventDefault(); e.stopPropagation(); } // the closing tap must not also open what sits underneath
        closeMenu();
      }
      document.addEventListener('click', outsideClose, true);
      document.addEventListener('touchmove', outsideClose, { capture: true, passive: true });
      document.addEventListener('wheel', outsideClose, { capture: true, passive: true });

      // a swipe to the right puts it away, like in an app
      let sx = null, sy = 0;
      mobileMenu.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
      mobileMenu.addEventListener('touchend', function (e) {
        const t = e.changedTouches[0];
        if (sx !== null && t.clientX - sx > 60 && Math.abs(t.clientY - sy) < 50) closeMenu();
        sx = null;
      }, { passive: true });

      let resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          if (window.innerWidth > DESKTOP_BP && mobileMenu.classList.contains('open')) closeMenu();
        }, 120);
      });
    })();
  }
  });

  /* ---- Booking: every "Book a Session" CTA (navbar, hero, side menu, and any future one) opens the popup of the booking
         form straight away: Soban Attari's picture, what can be booked, and the button to the Google Form in a new tab.
         Its words, and the "One-to-One: Coming soon" line, are in LINK_POPUPS. The site collects no data itself. ---- */
  part(function setupBooking() {
    const FORM = 'https://forms.gle/5jdV6iNP5XoudCB8A';
    /* delegated so every "Book a Session" CTA opens the popup: current or added later, on any page. */
    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('a[href*="book-session"], .card-cta, [data-book-trigger]');
      if (!trigger) return;
      e.preventDefault();
      window.SA_LEAVE(FORM, trigger);
    });

    // A shared link to /#book-session opens the popup straight away
    if (location.hash === '#book-session') setTimeout(function () { window.SA_LEAVE(FORM); }, 0);
  });

  /* ---- Combined platform cards (homepage) — a single tile shows a
     platform's total audience; clicking it opens a popup listing each
     of that platform's individual accounts. Shared by YouTube & Instagram. ---- */
  function setupChannelsPopup(cfg) {
    const trigger = document.getElementById(cfg.triggerId);
    if (!trigger) return;

    let modal, lastFocused;

    function build() {
      modal = document.createElement('div');
      modal.id = cfg.modalId;
      modal.className = 'terms-modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', cfg.modalId + '-title');
      modal.setAttribute('aria-hidden', 'true');
      modal.style.display = 'none';
      modal.classList.add('ch-pop', 'ch-' + cfg.theme);
      modal.innerHTML = `
        <div class="terms-modal-box channels-modal-box">
          <button type="button" class="bk-close" aria-label="Close">&times;</button>
          <div class="ch-head">
            <span class="ch-blob ch-blob-1" aria-hidden="true"></span><span class="ch-blob ch-blob-2" aria-hidden="true"></span>
            <span class="ch-logo" aria-hidden="true">${cfg.icon}</span>
            <h2 id="${cfg.modalId}-title">${cfg.title}</h2>
            <p class="ch-intro">${cfg.intro}</p>
          </div>
          <div class="channels-list">
            ${cfg.channels.map(function (c, i) { return `
            <a class="channels-row" href="${c.href}" target="_blank" rel="noopener" data-i="${i}">
              <span class="ch-av" aria-hidden="true">${c.emoji || ''}</span>
              <span class="channels-info"><b>${c.name}</b><small><strong>${c.count}</strong> ${cfg.unit || 'followers'}${c.tag ? '<span class="ch-tag">' + c.tag + '</span>' : ''}</small></span>
              <span class="ch-go">${cfg.cta || 'Open'}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span>
            </a>`; }).join('')}
          </div>
        </div>`;
      document.body.appendChild(modal);

      modal.querySelector('.bk-close').addEventListener('click', closeModal);
      modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.style.display === 'flex') closeModal();
      });
    }

    function openModal() {
      if (!modal) build();
      lastFocused = document.activeElement;
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      modal.setAttribute('aria-hidden', 'false');
      modal.querySelector('.bk-close').focus();
    }
    function closeModal() {
      modal.style.display = 'none';
      document.body.style.overflow = '';
      modal.setAttribute('aria-hidden', 'true');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    trigger.addEventListener('click', openModal);
  }

  part(function youtubeCard() {
  const YT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28"><path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
  setupChannelsPopup({
    triggerId: 'yt-combined-card',
    unit: 'subscribers',
    modalId: 'yt-modal',
    badge: 'YouTube',
    theme: 'yt',
    cta: 'Watch',
    title: 'Pick a YouTube channel',
    intro: 'Three channels, one message. Tap one to watch.',
    icon: YT_ICON,
    channels: (window.YT_POPUP_CHANNELS = [   // counts refreshed from /api/youtube (see "Live YouTube numbers")
      { name: 'Soban Attari', count: '1.03M', tag: 'Full talks', emoji: '🎙️', href: 'https://www.youtube.com/@SobanAttari26' },
      { name: 'Soban Attari Shorts', count: '158K', tag: '1-min clips', emoji: '⚡', href: 'https://www.youtube.com/@sobanattarishorts26' },
      { name: 'Soban Attari Speeches', count: '76.9K', tag: 'Short speeches', emoji: '🎤', href: 'https://www.youtube.com/@SobanAttariSpeeches26' }
    ])
  });
  });

  part(function instagramCard() {
  const IG_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28"><defs><radialGradient id="ig-grad-modal" cx="30%" cy="107%" r="150%"><stop offset="0%" stop-color="#fdf497"/><stop offset="5%" stop-color="#fdf497"/><stop offset="45%" stop-color="#fd5949"/><stop offset="60%" stop-color="#d6249f"/><stop offset="90%" stop-color="#285AEB"/></radialGradient></defs><path fill="url(#ig-grad-modal)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>';
  setupChannelsPopup({
    triggerId: 'ig-combined-card',
    modalId: 'ig-modal',
    badge: 'Instagram',
    theme: 'ig',
    cta: 'Follow',
    title: 'Pick an Instagram account',
    intro: 'Daily reminders and reflections. Tap one to follow.',
    icon: IG_ICON,
    channels: [
      { name: 'Soban Attari', count: '545K', tag: 'Daily posts', emoji: '📸', href: 'https://www.instagram.com/sobanattari26/' },
      { name: 'Youth Talk', count: '24.3K', tag: 'For the youth', emoji: '🌱', href: 'https://www.instagram.com/youthtalk.official/' }
    ]
  });
  });

  // ---- YouTube click-to-load facades (videos page) ----
  // Swaps a thumbnail + play button for a real iframe only on click, so a
  // page with many embeds doesn't fire them all at once on load. Starting a
  // new video stops whichever one was already playing, so only one plays
  // at a time.
  part(function videoCovers() {
  const ytFacades = document.querySelectorAll('.yt-facade');
  if (ytFacades.length) {
    const YT_PLAY_ICON = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';

    function buildYtFacade(id, title) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'yt-facade';
      btn.dataset.ytId = id;
      btn.dataset.ytTitle = title;
      btn.setAttribute('aria-label', 'Play video: ' + title);
      btn.innerHTML = `<img class="yt-facade-thumb" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" /><span class="yt-facade-play" aria-hidden="true">${YT_PLAY_ICON}</span>`;
      btn.addEventListener('click', function () { playYtFacade(btn); });
      return btn;
    }

    function stopYtVideo(iframe) {
      // A video that was still loading also has its spinner thumbnail on top
      const loading = iframe.parentElement && iframe.parentElement.querySelector('.yt-facade.is-loading');
      if (loading) loading.remove();
      iframe.replaceWith(buildYtFacade(iframe.dataset.ytId, iframe.dataset.ytTitle));
    }

    // Re-warm YouTube's connections right as the user reaches for a facade
    // (hover on desktop, touch on mobile) — the static <link rel="preconnect">
    // tags in <head> cover the first few seconds after page load, but a
    // browser drops an idle preconnection after ~10s, so a visitor who
    // waits before clicking would otherwise pay the full DNS/TLS cost again.
    let ytWarmed = false;
    function warmYtConnections() {
      if (ytWarmed) return;
      ytWarmed = true;
      ['https://www.youtube.com', 'https://www.google.com', 'https://googlevideo.com'].forEach(function (origin) {
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = origin;
        document.head.appendChild(link);
      });
    }

    // The thumbnail stays on top with a spinner while the player loads
    // underneath (on a slow network that's otherwise a blank black box), and
    // fades away once YouTube reports the video is playing. If autoplay is
    // blocked it never reports "playing", so the player is revealed shortly
    // after it has loaded and the visitor can press its own play button.
    const YT_ORIGIN = 'https://www.youtube.com';
    const YT_REVEAL_FALLBACK_MS = 2500;

    function playYtFacade(facade) {
      if (facade.classList.contains('is-loading')) return;
      warmYtConnections();
      document.querySelectorAll('.yt-facade-iframe').forEach(stopYtVideo);
      const id = facade.dataset.ytId;
      const title = facade.dataset.ytTitle;
      const iframe = document.createElement('iframe');
      iframe.className = 'yt-facade-iframe';
      iframe.dataset.ytId = id;
      iframe.dataset.ytTitle = title;
      iframe.src = `${YT_ORIGIN}/embed/${id}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
      iframe.title = title;
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';

      facade.classList.add('is-loading');
      facade.setAttribute('aria-busy', 'true');
      facade.setAttribute('aria-label', 'Loading video: ' + title);
      facade.insertAdjacentHTML('beforeend', '<span class="yt-facade-spinner" aria-hidden="true"></span>');
      facade.before(iframe);

      let revealed = false;
      let fallbackTimer = null;
      function reveal() {
        if (revealed) return;
        revealed = true;
        clearTimeout(fallbackTimer);
        window.removeEventListener('message', onMessage);
        if (!facade.isConnected) return;
        facade.classList.add('is-revealing');
        facade.addEventListener('transitionend', function () { facade.remove(); }, { once: true });
        setTimeout(function () { facade.remove(); }, 600); // in case transitions are off
      }
      function onMessage(e) {
        if (e.origin !== YT_ORIGIN || e.source !== iframe.contentWindow) return;
        let data;
        try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
        const state = data && (data.event === 'onStateChange' ? data.info : data.info && data.info.playerState);
        if (state === 1) reveal(); // 1 = playing
      }
      window.addEventListener('message', onMessage);
      iframe.addEventListener('load', function () {
        // Ask the player to post its state changes back to this page
        iframe.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: id }), YT_ORIGIN);
        fallbackTimer = setTimeout(reveal, YT_REVEAL_FALLBACK_MS);
      }, { once: true });
    }

    ytFacades.forEach(function (facade) {
      facade.addEventListener('pointerenter', warmYtConnections, { once: true });
      facade.addEventListener('touchstart', warmYtConnections, { once: true, passive: true });
      facade.addEventListener('click', function () { playYtFacade(facade); });
    });
  }
  });

  // ---- Books (Home, /books/ and the book's own page): the cover opens when the mouse or a finger comes on it, and
  //      closes again. They are Urdu books, so the back of the book is on the right and the cover opens from the left. ----
  const BOOK_PAGE = { ready: 'پیش لفظ', soon: 'جلد آ رہی ہے' };   // the words on the first page
  part(function booksOpen() {
  document.querySelectorAll('.bkp-book').forEach(function bookOpen(book) {
    const img = book.querySelector('img');
    const page = document.createElement('span'), cover = document.createElement('span');
    page.className = 'bk-page'; page.setAttribute('aria-hidden', 'true'); page.lang = 'ur'; page.dir = 'rtl';
    page.innerHTML = '<b>' + (/seerat/.test(img.src) ? BOOK_PAGE.ready : BOOK_PAGE.soon) + '</b>' + '<i></i>'.repeat(7);
    cover.className = 'bk-cover';
    img.before(page, cover);
    cover.append(img);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    function open(ms) { clearTimeout(timer); book.classList.add('is-open'); if (ms) timer = setTimeout(close, ms); }
    function close() { clearTimeout(timer); book.classList.remove('is-open'); }
    book.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(); });
    book.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') close(); });
    book.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') open(2600); });
    book.addEventListener('pointercancel', close);   // the finger was only scrolling the page
    // Home: it opens once by itself as it comes into view
    if (!book.closest('.shf')) return;
    const io = new IntersectionObserver(function (en) {
      if (!en[en.length - 1].isIntersecting) return;
      io.disconnect();
      setTimeout(open, 500, 1700);
    }, { threshold: 0.9 });
    io.observe(book);
  });
  });

  // ---- Home Books: coming-soon cards slide by themselves and can be swiped ----
  // Starts once the row is on screen and keeps going; it stops only while it
  // is held down, and carries on as soon as it is let go. The cards are copied once so the
  // row loops without a gap.
  // Used by Session recaps, Books, Courses and Reviews on the home page.
  part(function rails() {
  document.querySelectorAll('.hbk-rail, .auto-rail').forEach(function autoRail(rail) {
    const track = rail.querySelector('.hbk-track, .auto-track');
    if (!track) return;
    const originals = Array.prototype.slice.call(track.children);
    // Courses and Areas of Expertise: when every card already fits on screen
    // (computers), the row stays still; it only slides on small screens.
    if (rail.classList.contains('crs-rail') && track.scrollWidth <= rail.clientWidth + 4) {
      rail.classList.add('is-static');
      return;
    }
    // Enough copies that the row is always full, even with only two cards
    const setWidth = track.scrollWidth || 1;
    const sets = Math.max(1, Math.ceil((rail.clientWidth || window.innerWidth) / setWidth));
    for (let n = 0; n < sets; n++) {
      originals.forEach(function (c) {
        const copy = c.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
        copy.querySelectorAll('a, button, [tabindex]').forEach(function (el) { el.setAttribute('tabindex', '-1'); });
        track.appendChild(copy);
      });
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const SPEED = rail.classList.contains('tst-rail') ? 1.1 : 0.95;   // pixels per frame (faster)
    let visible = false, holdUntil = 0, last = 0, pos = 0;
    const firstCopy = track.children[originals.length];
    function loopWidth() { return (firstCopy.offsetLeft - originals[0].offsetLeft) || 1; }
    function hold(ms) { holdUntil = performance.now() + ms; }
    function step(t) {
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (visible && t > holdUntil) {
        if (Math.abs(rail.scrollLeft - pos) > 2) pos = rail.scrollLeft;  // the visitor scrolled
        pos += SPEED * dt / 16;
        const w = loopWidth();
        if (pos >= w) pos -= w;
        rail.scrollLeft = pos;
      } else {
        pos = rail.scrollLeft;
        const w = loopWidth();
        if (pos >= w) { pos -= w; rail.scrollLeft = pos; }
      }
      requestAnimationFrame(step);
    }
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; }, { threshold: 0.2 }).observe(rail);
    // It keeps sliding all the time. It stops only while someone holds it
    // (a thumb or a pressed mouse button on the row) and carries on as soon as
    // it is let go.
    let held = false;
    const grab = function () { held = true; hold(1e9); };
    const release = function () { if (held) { held = false; hold(350); } };
    // Fingers use touch events (a pointercancel fires as soon as the page
    // starts scrolling, while the thumb is still down); mouse and pen use pointer events.
    rail.addEventListener('touchstart', grab, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (t) { rail.addEventListener(t, release, { passive: true }); });
    rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') grab(); });
    window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'touch') release(); });
    rail.addEventListener('wheel', function () { hold(600); }, { passive: true });
    // Keyboard focus pauses it; a tap that focuses the row does not
    rail.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) hold(1e9); });
    rail.addEventListener('focusout', function () { if (!held && holdUntil - performance.now() > 1e8) hold(800); });
    requestAnimationFrame(step);
  });
  });

  // (The floating "Email us" button was removed in Dec 2026, at the user's request: Contact lives in the More menu.)

  // ---- Event pages: sticky mobile action bar ----
  // On phones the poster + details push the Register / Directions button
  // below the fold. This pins a compact copy of the page's primary action
  // (with event name + date/time) to the bottom of the screen, and hides it
  // whenever the real buttons or the footer are on screen. Built from the
  // page's own markup, so each event page needs no extra HTML.
  part(function setupEventStickyCta() {
    const actions = document.querySelector('.event-hero-actions');
    const primary = actions && actions.querySelector('.btn');
    const title = document.querySelector('.event-header h1');
    if (!primary || !title || !('IntersectionObserver' in window)) return;

    const facts = Array.from(document.querySelectorAll('.event-meta-bar .event-meta-pill'))
      .slice(0, 2)
      .map(function (pill) {
        // "Monday, 28 September 2026" → "28 Sep" so the time still fits
        return pill.textContent.trim()
          .replace(/^[A-Za-z]+,\s*/, '')
          .replace(/\s*\d{4}$/, '')
          .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/,
            function (m) { return m.slice(0, 3); });
      })
      .join(' · ');
    const over = !!document.querySelector('.event-header.is-ended');

    const bar = document.createElement('div');
    bar.className = 'event-sticky-cta';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Event quick action');
    bar.innerHTML = '<div class="event-sticky-info"><strong></strong><span></span></div>';
    bar.querySelector('strong').textContent = title.textContent.trim();
    bar.querySelector('span').textContent = over ? 'This event has ended' : facts;

    const cta = primary.cloneNode(true);
    cta.classList.add('event-sticky-btn');
    bar.appendChild(cta);
    document.body.appendChild(bar);

    const hiddenBy = new Set();
    function sync() {
      const show = hiddenBy.size === 0;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      cta.tabIndex = show ? 0 : -1;
    }

    const watch = [actions, document.getElementById('footer')].filter(Boolean);
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) hiddenBy.add(e.target); else hiddenBy.delete(e.target);
      });
      sync();
    });
    watch.forEach(function (el) { io.observe(el); });
  });

  // ---- Hero video: starts quietly over its first-frame poster ----
  // The poster is the video's first frame, so playback begins without a
  // visible jump and no loader is shown. Every visitor gets full quality in
  // the smallest format their browser plays: AV1 (~1.9 MB, Chrome/Android/
  // Firefox), HEVC (~2.1 MB, Safari/iPhone), else the H.264 file (~4.3 MB).
  // All are faststart, so playback begins while the rest downloads.
  // Only skipped for people who turned on "reduce motion" in their OS.
  part(function heroVideo() {
    const videos = document.querySelectorAll('video[data-src]');
    if (!videos.length) return;
    // Phones get their own vertical cut of the hero video (framed shot by shot on the speaker and the crowd)
    // and its matching poster; computers keep the original.
    const phone = window.matchMedia('(max-width: 768px)');
    const usesPhoneCut = function (v) { return !!v.dataset.srcMobile && phone.matches; };
    videos.forEach(function (v) {
      // (Home's video names its picture in data-poster-desktop, so phones do not fetch the computers' one)
      if (!v.dataset.posterDesktop) v.dataset.posterDesktop = v.getAttribute('poster') || '';
      if (!usesPhoneCut(v)) { if (!v.poster && v.dataset.posterDesktop) v.poster = v.dataset.posterDesktop; return; }
      v.classList.add('is-phone-cut');
      if (v.dataset.posterMobile) v.poster = v.dataset.posterMobile;
    });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const probe = document.createElement('video');
    const plays = function (type) { return !!probe.canPlayType && probe.canPlayType(type) === 'probably'; };
    function pickSource(v) {
      const m = usesPhoneCut(v), d = v.dataset;
      const av1 = m ? d.srcMobileAv1 : d.srcAv1, hevc = m ? d.srcMobileHevc : d.srcHevc;
      if (av1 && plays('video/mp4; codecs="av01.0.05M.08"')) return av1;
      if (hevc && plays('video/mp4; codecs="hvc1.1.6.L93.B0"')) return hevc;
      return m ? d.srcMobile : d.src;
    }

    // During Home's loading screen the video downloads behind it. It starts playing, from the beginning, once the screen has gone
    // ('sa:opened'), so nothing heavy runs while the page opens; until then its first frame stands as the picture.
    const film = document.documentElement.classList.contains('film');

    videos.forEach(function (video) {
      const host = video.parentElement;
      video.addEventListener('playing', function () { host.classList.add('video-ready'); });
      if (video.readyState >= 3) host.classList.add('video-ready');
      let held = film && host.id === 'hero';

      let retryArmed = false;
      function play() {
        const p = video.play();
        if (p && p.catch) {
          p.catch(function () {
            // autoplay refused (e.g. iOS Low Power Mode): keep the poster
            // and start on the visitor's first interaction
            if (retryArmed) return;
            retryArmed = true;
            const types = ['pointerdown', 'touchstart', 'keydown'];
            function retry() {
              types.forEach(function (t) { window.removeEventListener(t, retry); });
              retryArmed = false;
              play();
            }
            types.forEach(function (t) { window.addEventListener(t, retry, { passive: true }); });
          });
        }
      }

      function start() {
        // Home's video is already on its way (the small script under it in index.html): leave that download alone
        let source = video.querySelector('source');
        const early = !!source;
        if (!early) {
          source = document.createElement('source');
          source.src = pickSource(video);
          source.type = 'video/mp4';
          video.appendChild(source);
          video.preload = 'auto';
          video.load();
        }
        if (!held) play();
        // turning a tablet or resizing across the phone size swaps to the other cut
        if (video.dataset.srcMobile && phone.addEventListener) phone.addEventListener('change', function () {
          const src = pickSource(video);
          if (source.src.indexOf(src) !== -1) return;
          video.classList.toggle('is-phone-cut', phone.matches);
          if (video.dataset.posterMobile) video.poster = phone.matches ? video.dataset.posterMobile : video.dataset.posterDesktop;
          source.src = src;
          video.load();
          if (!held) play();
        });
      }
      function reveal() {
        if (!held) return;
        held = false;
        if (waits) return;   // it starts by itself when its turn comes
        startOnce();
        // from the beginning; when it is there already, no jump, so nothing holds the first moment up
        if (video.currentTime > 0.5) try { video.currentTime = 0; } catch (e) {}
        play();
      }
      // On a slow line the picture stays and the video comes after everything else; on a very slow one, or when the visitor
      // saves data, it does not come at all (2 MB would hold the whole page up)
      const line = navigator.connection || {};
      const never = !!line.saveData || /2g/.test(line.effectiveType), waits = never || line.effectiveType === '3g';
      if (held) {
        if (window.SA_OPEN_DONE) reveal(); else document.addEventListener('sa:opened', reveal, { once: true });
        setTimeout(reveal, 31000);
      }
      // Let the headline fonts land first (they're small) so the video never
      // delays them on a slow line; capped so the video is never held back long.
      let started = false;
      function startOnce() { if (!started) { started = true; start(); } }
      if (waits) {
        const later = function () { if (!never) setTimeout(startOnce, 1500); };
        if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
      } else {
        if (held) startOnce();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(startOnce);
        setTimeout(startOnce, 1200);
      }

      // pause while scrolled out of view — saves battery and data on phones
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          if (!started || held) return;
          if (entries[0].isIntersecting) { if (video.paused) play(); }
          else if (!video.paused) video.pause();
        }).observe(host);
      }
    });
  });

  // ---- Image loading: shimmer skeleton, then a soft fade-in ----
  // Images that aren't loaded yet get a shimmering placeholder in their box
  // (tinted for light or dark cards) instead of a flat empty block. Images
  // already in the cache skip all of this, so nothing flickers on revisit.
  part(function imageSkeletons() {
    function isDark(el) {
      while (el && el !== document.documentElement) {
        const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
        if (m && (m[3] === undefined || +m[3] > 0.5)) return (+m[0] * 299 + +m[1] * 587 + +m[2] * 114) / 1000 < 128;
        el = el.parentElement;
      }
      return false;
    }
    function addSkeleton(host) {
      const sk = document.createElement('span');
      sk.className = 'img-skeleton' + (isDark(host) ? ' img-skeleton-dark' : '');
      sk.setAttribute('aria-hidden', 'true');
      host.classList.add('img-skeleton-host');
      host.insertBefore(sk, host.firstChild);
      return sk;
    }
    function done(sk, img) {
      if (img) img.classList.add('img-reveal');
      sk.classList.add('is-done');
      setTimeout(function () { sk.remove(); }, 600);
    }

    document.querySelectorAll('img').forEach(function (img) {
      if (img.complete && img.naturalWidth) return;
      if (img.closest('footer, nav, .navbar, .nav-mobile, [data-no-skeleton]')) return;
      const host = img.parentElement;
      // the blurred backdrop + sharp foreground pairs share one skeleton
      if (host.querySelector(':scope > .img-skeleton')) {
        img.addEventListener('load', function () { img.classList.add('img-reveal'); }, { once: true });
        return;
      }
      const sk = addSkeleton(host);
      img.addEventListener('load', function () { done(sk, img); }, { once: true });
      img.addEventListener('error', function () { done(sk); }, { once: true });
    });

    // cards that paint their photo as an inline background-image
    document.querySelectorAll('[style*="background-image"]').forEach(function (el) {
      const m = el.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
      if (!m) return;
      const probe = new Image();
      probe.src = m[1];
      if (probe.complete && probe.naturalWidth) return;
      const sk = addSkeleton(el);
      probe.onload = probe.onerror = function () { done(sk); };
    });
  });
  // ---- Home page: floating event cards ----
  // Each event below floats as its own ticket-shaped card on the home page,
  // SHOW_DELAY_MS after the page opens, stacked at the bottom-left (desktop)
  // or bottom of the screen (phones). You decide exactly when each one shows:
  //   showFrom  → first moment it may appear   (Pakistan time, +05:00)
  //   showUntil → it disappears from this moment on
  // Outside that window the card is simply not shown. Remove an entry (or
  // set showUntil in the past) to stop showing it.
  //   start → the event's own start time; drives the date on the card and
  //           the "In 3 days" / "Tomorrow" / "Today" chip, which is worked
  //           out live from the visitor's current date (Pakistan calendar
  //           days) up to the event date.
  //   off   → true hides an entry without deleting it
  //   start → (events) drives the date and "In 3 days" chip; for a non-event
  //           card (e.g. a book) leave it out and set stubTop / stubBottom
  //           (stub text) and chip (static label) instead
  //   theme → colour scheme: 'gold', 'rose' or 'emerald' (add more in styles.css,
  //           see "Floating event cards — themes").
  //   icon  → big stub icon: 'mic', 'woman', 'hijab', 'robot', 'laptop', 'users' — or any
  //           emoji (e.g. '🧕'), shown in full colour on a white circle
  //   meta  → short facts with icons ('clock', 'pin', 'laptop', 'users', 'ticket')
  //   href  → where tapping the card itself goes
  // The cards appear on every visit to the home page (after the delay).
  // Visitors hide a card with ✕, Esc, or by swiping it sideways — for that
  // page view only. Once all are hidden, a small round button (bottom-left)
  // brings them back.
  // Testing: add ?events-preview to the URL to ignore the time windows and
  // the delay.
  const FLOAT_EVENTS = [
    {
      id: 'seerat-science-book',
      off: true,   // shown by the book chat bubble below instead
      showFrom:  '2026-11-01T00:00:00+05:00',
      showUntil: '2027-12-31T23:59:00+05:00',
      theme: 'book',
      cover: '/brand_assets/seerat-e-mustafa-book-title-opt.webp',
      stubBottom: 'New Book',
      chip: 'New Book',
      title: 'Seerat & Modern Science',
      meta: [{ icon: 'ticket', text: 'Rs. 500' }],
      note: 'By Soban Attari. Registrations are open — register now to reserve your copy.',
      href: '/seerat-mustafa-modern-science/',
      primary: { label: 'Register Now', href: 'https://forms.gle/jwZgS352GqtLy6Gr8', external: true },
      secondary: { label: 'Details', href: '/seerat-mustafa-modern-science/' }
    },
    {
      id: 'females-session-nov-2026',
      off: true,   // only the book popup shows on the home page for now
      showFrom:  '2026-11-01T00:00:00+05:00',
      showUntil: '2026-11-06T21:00:00+05:00',
      start:     '2026-11-06T21:00:00+05:00',
      theme: 'rose',
      icon: 'hijab',
      title: 'Online Females Session',
      meta: [{ icon: 'clock', text: 'Fri 9:00 PM' }, { icon: 'laptop', text: 'Online' }],
      note: 'For women · Join from home · Free',
      href: '/events/females-session-oct-2026/',
      primary: { label: 'Register', href: 'https://forms.gle/DYNALWJ3yo8Tnk9N9', external: true },
      secondary: { label: 'Details', href: '/events/females-session-oct-2026/' }
    },
    {
      id: 'deeni-tulba-mega-session-nov-2026',
      off: true,
      showFrom:  '2026-10-31T00:00:00+05:00',
      showUntil: '2026-11-22T21:00:00+05:00',
      start:     '2026-11-22T21:00:00+05:00',
      theme: 'emerald',
      icon: 'robot',
      title: 'Deeni Students Online Mega Session',
      meta: [{ icon: 'clock', text: 'Sun 22 Nov · 9:00 PM' }, { icon: 'laptop', text: 'Online' }],
      note: 'For Deeni Tulba · Join from home · Registration required',
      href: '/events/deeni-tulba-mega-session-nov-2026/',
      primary: { label: 'Register Now', href: 'https://docs.google.com/forms/d/e/1FAIpQLSdGsUt8vsPwrVl6uFmQhm7GDfiMFyKCdMdp1UXng80QPRhijw/viewform', external: true },
      secondary: { label: 'Details', href: '/events/deeni-tulba-mega-session-nov-2026/' }
    },
    {
      id: 'khawateen-session-5-dec-2026',
      off: true,
      showFrom:  '2026-11-17T00:00:00+05:00',
      showUntil: '2026-12-04T21:00:00+05:00',
      start:     '2026-12-04T21:00:00+05:00',
      theme: 'rose',
      icon: 'hijab',
      title: 'Khawateen Session Part 5',
      meta: [{ icon: 'clock', text: 'Fri 4 Dec · 9:00 PM' }, { icon: 'laptop', text: 'Online' }],
      note: 'For women · Registration required · Join from home',
      href: '/events/khawateen-session-5-dec-2026/',
      primary: { label: 'Register Now', href: 'https://forms.gle/ig3CTybRmLhkQSV8A', external: true },
      secondary: { label: 'Details', href: '/events/khawateen-session-5-dec-2026/' }
    }
  ];
  const SHOW_DELAY_MS = 2000;

  part(function setupFloatingEvents() {
    const path = location.pathname;
    if (path !== '/' && path !== '/index.html') return;

    const preview = /[?&]events-preview\b/.test(location.search);
    const now = Date.now();
    const eligible = FLOAT_EVENTS.filter(function (ev) {
      if (ev.off) return false;
      return preview || (Date.parse(ev.showFrom) <= now && now < Date.parse(ev.showUntil));
    });
    if (!eligible.length) return;

    // ---- icons (stroke, 24×24) ----
    const ICONS = {
      mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
      woman: '<circle cx="12" cy="5" r="2.6"/><path d="M9.3 9.6h5.4l3.1 7.6H6.2z"/><path d="M10.4 17.2v4M13.6 17.2v4"/>',
      laptop: '<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2.5 19h19"/>',
      users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.8" cy="9" r="2.5"/><path d="M15.8 14.6c2.3.2 4 1.8 4.6 4.4"/>',
      clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
      pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
      ticket: '<path d="M3.5 8V6.5h17V8a2.5 2.5 0 0 0 0 5v1.5h-17V13a2.5 2.5 0 0 0 0-5z"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 7.5h7M9 11h5"/>',
      robot: '<rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 8V4.8"/><circle cx="12" cy="3.6" r="1.2"/><circle cx="9.2" cy="12.8" r="1.3"/><circle cx="14.8" cy="12.8" r="1.3"/><path d="M9.6 16.2h4.8M2.5 12.2v3.2M21.5 12.2v3.2"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>'
    };
    // Filled icons (whole SVGs, coloured with currentColor). The hijab's
    // face and folds are cut out with a mask, so the stub colour shows through.
    let hijabMaskN = 0;
    const FILLED_ICONS = {
      hijab: function (size) {
        const id = 'evf-hijab-cut-' + (++hijabMaskN);
        return '<svg viewBox="40 20 620 670" width="' + size + '" height="' + size + '" aria-hidden="true">' +
          '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="40" y="20" width="620" height="670">' +
            '<path fill="#fff" d="M232 150 C 245 70 300 36 365 36 C 432 36 488 72 505 150 L 628 535 C 634 552 626 562 610 566 L 330 664 C 300 674 280 670 258 660 L 78 562 C 62 552 60 540 68 528 Z"/>' +
            '<g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' +
              '<path stroke-width="23" d="M247 272 C 247 196 282 152 322 141 Q 360 124 398 141 C 440 152 476 196 476 272 C 476 360 424 410 361 410 C 298 410 247 360 247 272 Z"/>' +
              '<path stroke-width="20" d="M210 345 C 216 430 270 482 352 486 C 420 488 470 448 492 345"/>' +
              '<path stroke-width="20" d="M214 410 C 238 500 300 540 362 543 C 410 545 448 528 474 508"/>' +
              '<path stroke-width="13" d="M404 492 L 516 456"/>' +
              '<path stroke-width="17" d="M196 512 C 204 572 222 622 240 652"/>' +
            '</g>' +
          '</mask></defs>' +
          '<rect x="40" y="20" width="620" height="670" fill="currentColor" mask="url(#' + id + ')"/>' +
        '</svg>';
      }
    };

    function icon(name, size, cls) {
      return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    }

    // ---- small helpers ----
    function pkPart(iso, opts) {
      return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Asia/Karachi' }, opts)).format(new Date(iso));
    }
    function countdown(startIso) {
      const pkDay = function (t) { return Math.floor((t + 5 * 3600000) / 86400000); };
      const start = Date.parse(startIso);
      const diff = pkDay(start) - pkDay(Date.now());
      if (start <= Date.now()) return 'Now';
      if (diff <= 0) return 'Today';
      if (diff === 1) return 'Tomorrow';
      return 'In ' + diff + ' days';
    }
    function link(a, cls) {
      const ext = a.external ? ' target="_blank" rel="noopener"' : '';
      return '<a class="' + cls + '" href="' + esc(a.href) + '"' + ext + '>' + esc(a.label) +
        (a.external ? '<span class="evf-sr"> (opens in a new tab)</span>' : '') + '</a>';
    }

    function cardHtml(ev) {
      const tid = 'evf-t-' + ev.id;
      const meta = (ev.meta || []).map(function (m, i) {
        return '<span class="evf-fact' + (i === 0 ? ' evf-fact-keep' : '') + '">' + icon(m.icon, 14) + '<span>' + esc(m.text) + '</span></span>';
      }).join('');
      return '<article class="evf-item" data-id="' + esc(ev.id) + '" data-theme="' + esc(ev.theme || 'gold') + '"' +
          (ev.href ? ' data-href="' + esc(ev.href) + '"' : '') + ' aria-labelledby="' + tid + '">' +
        '<div class="evf-ticket">' +
          '<div class="evf-stub" aria-hidden="true">' +
            (ev.cover
              ? '<img class="evf-cover" src="' + esc(ev.cover) + '" alt="" width="60" height="90">'
              : FILLED_ICONS[ev.icon]
              ? '<span class="evf-stub-icon">' + FILLED_ICONS[ev.icon](30) + '</span>'
              : ICONS[ev.icon || 'ticket']
              ? '<span class="evf-stub-icon">' + icon(ev.icon || 'ticket', 26) + '</span>'
              : '<span class="evf-stub-icon is-emoji"><span class="evf-emoji">' + esc(ev.icon) + '</span></span>') +
            (ev.start
              ? '<span class="evf-day">' + pkPart(ev.start, { day: 'numeric' }) + '</span>' +
                '<span class="evf-month">' + pkPart(ev.start, { month: 'short' }) + '</span>'
              : '<span class="evf-day evf-day-word">' + esc(ev.stubTop || '') + '</span>' +
                '<span class="evf-month">' + esc(ev.stubBottom || '') + '</span>') +
          '</div>' +
          '<div class="evf-body">' +
            '<div class="evf-head">' +
              '<h3 class="evf-title" id="' + tid + '">' + esc(ev.title) + '</h3>' +
              '<button type="button" class="evf-close" aria-label="Close" title="Close">' + icon('close', ev.cover ? 18 : 15) + '</button>' +
            '</div>' +
            '<p class="evf-meta">' +
              (ev.start
                ? '<span class="evf-chip" data-start="' + esc(ev.start) + '">' + countdown(ev.start) + '</span>' +
                  '<span class="evf-sr">' + pkPart(ev.start, { weekday: 'long', day: 'numeric', month: 'long' }) + ', </span>'
                : (ev.chip ? '<span class="evf-chip">' + esc(ev.chip) + '</span>' : '')) +
              meta + '</p>' +
            (ev.note ? '<p class="evf-note">' + esc(ev.note) + '</p>' : '') +
            '<div class="evf-actions">' + link(ev.primary, 'evf-btn') + (ev.secondary ? link(ev.secondary, 'evf-link') : '') + '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }

    // ---- DOM: dock (stack of cards) and the launcher button ----
    const dock = document.createElement('aside');
    dock.className = 'evf-dock';
    dock.setAttribute('aria-label', 'Upcoming events');
    dock.hidden = true;

    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'evf-launcher';
    launcher.hidden = true;
    launcher.setAttribute('aria-label', 'Show upcoming events (' + eligible.length + ')');
    launcher.innerHTML = icon('ticket', 22) + '<span class="evf-badge" aria-hidden="true">' + eligible.length + '</span>';

    document.body.appendChild(dock);
    document.body.appendChild(launcher);

    // Launcher stays tucked away while the hero (which has its own events
    // button) fills the screen — same rule as the contact button.
    const heroEl = document.getElementById('hero');
    if (heroEl && 'IntersectionObserver' in window) {
      launcher.classList.add('is-tucked');
      new IntersectionObserver(function (entries) {
        launcher.classList.toggle('is-tucked', entries[0].intersectionRatio >= 0.35);
      }, { threshold: [0, 0.35] }).observe(heroEl);
    }

    // ---- show / hide ----
    function showCards(list) {
      if (!list.length) { launcher.hidden = false; return; }
      dock.innerHTML = list.map(cardHtml).join('');
      launcher.hidden = true;
      dock.hidden = false;
      document.documentElement.classList.add('evf-active');
      if (!introDone) startIntro();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { dock.classList.add('is-in'); });
      });
    }

    // First appearance: the card floats in at the middle of the screen,
    // stays there a few seconds, then glides down to its corner. On phones
    // it then shrinks to just the small book stub (tap it to open again).
    let introDone = false;
    const INTRO_MS = 4500;
    const isPhone = function () { return window.matchMedia('(max-width: 640px)').matches; };
    function startIntro() {
      introDone = true;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (isPhone()) dock.classList.add('is-mini'); return; }
      const r = dock.getBoundingClientRect();
      const dx = window.innerWidth / 2 - (r.left + r.width / 2);
      const dy = window.innerHeight / 2 - (r.top + r.height / 2);
      dock.classList.add('is-intro');
      dock.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + (isPhone() ? 1 : 1.12) + ')';
      setTimeout(function () {
        if (dock.hidden) return;
        dock.classList.add('is-docking');
        dock.classList.remove('is-intro');
        dock.style.transform = '';
        if (isPhone()) setTimeout(function () { dock.classList.add('is-mini'); }, 650);
        setTimeout(function () { dock.classList.remove('is-docking'); }, 1000);
      }, INTRO_MS);
    }

    // Keep the "In 3 days" chips right if the page stays open past midnight
    setInterval(function () {
      dock.querySelectorAll('.evf-chip[data-start]').forEach(function (chip) {
        chip.textContent = countdown(chip.dataset.start);
      });
    }, 60000);

    function dismiss(item, dir) {
      if (!item || item.classList.contains('is-leaving')) return;
      const hadFocus = item.contains(document.activeElement);
      item.style.transform = '';
      item.style.opacity = '';
      item.classList.add('is-leaving', dir === 'left' ? 'to-left' : 'to-right');
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () {
        const next = item.nextElementSibling || item.previousElementSibling;
        item.remove();
        if (!dock.children.length) {
          dock.classList.remove('is-in');
          dock.hidden = true;
          document.documentElement.classList.remove('evf-active');
          launcher.hidden = false;
          return;
        }
        const btn = next && next.querySelector('.evf-close');
        if (hadFocus && btn) btn.focus({ preventScroll: true });
      }, reduce ? 0 : 300);
    }

    // Tap ✕ to hide; tap anywhere else on the card (not a link) to open it.
    dock.addEventListener('click', function (e) {
      const item = e.target.closest('.evf-item');
      if (!item) return;
      // the shrunk phone stub opens back up when tapped
      if (dock.classList.contains('is-mini')) { e.preventDefault(); dock.classList.remove('is-mini'); return; }
      if (e.target.closest('.evf-close')) { dismiss(item); return; }
      if (e.target.closest('a')) return;
      if (item.dataset.href && !item.dataset.swiped) location.href = item.dataset.href;
    });
    dock.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dismiss(e.target.closest('.evf-item'));
    });

    // Swipe a card sideways to hide it (like dismissing a notification).
    let sw = null;
    dock.addEventListener('touchstart', function (e) {
      const item = e.target.closest('.evf-item');
      if (!item || e.touches.length !== 1) return;
      delete item.dataset.swiped;
      sw = { item: item, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, horizontal: null };
    }, { passive: true });
    dock.addEventListener('touchmove', function (e) {
      if (!sw) return;
      const dx = e.touches[0].clientX - sw.x;
      const dy = e.touches[0].clientY - sw.y;
      if (sw.horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) sw.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!sw.horizontal) return;
      e.preventDefault();
      sw.dx = dx;
      sw.item.dataset.swiped = '1';
      sw.item.classList.add('is-dragging');
      sw.item.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 40) + 'deg)';
      sw.item.style.opacity = String(Math.max(0.3, 1 - Math.abs(dx) / 260));
    }, { passive: false });
    dock.addEventListener('touchend', function () {
      if (!sw) return;
      const s = sw; sw = null;
      s.item.classList.remove('is-dragging');
      if (!s.horizontal) return;
      if (Math.abs(s.dx) > 70) { dismiss(s.item, s.dx < 0 ? 'left' : 'right'); return; }
      s.item.style.transform = '';
      s.item.style.opacity = '';
      setTimeout(function () { delete s.item.dataset.swiped; }, 50);
    });

    launcher.addEventListener('click', function () {
      showCards(eligible);
      const first = dock.querySelector('.evf-close');
      if (first) first.focus({ preventScroll: true });
    });

    // Wait SHOW_DELAY_MS of the page actually being on screen, then float in.
    // Never on top of the Terms dialog.
    function whenReady() {
      if (document.hidden) {
        document.addEventListener('visibilitychange', function again() {
          if (document.hidden) return;
          document.removeEventListener('visibilitychange', again);
          setTimeout(whenReady, 1500);
        });
        return;
      }
      if (document.querySelector('.terms-modal-overlay')) { setTimeout(whenReady, 4000); return; }
      showCards(eligible);
    }
    if (preview) setTimeout(whenReady, 600); else afterOpening(whenReady, SHOW_DELAY_MS);   // after Home's loading screen
  });


  // ---- The new book: who shows when ----
  // 1. The big popup (BOOK_ASK below) comes once a day (24 hours) on the pages in BOOK_ASK_PAGES.
  // 2. The small card (BOOK_BUBBLE) comes by itself once in a visit, on the first page where there is time for it (Home, and
  //    on phones any page). Once it has been seen it does not come again, even if it was closed or the page was left early.
  // 3. In a visit in which the big popup was seen, the small card does not come by itself.
  const BOOK_ASK_KEY = 'sa-book-ask', DAY_MS = 864e5;
  const BOOK_ASK_PAGES = ['/', '/updates/', '/activities/', '/soban-attari-biography/'];
  const bookHere = location.pathname.replace(/index\.html$/, '');
  function askedToday() {
    try { return Math.abs(Date.now() - Number(localStorage.getItem(BOOK_ASK_KEY))) < DAY_MS; } catch (e) { return false; }
  }
  const bookAskComes = BOOK_ASK_PAGES.indexOf(bookHere) >= 0 && !askedToday();
  // One visit: the pages opened with less than half an hour in between, in any tab. seen('asked'): the big popup was
  // seen in it; seen('card'): the small card was.
  const bookVisit = (function () {
    const KEY = 'sa-book-visit', now = Date.now();
    function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    let v = read();
    if (!(Math.abs(now - v.last) < 18e5)) v = { start: now };
    function save() { v.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* ignore */ } }
    save();
    return {
      seen: function (what) { return !!(v[what] || read()[what]); },   // another tab may have shown it meanwhile
      mark: function (what) { const t = read(); if (t.start === v.start) v = t; v[what] = 1; save(); },
      // the time already spent on earlier pages of the visit counts too; at least `least` on each new page
      wait: function (ms, least) { return v.start === now ? ms : Math.max(least, ms - (now - v.start)); }
    };
  })();
  // Another popup is open right now
  function popupOpen() {
    return document.body.matches('.menu-open, .lv-open') ||
      Array.from(document.querySelectorAll('.terms-modal-overlay, [role="dialog"]')).some(function (d) {
        return d.getClientRects().length && getComputedStyle(d).visibility !== 'hidden' && d.getAttribute('aria-hidden') !== 'true' && !d.closest('[aria-hidden="true"]');
      });
  }

  // ---- The small book card ----
  // Home: a round book button sits in the bottom-left corner (phones: in the top bar) and tapping it opens the card too.
  // Other pages (phones): only the card, from the top. It folds back by itself after a few seconds, never earlier:
  // scrolling does not take it away, and it waits while the visitor is touching it.
  const BOOK_BUBBLE = {
    cover: '/brand_assets/seerat-e-mustafa-book-title-opt.webp',
    title: 'Seerat & Modern Science',
    urdu: '<span class="bkb-ur1">سیرت مصطفیٰ ﷺ</span> <span class="bkb-ur2">اور جدید سائنس</span>',
    text: 'Get your copy today. <b class="bkb-price">Rs.&nbsp;500</b>',
    register: 'https://forms.gle/jwZgS352GqtLy6Gr8',
    details: '/seerat-mustafa-modern-science/',
    stayMs: 5000,        // how long it stays open each time
    showAfterMs: 0,       // the button is there as soon as the page opens
    openAfterMs: 5000    // the card opens by itself this long after the page opens
  };
  part(function bookBubble() {
    const isHome = bookHere === '/', phone = window.matchMedia('(max-width: 768px)').matches;
    // does it come by itself on this page?
    const comes = !bookAskComes && !bookVisit.seen('asked') && !bookVisit.seen('card') && (isHome || (phone && bookHere !== BOOK_BUBBLE.details));
    if (!isHome && !comes) return;

    const root = document.createElement('div');
    root.className = 'bkb';
    root.innerHTML =
      '<section class="bkb-panel" id="bkb-panel" role="dialog" aria-label="New book: ' + BOOK_BUBBLE.title + '" aria-hidden="true">' +
        '<button type="button" class="bkb-close" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="bkb-top">' +
          '<span class="bkb-stage" aria-hidden="true"><i class="bkb-spark bkb-s1">✦</i><i class="bkb-spark bkb-s2">✦</i><i class="bkb-spark bkb-s3">✦</i><img class="bkb-cover" src="' + BOOK_BUBBLE.cover + '" alt="" width="52" height="78" draggable="false" /></span>' +
          '<div class="bkb-copy">' +
            '<span class="bkb-from"><i aria-hidden="true"></i>New book</span>' +
            '<strong class="bkb-title">' + BOOK_BUBBLE.title + '</strong>' +
            '<span class="bkb-urdu" lang="ur" dir="rtl">' + BOOK_BUBBLE.urdu + '</span>' +
          '</div>' +
        '</div>' +
        '<p class="bkb-text">' + BOOK_BUBBLE.text + '</p>' +
        '<div class="bkb-actions">' +
          '<a class="bkb-btn" href="' + BOOK_BUBBLE.register + '" target="_blank" rel="noopener">Register to Purchase<span class="evf-sr"> (opens in a new tab)</span></a>' +
          '<a class="bkb-link" href="' + BOOK_BUBBLE.details + '">Details</a>' +
        '</div>' +
        '<span class="bkb-timer" aria-hidden="true"></span>' +
      '</section>' +
      '<button type="button" class="bkb-fab" aria-expanded="false" aria-controls="bkb-panel" aria-label="New book: ' + BOOK_BUBBLE.title + '">' +
        '<img src="' + BOOK_BUBBLE.cover + '" alt="" width="40" height="60" draggable="false" />' +
        '<span class="bkb-badge" aria-hidden="true">NEW</span>' +
      '</button>';

    const panel = root.querySelector('.bkb-panel');
    const fab = root.querySelector('.bkb-fab');
    const timer = root.querySelector('.bkb-timer');
    let closeTimer = null, paused = false, remaining = 0, startedAt = 0;
    let shownOnce = false, away = false;
    let itself = false;   // it came by itself and is having its full time

    function scheduleClose(ms) {
      clearTimeout(closeTimer);
      remaining = ms; startedAt = Date.now();
      timer.style.animation = 'none'; void timer.offsetWidth;
      timer.style.animation = 'bkbTimer ' + ms + 'ms linear forwards';
      closeTimer = setTimeout(close, ms);
    }
    function open() {
      shownOnce = true;
      setAway(false);   // the top bar it hangs from stays as long as it is open
      root.classList.add('is-open');
      fab.setAttribute('aria-expanded', 'true');
      panel.setAttribute('aria-hidden', 'false');
      scheduleClose(BOOK_BUBBLE.stayMs);
    }
    function close() {
      clearTimeout(closeTimer);
      root.classList.remove('is-open');
      fab.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-hidden', 'true');
      itself = paused = false;
      setAway(away);   // hide the button again if the visitor is further down by now
    }
    function setAway(on) {
      root.classList.toggle('is-away', on);
      document.body.classList.toggle('nav-away', on); // phones: the top bar hides with it (CSS)
    }
    // It comes wherever the visitor is on the page. It only waits for another popup to close, for a reel or a video that
    // fills the screen, and up to 15s for someone who is writing.
    let typing = 0;
    function covered() {
      return document.hidden || !!document.fullscreenElement || document.body.matches('.vl-reels-open, .lv-open') ||
        (document.body.matches('.vl-watching') && window.matchMedia('(orientation: landscape) and (max-height: 480px)').matches);
    }
    function comeNow() {
      if (shownOnce || bookVisit.seen('card') || bookVisit.seen('asked')) return;
      const at = document.activeElement;
      if (covered() || popupOpen() || (at && at.matches('input, textarea, select') && typing++ < 15)) { setTimeout(comeNow, 1000); return; }
      open();
      itself = true;
      setTimeout(function () { if (!document.hidden) bookVisit.mark('card'); }, 800);   // seen: not again in this visit
      // time under something else, or in another tab, does not count
      let out = false;
      const watch = setInterval(function () {
        if (!itself) { clearInterval(watch); return; }
        if (covered() !== out) { out = !out; (out ? pause : resume)(); }
      }, 200);
    }
    function pause() {
      if (!root.classList.contains('is-open') || paused) return;
      paused = true; clearTimeout(closeTimer);
      remaining = Math.max(1500, remaining - (Date.now() - startedAt));
      timer.style.animationPlayState = 'paused';
    }
    function resume() {
      if (!paused) return;
      paused = false;
      if (!root.classList.contains('is-open')) return;
      startedAt = Date.now();
      timer.style.animationPlayState = 'running';
      closeTimer = setTimeout(close, remaining);
    }

    fab.addEventListener('click', function () {
      if (!root.classList.contains('is-open')) open();
      else if (!(itself && phone)) close();   // phones: when it came by itself it has its full time first
    });
    root.querySelector('.bkb-close').addEventListener('click', function () { bookVisit.mark('card'); close(); fab.focus({ preventScroll: true }); });
    // Anywhere on the card opens the book page; only Register goes to the form
    panel.addEventListener('click', function (e) {
      if (e.target.closest('.bkb-close')) return;
      bookVisit.mark('card');   // the visitor is taking it up
      if (e.target.closest('.bkb-btn, .bkb-link')) return;
      location.href = BOOK_BUBBLE.details;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-open')) close(); });
    if (window.matchMedia('(hover: hover)').matches) {   // a real mouse; on a touch screen "leave" may never come
      panel.addEventListener('mouseenter', pause);
      panel.addEventListener('mouseleave', resume);
    }
    panel.addEventListener('focusin', pause);
    panel.addEventListener('focusout', resume);
    panel.addEventListener('touchstart', function () { pause(); setTimeout(resume, 2500); }, { passive: true });

    // Starts a moment after the page shows (BOOK_BUBBLE.showAfterMs).
    let started = false;
    function start() {
      if (started) return;
      started = true;
      // Small round button in the top bar, beside the logo; the card opens
      // downward by itself for a few seconds, then closes.
      // Phones: in the top bar's right corner. Computers: bottom-left corner as before.
      const logo = document.querySelector('#navbar .site-logo');
      if (!isHome) { root.classList.add('bkb--nav', 'bkb--solo'); fab.remove(); document.body.appendChild(root); }
      else if (logo && phone) { root.classList.add('bkb--nav'); logo.parentNode.appendChild(root); }
      else document.body.appendChild(root);
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
      if (comes) afterOpening(comeNow, bookVisit.wait(BOOK_BUBBLE.openAfterMs, 1500));
      // The button shows at the top of the page and hides once "Meet Soban
      // Attari" comes up; it comes back when the visitor scrolls up again.
      const about = isHome && document.getElementById('what-we-offer');
      if (about && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          const e = entries[entries.length - 1];
          away = e.isIntersecting || e.boundingClientRect.top < 0;
          if (!root.classList.contains('is-open')) setAway(away);   // an open card stays its full time; close() hides the button afterwards
        }, { rootMargin: '1000000px 0px -20% 0px' }).observe(about);
      }
    }
    setTimeout(start, BOOK_BUBBLE.showAfterMs);
  });


  // ---- Book popup: a while after the page opens it presents the new book ----
  // Phones: a sheet at the bottom. Computers: a card in the middle. Both stand over a light veil.
  // It stays until the visitor answers (the round button, "Maybe later" or "Register to Purchase", which opens the form
  // straight away) and comes once a day. Every book in the list gets its own card; two stand side by side.
  const BOOK_ASK = {
    afterMs: 8000,     // this long after the visit's first page (or Home's loading screen) opens
    title: 'New book',
    by: 'By Soban Attari',
    yes: 'Register to Purchase',
    later: 'Maybe later',
    books: [{ urdu: 'سیرت النبی ﷺ<br>اور جدید سائنس', facts: '<b>Rs.&nbsp;500</b> · 154&nbsp;pages · Urdu', cover: BOOK_BUBBLE.cover, register: BOOK_BUBBLE.register }]
  };
  part(function bookAsk() {
    if (!bookAskComes) return;
    let box = null, last = null;

    // Not while something else is open, or while the visitor is writing in a form
    function busy() {
      const at = document.activeElement;
      return document.hidden || popupOpen() || !!(at && at.matches('input, textarea, select, iframe'));
    }
    function show() {
      if (askedToday()) return;   // seen meanwhile, in another tab
      if (busy()) { setTimeout(show, 3000); return; }
      box = document.createElement('div');
      box.className = 'bka';
      box.innerHTML =
        '<div class="bka-veil"></div>' +
        '<section class="bka-card" role="dialog" aria-modal="true" aria-labelledby="bka-ask" tabindex="-1">' +
          '<button type="button" class="bka-close" data-bka-later aria-label="Close">' +
            '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '<h2 id="bka-ask">' + BOOK_ASK.title + '</h2><p class="bka-by">' + BOOK_ASK.by + '</p>' +
          '<div class="bka-books">' + BOOK_ASK.books.map(function (b) {
            return '<article class="bka-book"><img src="' + b.cover + '" alt="Cover of the book" width="600" height="900" />' +
              '<div><p class="bka-ur" lang="ur" dir="rtl">' + b.urdu + '</p><p class="bka-facts">' + b.facts + '</p>' +
              '<a href="' + b.register + '" target="_blank" rel="noopener">' + BOOK_ASK.yes + '<span class="evf-sr"> (opens the form in a new tab)</span></a></div></article>';
          }).join('') + '</div>' +
          '<button type="button" class="bka-later" data-bka-later>' + BOOK_ASK.later + '</button>' +
        '</section>';
      document.body.appendChild(box);
      last = document.activeElement;
      box.addEventListener('click', function (e) {
        e.stopPropagation();   // this popup has already asked: the form opens without the "leaving the website" one
        if (e.target.closest('[data-bka-later], a')) close();
      });
      document.addEventListener('keydown', keys, true);
      document.documentElement.classList.add('bka-hold');
      box.getBoundingClientRect();
      box.classList.add('is-in');
      box.querySelector('.bka-card').focus({ preventScroll: true });
      setTimeout(seen, 1500);
    }
    // seen today, whether it is answered or the page is simply left
    function seen() {
      try { localStorage.setItem(BOOK_ASK_KEY, String(Date.now())); } catch (e) { /* ignore */ }
      bookVisit.mark('asked');
    }
    function keys(e) {
      if (!box) return;
      if (e.key === 'Escape' && !document.body.matches('.menu-open, .lv-open')) { e.stopPropagation(); close(); }
      if (e.key !== 'Tab') return;
      const all = box.querySelectorAll('button, a'), at = document.activeElement;
      if (e.shiftKey ? at === all[0] || !box.contains(at) || at.matches('.bka-card') : at === all[all.length - 1] || !box.contains(at)) {
        e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus();
      }
    }
    function close() {
      if (!box) return;
      seen();
      const old = box; box = null;
      document.removeEventListener('keydown', keys, true);
      document.documentElement.classList.remove('bka-hold');
      old.classList.remove('is-in');
      if (last && last.focus) last.focus({ preventScroll: true });
      setTimeout(function () { old.remove(); }, 320);
    }
    afterOpening(show, bookVisit.wait(BOOK_ASK.afterMs, 2500));
  });


  // (The "Grow With Soban" corner pill was taken off for now in Dec 2026, at the user's request; its place is still to be decided.)

  // ---- /grow/: app tiles — tap feedback and sharing ----
  // Each tile opens its app in a new tab. Tapping gives a ripple and a short
  // "Opening…" on the button; nothing is stored or counted. "Share with
  // friends" uses the phone's share sheet, or WhatsApp where that isn't there.
  part(function growTiles() {
    const grid = document.querySelector('.gw-grid');
    if (!grid) return;
    try { localStorage.removeItem('gws-followed'); } catch (e) { /* ignore */ }
    grid.querySelectorAll('.gw-tile').forEach(function (t) {
      t.addEventListener('click', function (e) {
        const r = t.getBoundingClientRect();
        const ring = document.createElement('span');
        ring.className = 'gw-ripple';
        ring.style.left = ((e.clientX || r.left + r.width / 2) - r.left) + 'px';
        ring.style.top = ((e.clientY || r.top + r.height / 2) - r.top) + 'px';
        t.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 700);
        const label = t.querySelector('.gw-btn-label');
        label.textContent = 'Opening…';
        t.classList.add('is-opening');
        setTimeout(function () { label.textContent = t.dataset.cta; t.classList.remove('is-opening'); }, 1600);
      });
    });
    // Share: the links card image + a caption with every channel link.
    // Phones that can share files send both; others share the caption, or
    // open WhatsApp with it. "Copy all links" copies the same caption.
    const CARD = '/brand_assets/grow/grow-with-soban-links-card.jpg';
    const caption = [
      '\u{1F31F} *Grow With Soban \u2014 in English* \u{1F31F}',
      'Soban Attari\u2019s talks, now in English! \u{1F399}\uFE0F',
      '',
      '\u{1F447} *Follow on your favourite app:*',
      '',
      '\u{1F4F8} *Instagram*', 'sobanattari.com/ig',
      '',
      '\u{1F44D} *Facebook*', 'sobanattari.com/fb',
      '',
      '\u25B6\uFE0F *YouTube*', 'sobanattari.com/yt',
      '',
      '\u{1F4AC} *WhatsApp Channel*', 'sobanattari.com/wa',
      '',
      '\u{1F3B5} *TikTok*', 'sobanattari.com/tiktok',
      '',
      '\u{1F4BC} *LinkedIn*', 'sobanattari.com/linkedin',
      '',
      '\u2728 *All links in one place:*', 'sobanattari.com/grow',
      '',
      'Share with your friends \u{1F91D}'
    ].join('\n');
    let cardFile = null;
    function loadCard() {
      if (cardFile || !window.fetch || !window.File) return Promise.resolve(cardFile);
      return fetch(CARD).then(function (r) { return r.blob(); }).then(function (b) {
        cardFile = new File([b], 'grow-with-soban.jpg', { type: 'image/jpeg' }); return cardFile;
      }).catch(function () { return null; });
    }
    const share = document.querySelector('.gw-share-btn');
    if (share) {
      share.addEventListener('pointerenter', loadCard, { once: true });
      share.addEventListener('touchstart', loadCard, { once: true, passive: true });
      share.addEventListener('click', function () {
        if (!navigator.share) { window.SA_LEAVE('https://wa.me/?text=' + encodeURIComponent(caption)); return; }
        loadCard().then(function (file) {
          const data = { title: 'Grow With Soban', text: caption };
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
          return navigator.share(data);
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          window.SA_LEAVE('https://wa.me/?text=' + encodeURIComponent(caption));
        });
      });
    }
    const copy = document.querySelector('.gw-copy-btn');
    if (copy) copy.addEventListener('click', function () {
      const done = function () { copy.textContent = 'Copied!'; copy.classList.add('is-copied'); setTimeout(function () { copy.textContent = 'Copy all links'; copy.classList.remove('is-copied'); }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(caption).then(done, function () {});
      else { const ta = document.createElement('textarea'); ta.value = caption; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ } ta.remove(); }
    });
  });

  // ---- Home page: small notifications (none active) ----
  const HOME_NOTES = [];
  part(function homeNotes() {
    const path = location.pathname;
    if (path !== '/' && path !== '/index.html') return;
    const KEY = 'home-notes-closed';
    let closed = [];
    try { closed = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { closed = []; }
    const now = Date.now();
    const notes = HOME_NOTES.filter(function (n) {
      return closed.indexOf(n.id) === -1 && (!n.until || now < Date.parse(n.until));
    });
    if (!notes.length) return;

    const wrap = document.createElement('aside');
    wrap.className = 'hn';
    wrap.setAttribute('aria-label', 'Announcements');
    wrap.innerHTML =
      '<div class="hn-list">' + notes.map(function (n) {
        return '<div class="hn-item" data-id="' + n.id + '">' +
          '<a class="hn-link" href="' + n.href + '"' + (n.external ? ' target="_blank" rel="noopener"' : '') + '>' +
            '<img class="hn-img' + (n.round ? ' is-round' : '') + '" src="' + n.img + '" alt="" width="44" height="44" draggable="false" />' +
            '<span class="hn-text"><strong>' + esc(n.title) + '</strong><span>' + esc(n.sub) + ' <b aria-hidden="true">&rarr;</b></span></span>' +
            (n.external ? '<span class="evf-sr"> (opens in a new tab)</span>' : '') +
          '</a>' +
          '<button type="button" class="hn-close" aria-label="Close: ' + esc(n.title) + '">' +
            '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>';
      }).join('') + '</div>' +
      '<button type="button" class="hn-fab" aria-label="Show announcements" aria-expanded="true">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>' +
        '<span class="hn-badge">' + notes.length + '</span></button>';

    const fab = wrap.querySelector('.hn-fab');
    const badge = wrap.querySelector('.hn-badge');
    let foldTimer = null;
    function remaining() { return wrap.querySelectorAll('.hn-item:not(.is-gone)').length; }
    function fold() { if (remaining()) { wrap.classList.add('is-folded'); fab.setAttribute('aria-expanded', 'false'); } }
    function unfold() { wrap.classList.remove('is-folded'); fab.setAttribute('aria-expanded', 'true'); clearTimeout(foldTimer); foldTimer = setTimeout(fold, 10000); }
    function dismiss(item, dir) {
      if (item.classList.contains('is-gone')) return;
      item.classList.add('is-gone', dir === 'left' ? 'to-left' : 'to-right');
      closed.push(item.dataset.id);
      try { sessionStorage.setItem(KEY, JSON.stringify(closed)); } catch (e) { /* ignore */ }
      badge.textContent = remaining();
      setTimeout(function () { item.remove(); if (!remaining()) wrap.remove(); }, 350);
    }
    wrap.addEventListener('click', function (e) {
      const btn = e.target.closest('.hn-close');
      if (btn) { dismiss(btn.closest('.hn-item')); }
    });
    fab.addEventListener('click', function () { if (wrap.classList.contains('is-folded')) unfold(); else { clearTimeout(foldTimer); fold(); } });
    wrap.addEventListener('mouseenter', function () { clearTimeout(foldTimer); });
    wrap.addEventListener('mouseleave', function () { if (!wrap.classList.contains('is-folded')) { clearTimeout(foldTimer); foldTimer = setTimeout(fold, 6000); } });

    // swipe sideways to close (touch / pen / mouse)
    let sw = null;
    wrap.addEventListener('pointerdown', function (e) {
      const item = e.target.closest('.hn-item'); if (!item || e.target.closest('.hn-close')) return;
      sw = { item: item, x: e.clientX, y: e.clientY, dx: 0, h: null, id: e.pointerId };
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (sw.h === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { sw.h = Math.abs(dx) > Math.abs(dy); if (sw.h) sw.item.setPointerCapture(sw.id); }
      if (!sw.h) return;
      sw.dx = dx; sw.item.classList.add('is-drag');
      sw.item.style.transform = 'translateX(' + dx + 'px)'; sw.item.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260));
    });
    function endSwipe() {
      if (!sw) return; const s = sw; sw = null; s.item.classList.remove('is-drag');
      if (s.h && Math.abs(s.dx) > 70) { s.item.style.transform = ''; s.item.style.opacity = ''; dismiss(s.item, s.dx < 0 ? 'left' : 'right'); return; }
      s.item.style.transform = ''; s.item.style.opacity = '';
    }
    wrap.addEventListener('pointerup', endSwipe);
    wrap.addEventListener('pointercancel', endSwipe);
    wrap.addEventListener('click', function (e) { const a = e.target.closest('.hn-link'); if (a && a.closest('.hn-item').classList.contains('is-drag')) e.preventDefault(); }, true);

    setTimeout(function () {
      document.body.appendChild(wrap);
      requestAnimationFrame(function () { requestAnimationFrame(function () { wrap.classList.add('is-in'); }); });
      foldTimer = setTimeout(fold, 10600);   // 10s after the second one appears
    }, 2000);
  });

});
// ---------- Video search: words that mean the same ----------
// One line = one meaning, in Urdu, Roman Urdu and English. A search for any of them finds all of them.
// "_" joins the words of a phrase. Spelling differences (shadi / shaadi) need no entry: those are matched by sound.
const SEARCH_WORDS = {
  same: [
    'نماز نمازیں صلاۃ namaz salah prayer pray salat', 'فجر تہجد fajr tahajjud', 'روزہ روزے roza roze rozay fasting fast', 'رمضان ramadan ramzan ramazan ramadhan',
    'سحری sehri suhoor', 'افطار افطاری iftar iftari', 'حج عمرہ hajj umrah umra', 'قربانی qurbani sacrifice bakra', 'عید eid', 'زکوۃ صدقہ خیرات zakat sadqa sadaqah charity khairat',
    'قرآن قران quran koran', 'سورہ سورت سورۃ surah surat sura', 'دعا دعائیں dua duain duaen supplication', 'درود darood durood salawat salat_o_salam salaat_o_salaam', 'وظیفہ وظیفے وظائف wazifa wazaif wazeefa', 'ذکر zikr dhikr', 'اللہ خدا allah khuda god', 'توبہ استغفار tauba taubah tawbah istighfar repentance forgiveness maghfirat مغفرت معافی',
    'جنت jannat jannah paradise heaven', 'جہنم دوزخ jahannam dozakh hell', 'موت مرنا قبر آخرت death die dying maut mout grave qabar akhirat', 'قیامت qayamat judgement_day doomsday', 'دجال dajjal', 'شیطان ابلیس shaitan shaytan satan iblees iblis', 'جن جنات jinn jinnat', 'جادو نظر jadu nazar magic evil_eye',
    'گناہ گناہوں gunah sin sins', 'اسلام اسلامی islam islamic', 'مسلمان مسلمانوں muslim musalman', 'ایمان عقیدہ iman emaan faith aqeedah belief', 'سیرت seerat seerah sirat', 'نبی رسول نبیوں nabi prophet rasool rasul paighambar پیغمبر', 'محمد مصطفی muhammad mustafa', 'صحابہ صحابی sahaba sahabi companion', 'سنت سنتیں sunnah sunnat', 'حدیث hadith hadees',
    'میلاد ربیع milad mawlid rabi', 'معراج meraj miraj mairaj', 'محرم عاشورہ muharram ashura', 'کربلا karbala', 'حسین امام_حسین hussain husain hussein', 'علی ali maula', 'فاطمہ fatima', 'عائشہ ayesha aisha', 'ابوبکر abu_bakr abubakr', 'عمر umar', 'جمعہ juma jumma friday', 'خطبہ khutba khutbah sermon', 'بیان bayan', 'نعت naat', 'اولیاء ولی auliya wali saint', 'تصوف روحانیت روحانی tasawwuf sufism spirituality spiritual roohani', 'مدینہ madina madinah medina', 'مکہ کعبہ makkah mecca kaaba kaba tawaf طواف',
    'شادی نکاح shadi nikah marriage marry married wedding', 'شوہر خاوند husband shohar khawand', 'بیوی زوجہ wife biwi', 'میاں_بیوی husband_wife mian_biwi miya_biwi couple', 'طلاق talaq divorce', 'رشتہ رشتے رشتوں rishta rishte relationship relation', 'محبت عشق پیار mohabbat ishq pyar love', 'خاندان گھر گھریلو family ghar gharelu home khandan', 'ساس بہو saas bahu mother_in_law in_laws',
    'والدین ماں_باپ parents walidain maa_baap parenting', 'ماں والدہ mother maa mom ammi', 'باپ والد father baap dad abbu', 'اولاد بچے بچوں بچہ aulad bache bachay bachon child children kid kids', 'تربیت پرورش tarbiyat parenting upbringing', 'بیٹی beti daughter', 'بیٹا beta son', 'بہن بھائی sister brother behan bhai', 'عورت عورتیں خواتین لڑکی لڑکیاں aurat khawateen women woman girl girls female ladies', 'مرد لڑکا لڑکے mard man men boy boys larka', 'پردہ حجاب parda hijab', 'حقوق huqooq rights', 'دوست دوستی dost dosti friend friends friendship',
    'لڑائی جھگڑا جھگڑے larai jhagra fight fights argument arguments conflict',
    'کامیابی کامیاب kamyabi kamyab success successful succeed', 'ناکامی ناکام nakami nakam failure fail failed', 'کیریئر career', 'نوکری ملازمت naukri nokri job jobs employment', 'انٹرویو interview', 'کاروبار بزنس karobar business tijarat تجارت entrepreneur startup', 'پیسہ پیسے دولت امیر paisa paise dolat ameer money rich wealth wealthy', 'رزق روزی rizq rizk rozi provision', 'کمائی kamai earning earn income online_earning', 'قرض qarz karz loan debt', 'غربت غریب gharib ghareeb poverty poor',
    'مقصد مقاصد maqsad goal goals purpose aim', 'خواب khwab khuwab dream dreams', 'محنت mehnat hard_work hardwork', 'وقت waqt time', 'ٹائم_مینجمنٹ time_management', 'منصوبہ planning plan mansuba', 'نظم_و_ضبط ڈسپلن discipline', 'سستی کاہلی susti kahili lazy laziness procrastination productivity productive', 'عادت عادتیں عادات adat aadat adatein aadatein habit habits', 'صبح subah subha morning', 'رات raat night', 'لیڈر قیادت leader leadership qayadat', 'فیصلہ فیصلے faisla faisle decision decisions', 'موٹیویشن motivation motivational motivate حوصلہ ہمت hosla himmat courage', 'مہارت سکلز skill skills maharat hunar ہنر',
    'دماغ ذہن دماغی ذہنی dimagh dimag zehn zehan zehen brain mind mental', 'یادداشت حافظہ yaddasht hafza memory', 'توجہ فوکس tawajjo tawajju focus concentration', 'سوچ سوچنا سوچیں soch sochna thinking thought thoughts mindset', 'اوور_تھنکنگ اوورتھنکنگ overthinking over_thinking overthink', 'ڈپریشن اداسی مایوسی udasi mayusi mayoosi depression depressed sad sadness hopeless', 'پریشانی پریشان ٹینشن بے_چینی اینگزائٹی pareshani pareshan tension anxiety anxious worry worried stress stressed', 'سکون اطمینان sukoon sukun itminan peace calm relax', 'خوشی خوش khushi khush happy happiness joy', 'غصہ ghussa gussa anger angry', 'خوف ڈر khauf khof dar fear afraid scared', 'اعتماد خود_اعتمادی aitmad etmad khud_aitmadi confidence confident self_confidence', 'احساس_کمتری ehsas_e_kamtri inferiority inferiority_complex', 'تنہائی اکیلا tanhai akela lonely loneliness alone', 'درد dard pain ache', 'زنا zina adultery', 'جذبات احساسات jazbat ehsasat emotion emotions feelings', 'شخصیت shakhsiyat shaksiyat personality grooming', 'موازنہ مقابلہ muqabla mawazna compare comparing comparison', 'ماضی mazi past regret پچھتاوا pachtawa', 'غلطی غلطیاں ghalti ghaltiyan galti mistake mistakes', 'صبر sabr patience', 'شکر shukar shukr gratitude grateful', 'جھوٹ jhoot jhut lie lies lying', 'غیبت حسد gheebat hasad jealousy envy backbiting', 'تکبر غرور takabbur ghuroor ego pride arrogance', 'زندگی حیات zindagi zindgi life', 'خودکشی khudkushi suicide',
    'صحت تندرستی sehat tandrusti health healthy', 'بیماری بیماریاں مرض bimari bemari disease diseases illness sick', 'علاج ilaj treatment cure', 'کھانا کھانے غذا غذائیں khana khane ghiza food foods eat eating diet', 'پانی pani water drink', 'گوشت gosht meat beef', 'پھل سبزی phal sabzi fruit fruits vegetable vegetables', 'نیند سونا neend nind sleep sleeping insomnia', 'ورزش warzish exercise workout gym fitness', 'وزن موٹاپا wazan motapa weight obesity fat', 'شوگر ذیابیطس sugar shugar diabetes diabetic insulin', 'بلڈ_پریشر blood_pressure', 'دل dil heart', 'جگر jigar liver', 'معدہ پیٹ meda pait stomach digestion', 'بال baal hair', 'جلد skin skincare jild', 'فائدہ فائدے فوائد faida fayda fayde faide fawaid benefit benefits advantages', 'نقصان نقصانات nuqsan nuqsanat harm harms side_effects dangers', 'سردی سردیوں sardi winter cold', 'گرمی گرمیوں garmi summer heat', 'ڈاکٹر doctor',
    'سائنس سائنسی science scientific physics chemistry biology', 'کائنات تخلیق kainat universe creation takhleeq', 'خلا چاند سیارہ khala chand space moon planet mars astronaut nasa', 'زمین zameen earth', 'سورج suraj sun', 'زلزلہ زلزلے zalzala earthquake', 'سیلاب selab sailab flood floods', 'بارش barish rain', 'موسم mausam weather climate', 'جانور janwar animal animals', 'پرندے پرندہ parinda parinde bird birds', 'مچھلی machli whale fish', 'سمندر samundar ocean sea', 'جنگ jang war', 'ایران iran', 'فلسطین غزہ falasteen palestine gaza', 'پاکستان pakistan', 'کراچی karachi', 'لاہور lahore', 'پٹرول پیٹرول petrol fuel', 'مہنگائی معیشت mehngai mehangai inflation economy crisis',
    'اے_آئی مصنوعی_ذہانت ai artificial_intelligence chatgpt', 'روبوٹ robot robots', 'ٹیکنالوجی technology tech', 'موبائل فون سکرین mobile phone smartphone screen', 'سوشل_میڈیا social_media facebook instagram tiktok', 'انٹرنیٹ internet online', 'لت نشہ lat nasha addiction addicted drugs smoking', 'فحش فحاشی porn fahash nofap', 'گیم گیمز game games gaming',
    'نوجوان نوجوانوں جوانی nojawan naujawan nojawano jawani youth young youngsters', 'جین_زی genz gen_z generation_z', 'طالب_علم طلبہ طلباء talib_ilm tulba student students', 'امتحان امتحانات پیپر imtihan exam exams paper papers', 'تیاری tayari taiyari tayyari preparation prepare', 'انجام نتیجہ natija result results', 'تعلیم پڑھائی پڑھنا علم taleem parhai parhna ilm education study studying knowledge learn learning', 'استاد اساتذہ ustad teacher teachers', 'یونیورسٹی university campus', 'سکول اسکول school', 'مدرسہ madrasa madrassa', 'کتاب کتابیں kitab book books',
    'گفتگو بات_چیت guftagu communication speaking talk talking public_speaking', 'کہانی قصہ واقعہ واقعات kahani qissa waqia waqiya waqiat story stories', 'تاریخ tareekh history', 'راز raaz raz secret secrets', 'حقیقت سچ haqeeqat haqiqat sach reality truth real', 'مسئلہ مسائل masla masail problem problems issue issues', 'حل hal solution solutions solve', 'طریقہ طریقے tarika tariqa tareeqa method way ways', 'نصیحت naseehat nasihat advice tips lessons lesson sabaq سبق', 'معجزہ معجزات mojza mojzat miracle miracles', 'مستقبل mustaqbil future', 'دنیا duniya dunya world', 'سوال_جواب سوال jawab sawal question questions qa'
  ],
  // small words that say nothing about the topic
  skip: 'the a an of in on to for is are was be it its this that these those and or with from by at as your you my me we our us i he she they them his her do does did how what why when who which will can if so not no ' +
    'ka ki ke kay kaa ko se say sey mein mai main me hai hain he hy ha ho hota hoti hon hun aur or ya jo wo woh yeh ye kya kia kaise kese kaisay kyun kiyun kyu kab kahan par pe per tak bhi hi nahi nahin na ne karna karne karen karein kare karo kar liye lie apna apni apne ap aap hum tum un us is in un sab ' +
    'کا کی کے کو سے میں ہے ہیں ہو ہوتا ہوتی اور یا جو وہ یہ کیا کیسے کیوں کب کہاں پر پہ تک بھی ہی نہیں نہ نے کرنا کرنے کریں کرے کرو کر لیے لئے اپنا اپنی اپنے آپ ہم تم ان اس سب ایک ' +
    'video videos vedio soban sobaan attari atari ثوبان عطاری ویڈیو ویڈیوز full new latest best'
};

// Search engine for the Videos page. add() takes the videos, find() gives the best matches first.
// Order of trust for one typed word: the same word, the same meaning, the beginning of a word, the same sound, a near spelling.
function videoSearch() {
  const TITLE = 1, TAG = 0.6, TOPIC = 0.4, DESC = 0.32;
  let docs = [], post = new Map(), stems = new Map(), sounds = new Map(), bones = new Map(), sortedWords = [], phrases = [];

  function plain(s) {
    return String(s).toLowerCase().replace(/ﷺ/g, ' ').normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f'’‘`]/g, '')
      .replace(/[يىۓےئ]/g, 'ی').replace(/ك/g, 'ک').replace(/[هةۃھۂۀە]/g, 'ہ').replace(/[أإٱآ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function words(s) { const p = plain(s); return p ? p.split(' ') : []; }
  const isUrdu = function (w) { return /[\u0600-\u06ff]/.test(w); };
  function stem(w) {
    if (isUrdu(w) || w.length < 4) return w;
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
    if (/(ss|us|is)$/.test(w)) return w;
    if (/s$/.test(w)) return w.slice(0, -1);
    if (/ing$/.test(w) && w.length > 6) return w.slice(0, -3);
    if (/ed$/.test(w) && w.length > 5) return w.slice(0, -2);
    return w;
  }
  // Roman Urdu has no fixed spelling: mohabbat / muhabat, zikr / zikar, qurbani / kurbani sound the same
  function sound(w) {
    if (isUrdu(w) || w.length < 4) return w;
    return w.replace(/ee|ii/g, 'i').replace(/oo|ou|uu/g, 'u').replace(/a[iy]|e[iy]/g, 'e').replace(/tch|ch/g, 'C').replace(/sh/g, 'x').replace(/ph/g, 'f').replace(/([kgtdbjz])h/g, '$1')
      .replace(/ck/g, 'k').replace(/[cq]/g, 'k').replace(/w/g, 'v').replace(/y/g, 'i').replace(/o/g, 'u').replace(/(.)\1+/g, '$1').replace(/h$/, '');
  }
  // Only the consonants, the same for Urdu and Roman letters: رزق and rizq are both "rzk"
  const LETTER = { 'ب': 'b', 'پ': 'p', 'ت': 't', 'ٹ': 't', 'ط': 't', 'ث': 's', 'س': 's', 'ص': 's', 'ج': 'j', 'چ': 'C', 'ح': 'h', 'ہ': 'h', 'خ': 'k', 'ق': 'k', 'ک': 'k', 'د': 'd', 'ڈ': 'd', 'ذ': 'z', 'ز': 'z', 'ض': 'z', 'ظ': 'z', 'ژ': 'z', 'ر': 'r', 'ڑ': 'r', 'ش': 'x', 'غ': 'g', 'گ': 'g', 'ف': 'f', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ں': 'n' };
  function bone(w) {
    let out = '';
    if (isUrdu(w)) {
      const v = w.replace(/([بپتٹجچدڈرڑکگ])ہ(?=.)/g, '$1').replace(/ہ$/, '');
      out = (/^[اعی]/.test(v) ? 'a' : /^و/.test(v) ? 'v' : '') + v.replace(/./g, function (c) { return LETTER[c] || ''; });
    } else {
      const s = sound(w.length < 4 ? w + '    ' : w).trim();
      if (/\d/.test(s)) return '';
      out = (/^[aeiu]/.test(s) ? 'a' : /^v/.test(s) ? 'v' : '') + s.replace(/[aeiuv]/g, '');
    }
    return out.replace(/(.)\1+/g, '$1');
  }
  const SKIP = new Set(words(SEARCH_WORDS.skip));
  const isNamePart = function (w) { return w === 'soban' || w === 'attari'; };
  const GROUPS = SEARCH_WORDS.same.map(function (line) { return line.split(' ').map(function (x) { return words(x.replace(/_/g, ' ')); }); });
  const groupsOf = new Map();
  function into(map, k, v) { const a = map.get(k); if (!a) map.set(k, [v]); else if (a[a.length - 1] !== v) a.push(v); }
  GROUPS.forEach(function (g, i) { g.forEach(function (p) { if (p.length === 1) new Set([p[0], stem(p[0]), sound(p[0])]).forEach(function (k) { into(groupsOf, k, i); }); }); });

  // Building is done in small steps, so a slow phone never stands still: add() runs them at once, addSlowly() with pauses.
  // The lists of the last build stay in use until the new ones are complete.
  function* build(list) {   // [{ v, title, tags, topics, desc }]
    const post2 = new Map(), stems2 = new Map(), sounds2 = new Map(), bones2 = new Map(), many = new Map(), shown = new Map();
    const count = function (p, n) { many.set(p, (many.get(p) || 0) + n); };
    const end = function (w) { return !SKIP.has(w) && (w.length > 1 || w === 'z'); };
    for (let i = 0; i < list.length; i++) {
      if (i % 40 === 39) yield;
      const d = list[i], own = new Map();
      const put = function (ws, w) { for (let k = 0; k < ws.length; k++) if (!own.has(ws[k])) own.set(ws[k], w); };
      const t = words(d.title);
      d.text = ' ' + t.join(' ') + ' ';
      put(t, TITLE);
      d.tagText = ' ';
      (d.tags || []).forEach(function (g) { const w = words(g); put(w, TAG); d.tagText += w.join(' ') + ' | '; if (w.length > 1 && w.length < 6 && !w.some(isNamePart)) count(w.join(' '), 1); });
      put(words(d.topics || ''), TOPIC);
      put(words(d.desc || ''), DESC);
      own.forEach(function (w, k) { const a = post2.get(k); if (a) a.push(i, w); else post2.set(k, [i, w]); });
      // short phrases of the titles, for the suggestions
      String(d.title).split(/[|–—:!?.,…()\[\]"“”]+|\s-\s/).forEach(function (part) {
        const p = words(part);
        for (let n = 2; n <= 3; n++) for (let k = 0; k + n < p.length + (n === p.length ? 0 : 1); k++) if (end(p[k]) && end(p[k + n - 1])) count(p.slice(k, k + n).join(' '), 1);
        if (p.length > 1 && p.length < 7) { const k = p.join(' '); count(k, 1.5); if (!shown.has(k)) shown.set(k, part.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '').replace(/\s+/g, ' ').trim()); }
      });
    }
    let n = 0;
    for (const w of post2.keys()) {
      if (++n % 400 === 0) yield;
      into(stems2, stem(w), w); into(sounds2, sound(w), w);
      const b = bone(w);
      if (b.length > 2) into(bones2, b, w);
    }
    yield;
    const sorted2 = Array.from(post2.keys()).sort();
    yield;
    const seen = new Set();
    let ph = [];
    many.forEach(function (x, p) { if (x > 1) ph.push([p, x]); });
    post2.forEach(function (a, w) { if (a.length > 4 && w.length > 2 && !SKIP.has(w) && !/^\d+$/.test(w)) ph.push([w, a.length / 2]); });
    GROUPS.forEach(function (g) { g.forEach(function (p) { if (isUrdu(p[0])) ph.push([p.join(' '), 3]); }); });
    ph = ph.filter(function (x) { return seen.has(x[0]) ? false : (seen.add(x[0]), true); });
    yield;
    ph.sort(function (a, b) { return b[1] - a[1]; });
    docs = list; post = post2; stems = stems2; sounds = sounds2; bones = bones2; sortedWords = sorted2;
    phrases = ph.map(function (x) { return [x[0], shown.get(x[0]) || x[0]]; });
  }
  let job = 0;
  function add(list) { job++; const g = build(list); while (!g.next().done); }
  function addSlowly(list, done) {
    const mine = ++job, g = build(list);
    (function step() {
      if (mine !== job) return;
      const t = performance.now();
      while (performance.now() - t < 8) if (g.next().done) { done(); return; }
      setTimeout(step, 0);
    })();
  }

  // Edit distance, stops early above max (a swap of two neighbours counts as one)
  function near(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    let p2 = [], p1 = [], cur = [];
    for (let j = 0; j <= b.length; j++) p1[j] = j;
    for (let i = 1; i <= a.length; i++) {
      cur = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        let c = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c = Math.min(c, p2[j - 2] + 1);
        cur[j] = c; if (c < low) low = c;
      }
      if (low > max) return 9;
      p2 = p1; p1 = cur;
    }
    return p1[b.length];
  }
  function startsWith(q, most) {
    let lo = 0, hi = sortedWords.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (sortedWords[m] < q) lo = m + 1; else hi = m; }
    const out = [];
    while (lo < sortedWords.length && out.length < most && sortedWords[lo].indexOf(q) === 0) out.push(sortedWords[lo++]);
    return out;
  }

  // Words that belong together ("social media"): together in the title, together in a tag, or at least all of them somewhere
  function phrase(p) {
    const out = new Map(), a = post.get(p[0]), text = ' ' + p.join(' ') + ' ';
    if (!a) return out;
    const rest = p.slice(1).map(function (w) { const s = new Set(), b = post.get(w) || []; for (let k = 0; k < b.length; k += 2) s.add(b[k]); return s; });
    for (let k = 0; k < a.length; k += 2) {
      const d = docs[a[k]];
      if (d.text.indexOf(text) !== -1) out.set(a[k], TITLE);
      else if (d.tagText.indexOf(text) !== -1) out.set(a[k], TAG);
      else if (rest.every(function (s) { return s.has(a[k]); })) out.set(a[k], DESC);
    }
    return out;
  }

  // One typed word -> { video: how well it matches }
  function lookUp(q) {
    const hit = new Map();
    let fixed = '';
    const give = function (w, x) { const a = post.get(w); if (a) for (let k = 0; k < a.length; k += 2) { const s = a[k + 1] * x; if (s > (hit.get(a[k]) || 0)) hit.set(a[k], s); } };
    const same = function (w, x) { give(w, x); (stems.get(stem(w)) || []).forEach(function (y) { give(y, x * 0.95); }); };
    const meaning = function (w, x) {
      const gs = groupsOf.get(w) || groupsOf.get(stem(w)) || groupsOf.get(sound(w)) || [], own = bone(w);
      gs.forEach(function (i) {
        GROUPS[i].forEach(function (p) {
          // the word itself in the other script (نماز / namaz) beats a word that only means the same (prayer)
          if (p.length === 1) { same(p[0], own && bone(p[0]) === own ? Math.min(1, x * 1.2) : x); return; }
          phrase(p).forEach(function (s, d) { if (s * x > (hit.get(d) || 0)) hit.set(d, s * x); });
        });
      });
      return gs.length > 0;
    };
    same(q, 1);
    const known = meaning(q, 0.8);
    if (q.length > 3) (sounds.get(sound(q)) || []).forEach(function (w) { give(w, 0.75); });
    if (q.length > 2) startsWith(q, 40).forEach(function (w) { give(w, 0.7); });
    if (hit.size < 6) { const b = bone(q); if (b.length > 2) (bones.get(b) || []).forEach(function (w) { give(w, 0.6); if (!known && isUrdu(q)) meaning(w, 0.5); }); }
    if (!hit.size && q.length > (isUrdu(q) ? 4 : 3)) {
      const max = q.length > 7 ? 2 : 1;
      let best = max + 1, found = [];
      const tryWord = function (w) { if (w.length < 3 || isUrdu(w) !== isUrdu(q)) return; const n = near(q, w, best > max ? max : best); if (n < best) { best = n; found = [w]; } else if (n === best && n <= max) found.push(w); };
      post.forEach(function (_, w) { tryWord(w); });
      groupsOf.forEach(function (_, w) { if (!post.has(w)) tryWord(w); });
      const size = function (w) { return post.has(w) ? post.get(w).length : 0; };
      found.sort(function (a, b) { return (b[0] === q[0]) - (a[0] === q[0]) || size(b) - size(a); }).slice(0, 4).forEach(function (w, i) { same(w, i ? 0.4 : 0.6); meaning(w, i ? 0.3 : 0.5); });
      if (found.length) fixed = found[0];
    }
    if (!hit.size && q.length > 3) sortedWords.forEach(function (w) { if (w.indexOf(q) !== -1 || (w.length > 3 && q.indexOf(w) !== -1)) give(w, 0.4); });
    return { word: q, hit: hit, fixed: fixed };
  }

  function find(query, typing) {
    const all = words(query);
    let terms = all.filter(function (w) { return !SKIP.has(w); });
    if (typing && terms.length > 1 && terms[terms.length - 1].length < 3) terms.pop();   // only just begun
    if (!terms.length) terms = all;
    terms = Array.from(new Set(terms)).slice(0, 8);
    const none = { list: [], fixed: '' };
    if (!terms.length || !docs.length) return none;
    let looked = terms.map(lookUp);
    // A phrase of the list above ("gen z", "social media") counts as its own meaning
    const joined = ' ' + all.join(' ') + ' ';
    GROUPS.forEach(function (g) {
      const p = g.find(function (x) { return x.length > 1 && joined.indexOf(' ' + x.join(' ') + ' ') !== -1; });
      if (!p) return;
      const hit = new Map();
      const give = function (more, x) { more.forEach(function (s, i) { if (s * x > (hit.get(i) || 0)) hit.set(i, s * x); }); };
      g.forEach(function (x) { give(x.length > 1 ? phrase(x) : lookUp(x[0]).hit, x === p ? 1 : 0.85); });
      if (!hit.size) return;
      const parts = looked.filter(function (l) { return p.indexOf(l.word) !== -1; });
      if (hit.size < 4) parts.forEach(function (l) { l.hit.forEach(function (s, i) { if (!hit.has(i)) hit.set(i, s * 0.4); }); });
      looked = looked.filter(function (l) { return parts.indexOf(l) === -1; }).concat({ word: p.join(' '), hit: hit, fixed: '' });
    });
    const score = new Map(), got = new Map();
    let total = 0;
    looked.forEach(function (l) {
      const rare = Math.log(1 + docs.length / (l.hit.size + 1));   // a rare word says more than a common one
      total += rare;
      l.hit.forEach(function (s, i) { score.set(i, (score.get(i) || 0) + s * rare); got.set(i, (got.get(i) || 0) + rare); });
    });
    const asTyped = terms.length > 1 ? ' ' + terms.join(' ') + ' ' : '';
    const list = [];
    score.forEach(function (s, i) {
      const d = docs[i], part = got.get(i) / total;
      s = s / total * (0.35 + 0.65 * part);                        // videos with all the words come before videos with some of them
      if (asTyped && d.text.indexOf(asTyped) !== -1) s *= 1.35;
      list.push([d.v, s * (1 + 0.05 * Math.log10((d.v.views || 0) + 1)), part]);
    });
    list.sort(function (a, b) { return b[1] - a[1]; });
    const floor = list.length ? list[0][1] * 0.2 : 0;
    const fixedTerms = looked.map(function (l) { return l.fixed || l.word; });
    return {
      list: list.filter(function (x) { return x[1] >= floor; }).map(function (x) { return x[0]; }),
      fixed: looked.some(function (l) { return l.fixed; }) ? fixedTerms.join(' ') : ''
    };
  }

  // What the visitor may be about to type
  function complete(query, most) {
    const q = plain(query), out = [];
    if (!q) return out;
    const mid = ' ' + q, seen = [];
    for (let pass = 0; pass < 2 && out.length < most; pass++) {
      for (let k = 0; k < phrases.length && out.length < most; k++) {
        const p = phrases[k][0];
        if (p === q || (pass ? p.indexOf(mid) === -1 : p.indexOf(q) !== 0)) continue;
        // skip near copies ("habit" next to "habits", "brain fog" next to "clear brain fog")
        const key = p.split(' ').map(stem).join(' ');
        if (key === q.split(' ').map(stem).join(' ') || seen.some(function (s) { return s.indexOf(key) !== -1 || key.indexOf(s) === 0; })) continue;
        seen.push(key); out.push(phrases[k][1]);
      }
    }
    return out;
  }
  return { add: add, addSlowly: addSlowly, find: find, complete: complete, plain: plain, ready: function () { return docs.length > 0; } };
}

// ---- Video library (videos page): search, topics, playlists, click-to-play ----
// The list lives in /data/videos.json and is fetched only on this page, so the
// rest of the site never downloads it. Thumbnails load lazily and the YouTube
// player loads only when a video is opened.
part(function videoLibrary() {
  const app = document.getElementById('vl-app');
  if (!app) return;

  // ---------- data & settings ----------
  const TOPICS = [
    { k: 'youth', label: 'Youth & Gen Z', re: /youth|gen ?z|student|universit|young|teen|nojawan|naujawan/ },
    { k: 'success', label: 'Success & Career', re: /success|motivat|dream|goal|career|job|business|win |winner|promotion|discipline|productiv|potential|failure|money|rich|rizq|kamai|planning|interview|leader/ },
    { k: 'mind', label: 'Self-Growth', re: /mind|happi|lonel|compar|past|mistake|narciss|inferior|confiden|fear|habit|morning|wasting|personality|grooming|design your life|brain|focus|overthink|anger|emotion|self|life|stress|depress|anxiety/ },
    { k: 'family', label: 'Family & Marriage', re: /marri|parent|child|kids|mother|father|family|husband|wife|nikah|daughter|\bson\b|home/ },
    { k: 'women', label: 'For Women', re: /women|woman|girl|female|sister|khawateen|ladies/ },
    { k: 'ai', label: 'AI & Tech', re: /\bai\b|technolog|\btech|social media|mobile|phone|internet|robot|digital|screen|instagram|tiktok|gadget/ },
    { k: 'science', label: 'Science & World', re: /science|creation|universe|mars|space|plastic|wonder|planet|earth|moon|research|bird|mosquito|weather|climate|earthquake|\bwar\b|crisis|tragedy|fire|petrol|explained|bomber|rain/ },
    { k: 'health', label: 'Health', re: /health|disease|food|eating|sleep|doctor|liver|diet|diabet|insulin|skincare|benefit|fayde|exercise|body/ },
    { k: 'seerat', label: 'Seerat & Prophets', re: /seerat|prophet|nabi|sahaba|ﷺ|rasool|mustafa|madina|rabi|milad|hazrat|karbala|hussain|ashura|stories/ },
    { k: 'deen', label: 'Quran & Deen', re: /quran|allah|dua|namaz|salah|prayer|fajr|ramadan|ramzan|rajab|juma|darood|bayan|islam|deen|jannah|jannat|tauba|tawbah|istighfar|shab|hajj|zakat|iman|akhirat|death|qabar|muharram|eid|dajjal|yajooj|qayamat|surah|laylat|iftar|naat|durood/ }
  ];
  const CH_NAME = ['Soban Attari', 'Soban Attari Speeches', 'Soban Attari Shorts'];
  const CH = [
    { av: '/brand_assets/yt-avatar-main.webp', subs: '1.03M', yt: 'https://www.youtube.com/@SobanAttari26' },
    { av: '/brand_assets/yt-avatar-speeches.webp', subs: '76.6K', yt: 'https://www.youtube.com/@SobanAttariSpeeches26' },
    { av: '/brand_assets/yt-avatar-shorts.webp', subs: '158K', yt: 'https://www.youtube.com/@sobanattarishorts26' }
  ];
  function avatar(ch, size) { return '<img class="vl-av" src="' + CH[ch].av + '" alt="" width="' + size + '" height="' + size + '" loading="lazy" decoding="async" />'; }
  const TABS = [{ k: '', label: 'Videos' }, { k: 'reels', label: 'Reels' }, { k: 'playlists', label: 'Playlists' }, { k: 'favs', label: 'Saved' }];
  const POPULAR = ['Marriage', 'نماز', 'Success', 'Overthinking', 'بچوں کی تربیت', 'Rizq', 'AI', 'Karbala'];
  // Videos a list starts with; its button then brings STEP more each time and always says how many are left
  const PAGE = window.matchMedia('(min-width: 1000px)').matches ? 24 : 12, STEP = 50;
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l8.5 6L6 18zM16 6h2.5v12H16z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6l-8.5 6L18 18zM5.5 6H8v12H5.5z" fill="currentColor"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    fs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 108-8H8M8 1L4.5 4 8 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h13M3 11h13M3 16h8M17 14v7l5-3.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.6 0 2.8-1.2 3.8-2.8M14 9.6C15 8 16.2 7 17.5 7H21M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 011 1v16l-6.5-4.6L5.5 20.5v-16a1 1 0 011-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    done: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const $ = function (id) { return document.getElementById(id); };
  const els = {
    bar: $('vl-bar'), cancel: $('vl-cancel'), form: $('vl-search'), q: $('vl-q'), clear: $('vl-clear'), suggest: $('vl-suggest'),
    tabs: $('vl-tabs'), watch: $('vl-watch'), view: $('vl-view'), info: $('vl-winfo'), side: $('vl-side'), toast: $('vl-toast'),
    vp: $('vp'), poster: $('vp-poster'), posterImg: $('vp-poster-img'), playBtn: $('vp-play'), msg: $('vp-msg'), next: $('vp-next')
  };

  function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  let hist = load('vl-hist', {});      // id -> [seconds, duration, timestamp]
  let recent = load('vl-recent', []);  // searches
  let favs = load('vl-favs', []);      // favourite video ids, newest first
  function isFav(id) { return favs.indexOf(id) !== -1; }
  function toggleFav(id) {
    const v = BY_ID[id], on = !isFav(id), before = favs;
    favs = on ? [id].concat(favs).slice(0, 300) : favs.filter(function (x) { return x !== id; });
    showFav(id, true);
    if (on) toast('Saved', 'View', function () { go({ tab: 'favs' }); }, v);
    else toast('Removed from Saved', 'Undo', function () { favs = before; showFav(id); }, v);
  }
  function showFav(id, pop) {
    store('vl-favs', favs);
    if (!pop && !els.view.hidden && readRoute().tab === 'favs') viewSaved();   // Undo while the saved list is open
    document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', isFav(id) ? 'true' : 'false');
      b.querySelector('span').textContent = isFav(id) ? 'Saved' : 'Save';
      b.classList.remove('is-pop');
      if (pop) { void b.offsetWidth; b.classList.add('is-pop'); }
    });
  }
  function favList() { return favs.map(function (id) { return BY_ID[id]; }).filter(Boolean); }

  let ALL = [], BY_ID = {}, PLAYLISTS = [], PL_BY_ID = {}, REELS = [];

  function norm(s) { return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); }
  function fmtViews(n) { if (!n) return ''; if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M views'; if (n >= 1e3) return Math.round(n / 1e3) + 'K views'; return n + ' views'; }
  function ago(d) {
    if (!d) return '';
    const days = Math.max(0, Math.round((Date.now() - new Date(d + 'T12:00:00').getTime()) / 864e5));
    if (days < 1) return 'today';
    if (days < 7) return days + (days === 1 ? ' day ago' : ' days ago');
    if (days < 30) { const w = Math.round(days / 7); return w + (w === 1 ? ' week ago' : ' weeks ago'); }
    if (days < 365) { const m = Math.round(days / 30); return m + (m === 1 ? ' month ago' : ' months ago'); }
    const y = Math.round(days / 365); return y + (y === 1 ? ' year ago' : ' years ago');
  }
  function clock(s) {
    s = Math.max(0, Math.floor(s || 0));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }
  function topicOf(v) { return TOPICS.find(function (x) { return v.tp.indexOf(x.k) !== -1; }); }
  function thumb(id, q) { return 'https://i.ytimg.com/vi/' + id + '/' + (q || 'mqdefault') + '.jpg'; }
  function byDate(a, b) { return (b.date || '').localeCompare(a.date || ''); }
  function byViews(a, b) { return b.views - a.views; }
  function seconds(d) { return (d || '').split(':').reduce(function (a, x) { return a * 60 + (+x || 0); }, 0); }
  function facts(v) { return [fmtViews(v.views), ago(v.date)].filter(Boolean).join(' · '); }
  function nameOf(v) { return norm(shortTitle(v.t)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }   // the same talk is sometimes uploaded twice
  // "Title | More words" -> "Title" on the cards, when the first part says enough by itself. The open video shows it all.
  function shortTitle(t) {
    const first = t.split('|')[0].trim();
    return (first.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’]*/gu) || []).length >= 4 ? first : t;
  }
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ---------- routing ----------
  function readRoute() {
    const p = new URLSearchParams(location.search);
    return { v: p.get('v') || '', list: p.get('list') || '', topic: p.get('topic') || '', q: p.get('q') || '', tab: p.get('tab') || '', sort: p.get('sort') || '' };
  }
  function url(r) {
    const p = new URLSearchParams();
    ['v', 'list', 'topic', 'q', 'tab', 'sort'].forEach(function (k) { if (r[k]) p.set(k, r[k]); });
    const s = p.toString();
    return '/videos/' + (s ? '?' + s : '');
  }
  function watchUrl(id, list) { return url({ v: id, list: list }); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function go(r, replace) {
    if (history.state && history.state.vlSearch) replace = true;   // the search screen makes way for what was picked in it
    if (!replace) history.replaceState(Object.assign({}, history.state, { vlY: window.scrollY }), '');
    history[replace ? 'replaceState' : 'pushState']({ vlY: 0 }, '', url(r));
    render(false);
  }
  window.addEventListener('popstate', function (e) { if (searchClosedOnBack() || closeReelsOnBack()) return; render(true, e.state && e.state.vlY); });

  // SPA navigation for every in-page link (real hrefs keep "open in new tab" and sharing working)
  app.addEventListener('click', function (e) {
    const a = e.target.closest('a[href^="/videos/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    e.preventDefault();
    const u = new URL(a.href, location.href);
    const p = u.searchParams;
    go({ v: p.get('v') || '', list: p.get('list') || '', topic: p.get('topic') || '', q: p.get('q') || '', tab: p.get('tab') || '', sort: p.get('sort') || '' });
  });

  // ---------- small UI helpers ----------
  let toastTimer = null;
  function toast(msg, action, fn, v) {   // v: the video it is about, shown small with its name
    els.toast.innerHTML = (v ? '<span class="vl-toast-img"><img src="' + thumb(v.id) + '" alt="" width="320" height="180" /></span>' : '') +
      '<span class="vl-toast-txt"><b>' + (v && action === 'View' ? ICON.done : '') + esc(msg) + '</b>' + (v ? '<small dir="auto">' + esc(shortTitle(v.t)) + '</small>' : '') + '</span>' +
      (action ? '<button type="button">' + esc(action) + '</button>' : '');
    els.toast.classList.toggle('has-video', !!v);
    clearTimeout(hideToast.t);
    els.toast.hidden = false;
    requestAnimationFrame(function () { els.toast.classList.add('is-on'); });
    if (action) els.toast.querySelector('button').onclick = function () { fn(); hideToast(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 5000 : 2600);
  }
  function hideToast() { clearTimeout(toastTimer); els.toast.classList.remove('is-on'); hideToast.t = setTimeout(function () { els.toast.hidden = true; }, 300); }

  function share(v) {
    // Only the YouTube link is shared, so the preview shows the YouTube video
    const yt = 'https://www.youtube.com/watch?v=' + v.id;
    if (navigator.share) { navigator.share({ title: v.t, text: v.t, url: yt }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(yt) : Promise.reject()).then(function () { toast('YouTube link copied'); }, function () { toast(yt); });
  }

  // ---------- cards ----------
  // A big preview: sharper covers on sharper screens. An upright video keeps the cover YouTube makes for wide places: nothing is cut
  function card(v, list, opts) {
    const h = hist[v.id], prog = h && h[1] ? Math.min(1, h[0] / h[1]) : 0;
    const more = (opts && opts.resume ? ['<b>Continue watching</b>', clock(h[1] - h[0]) + ' left'] : [esc(CH_NAME[v.ch]), facts(v)]).filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('');
    return '<a class="vl-card" href="' + watchUrl(v.id, list) + '" data-v="' + v.id + '">' +
      '<span class="vl-thumb"><img ' + (v.tall ? 'src="' + thumb(v.id) + '"'
        : 'src="' + thumb(v.id, 'hqdefault') + '" srcset="' + thumb(v.id) + ' 320w, ' + thumb(v.id, 'hqdefault') + ' 480w, ' + thumb(v.id, 'sddefault') + ' 640w" sizes="' + (opts && opts.side ? '(min-width: 1000px) 200px' : '(min-width: 1400px) 24vw, (min-width: 1000px) 31vw') + ', (min-width: 600px) 46vw, 100vw"') +
        ' alt="" loading="lazy" decoding="async" width="320" height="180" />' +
        (v.d ? '<span class="vl-dur">' + esc(v.d) + '</span>' : '') +
        (prog > 0.02 ? '<span class="vl-prog"><i style="transform:scaleX(' + prog.toFixed(3) + ')"></i></span>' : '') + '</span>' +
      '<span class="vl-body">' + avatar(v.ch, 40) + '<span class="vl-txt"><span class="vl-t" dir="auto">' + esc(opts && opts.full ? v.t : shortTitle(v.t)) + '</span>' +
        '<span class="vl-m">' + more + '</span></span></span>' +
    '</a>';
  }
  // YouTube answers with a tiny grey picture when a video has no "sd" cover
  app.addEventListener('load', function (e) {
    const img = e.target;
    if (img.tagName === 'IMG' && img.srcset && img.naturalWidth < 130 && img.clientWidth > 130) { img.removeAttribute('srcset'); }
  }, true);
  function plCard(p) {
    return '<a class="vl-pl" href="' + url({ list: p.id }) + '">' +
      '<span class="vl-pl-img"><span class="vl-pl-stack" aria-hidden="true"></span><img src="' + thumb(p.ids[0], 'hqdefault') + '" alt="" loading="lazy" decoding="async" width="320" height="180" />' +
      '<span class="vl-pl-n">' + ICON.list + p.ids.length + ' videos</span></span>' +
      '<span class="vl-pl-t">' + esc(p.t) + '</span></a>';
  }
  function row(title, sub, items, more, id, cls) {
    return '<section class="vl-shelf" aria-labelledby="' + id + '"><div class="container">' +
      '<div class="vl-shelf-head"><div><h2 class="vl-h2" id="' + id + '">' + title + '</h2>' + (sub ? '<p class="vl-shelf-sub">' + sub + '</p>' : '') + '</div>' +
      (more ? '<a class="vl-see" href="' + more + '">See all' + ICON.right + '</a>' : '') + '</div>' +
      '<div class="vl-row-wrap"><button type="button" class="vl-arrow vl-arrow-l" data-scroll="-1" aria-label="Scroll left">' + ICON.left + '</button>' +
      '<div class="vl-row' + (cls ? ' ' + cls : '') + '">' + items + '</div>' +
      '<button type="button" class="vl-arrow vl-arrow-r" data-scroll="1" aria-label="Scroll right">' + ICON.right + '</button></div></div></section>';
  }

  // Grid: a button brings the next STEP videos and says how many are still left
  function grid(list, opts) {
    opts = opts || {};
    return '<div class="' + (opts.cls || 'vl-grid') + '" data-grid></div>' +
      (list.length ? '' : opts.empty || '<p class="vl-empty">No videos here yet.</p>') +
      '<div class="vl-more-wrap" data-more hidden><p class="vl-left"></p><button type="button" class="vl-more"></button></div>';
  }
  let shownOf = {}, keepShown = 0;   // how many videos each list had open: Back shows as many again
  function mountGrid(list, listId, opts) {
    const g = els.view.querySelector('[data-grid]');
    if (!g) return;
    const make = (opts && opts.card) || function (v) { return card(v, listId, opts); }, size = (opts && opts.size) || PAGE;
    const wrap = els.view.querySelector('[data-more]'), more = wrap.querySelector('button'), key = lastRouteKey, what = (opts && opts.name) || 'video';
    let shown = 0;
    function add(n) {
      const next = list.slice(shown, shown + n);
      g.insertAdjacentHTML('beforeend', next.map(make).join(''));
      shown += next.length;
      shownOf[key] = shown;
      const left = list.length - shown;
      wrap.hidden = !left;
      wrap.querySelector('p').innerHTML = '<b>' + countOf(left, what) + '</b> still to see';
      more.innerHTML = '<span>Show ' + (left > STEP ? STEP + ' more' : left > 1 ? 'the last ' + left : 'the last one') + '</span>' + ICON.down;
      reelImgFix(g);
    }
    add(Math.max(size, keepShown));
    keepShown = 0;
    more.onclick = function () {
      const first = shown;
      add(STEP);
      const c = g.children[first];
      if (c && c.focus) c.focus({ preventScroll: true });
    };
  }

  // ---------- views ----------
  // The front page shows how much is here: the latest four big on top, the other new uploads, the visitor's own videos,
  // every playlist, reels, the most watched, and then the rest of the library, STEP at a time.
  // That last part comes in a new order on every visit: first what people liked most (mostly of the last two years),
  // then every other video has its turn.
  let feed = null, reelMix = null, cont = [], popped = false, bbTimer = null;
  let firstLately = load('vl-first', []);   // what stood first on the last visits
  function mixed(list, fresh) {
    const from = new Date(Date.now() - 730 * 864e5).toISOString().slice(0, 10);
    const ranked = list.slice().sort(byViews), top = [], isTop = {};
    const take = function (ok, n) { ranked.some(function (v) { if (n < 1) return true; if (ok(v)) { top.push(v); isTop[v.id] = true; n--; } return false; }); };
    const goodLength = function (v) { return v.reel || (!v.tall && seconds(v.d) >= 120 && seconds(v.d) <= 4800); };
    take(function (v) { return v.date >= from && goodLength(v); }, 150);
    take(function (v) { return v.date < from && goodLength(v); }, 70);
    const good = shuffled(top), rest = shuffled(list.filter(function (v) { return !isTop[v.id]; }));
    const waiting = good.filter(function (v) { return firstLately.indexOf(v.id) !== -1; });
    const pool = [good.filter(function (v) { return waiting.indexOf(v) === -1; }).concat(waiting), rest];
    const out = [], used = {}, twice = [];
    while (pool[0].length || pool[1].length) {
      const p = pool[out.length < 24 || out.length % 3 === 0 ? 0 : 1], q = p.length ? p : pool[0].length ? pool[0] : pool[1];
      // no two neighbours on the same topic, as far as possible
      const near = out.slice(-2).map(topicOf);
      let i = 0;
      while (i < 8 && i < q.length - 1 && near.indexOf(topicOf(q[i])) !== -1) i++;
      const v = q.splice(i < 8 && i < q.length ? i : 0, 1)[0], n = nameOf(v);
      if (used[n]) { twice.push(v); continue; }
      used[n] = true; out.push(v);
    }
    const all = out.concat(twice);
    if (fresh) {
      firstLately = firstLately.concat(all.slice(0, 24).map(function (v) { return v.id; })).slice(-96);
      store('vl-first', firstLately);
    }
    return all;
  }
  function unfinished() {   // videos the visitor left in the middle, the last one first
    return Object.keys(hist).filter(function (id) { const h = hist[id]; return BY_ID[id] && !BY_ID[id].reel && h[1] && h[0] > 30 && h[0] / h[1] < 0.92 && Date.now() - h[2] < 30 * 864e5; })
      .sort(function (a, b) { return hist[b][2] - hist[a][2]; }).slice(0, 10).map(function (id) { return BY_ID[id]; });
  }
  function viewHome() {
    if (!feed) feed = mixed(ALL, true);
    if (!reelMix) reelMix = mixed(REELS);
    if (!popped) cont = unfinished();   // Back shows the same list as before
    const newest = ALL.slice().sort(byDate), used = {};
    const top = newest.filter(function (v) { return !v.tall; }).slice(0, 4);   // upright covers are too narrow for the big picture
    const use = function (v) { used[v.id] = true; };
    const fresh = function (v) { return !used[v.id]; };
    top.forEach(use);
    const latest = newest.filter(fresh).slice(0, 12);
    latest.forEach(use);
    const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
    const popular = ALL.filter(function (v) { return v.date >= yearAgo && !v.tall && fresh(v); }).sort(byViews).slice(0, 12);
    popular.forEach(use);
    const favourites = favList(), rest = feed.filter(fresh);
    const cards = function (list, opts) { return list.map(function (v) { return card(v, '', opts); }).join(''); };
    const total = function (n, label, tab) { return '<a href="' + url({ tab: tab }) + '"><b>' + n.toLocaleString('en') + '</b> ' + label + '</a>'; };
    els.view.innerHTML = billboard(top) +
      '<div class="container"><p class="vl-total">' + total(ALL.length, 'videos', 'all') + total(REELS.length, 'reels', 'reels') + total(PLAYLISTS.length, 'playlists', 'playlists') + '</p></div>' +
      row('Latest uploads', '', cards(latest), url({ tab: 'all' }), 'vl-s-latest') +
      (favourites.length ? row('Your favourites', '', cards(favourites.slice(0, 12)), url({ tab: 'favs' }), 'vl-s-favs') : '') +
      (cont.length ? row('Continue watching', '', cards(cont, { resume: true }), '', 'vl-s-cont') : '') +
      '<section class="vl-shelf" aria-labelledby="vl-s-pl"><div class="container"><div class="vl-shelf-head"><h2 class="vl-h2" id="vl-s-pl">Playlists</h2></div>' +
        '<div class="vl-grid vl-grid-pl vl-grid-pl5">' + PLAYLISTS.map(plCard).join('') + '</div></div></section>' +
      (reelMix.length ? row('Reels', '', reelMix.slice(0, 16).map(reelCard).join(''), url({ tab: 'reels' }), 'vl-s-reels', 'vl-row-reels') : '') +
      row('Most watched this year', '', cards(popular), url({ tab: 'all', sort: 'views' }), 'vl-s-pop') +
      '<section class="vl-shelf vl-rest" aria-labelledby="vl-s-rest"><div class="container"><div class="vl-shelf-head"><div><h2 class="vl-h2" id="vl-s-rest">More videos</h2><p class="vl-shelf-sub">' +
        countOf(rest.length, 'video') + ' to explore</p></div><a class="vl-see" href="' + url({ tab: 'all' }) + '">See all' + ICON.right + '</a></div>' + grid(rest) + '</div></section>';
    mountGrid(rest);
    reelImgFix(els.view);
    startBillboard();
  }

  // The latest uploads, big: the cover beside the words on computers, above them on phones. It turns by itself until touched.
  function billboard(list) {
    return '<section class="vl-bb" aria-label="Latest uploads"><div class="vl-bb-track" id="vl-bb-track">' + list.map(function (v, i) {
      return '<article class="vl-bb-slide" data-i="' + i + '"><a class="vl-bb-img" href="' + watchUrl(v.id) + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + thumb(v.id, 'maxresdefault') + '" data-fallback="' + thumb(v.id, 'hqdefault') + '" alt="" ' + (i ? 'loading="lazy" ' : 'fetchpriority="high" ') + 'decoding="async" width="1280" height="720" />' +
        (v.d ? '<span class="vl-dur">' + esc(v.d) + '</span>' : '') + '</a>' +
        '<div class="vl-bb-txt"><p class="vl-bb-kick">Latest upload</p><h2 class="vl-bb-t" dir="auto">' + esc(shortTitle(v.t)) + '</h2>' +
        '<p class="vl-bb-m">' + [esc(CH_NAME[v.ch]), facts(v)].filter(Boolean).join(' · ') + '</p>' +
        '<a class="vl-btn vl-btn-play" href="' + watchUrl(v.id) + '">' + ICON.play + 'Play<span class="evf-sr"> ' + esc(shortTitle(v.t)) + '</span></a></div></article>';
    }).join('') + '</div><div class="vl-bb-dots" id="vl-bb-dots">' +
      list.map(function (v, i) { return '<button type="button" data-dot="' + i + '" aria-label="Show latest upload ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('') + '</div></section>';
  }
  function startBillboard() {
    const track = $('vl-bb-track'), dots = $('vl-bb-dots');
    stop();
    if (!track) return;
    const slides = track.children;
    let cur = 0;
    track.querySelectorAll('img[data-fallback]').forEach(function (img) {
      const other = function () { if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback; };
      img.addEventListener('error', other, { once: true });
      img.addEventListener('load', function () { if (img.naturalWidth < 200) other(); });   // YouTube sends a tiny grey picture when there is no big cover
    });
    function stop() { clearInterval(bbTimer); bbTimer = null; }
    function show(i) { cur = (i + slides.length) % slides.length; track.scrollTo({ left: slides[cur].offsetLeft - (track.clientWidth - slides[cur].offsetWidth) / 2, behavior: 'smooth' }); }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (!x.isIntersecting) return;
          cur = Number(x.target.dataset.i);
          dots.querySelectorAll('button').forEach(function (b, k) { if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        });
      }, { root: track, threshold: 0.6 });
      Array.prototype.forEach.call(slides, function (s) { io.observe(s); });
    }
    dots.onclick = function (e) { const b = e.target.closest('[data-dot]'); if (b) { stop(); show(Number(b.dataset.dot)); } };
    ['pointerdown', 'focusin', 'wheel'].forEach(function (t) { track.addEventListener(t, stop, { passive: true }); });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    bbTimer = setInterval(function () {
      if (!track.isConnected) stop();
      else if (!document.hidden && els.watch.hidden && window.scrollY < 300) show(cur + 1);
    }, 6000);
  }

  function header(title, sub, extra) {
    return '<header class="vl-phead"><div class="container"><h2 class="vl-phead-t">' + title + '</h2>' + (sub ? '<p class="vl-phead-s">' + sub + '</p>' : '') + (extra || '') + '</div></header>';
  }
  function sortSelect(r) {
    return '<label class="vl-sort"><span class="evf-sr">Sort videos</span><select data-sort>' + (r.q ? '<option value="">Best match</option><option value="new"' + (r.sort === 'new' ? ' selected' : '') + '>Latest</option>' : '<option value="">Latest</option>') + '<option value="views"' + (r.sort === 'views' ? ' selected' : '') + '>Most viewed</option><option value="old"' + (r.sort === 'old' ? ' selected' : '') + '>Oldest</option></select></label>';
  }
  function sorted(list, s) {
    list = list.slice();
    if (s === 'views') return list.sort(byViews);
    if (s === 'old') return list.sort(function (a, b) { return byDate(b, a); });
    return list.sort(byDate);
  }
  function countOf(n, one) { return n.toLocaleString('en') + ' ' + one + (n === 1 ? '' : 's'); }
  function listView(title, list, r) {
    els.view.innerHTML = header(title) + '<section class="vl-shelf"><div class="container"><div class="vl-tools"><p class="vl-count">' + countOf(list.length, 'video') + '</p>' + sortSelect(r) + '</div>' + grid(list) + '</div></section>';
    mountGrid(sorted(list, r.sort));
  }
  function viewSaved() {
    const list = favList();
    els.view.innerHTML = '<section class="vl-shelf"><div class="container"><h2 class="evf-sr">Saved videos</h2>' + (list.length ? '<div class="vl-tools"><p class="vl-count">' + countOf(list.length, 'saved video') + '</p></div>' : '') +
      grid(list, { empty: '<div class="vl-none">' + ICON.save + '<p>No saved videos yet</p><small>Open a video and tap Save. It will wait for you here.</small><a class="vl-btn vl-btn-play" href="/videos/">Find a video</a></div>' }) + '</div></section>';
    mountGrid(list);
  }

  // Best matches first (see videoSearch). Never an empty page: with no match at all the most watched videos are offered.
  let foundReels = null;   // the reels of the last search, so swiping stays inside the results
  function viewSearch(r) {
    needIndex();
    const res = finder.find(r.q);
    let vids = res.list.filter(function (v) { return !v.reel; });
    const reels = foundReels = res.list.filter(function (v) { return v.reel; });
    const none = !res.list.length;
    if (none) vids = ALL.slice().sort(byViews).slice(0, 24);
    const chips = '<div class="vl-chips vl-chips-sm">' + POPULAR.map(function (p) { return '<a class="vl-chip" href="' + url({ q: p }) + '">' + esc(p) + '</a>'; }).join('') + '</div>';
    const total = [vids.length ? vids.length.toLocaleString('en') + (vids.length === 1 ? ' video' : ' videos') : '', reels.length ? '<a href="#vl-s-qreels" data-to-reels>' + reels.length.toLocaleString('en') + (reels.length === 1 ? ' reel' : ' reels') + '</a>' : ''].filter(Boolean).join(' · ');
    let html = none ? header('No video for “<bdi>' + esc(r.q) + '</bdi>”', 'Try another word, in Urdu, Roman Urdu or English. Or start with one of these:', chips)
      : '<h2 class="evf-sr">Results for “' + esc(r.q) + '”</h2>';   // the words are in the search box above, so the videos start at once
    if (vids.length) html += '<section class="vl-shelf"><div class="container"><div class="vl-tools">' + (none ? '<p class="vl-count">Most watched videos</p>' : '<p class="vl-count">' + total + (res.fixed ? '<small>Showing results for “<bdi>' + esc(res.fixed) + '</bdi>”</small>' : '') + '</p>' + sortSelect(r)) + '</div>' + grid(vids) + '</div></section>';
    if (reels.length) html += row('Reels', vids.length ? '' : 'Short reminders on “' + esc(r.q) + '”', reels.slice(0, 24).map(reelCard).join(''), '', 'vl-s-qreels', 'vl-row-reels');
    // Only a few matches: add more on the same topics
    if (!none && vids.length < 8) {
      const tp = {};
      res.list.slice(0, 5).forEach(function (v) { v.tp.forEach(function (k) { tp[k] = true; }); });
      const more = ALL.filter(function (v) { return vids.indexOf(v) === -1 && v.tp.some(function (k) { return tp[k]; }); }).sort(byViews).slice(0, 12);
      if (more.length) html += row('You may also like', '', more.map(function (v) { return card(v); }).join(''), '', 'vl-s-qmore');
    }
    els.view.innerHTML = html;
    if (vids.length) mountGrid(r.sort && !none ? sorted(vids, r.sort) : vids, '', { full: true });
    reelImgFix(els.view);
  }
  function viewTopic(r) {   // no longer in the menu; old links still work
    const t = TOPICS.find(function (x) { return x.k === r.topic; });
    if (!t) return viewHome();
    listView(esc(t.label), ALL.filter(function (v) { return v.tp.indexOf(t.k) !== -1; }), r);
  }
  function viewPlaylist(r) {
    const p = PL_BY_ID[r.list];
    if (!p) return viewHome();
    const vids = p.ids.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    const total = vids.reduce(function (s, v) { return s + seconds(v.d); }, 0);
    els.view.innerHTML = '<header class="vl-plhead"><img class="vl-plhead-bg" src="' + thumb(p.ids[0], 'hqdefault') + '" alt="" />' +
      '<div class="container vl-plhead-in"><a class="vl-plhead-link" href="' + watchUrl(vids[0].id, p.id) + '" aria-label="Play all"><img class="vl-plhead-cover" src="' + thumb(p.ids[0], 'hqdefault') + '" alt="" width="480" height="270" /><span class="vl-play">' + ICON.play + '</span></a>' +
      '<div><h2 class="vl-phead-t">' + esc(p.t) + '</h2>' +
      '<p class="vl-phead-s">' + vids.length + ' videos · ' + (total >= 3600 ? Math.floor(total / 3600) + ' hr ' : '') + Math.round((total % 3600) / 60) + ' min</p>' +
      '<div class="vl-acts"><a class="vl-btn vl-btn-play" href="' + watchUrl(vids[0].id, p.id) + '">' + ICON.play + 'Play all</a>' +
      '<button type="button" class="vl-btn vl-btn-ghost" data-shuffle="' + p.id + '">' + ICON.shuffle + '<span>Shuffle</span></button></div></div></div></header>' +
      '<section class="vl-shelf"><div class="container"><ol class="vl-list">' + vids.map(function (v, n) { return listItem(v, p.id, n + 1); }).join('') + '</ol></div></section>';
  }
  function listItem(v, listId, n, current) {
    const h = hist[v.id], prog = h && h[1] ? Math.min(1, h[0] / h[1]) : 0;
    return '<li><a class="vl-li' + (current ? ' is-current' : '') + '" href="' + watchUrl(v.id, listId) + '" data-v="' + v.id + '"' + (current ? ' aria-current="true"' : '') + '>' +
      (n ? '<span class="vl-li-n">' + (current ? ICON.play : n) + '</span>' : '') +
      '<span class="vl-li-img"><img src="' + thumb(v.id) + '" alt="" loading="lazy" decoding="async" width="320" height="180" />' + (v.d ? '<span class="vl-dur">' + esc(v.d) + '</span>' : '') +
      (prog > 0.02 ? '<span class="vl-prog"><i style="transform:scaleX(' + prog.toFixed(3) + ')"></i></span>' : '') + '</span>' +
      '<span class="vl-li-txt"><span class="vl-li-t">' + esc(v.t) + '</span><span class="vl-li-m">' + [fmtViews(v.views), ago(v.date)].filter(Boolean).join(' · ') + '</span></span></a></li>';
  }
  function viewPlaylists() {
    els.view.innerHTML = '<section class="vl-shelf"><div class="container"><h2 class="evf-sr">Playlists</h2><div class="vl-grid vl-grid-pl">' + PLAYLISTS.map(plCard).join('') + '</div></div></section>';
  }

  // ---------- render ----------
  let lastRouteKey = '';
  function render(fromPop, y) {
    const r = readRoute();
    if (r.q) loadLibrary();
    const watching = !!(r.v && BY_ID[r.v]);
    app.classList.toggle('is-watching', watching);
    document.body.classList.toggle('vl-watching', watching); // phones: with the phone on its side the menu bar stands beside the player
    els.tabs.querySelectorAll('a').forEach(function (a) {
      const on = !r.v && !r.q && !r.list && !r.topic && (a.dataset.tab === r.tab || (a.dataset.tab === '' && !/^(reels|playlists|favs)$/.test(r.tab)));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (document.activeElement !== els.q) els.q.value = r.q;
    els.clear.hidden = !els.q.value;

    if (watching) {
      els.view.hidden = true;
      openWatch(r.v, r.list, fromPop);
    } else {
      els.view.hidden = false;
      stopPlayer();
      els.watch.hidden = true;
      document.title = 'Videos · Soban Attari';
      const key = [r.list, r.topic, r.q, r.tab, r.sort].join('|');
      if (key !== lastRouteKey || !els.view.querySelector('[data-grid], .vl-shelf') || fromPop) {
        lastRouteKey = key;
        popped = !!fromPop;
        keepShown = (fromPop && shownOf[key]) || 0;
        if (r.q) viewSearch(r);
        else if (r.list) viewPlaylist(r);
        else if (r.topic) viewTopic(r);
        else if (r.tab === 'playlists') viewPlaylists();
        else if (r.tab === 'reels') viewReels();
        else if (r.tab === 'favs') viewSaved();
        else if (r.tab === 'all') listView('All videos', ALL, r);
        else viewHome();
      }
    }
    const top = typeof y === 'number' ? y : 0;
    requestAnimationFrame(function () { window.scrollTo({ top: top, behavior: 'instant' }); });
  }

  // ---------- watch page ----------
  // 25 videos under every video, and a fresh mix each time: about half on the same topic or series, some of the newest,
  // some of the most watched, and the rest from the whole library. Nothing comes twice in one list, and what was just
  // shown or opened waits its turn (the last 8 lists or so), so the same few videos don't follow the viewer around.
  const MORE_VIDEOS = 25;
  const moreLists = {};                     // the list each video got: going Back shows the same one again
  let shownLately = load('vl-shown', []);   // video ids, oldest first
  function moreVideos(v, pl, keep) {
    const key = v.id + '|' + (pl ? pl.id : '');
    if (keep && moreLists[key]) return moreLists[key];
    const used = {}, out = [];
    used[nameOf(v)] = true;
    const pick = function (list, upTo) {
      shuffled(list).some(function (x) {
        if (out.length >= upTo) return true;
        const n = nameOf(x);
        if (!used[n]) { used[n] = true; out.push(x); }
        return false;
      });
    };
    const others = ALL.filter(function (x) { return x !== v && !(pl && pl.ids.indexOf(x.id) !== -1); });
    const fresh = others.filter(function (x) {
      const h = hist[x.id];
      return x.d && shownLately.indexOf(x.id) === -1 && !(h && h[1] && h[0] / h[1] > 0.9);
    });
    const near = fresh.filter(function (x) {
      return x.tp.some(function (k) { return v.tp.indexOf(k) !== -1; }) || x.pls.some(function (k) { return v.pls.indexOf(k) !== -1; });
    });
    pick(near, 13);
    const first = out.splice(0, 3);         // the list (and "Next video") starts on the same topic
    pick(fresh.slice().sort(byDate).slice(0, 60), out.length + 4);
    pick(fresh.slice().sort(byViews).slice(0, 150), out.length + 4);
    pick(fresh, MORE_VIDEOS - first.length);
    pick(others, MORE_VIDEOS - first.length);
    const list = moreLists[key] = first.concat(shuffled(out));
    shownLately = shownLately.concat(v.id, list.map(function (x) { return x.id; })).slice(-210);
    store('vl-shown', shownLately);
    return list;
  }
  let watchCtx = { id: '', list: '', next: '' };
  function openWatch(id, list, keep) {
    const v = BY_ID[id];
    const pl = list && PL_BY_ID[list] && PL_BY_ID[list].ids.indexOf(id) !== -1 ? PL_BY_ID[list] : null;
    list = pl ? pl.id : '';
    els.watch.hidden = false;
    document.title = v.t + ' · Soban Attari';
    const rel = moreVideos(v, pl, keep);
    let next = rel[0] ? rel[0].id : '', prev = '';
    if (pl) {
      const ids = pl.ids.filter(function (x) { return BY_ID[x]; }), at = ids.indexOf(id);
      if (at < ids.length - 1) next = ids[at + 1];
      if (at > 0) prev = ids[at - 1];
    }
    watchCtx = { id: id, list: list, next: next, prev: prev };
    if (player.id !== id) player.play(id); else playOn();
    pausedBySearch = false;

    // Like on YouTube: title, views and age, the channel with its subscribers (only to read, it leads nowhere), then the buttons
    els.info.innerHTML = '<h2 class="vl-w-t" dir="auto">' + esc(v.t) + '</h2>' +
      (facts(v) ? '<p class="vl-w-m">' + [v.views ? '<b>' + fmtViews(v.views) + '</b>' : '', ago(v.date)].filter(Boolean).join('<i aria-hidden="true">·</i>') + '</p>' : '') +
      '<div class="vl-w-row">' +
        '<div class="vl-w-ch">' + avatar(v.ch, 40) + '<p><b>' + esc(CH_NAME[v.ch]) + '</b><small>' + CH[v.ch].subs + ' subscribers</small></p></div>' +
        '<div class="vl-w-acts">' +
          '<button type="button" class="vl-act vl-fav" data-fav="' + id + '" aria-pressed="' + (isFav(id) ? 'true' : 'false') + '">' + ICON.save + '<span>' + (isFav(id) ? 'Saved' : 'Save') + '</span></button>' +
          '<button type="button" class="vl-act" data-share="' + id + '">' + ICON.share + '<span>Share</span></button>' +
          (next ? '<button type="button" class="vl-act vl-act-next" data-next aria-label="Next video"><span>Next</span>' + ICON.next + '</button>' : '') +
        '</div></div>';

    let side = '';
    if (pl) {
      const ids = pl.ids.filter(function (x) { return BY_ID[x]; });
      side += '<section class="vl-queue"><header class="vl-queue-h"><a href="' + url({ list: pl.id }) + '">' + esc(pl.t) + '</a><span>' + (ids.indexOf(id) + 1) + ' / ' + ids.length + '</span></header>' +
        '<ol class="vl-list vl-list-sm" id="vl-queue">' + ids.map(function (x, n) { return listItem(BY_ID[x], pl.id, n + 1, x === id); }).join('') + '</ol></section>';
    }
    side += '<h2 class="vl-side-h">More videos</h2><div class="vl-grid vl-more-list">' + rel.map(function (x) { return card(x, '', { side: true }); }).join('') + '</div>';
    els.side.innerHTML = side;
    reelImgFix(els.side);
    const q = $('vl-queue');
    if (q) { const curEl = q.querySelector('.is-current'); if (curEl) q.scrollTop = curEl.parentNode.offsetTop - q.offsetTop - 8; }
  }
  function playNext(replace) {
    if (!watchCtx.next) return;
    go({ v: watchCtx.next, list: watchCtx.list }, replace);
  }

  // ---------- player ----------
  // Standard YouTube embed with YouTube's own controls, title and branding. Nothing is drawn over the
  // player while it plays (YouTube API policy); our own buttons (share, playlist, sound) sit outside it.
  const player = { yt: null, ready: false, id: '', state: -1, pending: null, saveT: 0, nextT: 0 };
  let apiCbs = null;
  function loadApi(cb) {
    if (window.YT && window.YT.Player) { if (cb) cb(); return; }
    if (cb) (apiCbs = apiCbs || []).push(cb);
    if (loadApi.started) return;
    loadApi.started = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); (apiCbs || []).forEach(function (f) { f(); }); apiCbs = null; };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = function () { loadApi.started = false; els.msg.textContent = 'Video could not load. Check your internet and try again.'; els.poster.classList.add('is-error'); };
    document.head.appendChild(s);
  }
  // Thumbnail + spinner shown only until the YouTube player exists (no black box while it loads)
  function showPoster(id) {
    els.posterImg.src = thumb(id, 'hqdefault');
    els.msg.textContent = 'Loading video…';
    els.poster.classList.remove('is-error', 'is-facade');
    els.poster.hidden = false;
  }
  // Before the first tap only a clean thumbnail and one play button are shown (no YouTube player yet).
  // The player loads on tap, so it starts with sound and the page stays light.
  function showFacade(id) {
    showPoster(id);
    const img = new Image();
    img.onload = function () { if (player.id === id && img.naturalWidth > 120) els.posterImg.src = img.src; };
    img.src = thumb(id, 'maxresdefault');
    els.poster.classList.add('is-facade');
    els.playBtn.hidden = false;
  }
  function hidePoster() { clearTimeout(player.revealT); player.awaiting = false; els.poster.hidden = true; }
  // Keep the thumbnail + spinner up until the video really plays, so slow internet never shows a black box.
  // If the browser blocks autoplay (player sits "unstarted"), uncover YouTube's own play button.
  function armReveal() {
    clearTimeout(player.revealT);
    player.revealT = setTimeout(function check() {
      const st = player.yt && typeof player.yt.getPlayerState === 'function' ? player.yt.getPlayerState() : -1;
      if (st === 3) { player.revealT = setTimeout(check, 1500); return; } // still buffering: keep loading view
      if (st !== 1) els.msg.textContent = 'Tap play to start';
      hidePoster();
    }, 2200);
  }
  // Remember the visitor's last tap/click: a video opened by a tap starts at once (with sound)
  let lastTap = 0;
  ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, function () { lastTap = Date.now(); }, true); });
  player.play = function (id) {
    saveProgress(true);
    clearNext();
    const h = hist[id];
    let start = 0;
    if (h && h[1] && h[0] > 20 && h[0] < h[1] - 20) start = h[0];
    player.id = id;
    player.start = start;
    if (!player.yt && Date.now() - lastTap < 3000) { startPlayer(); if (start) toast('Resumed at ' + clock(start)); return; }
    if (!player.yt) { showFacade(id); loadApi(function () {}); if (start) toast('Will resume at ' + clock(start)); return; }
    showPoster(id);
    loadApi(function () {
      if (player.ready) { player.awaiting = true; player.yt.loadVideoById({ videoId: id, startSeconds: start }); armReveal(); }
      else player.pending = { id: id, start: start };
    });
    if (start) toast('Resumed at ' + clock(start), 'Start over', function () { if (player.ready) player.yt.seekTo(0, true); });
  };
  // YouTube's own player with its standard control bar (seek, settings, full screen). Nothing is placed over it.
  function startPlayer() {
    const id = player.id, start = player.start || 0;
    if (!id || player.yt) return;
    els.playBtn.hidden = true;
    showPoster(id);
    loadApi(function () {
      if (player.yt) return;
      player.yt = new YT.Player('vp-media', {
        host: 'https://www.youtube-nocookie.com', videoId: player.id, width: '100%', height: '100%',
        playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0, iv_load_policy: 3, start: Math.floor(start), origin: location.origin },
        events: { onReady: onReady, onStateChange: onState, onError: onError }
      });
      if (player.id !== id) player.pending = { id: player.id, start: player.start || 0 };
    });
  }
  els.poster.addEventListener('click', function () { if (els.poster.classList.contains('is-facade')) startPlayer(); });
  function onReady() {
    player.ready = true;
    armReveal();
    if (player.pending) { player.yt.loadVideoById({ videoId: player.pending.id, startSeconds: player.pending.start }); player.pending = null; }
    else player.yt.playVideo();
  }
  // Try to start by itself. If the browser blocks it, the viewer just taps YouTube's own play button.
  function onState(e) {
    player.state = e.data;
    clearInterval(player.saveT);
    // while a new video is loading, the old one's pause/end events must not uncover a black player
    if (e.data === 1 && fullSearch) { pausedBySearch = true; player.yt.pauseVideo(); }   // started behind the search screen
    if (e.data === 1) { player.awaiting = false; hidePoster(); }
    else if ((e.data === 2 || e.data === 0) && !player.awaiting) hidePoster();
    if (e.data === 1) {
      player.saveT = setInterval(saveProgress, 2000);
    }
    else if (e.data === 2) saveProgress(true);
    else if (e.data === 0) {
      const d = player.yt.getDuration();
      hist[player.id] = [d, d, Date.now()]; store('vl-hist', hist);
      const nx = BY_ID[watchCtx.next];
      if (nx) { els.next.innerHTML = '<button type="button" class="vp-up" data-next><img src="' + thumb(nx.id) + '" alt="" width="320" height="180" /><span class="vp-up-txt"><small>Up next</small><b dir="auto">' + esc(shortTitle(nx.t)) + '</b></span><span class="vp-up-go">' + ICON.play + '</span></button>'; els.next.hidden = false; }
    }
  }
  function onError() { hidePoster(); els.next.innerHTML = '<p class="vp-next-err">This video can’t be played here. Please pick another video.</p>'; els.next.hidden = false; }
  function saveProgress(force) {
    if (!player.ready || !player.id || typeof player.yt.getCurrentTime !== 'function') return;
    const t = player.yt.getCurrentTime(), d = player.yt.getDuration();
    if (!d || (!force && t < 5) || t < 1) return;
    hist[player.id] = [Math.floor(t), Math.floor(d), Date.now()];
    const ids = Object.keys(hist);
    if (ids.length > 80) ids.sort(function (a, b) { return hist[a][2] - hist[b][2]; }).slice(0, ids.length - 80).forEach(function (k) { delete hist[k]; });
    store('vl-hist', hist);
  }
  window.addEventListener('pagehide', function () { saveProgress(true); });
  const SIDEWAYS = '(orientation: landscape) and (max-height: 540px) and (max-width: 999px)';   // same as in styles.css
  // Phone turned sideways: the video fills the screen, so bring it into view
  const sideways = window.matchMedia(SIDEWAYS);
  if (sideways.addEventListener) sideways.addEventListener('change', function (e) { if (e.matches && !els.watch.hidden) setTimeout(function () { window.scrollTo({ top: 0, behavior: 'instant' }); }, 60); });
  function stopPlayer() {
    if (!player.id) return;
    saveProgress(true);
    clearNext();
    clearInterval(player.saveT);
    if (player.ready) player.yt.pauseVideo();
    player.id = '';
  }

  function clearNext() { els.next.hidden = true; els.next.innerHTML = ''; }

  // ---------- global clicks (save / share / shuffle / row arrows) ----------
  app.addEventListener('click', function (e) {
    const sh = e.target.closest('[data-share]'); if (sh) { share(BY_ID[sh.dataset.share]); return; }
    const fv = e.target.closest('[data-fav]'); if (fv) { toggleFav(fv.dataset.fav); return; }
    if (e.target.closest('[data-next]')) { playNext(); return; }
    const shuf = e.target.closest('[data-shuffle]');
    if (shuf) { const p = PL_BY_ID[shuf.dataset.shuffle]; go({ v: p.ids[Math.floor(Math.random() * p.ids.length)], list: p.id }); return; }
    const ar = e.target.closest('[data-scroll]');
    if (ar) { const r = ar.parentNode.querySelector('.vl-row'); r.scrollBy({ left: Number(ar.dataset.scroll) * r.clientWidth * 0.9, behavior: 'smooth' }); return; }
  });
  app.addEventListener('change', function (e) {
    if (e.target.matches('[data-sort]')) { const r = readRoute(); r.sort = e.target.value; go(r, true); }
  });
  // Warm up the player as soon as a visitor reaches for a video
  function warm(e) { if (e.target.closest && e.target.closest('[data-v]')) { loadApi(); app.removeEventListener('pointerover', warm); app.removeEventListener('touchstart', warm); } }
  app.addEventListener('pointerover', warm);
  app.addEventListener('touchstart', warm, { passive: true });

  // ---------- search ----------
  // The popup under the search box: recent and popular searches, and while typing suggestions with the best videos.
  // The page itself only changes on Enter or a tap, so a playing video is never cut off by typing.
  const finder = videoSearch();
  let indexed = '', popTimer = 0, optAt = -1;
  let fullSearch = false, pausedBySearch = false, ownBack = false, searchY = 0;
  function searchList() {
    return ALL.concat(REELS).map(function (v) {
      const w = (WORDS && WORDS[v.id]) || ['', ''];
      const names = TOPICS.filter(function (x) { return v.tp.indexOf(x.k) !== -1; }).map(function (x) { return x.label; })
        .concat(v.pls.map(function (id) { return PL_BY_ID[id] ? PL_BY_ID[id].t : ''; }), v.reel ? ['reel short'] : []);
      return { v: v, title: v.t, tags: w[0] ? w[0].split('|') : [], topics: names.join(' '), desc: w[1] };
    });
  }
  // First the titles, at once. The words of tags and descriptions follow in the background (see loadLibrary).
  function needIndex() { if (!indexed) { indexed = 'titles'; const w = WORDS; WORDS = null; finder.add(searchList()); WORDS = w; } }
  function rememberSearch(q) {
    if (!q) return;
    recent = [q].concat(recent.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 6);
    store('vl-recent', recent);
  }
  function runSearch(q) {
    q = (q || els.q.value).trim();
    if (!q) { els.q.focus(); return; }
    rememberSearch(q);
    const r = readRoute();
    if (r.q === q && !r.v) { els.q.value = q; leaveSearch(); return; }
    closeSuggest();
    els.q.blur();
    go({ q: q });
    els.q.value = q; els.clear.hidden = false;
  }
  const SUG_CLOCK = '<svg class="vl-sug-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const SUG_FIND = '<svg class="vl-sug-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M19.5 19.5L16 16"/></svg>';
  const SUG_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  let optId = 0;
  const SUG_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 18L7 7M7 15V7h8"/></svg>';
  function sugRow(q, ico, html, x) {   // x: a recent search can be removed; any other one can be put into the box to write on
    return '<li><a class="vl-sug-i" role="option" id="vl-opt-' + (optId++) + '" tabindex="-1" href="' + url({ q: q }) + '" data-q="' + esc(q) + '">' + ico + '<span dir="auto">' + (html || esc(q)) + '</span></a>' +
      (x ? '<button type="button" class="vl-sug-x" tabindex="-1" data-forget="' + esc(q) + '" aria-label="Remove ' + esc(q) + ' from recent searches">' + SUG_X + '</button>'
        : '<button type="button" class="vl-sug-x vl-sug-up" tabindex="-1" data-fill="' + esc(q) + '" aria-label="Write on from ' + esc(q) + '">' + SUG_UP + '</button>') + '</li>';
  }
  function bolder(text, q) {   // what is still to be typed stands out, like on YouTube
    const at = text.toLowerCase().indexOf(q.toLowerCase());
    return at === -1 ? '<b>' + esc(text) + '</b>' : (at ? '<b>' + esc(text.slice(0, at)) + '</b>' : '') + esc(text.slice(at, at + q.length)) + (at + q.length < text.length ? '<b>' + esc(text.slice(at + q.length)) + '</b>' : '');
  }
  function renderSuggest() {
    if (!fullSearch && document.activeElement !== els.q) return;
    const q = els.q.value.trim();
    optAt = -1; optId = 0;
    els.q.removeAttribute('aria-activedescendant');
    let html = '';
    if (!q) {
      html = (recent.length ? '<p>Recent searches</p><ul class="vl-sug">' + recent.map(function (x) { return sugRow(x, SUG_CLOCK, '', true); }).join('') + '</ul>' : '') +
        '<p>Popular searches</p><div class="vl-chips">' + POPULAR.map(function (x) { return '<a class="vl-chip" role="option" id="vl-opt-' + (optId++) + '" tabindex="-1" href="' + url({ q: x }) + '" data-q="' + esc(x) + '">' + esc(x) + '</a>'; }).join('') + '</div>' +
        '<p class="vl-sug-tip">Search in Urdu, Roman Urdu or English</p>';
    } else if (ALL.length) {
      needIndex();
      const more = finder.complete(q, 4);
      let res = finder.find(q, true);
      if (!res.list.length && more.length) res = finder.find(more[0]);
      const old = recent.filter(function (x) { return x.toLowerCase().indexOf(q.toLowerCase()) === 0 && x.toLowerCase() !== q.toLowerCase(); }).slice(0, 2);
      const texts = old.map(function (x) { return sugRow(x, SUG_CLOCK, bolder(x, q)); })
        .concat(more.filter(function (x) { return !old.some(function (o) { return o.toLowerCase() === x.toLowerCase(); }); }).map(function (x) { return sugRow(x, SUG_FIND, bolder(x, q)); })).slice(0, 4);
      // the best videos; reels fill up when there are not enough
      const top = res.list.filter(function (v) { return !v.reel; }).slice(0, 4);
      const vids = top.concat(res.list.filter(function (v) { return v.reel; }).slice(0, 4 - top.length));
      foundReels = vids.some(function (v) { return v.reel; }) ? res.list.filter(function (v) { return v.reel; }) : foundReels;
      html = (texts.length ? '<ul class="vl-sug">' + texts.join('') + '</ul>' : '') +
        (vids.length ? '<p>Videos</p><ul class="vl-sug vl-sug-vids">' + vids.map(function (v) {
          return '<li><a class="vl-sug-i vl-sug-vid" role="option" id="vl-opt-' + (optId++) + '" tabindex="-1" href="' + watchUrl(v.id) + '" ' + (v.reel ? 'data-reel' : 'data-v') + '="' + v.id + '">' +
            '<span class="vl-sug-img"><img src="' + thumb(v.id) + '" alt="" width="320" height="180" decoding="async" />' + (v.d ? '<span class="vl-dur">' + esc(v.d) + '</span>' : '') + '</span>' +
            '<span class="vl-sug-txt"><span class="vl-sug-t" dir="auto">' + esc(v.t) + '</span><small>' + [v.reel ? 'Reel' : '', fmtViews(v.views), ago(v.date)].filter(Boolean).join(' · ') + '</small></span></a></li>';
        }).join('') + '</ul>' : '<p class="vl-sug-none">No video for “' + esc(q) + '” yet. Try another word, in Urdu, Roman Urdu or English.</p>') +
        (res.list.length > vids.length ? '<a class="vl-sug-all" role="option" id="vl-opt-' + (optId++) + '" tabindex="-1" href="' + url({ q: q }) + '" data-q="' + esc(q) + '">See all ' + res.list.length.toLocaleString('en') + ' results</a>' : '');
    }
    els.suggest.innerHTML = html;
    els.suggest.scrollTop = 0;
    els.suggest.hidden = !html;
    els.q.setAttribute('aria-expanded', html ? 'true' : 'false');
  }
  // Phones: the search opens as its own screen (as in the YouTube app). A playing video waits meanwhile, and
  // Cancel or the phone's Back button returns to exactly where the visitor was.
  const PHONE = window.matchMedia('(max-width: 767px), (max-width: 999px) and (max-height: 540px)');   // same as in styles.css
  function playOn() { if (pausedBySearch && player.ready && player.id) player.yt.playVideo(); }
  function openFullSearch() {
    fullSearch = true;
    searchY = window.scrollY;
    if (!(history.state && history.state.vlSearch)) {
      history.replaceState(Object.assign({}, history.state, { vlY: window.scrollY }), '');
      history.pushState(Object.assign({}, history.state, { vlSearch: 1 }), '');
    }
    if (player.ready && player.id && player.state === 1) { pausedBySearch = true; player.yt.pauseVideo(); }
  }
  function leaveSearch() {
    const own = history.state && history.state.vlSearch;
    endSearch();
    if (own) { ownBack = true; history.back(); }
  }
  function endSearch() {
    const y = fullSearch ? searchY : -1;   // phones move the page when the keyboard opens
    closeSuggest();
    els.q.blur();
    if (y > -1) window.scrollTo({ top: y, behavior: 'instant' });
    if (!els.q.value.trim() || PHONE.matches) els.q.value = readRoute().q;
    els.clear.hidden = !els.q.value;
    playOn();
    pausedBySearch = false;
  }
  function searchClosedOnBack() {
    if (ownBack) { ownBack = false; window.scrollTo({ top: searchY, behavior: 'instant' }); return true; }
    if (!fullSearch) return false;
    endSearch();
    return true;
  }
  function openSuggest() {
    loadLibrary();
    if (PHONE.matches && !fullSearch) openFullSearch();
    document.body.classList.add('vl-searching');
    renderSuggest();
    // build the search list before the first letter is typed
    if (ALL.length) setTimeout(needIndex, 60);
  }
  function closeSuggest() {
    clearTimeout(popTimer);
    fullSearch = false;
    els.suggest.hidden = true;
    els.q.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('vl-searching');
  }
  function pointAt(step) {
    const opts = els.suggest.querySelectorAll('[role="option"]');
    if (els.suggest.hidden || !opts.length) return;
    if (opts[optAt]) opts[optAt].classList.remove('is-on');
    optAt = optAt + step;
    if (optAt >= opts.length) optAt = -1;
    if (optAt < -1) optAt = opts.length - 1;
    if (optAt === -1) { els.q.removeAttribute('aria-activedescendant'); return; }
    opts[optAt].classList.add('is-on');
    opts[optAt].scrollIntoView({ block: 'nearest' });
    els.q.setAttribute('aria-activedescendant', opts[optAt].id);
  }
  // With the phone keyboard open the popup ends above it
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { app.style.setProperty('--vl-vh', Math.round(window.visualViewport.height) + 'px'); });
  els.q.addEventListener('focus', openSuggest);
  els.q.addEventListener('click', function () { if (els.suggest.hidden) openSuggest(); });
  els.q.addEventListener('input', function () {
    els.clear.hidden = !els.q.value;
    clearTimeout(popTimer);
    popTimer = setTimeout(renderSuggest, els.q.value.trim() ? 90 : 0);
  });
  els.q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pointAt(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Escape') { e.preventDefault(); leaveSearch(); }
    else if (e.key === 'Enter' && optAt > -1) { const on = els.suggest.querySelector('.is-on'); if (on) { e.preventDefault(); on.click(); } }
  });
  els.q.addEventListener('blur', function () { setTimeout(function () { if (!fullSearch && document.activeElement !== els.q) closeSuggest(); }, 150); });
  // scrolling through the suggestions puts the phone's keyboard away
  els.suggest.addEventListener('touchmove', function () { if (fullSearch) els.q.blur(); }, { passive: true });
  els.cancel.addEventListener('click', leaveSearch);
  els.suggest.addEventListener('mousedown', function (e) { e.preventDefault(); });
  els.suggest.addEventListener('click', function (e) {
    const x = e.target.closest('[data-forget]');
    if (x) { recent = recent.filter(function (q) { return q !== x.dataset.forget; }); store('vl-recent', recent); renderSuggest(); return; }
    const up = e.target.closest('[data-fill]');
    if (up) { els.q.value = up.dataset.fill + ' '; els.clear.hidden = false; els.q.focus(); renderSuggest(); return; }
    const a = e.target.closest('a'); if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (a.dataset.q) { runSearch(a.dataset.q); return; }
    rememberSearch(els.q.value.trim());
    closeSuggest(); els.q.blur();
    if (a.dataset.v) go({ v: a.dataset.v });   // a reel is opened by the reels code
  });
  // A tap beside the popup only closes it
  let shutTap = false;
  document.addEventListener('pointerdown', function (e) { shutTap = !fullSearch && !els.suggest.hidden && !els.form.contains(e.target); if (shutTap) { els.q.blur(); closeSuggest(); } }, true);
  document.addEventListener('click', function (e) { if (shutTap && els.view.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } shutTap = false; }, true);
  els.form.addEventListener('submit', function (e) { e.preventDefault(); runSearch(); });
  els.clear.addEventListener('click', function () { els.q.value = ''; els.clear.hidden = true; els.q.focus(); renderSuggest(); });

  els.tabs.innerHTML = TABS.map(function (t) { return '<a href="' + url({ tab: t.k }) + '" data-tab="' + t.k + '">' + t.label + '</a>'; }).join('');
  function newMix() { feed = null; lastRouteKey = ''; }   // the logo and the Videos tab show other videos each time
  document.querySelector('.vl-home').addEventListener('click', newMix);
  els.tabs.addEventListener('click', function (e) { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); if (!a.dataset.tab) newMix(); go({ tab: a.dataset.tab }); });

  // ---------- reels (YouTube Shorts): tall cards + full-height player ----------
  // Any video shorter than 2 minutes is a reel (live sessions have no length and stay videos)
  function isReel(d) {
    if (!d) return false;
    const s = d.split(':').reduce(function (a, x) { return a * 60 + (+x || 0); }, 0);
    return s > 0 && s < 120;
  }
  // Tall (9:16) cover for real Shorts; landscape clips fall back to their normal thumbnail
  function reelThumb(id) { return 'https://i.ytimg.com/vi/' + id + '/oar2.jpg'; }
  function reelImgFix(root) {
    root.querySelectorAll('img[data-reel-img]').forEach(function (img) {
      const alt = 'https://i.ytimg.com/vi/' + img.dataset.reelImg + '/hqdefault.jpg';
      const swap = function () { if (img.src !== alt) { img.src = alt; img.classList.add('is-wide'); } };   // a wide cover has black bars: they are zoomed away
      img.addEventListener('error', swap, { once: true });
      img.addEventListener('load', function () { if (img.naturalWidth < 200) swap(); });
      if (img.complete && img.naturalWidth && img.naturalWidth < 200) swap();
    });
  }
  function reelCard(v) {
    return '<button type="button" class="vl-reel-card" data-reel="' + v.id + '" aria-label="Play reel: ' + esc(v.t) + '">' +
      '<span class="vl-reel-pic"><img src="' + reelThumb(v.id) + '" data-reel-img="' + v.id + '" alt="" loading="lazy" decoding="async" width="270" height="480" /></span>' +
      '<span class="vl-reel-t" dir="auto">' + esc(shortTitle(v.t)) + '</span>' + (v.views ? '<span class="vl-reel-m">' + fmtViews(v.views) + '</span>' : '') + '</button>';
  }
  function viewReels() {
    document.title = 'Reels · Videos · Soban Attari';
    if (!reelMix) reelMix = mixed(REELS);
    els.view.innerHTML = '<section class="vl-shelf vl-reels-page"><div class="container"><h2 class="evf-sr">Reels</h2>' +
      grid(reelMix, { cls: 'vl-reel-grid', empty: '<p class="vl-empty">No reels yet.</p>' }) +
      '</div></section>';
    if (reelMix.length) mountGrid(reelMix, '', { card: reelCard, size: 24, name: 'reel' });
  }
  let reelsBox = null, reelsIO = null, reelsTapped = false;
  function reelSlide(v, i) {
    return '<section class="vl-reel" data-i="' + i + '" data-id="' + v.id + '"><div class="vl-reel-frame">' +
      '<img class="vl-reel-img" src="' + reelThumb(v.id) + '" data-reel-img="' + v.id + '" alt="" ' + (i ? 'loading="lazy" ' : '') + 'decoding="async" />' +
      '<button type="button" class="vl-reel-go" aria-label="Play">' + ICON.play + '</button>' +
      '<div class="vl-reel-info"><p class="vl-reel-ch">' + avatar(v.ch, 28) + esc(CH_NAME[v.ch]) + '</p><p class="vl-reel-title">' + esc(v.t) + '</p></div>' +
      '</div></section>';
  }
  function reelPlay(slide) {
    if (!slide || slide.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + slide.dataset.id + '?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=' + slide.dataset.id;
    f.title = 'Reel';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    slide.querySelector('.vl-reel-frame').appendChild(f);
    slide.classList.add('is-playing');
  }
  function reelStop(slide) {
    const f = slide.querySelector('iframe');
    if (f) f.remove();
    slide.classList.remove('is-playing');
  }
  function openReels(id, list) {
    if (!list || !list.some(function (v) { return v.id === id; })) list = REELS;
    const at = Math.max(0, list.findIndex(function (v) { return v.id === id; }));
    // Only the reels around this one are built; more are added as the viewer swipes on
    const from = Math.max(0, at - 15), start = at - from;
    let end = Math.min(list.length, at + 12);
    const slides = function (a, b) { return list.slice(a, b).map(function (v, i) { return reelSlide(v, a - from + i); }).join(''); };
    reelsTapped = true;   // opened by a tap, so the first reel may start with sound
    reelsBox = document.createElement('div');
    reelsBox.className = 'vl-reels';
    reelsBox.setAttribute('role', 'dialog');
    reelsBox.setAttribute('aria-modal', 'true');
    reelsBox.setAttribute('aria-label', 'Reels');
    reelsBox.innerHTML = '<button type="button" class="vl-reels-x" aria-label="Close reels">' + ICON.left + '</button>' +
      '<div class="vl-reels-nav"><button type="button" data-step="-1" aria-label="Previous reel">' + ICON.left + '</button><button type="button" data-step="1" aria-label="Next reel">' + ICON.right + '</button></div>' +
      '<div class="vl-reels-feed">' + slides(from, end) + '</div>';
    document.body.appendChild(reelsBox);
    reelImgFix(reelsBox);
    document.body.classList.add('vl-reels-open');
    history[history.state && history.state.vlSearch ? 'replaceState' : 'pushState']({ vlReels: 1, vlY: window.scrollY }, '');
    const feed = reelsBox.querySelector('.vl-reels-feed');
    feed.scrollTop = start * feed.clientHeight;
    const grow = function (i) {
      if (end >= list.length || from + i < end - 4) return;
      const first = feed.children.length, to = Math.min(list.length, end + 12);
      feed.insertAdjacentHTML('beforeend', slides(end, to));
      end = to;
      reelImgFix(feed);
      for (let k = first; k < feed.children.length; k++) reelsIO.observe(feed.children[k]);
    };
    reelsIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.intersectionRatio >= 0.6) { if (reelsTapped) reelPlay(en.target); grow(+en.target.dataset.i); }
        else reelStop(en.target);
      });
    }, { root: feed, threshold: [0, 0.6] });
    feed.querySelectorAll('.vl-reel').forEach(function (s) { reelsIO.observe(s); });
    reelsBox.addEventListener('click', function (e) {
      if (e.target.closest('.vl-reels-x')) { history.back(); return; }
      const step = e.target.closest('[data-step]');
      if (step) { feed.scrollBy({ top: +step.dataset.step * feed.clientHeight, behavior: 'smooth' }); return; }
      const go = e.target.closest('.vl-reel-go, .vl-reel-img');
      if (go) { reelsTapped = true; reelPlay(go.closest('.vl-reel')); }
    });
    reelsBox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); feed.scrollBy({ top: (e.key === 'ArrowDown' ? 1 : -1) * feed.clientHeight, behavior: 'smooth' }); }
      if (e.key === 'Escape') history.back();
    });
    reelsBox.querySelector('.vl-reels-x').focus({ preventScroll: true });
  }
  function closeReelsOnBack() {
    if (!reelsBox) return false;
    if (reelsIO) reelsIO.disconnect();
    reelsBox.remove();
    reelsBox = reelsIO = null;
    document.body.classList.remove('vl-reels-open');
    return true;
  }
  app.addEventListener('click', function (e) {
    const c = e.target.closest('[data-reel]');
    if (c) { e.preventDefault(); openReels(c.dataset.reel, foundReels && c.closest('#vl-s-qreels, .vl-suggest, [aria-labelledby="vl-s-qreels"]') ? foundReels : reelMix || REELS); }
    const to = e.target.closest('[data-to-reels]');
    if (to) { e.preventDefault(); const h = $('vl-s-qreels'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });

  // ---------- load data ----------
  const REEL_BY_ID = {}, inPl = {};
  let WORDS = null;   // id -> [tags, words of the description], comes with the full library
  // Adds new videos to the lists; for known ones only the numbers are refreshed
  function takeIn(rows) {
    rows.forEach(function (r) {
      const known = BY_ID[r[0]] || REEL_BY_ID[r[0]];
      if (known) {
        known.views = Math.max(known.views || 0, r[3] || 0);
        if (!known.d) known.d = r[2];
        if (!known.date) known.date = r[4];
        return;
      }
      const t = r[1], low = norm(t), pls = inPl[r[0]] || [];
      const v = { id: r[0], t: t, d: r[2], views: r[3], date: r[4], ch: r[5], reel: isReel(r[2]), tall: r[6] === 1, pls: pls,
        tp: TOPICS.filter(function (x) { return x.re.test(low); }).map(function (x) { return x.k; }) };
      // Reels (YouTube Shorts) get their own tall section and stay out of the normal lists
      if (v.reel) { REEL_BY_ID[v.id] = v; REELS.push(v); } else { BY_ID[v.id] = v; ALL.push(v); }
    });
    REELS.sort(byDate);
    ALL.sort(byDate);
  }
  // Every video of the channels with the words of its description and tags. Asked for only when someone searches.
  function loadLibrary() {
    if (loadLibrary.p) return;
    const get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { if (!d || !Array.isArray(d.v) || !d.w) throw new Error('library'); return d; }); };
    loadLibrary.p = Promise.all([loaded, get('/api/library').catch(function () { return get('/data/library.json'); })]).then(function (both) {
      takeIn(both[1].v);
      WORDS = both[1].w;
      needIndex();
      finder.addSlowly(searchList(), function () {
        indexed = 'all';
        const r = readRoute();
        if ((fullSearch || document.activeElement === els.q) && els.q.value.trim() && optAt === -1) renderSuggest();
        // results already on screen get the extra matches, unless the visitor has started to scroll through them
        if (r.q && !r.v && window.scrollY < 260) viewSearch(r);
      });
    }).catch(function () { /* titles alone still work */ });
  }
  const loaded = Promise.all([
    fetch('/data/videos.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    ytLive()
  ]).then(function (both) {
    const data = both[0], live = both[1];
    PLAYLISTS = data.pl;
    PLAYLISTS.forEach(function (p) { PL_BY_ID[p.id] = p; p.ids.forEach(function (id) { (inPl[id] = inPl[id] || []).push(p.id); }); });
    if (live) {
      takeIn(live.v);   // the newest uploads
      live.channels.forEach(function (c, i) { if (CH[i] && c.subs) CH[i].subs = ytFmt(c.subs, 2); });
    }
    takeIn(data.v);
    PLAYLISTS.forEach(function (p) { p.ids = p.ids.filter(function (id) { return BY_ID[id]; }); });
    PLAYLISTS = PLAYLISTS.filter(function (p) { return p.ids.length; });
    if (history.state && history.state.vlSearch) history.replaceState({ vlY: history.state.vlY }, '');
    render(false);
    if (document.activeElement === els.q) openSuggest();
  });
  loaded.catch(function () {
    els.view.innerHTML = '<div class="container"><p class="vl-empty">Videos could not load. Please check your internet and refresh the page.</p></div>';
  });
});

// ---- Smooth scroll (the "Editorial" feel) ----
// Desktop mouse/trackpad only: the page glides to a stop instead of jumping.
// Phones keep their own native scrolling, and people who ask for reduced motion
// get the normal scroll. Lenis is loaded after the page, so it never slows the first paint.
part(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine || document.body.classList.contains('vl-page')) return;

  // Inner areas that scroll on their own keep their normal scroll.
  const INNER = '.nav-mobile-menu, .terms-modal-body, [role="dialog"], [aria-modal="true"], .vl-list, [data-lenis-prevent]';

  function start() {
    if (!window.Lenis) return;
    const lenis = new window.Lenis({
      lerp: 0.085,
      wheelMultiplier: 1,
      smoothWheel: true,
      prevent: function (node) { return !!(node && node.closest && node.closest(INNER)); }
    });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);

    // Pause while a popup or menu has locked the page (they set body overflow: hidden).
    function sync() { if (document.body.style.overflow === 'hidden') lenis.stop(); else lenis.start(); }
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['style'] });
    sync();

    // Same-page #links glide too, clear of the fixed navbar.
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
      let el = null;
      try { el = document.querySelector(decodeURIComponent(url.hash)); } catch (err) { return; }
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -92, duration: 1.2 });
      history.pushState(null, '', url.hash);
    });
    window.__lenis = lenis;
  }

  function load() {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js';
    s.async = true;
    s.onload = start;
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
});

// ---- Editorial scroll animations ----
// As each part comes into view: heading words rise up one by one, the big quote
// lights up word by word, photos are uncovered by a sliding panel and settle from
// a slight zoom. Only transform/opacity move; IntersectionObserver starts each one.
// Off for reduced motion, the Videos page and the locked Updates design.
part(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const b = document.body;
  if (b.classList.contains('vl-page') || document.querySelector('.ued-page')) return;
  document.documentElement.classList.add('ed-motion');

  // Wrap every word of an element's text (inner tags such as <em> are kept).
  function splitWords(el, wrap) {
    let i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { walk(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          frag.appendChild(wrap(part, i++));
        });
        node.replaceChild(frag, n);
      });
    })(el);
    return i;
  }

  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('ed-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });

  // 1. Headings: words rise from behind a line.
  document.querySelectorAll('main h2, section h2').forEach(function (h) {
    if (h.closest('#hero, .hero, nav, footer, [role="dialog"]') || h.dataset.ed) return;
    h.dataset.ed = '1';
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    splitWords(h, function (w, i) {
      const o = document.createElement('span'); o.className = 'ed-l'; o.setAttribute('aria-hidden', 'true');
      const s = document.createElement('span'); s.className = 'ed-w'; s.style.setProperty('--i', i); s.textContent = w;
      o.appendChild(s); return o;
    });
    h.classList.add('ed-split'); io.observe(h);
  });

  // 2. The big quote lights up word by word.
  document.querySelectorAll('.quote-text').forEach(function (q) {
    splitWords(q, function (w, i) {
      const s = document.createElement('span'); s.className = 'ed-q'; s.style.setProperty('--i', i); s.textContent = w; return s;
    });
    q.classList.add('ed-quote'); io.observe(q);
  });

  // 3. Feature photos: a panel slides off, the photo settles from a slight zoom.
  // (Turned off: the speaker photos now stay still, with no cover or zoom.)
  [].forEach(function (wrap) {
    const img = wrap.querySelector(':scope > img');
    if (!img) return;
    const f = document.createElement('span'); f.className = 'ed-frame';
    const c = document.createElement('span'); c.className = 'ed-cover'; c.setAttribute('aria-hidden', 'true');
    img.parentNode.insertBefore(f, img); f.appendChild(img); f.appendChild(c);
    wrap.classList.add('ed-photo'); io.observe(wrap);
  });

  // 4. Cards: each card rises in turn (grids that had no stagger get one too).
  document.querySelectorAll('.books-grid, .courses-grid').forEach(function (g) { g.classList.add('stagger'); });
  document.querySelectorAll('.stagger').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 8)); });
    const cardIo = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      g.classList.add('in-view', 'ed-in'); cardIo.disconnect();
    }, { rootMargin: '0px 0px -10% 0px' });
    cardIo.observe(g);
  });

  // 5. Stats: numbers rise up one after another, then their labels.
  document.querySelectorAll('.stats-grid').forEach(function (g) { g.classList.add('ed-stats'); });
});

// ---- Hero headline: Editorial style ----
// The last word of each cycling phrase is set in gold italic serif (Playfair, already loaded)
// ("Faith That Guides." → "Faith That <em>Guides.</em>"). The phrases and timing stay as they are.
part(function () {
  const el = document.getElementById('hero-cycle-text');
  if (!el) return;
  document.documentElement.classList.add('hero-ed');
  function dress() {
    if (el.querySelector('em')) return;
    const t = el.textContent.trim();
    const cut = t.lastIndexOf(' ');
    if (cut < 0) return;
    el.textContent = t.slice(0, cut + 1);
    const em = document.createElement('em');
    em.textContent = t.slice(cut + 1);
    el.appendChild(em);
  }
  dress();
  new MutationObserver(dress).observe(el, { childList: true });
});

/* ==========================================================================
   CONTACT FORM (Home and /contact/) — the visitor's own email app opens with the message ready, and they press Send there.
   If no app opens (many computers have none), the same place thanks them and offers Gmail or a copy of the message.
   ========================================================================== */
part(function setupContactPage() {
  const form = document.getElementById('cnt-form');
  if (!form) return;
  const TO = 'team@sobanattari.com';
  const err = document.getElementById('cnt-error');
  const ok = document.getElementById('cnt-ok');
  // Same fake-number rules as the booking form: 7–15 digits, not all the
  // same digit, not a straight run like 1234567 / 9876543.
  function phoneProblem(raw) {
    const d = raw.replace(/\D/g, '');
    if (!d) return '';
    if (d.length < 7 || d.length > 15) return 'Please enter a phone number with 7 to 15 digits.';
    if (/^(\d)\1+$/.test(d)) return 'Please enter a real phone number.';
    const seq = '01234567890123456789', rev = '98765432109876543210';
    if (seq.indexOf(d) !== -1 || rev.indexOf(d) !== -1) return 'Please enter a real phone number.';
    return '';
  }
  function fail(field, msg) {
    field.setAttribute('aria-invalid', 'true');
    err.textContent = msg; err.hidden = false; ok.hidden = true;
    field.focus();
  }
  form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); err.hidden = true; } });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const f = form.elements;
    const email = f.email.value.trim(), phone = f.phone.value.trim(), msg = f.message.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(f.email, 'Please enter a valid email address.');
    const p = phoneProblem(phone);
    if (p) return fail(f.phone, p);
    if (!msg) return fail(f.message, 'Please write your message.');
    err.hidden = true;
    send('Website message from ' + email, msg + '\n\n---\nEmail: ' + email + '\nPhone: ' + (phone || '-'));
  });

  let check = 0;
  function send(subject, body) {
    const q = encodeURIComponent, mail = 'mailto:' + TO + '?subject=' + q(subject) + '&body=' + q(body);
    // When an email app opens, this page loses the focus. If that has not happened after a moment, no app opened.
    let left = false;
    const gone = function () { left = true; };
    clearTimeout(check);
    window.addEventListener('blur', gone, { once: true });
    document.addEventListener('visibilitychange', gone, { once: true });
    show('Opening your email app\u2026', 'Your message is ready there. Please press <b>Send</b>.', false);
    window.location.href = mail;
    check = setTimeout(function () {
      window.removeEventListener('blur', gone);
      document.removeEventListener('visibilitychange', gone);
      if (left) show('Thank you!', 'Please press <b>Send</b> in your email app, and your message will reach the team.', true, 'Email app did not open?');
      else show('Thank you!', 'Your email app did not open, so your message is not sent yet. Please send it in one of these ways:', true);
    }, 2200);

    function show(title, text, ways, ask) {
      ok.hidden = false;
      ok.innerHTML = '<b class="cnt-ok-t">' + title + '</b><span>' + text + '</span>' + (ways ? (ask ? '<span class="cnt-ask">' + ask + '</span>' : '') +
        '<span class="cnt-ways"><a target="_blank" rel="noopener" data-direct>Send with Gmail</a><button type="button">Copy Message</button></span>' : '');
      if (!ways) return;
      ok.querySelector('a').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + TO + '&su=' + q(subject) + '&body=' + q(body);
      const copy = ok.querySelector('button');
      copy.addEventListener('click', function () {
        const done = function () { copy.textContent = 'Copied. Send it to ' + TO; };
        const byHand = function () { copy.textContent = 'Please write to ' + TO; };
        if (navigator.clipboard) navigator.clipboard.writeText(body).then(done, byHand); else byHand();
      });
      ok.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
});

/* Biography on phones: each part shows its beginning, and "Read more" opens the rest (computers show everything).
   The list of institutions does the same. */
part(function bioReadMore() {
  const main = document.querySelectorAll('.bio-page .prose, .bio-page .list-check');
  if (!main.length || !window.matchMedia('(max-width: 768px)').matches) return;
  main.forEach(function (box, n) {
    const list = box.matches('.list-check');
    if (!list && box.textContent.trim().length < 420) return;
    const words = list ? ['Show all ' + box.querySelectorAll('li').length + ' institutions', 'Show fewer'] : ['Read more', 'Show less'];
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bio-toggle';
    box.id = box.id || 'bio-part-' + n;
    b.setAttribute('aria-controls', box.id);
    function set(open) { box.classList.toggle('is-short', !open); b.setAttribute('aria-expanded', String(open)); b.textContent = words[open ? 1 : 0]; }
    b.addEventListener('click', function () {
      const open = box.classList.contains('is-short');
      set(open);
      if (!open) box.closest('section').scrollIntoView({ block: 'start' });
    });
    set(false);
    box.after(b);
  });
});

/* Footer: every project by name, with its link, and the year of today */
const FOOTER_PROJECTS = [
  ['Youth Talks', '/programs/youth-talks/'], ['Khawateen Session', '/programs/female-session/'], ['Youth Seminar', '/programs/youth-seminar/'],
  ['Youth Night', '/programs/youth-night/'], ['FOS', '/programs/fos/'], ['Overseas Youth Talks', '/programs/overseas-session/'],
  ['Deeni Students and AI', '/programs/deeni-tulba-and-ai/'], ['Workers Convention', '/programs/workers-convention/'],
  ['Blood Donation', '/activities/blood-camp/'], ['Plantation Drive', '/activities/plantation/'], ['Flood Relief', '/activities/flood-relief/']
];
part(function footerProjects() {
  const end = document.querySelector('#footer.ft .ft-end');
  if (!end) return;
  const nav = document.createElement('nav');
  nav.className = 'ft-projects';
  nav.setAttribute('aria-label', 'Projects');
  nav.innerHTML = '<b>Projects</b>' + FOOTER_PROJECTS.map(function (p) {
    return '<a href="' + p[1] + '"' + (location.pathname === p[1] ? ' aria-current="page"' : '') + '>' + p[0] + '</a>';
  }).join('');
  end.before(nav);
  const line = end.querySelector('p'), year = new Date().getFullYear();
  if (line && year > 2027) line.firstChild.textContent = line.firstChild.textContent.replace(/\d{4}/, year);
});

// Projects page and Books page: cards rise in as they scroll into view (the books themselves open: bookOpen, above).
part(function () {
  if (!document.body.classList.contains('prj-page')) return;
  const cards = Array.prototype.slice.call(document.querySelectorAll('.event-type-grid .event-type-card, .pj-card, .bks-card'));
  if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = window.innerWidth < 760 ? 1 : window.innerWidth < 1100 ? 2 : 3;
  cards.forEach(function (c, i) { c.style.setProperty('--i', i % cols); c.classList.add('pc-anim'); });
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      const c = e.target;
      c.classList.add('pc-in');
      io.unobserve(c);
      setTimeout(function () { c.classList.add('pc-done'); }, 1000);
    });
  }, { threshold: 0.12 });
  cards.forEach(function (c) { io.observe(c); });
});


// ---- Live YouTube numbers ----
// /api/youtube (a Vercel function holding the API key) returns subscribers and the newest uploads,
// refreshed about every 2 days. If it is slow or down, the page keeps its saved numbers.
function ytFmt(n, digits) {
  if (n >= 1e6) return (n / 1e6).toFixed(digits).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e3) return (n < 1e5 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') : Math.round(n / 1e3)) + 'K';
  return String(n);
}
function ytLive() {
  if (ytLive.p) return ytLive.p;
  const slow = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 2500); });
  const get = fetch('/api/youtube').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    return d && Array.isArray(d.channels) && Array.isArray(d.v) ? d : null;
  }).catch(function () { return null; });
  ytLive.p = Promise.race([get, slow]);
  return ytLive.p;
}
part(function homeYouTubeNumbers() {
  const card = document.getElementById('yt-combined-card');
  if (!card) return;
  ytLive().then(function (live) {
    if (!live) return;
    const subs = live.channels.map(function (c) { return c.subs || 0; });
    const total = subs.reduce(function (a, b) { return a + b; }, 0);
    if (!total) return;
    const text = ytFmt(total, 1);
    const count = card.querySelector('.social-card-count');
    if (count) count.textContent = text;
    // the popup builds on first open, so updating its list is enough
    (window.YT_POPUP_CHANNELS || []).forEach(function (c, i) {
      const n = subs[[0, 2, 1][i]];   // popup order: main, shorts, speeches
      if (n) c.count = ytFmt(n, 2);
    });
    document.querySelectorAll('.badge-item').forEach(function (b) {
      const t = b.lastChild;
      if (t && t.nodeType === 3 && / YouTube$/.test(t.textContent)) t.textContent = text + ' YouTube';
    });
    document.querySelectorAll('.stat-number').forEach(function (s) {
      if (s.nextElementSibling && /YouTube/.test(s.nextElementSibling.textContent)) {
        s.setAttribute('data-target', String(total)); s.setAttribute('data-display', text); s.textContent = text;
      }
    });
    // The total audience (3.76M+) is the user's own number, written in the pages: nothing here changes it
  });
});

/* ── Leaving the site: a small popup in the middle of the screen before any link that opens another website. It says
   SOBAN ATTARI, shows a picture of the very thing that was tapped (event poster, book cover, app icon), what it is, one
   short Urdu line, and No / Open buttons. All the words are in LINK_POPUPS. Events need nothing here: their name, date,
   place and poster come from UPDATES.events (optional there: `register` = the event's form, `ur` = its own Urdu line).
   Booking/payment links (Cal.com, Stripe) and Ctrl/Cmd-clicks are left alone. ── */
// n: what it is · i: short detail (\n starts a new line) · ur: Urdu line · p: picture (none = the app's icon) ·
// av: round channel picture · cta: button · kinds: small tags under it · note: one more line · soon: what comes later
const LINK_POPUPS = {
  // Links with their own words. `at` is how the address starts, without https:// and www.
  links: [
    { at: 'forms.gle/5jdV6iNP5XoudCB8A', n: 'Invite Soban Attari', i: 'For your university, company or organization', ur: 'اپنے ادارے میں سیشن کروانے کے لیے فارم فل کریں۔', p: '/brand_assets/sessions/bahria-university-karachi-3-opt.webp', cta: 'Fill the form',
      kinds: ['Seminar', 'Youth Talk', 'Bayan', 'Motivational Speech', 'Corporate Session'], note: 'Our team will then contact you.', soon: { n: 'One-to-One Session', i: 'Online video call, one\u00a0person\u00a0at\u00a0a\u00a0time' } },
    { at: 'forms.gle/BZfUK8odhsSHiqoV8', n: 'Deeni Tulba Talks', i: 'Online session with Soban Attari', ur: 'سیشن میں شرکت کے لیے فارم فل کریں۔', p: '/brand_assets/deeni-tulba-talks-poster-v2.webp' },
    { at: 'docs.google.com/forms/d/e/1FAIpQLSfjGSWqk7OAE5QlgaxEwdH8t97kVZ-r6TQqhbsRsA3mMc57wQ', n: 'Start an FOS chapter', i: 'For your institute or community', ur: 'ایف او ایس چیپٹر کے لیے فارم فل کریں۔' },
    { at: 'whatsapp.com/channel/0029VaCXU29CxoB2JMf6Py1u', n: 'Soban Attari’s WhatsApp channel', i: 'Daily reminders, good content and event dates', ur: 'روزانہ ریمائنڈرز اور اچھی باتیں پائیں۔' },
    { at: 'whatsapp.com/channel/0029VbE1uko7oQhbpzwqcD1Z', n: 'Grow With Soban on WhatsApp', i: 'Soban Attari in English', ur: 'انگریزی میں اچھی باتیں واٹس ایپ پر پائیں۔' },
    { at: 'wa.me/', n: 'Share on WhatsApp', i: 'Send it to family and friends', ur: 'گھر والوں اور دوستوں کو بھیجیں۔' },
    { at: 'facebook.com/profile.php?id=61596654652304', n: 'Grow With Soban on Facebook', i: 'Soban Attari in English', ur: 'انگریزی والا فیس بک پیج دیکھیں۔' },
    { at: 'youtube.com/@SobanAttari26', n: 'Soban Attari on YouTube', i: 'His main channel, full talks', ur: 'آپ ثوبان عطاری کے یوٹیوب چینل پر جائیں گے۔', av: '/brand_assets/yt-avatar-main.webp' },
    { at: 'youtube.com/@sobanattarishorts26', n: 'Soban Attari Shorts', i: 'His channel for short clips', ur: 'آپ ثوبان عطاری کے شارٹس والے چینل پر جائیں گے۔', av: '/brand_assets/yt-avatar-shorts.webp' },
    { at: 'youtube.com/@SobanAttariSpeeches26', n: 'Soban Attari Speeches', i: 'His channel for speeches', ur: 'آپ ثوبان عطاری کے تقاریر والے چینل پر جائیں گے۔', av: '/brand_assets/yt-avatar-speeches.webp' },
    { at: 'instagram.com/youthtalk.official', n: 'Youth Talk on Instagram', i: 'For the youth', ur: 'آپ یوتھ ٹاک کے انسٹاگرام پیج پر جائیں گے۔' },
    { at: 'youtube.com/@growwithsoban', n: 'Grow With Soban on YouTube', i: 'Soban Attari in English', ur: 'انگریزی والا یوٹیوب چینل دیکھیں۔' },
    { at: 'youtube.com/watch', n: 'This video on YouTube', i: 'From Soban Attari’s channel', ur: 'یہ ویڈیو یوٹیوب پر دیکھیں۔' },
    { at: 'youtube.com/shorts/', n: 'This clip on YouTube', i: 'From Soban Attari’s channel', ur: 'یہ ویڈیو یوٹیوب پر دیکھیں۔' },
    { at: 'instagram.com/grow.withsoban', n: 'Grow With Soban on Instagram', i: 'Soban Attari in English', ur: 'انگریزی والا انسٹاگرام پیج دیکھیں۔' },
    { at: 'tribune.com.pk', n: 'The Express Tribune', i: 'News about the blood donation drive', ur: 'یہ خبر اخبار کی ویب سائٹ پر پڑھیں۔' },
    { at: 'pakistantoday.com.pk', n: 'Pakistan Today', i: 'News about this session', ur: 'یہ خبر اخبار کی ویب سائٹ پر پڑھیں۔' },
    { at: 'lahore.comsats.edu.pk', n: 'COMSATS University Lahore', i: 'Their page about this session', ur: 'تفصیل یونیورسٹی کی ویب سائٹ پر دیکھیں۔' },
    { at: 'shu.edu.pk', n: 'Salim Habib University', i: 'Their page about this session', ur: 'تفصیل یونیورسٹی کی ویب سائٹ پر دیکھیں۔' },
    { at: 'lrs.lums.edu.pk', n: 'LUMS Religious Society', i: 'Their list of events', ur: 'تفصیل یونیورسٹی کی ویب سائٹ پر دیکھیں۔' }
  ],
  // Every other link, by website
  sites: [
    { re: /^(forms\.gle|docs\.google\.com)$/, mark: 'form', name: 'Google Forms', cta: 'Open form', n: 'Registration form', i: 'Fill in your details to register', ur: 'رجسٹریشن کے لیے فارم فل کریں۔' },
    { re: /^(maps\.app\.goo\.gl|maps\.google\.com|goo\.gl|share\.google|(www\.)?google\.com)$/, mark: 'map', name: 'Google Maps', cta: 'Open Maps', n: 'Event venue', i: 'See the way on the map', ur: 'پروگرام کی جگہ کا راستہ نقشے پر دیکھیں۔' },
    { re: /(^|\.)(whatsapp\.com|wa\.me)$/, mark: 'wa', name: 'WhatsApp', cta: 'Open WhatsApp', n: 'WhatsApp', i: 'Opens in your WhatsApp', ur: 'واٹس ایپ کھولیں۔' },
    { re: /(^|\.)facebook\.com$/, mark: 'fb', name: 'Facebook', cta: 'Open Facebook', n: 'Soban Attari’s Facebook page', i: 'Photos and new updates', ur: 'ثوبان عطاری کا فیس بک پیج دیکھیں۔' },
    { re: /(^|\.)(youtube\.com|youtu\.be)$/, mark: 'yt', name: 'YouTube', cta: 'Open YouTube', n: 'Soban Attari’s YouTube channel', i: 'Full talks and short clips', ur: 'مکمل بیانات یوٹیوب پر دیکھیں۔' },
    { re: /(^|\.)instagram\.com$/, mark: 'ig', name: 'Instagram', cta: 'Open Instagram', n: 'Soban Attari’s Instagram', i: 'Daily posts and short clips', ur: 'روزانہ نئی پوسٹس انسٹاگرام پر دیکھیں۔' },
    { re: /(^|\.)(twitter\.com|x\.com)$/, mark: 'x', name: 'X (Twitter)', cta: 'Open X', n: 'Soban Attari on X', i: 'Short posts and updates', ur: 'ثوبان عطاری کو ایکس (ٹوئٹر) پر دیکھیں۔' },
    { re: /(^|\.)linkedin\.com$/, mark: 'in', name: 'LinkedIn', cta: 'Open LinkedIn', n: 'Soban Attari on LinkedIn', i: 'Professional profile and updates', ur: 'ثوبان عطاری کی لنکڈ اِن پروفائل دیکھیں۔' },
    { re: /(^|\.)tiktok\.com$/, mark: 'tt', name: 'TikTok', cta: 'Open TikTok', n: 'Grow With Soban on TikTok', i: 'Short clips in English', ur: 'انگریزی میں مختصر ویڈیوز دیکھیں۔' }
  ],
  // Facebook posts and videos (the links under "sources" on session and activity pages)
  fbPost: { i: 'See the full post', ur: 'یہ پوسٹ فیس بک پر دیکھیں۔' },
  fbVideo: { i: 'Watch the full video', ur: 'یہ ویڈیو فیس بک پر دیکھیں۔' },
  // An event's own form, and the book's form
  eventForm: { ur: 'پروگرام میں شرکت کے لیے فارم فل کریں۔', urWomen: 'خواتین سیشن میں شرکت کے لیے فارم فل کریں۔' },
  book: { ur: 'کتاب خریدنے کے لیے فارم فل کریں۔' },
  // Any website not listed above
  other: { mark: 'web', cta: 'Open website', i: 'This link opens another website', ur: 'یہ لنک ایک دوسری ویب سائٹ کھولے گا۔' }
};
part(function leaveNotice() {
  const OWN = /(^|\.)sobanattari\.com$|^localhost$|^127\.0\.0\.1$/;
  const SKIP = /(^|\.)(cal\.com|stripe\.com)$|^mail\.google\.com$/;   // Gmail: the contact form, which has already said what happens
  // Simple brand marks drawn in SVG (24×24)
  const MARK = {
    form: '<rect x="5" y="2.5" width="14" height="19" rx="2.2" fill="#7248b9"/><circle cx="9" cy="9" r="1.2" fill="#fff"/><rect x="11" y="8.2" width="5" height="1.6" rx=".8" fill="#fff"/><circle cx="9" cy="12.5" r="1.2" fill="#fff"/><rect x="11" y="11.7" width="5" height="1.6" rx=".8" fill="#fff"/><circle cx="9" cy="16" r="1.2" fill="#fff"/><rect x="11" y="15.2" width="5" height="1.6" rx=".8" fill="#fff"/>',
    yt: '<rect x="1.5" y="5" width="21" height="14.5" rx="4.5" fill="#ff0000"/><path d="M10 9l5.5 3.25L10 15.5z" fill="#fff"/>',
    wa: '<path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" fill="#25d366"/><path d="M9 7.6c-.3 0-.7.1-1 .5-.4.4-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.3 2.4.9 2.9.7 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4l-1.9-.9c-.3-.1-.5-.1-.6.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.2-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.1c-.2-.5-.4-.5-.6-.5H9z" fill="#fff"/>',
    map: '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z" fill="#ea4335"/><circle cx="12" cy="9" r="2.8" fill="#fff"/>',
    fb: '<circle cx="12" cy="12" r="10.5" fill="#1877f2"/><path d="M13.3 21.4v-7.2h2.4l.4-2.8h-2.8V9.6c0-.8.2-1.4 1.4-1.4h1.5V5.7c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.1H8v2.8h2.4v7.2z" fill="#fff"/>',
    ig: '<defs><linearGradient id="lvig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#lvig)"/><rect x="6.5" y="6.5" width="11" height="11" rx="3.5" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.7" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.6" cy="7.4" r="1" fill="#fff"/>',
    x: '<rect x="2" y="2" width="20" height="20" rx="5" fill="#111"/><path d="M7 6.5h2.8l7.2 11H14.2zM16.6 6.5L7.6 17.5" stroke="#fff" stroke-width="1.6" fill="none"/>',
    in: '<rect x="2" y="2" width="20" height="20" rx="4" fill="#0a66c2"/><path d="M7.2 10v7M7.2 7v.01M11 17v-4.2a2.3 2.3 0 0 1 4.6 0V17M11 10v7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
    tt: '<rect x="2" y="2" width="20" height="20" rx="5" fill="#111"/><path d="M13.5 6v8.3a2.6 2.6 0 1 1-2.3-2.6" stroke="#25f4ee" stroke-width="2" fill="none" transform="translate(-.6 .4)"/><path d="M13.5 6v8.3a2.6 2.6 0 1 1-2.3-2.6M13.5 6c.4 1.9 1.9 3.1 3.8 3.1" stroke="#fff" stroke-width="2" fill="none"/>',
    web: '<circle cx="12" cy="12" r="10" fill="#3b4a5a"/><path d="M2.5 12h19M12 2.2c3 3.2 3 16.4 0 19.6M12 2.2c-3 3.2-3 16.4 0 19.6" stroke="#fff" stroke-width="1.4" fill="none"/>'
  };
  let pop = null, lastFocus = null, pending = null, urduReady = false;
  const svg = function (m, size) { return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true">' + MARK[m] + '</svg>'; };
  // Words that belong together stay on one line: "Rs. 500", "9:00 PM", "7 January", "in English", "& Modern"
  const keep = function (html) {
    return html.replace(/\b(Rs\.?|in|on|of|for|to|a|the|an) (?=\S)/gi, '$1\u00a0').replace(/(&amp;|\d) (?=[A-Za-z])/g, '$1\u00a0').replace(/ (?=\ufdfa|\u00b7)/g, '\u00a0');
  };
  const $ = function (sel) { return pop.querySelector(sel); };

  // The event a link belongs to: the card it sits in, the event page it is on, or the event's own form / map link
  function eventOf(link) {
    const up = window.SITE_UPDATES;
    if (!up) return null;
    const card = link.closest('[data-href]');
    const near = link.parentElement && link.parentElement.querySelector('a[href^="/events/"]');
    const here = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    const at = card ? card.dataset.href : near ? near.getAttribute('href') : here;
    return up.events.find(function (e) { return e.href === at; }) ||
      up.events.filter(function (e) { return Date.parse(e.end) > Date.now() && (e.register === link.href || e.maps === link.href); })
        .sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); })[0] || null;
  }
  function when(e) {
    const f = function (loc, o) { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'Asia/Karachi' }, o)).format(new Date(e.start)); };
    return f('en-GB', { weekday: 'short' }) + ', ' + f('en-GB', { day: 'numeric', month: 'long' }) + ' \u00b7 ' + f('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  // Everything the popup says for one link
  function wordsFor(link, url) {
    const host = url.hostname.replace(/^www\./, '');
    const key = host + url.pathname + url.search;
    const site = LINK_POPUPS.sites.find(function (x) { return x.re.test(url.hostname); }) || Object.assign({ name: host, n: host }, LINK_POPUPS.other);
    const own = LINK_POPUPS.links.find(function (x) { return key.indexOf(x.at) === 0; });
    const w = Object.assign({}, site, own);
    const channel = (window.YT_POPUP_CHANNELS || []).find(function (c) { return c.href === link.href; });
    if (channel) w.i += '\n' + channel.count + ' subscribers';
    const book = window.SITE_UPDATES && window.SITE_UPDATES.book;
    if (site.mark === 'form' && book && link.href === book.register) {
      return Object.assign(w, LINK_POPUPS.book, { n: book.title, i: book.facts.concat(book.price).join(' \u00b7 '), p: book.cover });
    }
    if (site.mark === 'fb' && /\/(posts|videos)\//.test(url.pathname)) {
      const video = url.pathname.indexOf('/videos/') > 0;
      const mine = /^\/sobanattari/.test(url.pathname);
      return Object.assign(w, video ? LINK_POPUPS.fbVideo : LINK_POPUPS.fbPost, { n: (mine ? 'Soban Attari’s ' : '') + 'Facebook ' + (video ? 'video' : 'post') });
    }
    const e = (site.mark === 'form' && !own) || site.mark === 'map' || host === 'wa.me' ? eventOf(link) : null;
    if (!e) return w;
    w.p = e.poster;
    const name = e.title.split(' \u00b7 ')[0];
    if (site.mark === 'form') {
      const extra = (e.note || '').split(' \u00b7 ')[0];
      w.n = e.title;
      w.i = when(e) + '\n' + [e.mode === 'Online' ? 'Online' : e.city, /^registration/i.test(extra) ? '' : extra].filter(Boolean).join(' \u00b7 ');
      w.ur = e.ur || (/female|women/i.test(e.note || '') ? LINK_POPUPS.eventForm.urWomen : LINK_POPUPS.eventForm.ur);
    } else if (site.mark === 'map') {
      w.n = e.venue || e.place;
      w.i = name + '\n' + when(e);
    } else {
      w.i = name + '\n' + when(e);
    }
    return w;
  }

  // The Nastaliq font for the Urdu line, only the letters used, fetched quietly once the page has finished loading
  function loadUrdu() {
    if (urduReady) return;
    urduReady = true;
    const all = JSON.stringify(LINK_POPUPS) + JSON.stringify((window.SITE_UPDATES || { events: [] }).events.map(function (e) { return e.ur || ''; }));
    const letters = Array.from(new Set(all.match(/[\u0600-\u06ff]/g))).sort().join('');
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@500&text=' + encodeURIComponent(letters + ' ()') + '&display=swap';
    css.onload = function () { if (document.fonts && document.fonts.load) document.fonts.load('500 15px "Noto Nastaliq Urdu"', letters); };
    document.head.appendChild(css);
  }
  // (on slow or data-saving connections it waits for the first popup)
  const net = navigator.connection;
  if (!(net && (net.saveData || /2g/.test(net.effectiveType || '')))) window.addEventListener('load', function () { setTimeout(loadUrdu, 3500); });

  function build() {
    pop = document.createElement('div');
    pop.className = 'lv-wrap';
    pop.hidden = true;
    pop.innerHTML =
      '<div class="lv-backdrop" data-lv-close></div>' +
      '<div class="lv-card" role="dialog" aria-modal="true" aria-labelledby="lv-title" aria-describedby="lv-where lv-text">' +
        '<p class="lv-name">SOBAN <b>ATTARI</b></p>' +
        '<div class="lv-row">' +
          '<div class="lv-pic" aria-hidden="true"></div>' +
          '<div><p class="lv-where" id="lv-where"></p><h2 class="lv-title" id="lv-title"></h2><p class="lv-text" id="lv-text"></p></div>' +
        '</div>' +
        '<ul class="lv-kinds"></ul>' +
        '<p class="lv-ur" lang="ur" dir="rtl"></p>' +
        '<div class="lv-actions"><button type="button" class="lv-stay" data-lv-close>No</button><button type="button" class="lv-go"></button></div>' +
        '<p class="lv-note"></p>' +
        '<p class="lv-soon"></p>' +
      '</div>';
    document.body.appendChild(pop);
    pop.addEventListener('click', function (e) {
      if (e.target.closest('[data-lv-close]')) close();
      else if (e.target.closest('.lv-go')) go();
    });
    // first in line (capture), so Esc closes this popup only and not the one it may have been opened from
    document.addEventListener('keydown', function (e) {
      if (pop.hidden || (e.key !== 'Escape' && e.key !== 'Tab')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') close();
      else (document.activeElement === $('.lv-go') ? $('.lv-stay') : $('.lv-go')).focus();
    }, true);
  }
  function open(link, url, from) {
    if (!pop) build();
    loadUrdu();
    const w = wordsFor(link, url);
    const blank = link.target === '_blank';
    const pic = $('.lv-pic');
    pic.classList.toggle('has-img', !!w.p);
    pic.classList.toggle('is-av', !!w.av && !w.p);
    pic.innerHTML = w.p ? '<img src="' + esc(w.p) + '" alt="" width="92" height="115" />' : w.av ? '<img src="' + esc(w.av) + '" alt="" width="92" height="92" />' : svg(w.mark, 48);
    $('.lv-where').innerHTML = (w.p || w.av ? svg(w.mark, 17) : '') + '<span>Opens ' + esc(w.name) + '</span>';
    $('.lv-title').innerHTML = keep(esc(w.n).replace(' \u00b7 ', '<br>')).replace(/\ufdfa/g, '<span class="lv-saw">&#xFDFA;</span>');
    $('.lv-text').innerHTML = keep(esc(w.i)).replace(/\n/g, '<br>');
    const fill = function (sel, html) { $(sel).innerHTML = html; $(sel).hidden = !html; };
    pop.classList.toggle('lv-book', !!w.kinds);
    fill('.lv-kinds', (w.kinds || []).map(function (k) { return '<li>' + esc(k) + '</li>'; }).join(''));
    fill('.lv-note', w.note ? esc(w.note) : '');
    fill('.lv-soon', w.soon ? '<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="13" fill="#1d4391"/><rect x="9" y="14" width="18" height="16" rx="4.5" fill="#fff"/><path d="M29 20.2l5-3.3c.7-.4 1.5 0 1.5.8v8.6c0 .8-.8 1.2-1.5.8l-5-3.3z" fill="#fff"/><circle cx="14" cy="19" r="1.9" fill="#e5484d"/></svg>' +
      '<span class="lv-soon-text"><b>' + esc(w.soon.n) + '</b> <small>' + esc(w.soon.i) + '</small></span> <span class="lv-soon-tag">Coming soon</span>' : '');
    $('.lv-ur').textContent = w.ur;
    $('.lv-go').textContent = w.cta;
    $('.lv-go').setAttribute('aria-label', w.cta + (blank ? ' (opens in a new tab)' : ''));
    pending = { href: link.href, blank: blank };
    lastFocus = from || link;
    pop.hidden = false;
    document.body.classList.add('lv-open');
    requestAnimationFrame(function () { pop.classList.add('is-in'); $('.lv-go').focus({ preventScroll: true }); });
  }
  function close() {
    pop.classList.remove('is-in');
    document.body.classList.remove('lv-open');
    pop.hidden = true;
    pending = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function go() {
    if (!pending) return;
    const p = pending;
    close();
    if (p.blank) window.open(p.href, '_blank', 'noopener');
    else window.location.href = p.href;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.closest('.pay-now-btn, #my-cal-inline') || link.classList.contains('pay-now-btn')) return;
    let url;
    try { url = new URL(link.href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(url.protocol) || OWN.test(url.hostname) || SKIP.test(url.hostname)) return;
    e.preventDefault();
    open(link, url);
  });
  // For scripts that would open another website themselves (share buttons without a share sheet, Book a Session): the same
  // popup first. from: what was tapped, if it is not the link itself
  window.SA_LEAVE = function (link, from) {
    if (typeof link === 'string') { const a = document.createElement('a'); a.href = link; a.target = '_blank'; link = a; }
    open(link, new URL(link.href, location.href), from);
  };

  // The venue maps on event pages: every link inside Google's map opens Google Maps straight away, so a tap on the map
  // opens this popup instead. Google's own line at the bottom (logo, terms) stays free.
  document.querySelectorAll('.event-map iframe[src*="google.com/maps"]').forEach(function (map) {
    const box = map.closest('section') || document;
    const way = Array.from(box.querySelectorAll('a[href]')).find(function (a) { return /^(maps\.app\.goo\.gl|share\.google|(www\.)?google\.com)$/.test(a.hostname); });
    const a = document.createElement('a');
    a.className = 'event-map-open';
    a.href = way ? way.href : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(new URL(map.src).searchParams.get('q') || '');
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'Open this place in Google Maps');
    map.tabIndex = -1;
    map.after(a);
  });
});

// ---- Faster from page to page: a page of this site starts loading as the finger or the pointer comes to its link, not after the tap.
//      The browser does it by itself (Chrome, Edge, Samsung); others ignore it. Nothing is counted as a visit until it is really opened. ----
part(function aheadOfTheTap() {
  if (!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) return;
  const rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({ prefetch: [{
    where: { and: [
      { href_matches: '/*' },
      { not: { href_matches: ['/api/*', '/data/*', '/brand_assets/*', '/ig*', '/fb*', '/yt*', '/wa*', '/tiktok*', '/linkedin*'] } },
      { not: { selector_matches: '[target="_blank"], [download]' } }
    ] },
    eagerness: 'moderate'
  }] });
  document.head.appendChild(rules);
});

// (Home's loading screen is run by index.html itself: it opens as soon as the top of the page is there, without waiting for this file.
//  It sends 'sa:go' when the page starts to show and 'sa:opened' when the screen has gone.)

// (The phone-only stacked photo cards of Areas of Expertise were replaced in Dec 2026 by the collage cards: renderExpertise.)

// ---- Home: the doors (the user's choice, Jan 2027): the new book first, then up to three events, nearest first.
// One door is open; a press opens another. The list keeps its size, so nothing below it moves. ----
part(function homeDoors() {
  const sec = document.getElementById('home-next'), all = window.SITE_UPDATES;
  if (!sec || !all) return;
  const COLOURS = [['#5b2d91', '#1b0f3f'], ['#1d4391', '#0c1f4a'], ['#7c1552', '#35062a'], ['#0b5b6b', '#062a36']];   // for events without their own `door`
  const ARROW = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const salam = function (html) { return html.replace(/\ufdfa/g, '<span class="fd-pb">\ufdfa</span>'); };
  const bits = function (text) { return text.split(' \u00b7 ').map(function (x, i, a) { return '<span class="fd-bit">' + salam(esc(x)) + (a[i + 1] ? '\u00a0\u00b7' : '') + '</span>'; }).join(' '); };   // a line breaks between its parts, not inside them
  const light = function (hex) { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150; };
  const button = function (href, text) { return '<a class="fd-cta" href="' + esc(href) + '"' + (/^http/.test(href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(text) + ' ' + ARROW + '</a>'; };

  const dated = all.events.filter(function (e) { return e.href && Date.parse(e.end) > Date.now(); }).sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); });
  const events = dated.concat(all.open).slice(0, 3);
  const free = COLOURS.filter(function (c) { return !events.some(function (e) { return e.door && e.door[0] === c[0]; }); });
  const doors = events.map(function (e) {
    const at = e.title.split(' \u00b7 '), place = e.mode === 'Online' ? 'Online' : (e.venue || e.place || ''), rest = at[1] && place.indexOf(at[1]) < 0 ? at[1] : '';
    const d = { day: 'OPEN', month: 'NOW', when: 'Registration open', where: e.text || '', word: true };
    if (e.start) {
      const t = new Date(e.start), f = function (l, o) { return new Intl.DateTimeFormat(l, Object.assign({ timeZone: 'Asia/Karachi' }, o)).format(t); };
      d.day = f('en-GB', { day: '2-digit' });
      d.month = f('en-US', { month: 'short' }).toUpperCase();
      d.when = f('en-GB', { weekday: 'short' }) + ', ' + f('en-GB', { day: 'numeric', month: 'long' }) + ' \u00b7 ' + f('en-US', { hour: 'numeric', minute: '2-digit' });
      d.where = (place === 'Online' ? [place, rest] : [rest, place]).filter(Boolean).join(' \u00b7 ');
      d.word = false;
    }
    return Object.assign(d, {
      name: e.short || at[0], colours: e.door || free.shift() || COLOURS[0],
      pic: '<a class="fd-pic" href="' + esc(e.href) + '" tabindex="-1" aria-hidden="true"><img class="fd-poster" src="' + esc(e.poster || e.image) + '" alt="" width="326" height="408" loading="lazy" /></a>',
      title: '<h3 class="fd-t"><a href="' + esc(e.href) + '">' + esc(at[0]) + '</a></h3>',
      text: bits(d.where) + (e.note ? '<br>' + bits(e.note) : ''),
      cta: e.register ? button(e.register, e.cta || 'Register Now') : button(e.href, 'See Details')
    });
  });
  const b = all.book;
  if (b && b.register) {
    const u = b.urdu.split(/ (?=\u0627\u0648\u0631 )/);   // two lines: the second starts with "aur"
    doors.unshift({
      day: 'NEW', month: 'BOOK', word: true, name: 'The New Book', colours: ['#0d5f3b', '#06301f'],
      when: 'New book' + (b.price ? ' \u00b7 ' + b.price : ''),
      pic: '<span class="fd-pic"><span class="fd-book"><i></i><i></i><img src="' + esc(b.cover) + '" alt="" width="262" height="393" loading="lazy" /></span></span>',
      title: '<h3 class="fd-t fd-ur" lang="ur" dir="rtl">' + u.map(function (x) { return '<span>' + salam(esc(x)) + '</span>'; }).join(' ') + '</h3>',
      text: salam(esc(b.title)) + '<br>' + bits(['By ' + b.author].concat(b.facts.slice().reverse()).join(' \u00b7 ')),
      cta: button(b.register, 'Register to Purchase')
    });
  }
  if (!doors.length) return;

  sec.innerHTML = '<div class="container"><div class="fd-head"><h2>' + (b ? 'New &amp; Upcoming' : 'Upcoming Events') + '</h2><a href="/updates/">All Events ' + ARROW + '</a></div>' +
    '<div class="fd-box"><ul class="fds" style="--n:' + doors.length + '">' + doors.map(function (d, i) {
      return '<li class="fd' + (light(d.colours[0]) ? ' is-light' : '') + '" style="--i:' + i + ';--c1:' + d.colours[0] + ';--c2:' + d.colours[1] + (d.colours[2] ? ';--ink:' + d.colours[2] : '') + '">' +
        '<button type="button" class="fd-tab" aria-controls="fd-' + i + '"><span class="fd-day' + (d.word ? ' is-word' : '') + '">' + esc(d.day) + ' <small>' + esc(d.month) + '</small></span>' +
        '<span class="fd-name' + (d.name.length > 14 ? ' is-long' : '') + '">' + esc(d.name) + '</span><span class="fd-go">' + ARROW + '</span></button>' +
        '<div class="fd-in" id="fd-' + i + '">' + d.pic + '<div class="fd-tx"><span class="fd-when">' + bits(d.when) + '</span>' + d.title + '<p>' + d.text + '</p></div>' + d.cta + '</div></li>';
    }).join('') + '</ul></div></div>';

  const list = sec.querySelector('.fds'), items = Array.from(list.children);
  const open = function (n) {
    items.forEach(function (li, i) {
      li.classList.toggle('is-open', i === n);
      li.classList.toggle('is-after', i > n);
      li.querySelector('.fd-tab').setAttribute('aria-expanded', String(i === n));
    });
  };
  open(0);
  sec.hidden = false;
  list.addEventListener('click', function (ev) {
    const tab = ev.target.closest('.fd-tab');
    if (!tab) return;
    const li = tab.parentElement, n = items.indexOf(li);
    open(n);
    if (!ev.detail) {   // opened with the keyboard: on to its button, as soon as that can be seen (later on a slow computer)
      const go = li.querySelector('.fd-cta');
      let tries = 20;
      const on = setInterval(function () {
        const at = document.activeElement;
        if (at === tab || at === document.body) go.focus({ preventScroll: true });
        if (document.activeElement === go || !--tries || !li.classList.contains('is-open')) clearInterval(on);
      }, 150);
    }
    // phones: the opened door is brought into view between the bars, if it is not
    const box = list.getBoundingClientRect(), tall = li.offsetHeight;
    if (box.height < tall + 40) return;
    const top = box.top + n * (tab.offsetHeight + 10), low = top + tall - (innerHeight - 92);
    const by = top < 76 ? top - 76 : low > 0 ? Math.min(low, top - 76) : 0;
    if (by) scrollTo({ top: scrollY + by, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  // The book's Urdu title in Nastaliq, only its letters (38 KB); on slow or data-saving connections the page's own Urdu font stays
  const net = navigator.connection;
  if (b && !(net && (net.saveData || /2g|3g/.test(net.effectiveType || '')))) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@700&text=' + encodeURIComponent(Array.from(new Set(b.urdu.match(/[\u0600-\u06ff]/g))).sort().join('') + ' ') + '&display=swap';
    document.head.appendChild(css);
  }
});

// ---- Project pages: the topics open on a tap on phones; on computers there is room, so all of them are open. ----
part(function projectTopics() {
  const all = document.querySelectorAll('.pj-topics details');
  if (!all.length) return;
  const wide = window.matchMedia('(min-width: 769px)');
  function fit() { all.forEach(function (d) { d.open = wide.matches; d.firstElementChild.tabIndex = wide.matches ? -1 : 0; }); }
  fit();
  wide.addEventListener('change', fit);
});

// ---- Project pages: the program's upcoming events, in the same cards as the Updates page. They come from UPDATES.events,
//      so a new event shows here by itself and a past one goes; with none left, the whole section steps aside.
//      Sessions with open registration and no date (UPDATES.open) come last. ----
const PROGRAM_EVENTS = {   // which events belong to a program (matched with the event's title)
  '/programs/youth-talks/': /youth talks/i,
  '/programs/female-session/': /khawateen|females?/i,
  '/programs/deeni-tulba-and-ai/': /deeni tulba/i
};
part(function programEvents() {
  const match = PROGRAM_EVENTS[location.pathname.replace(/index\.html$/, '')];
  const old = document.querySelector('.pd-page .event-teasers');
  if (!match || !old || !window.SITE_UPDATES) return;
  const list = window.SITE_UPDATES.events.filter(function (e) { return match.test(e.title) && Date.parse(e.end) > Date.now(); })
    .sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); })
    .concat(window.SITE_UPDATES.open.filter(function (e) { return match.test(e.title); }));
  if (!list.length) {
    old.closest('section').hidden = true;
    const go = document.querySelector('.pj-go[href="#upcoming"]');
    if (go) { go.href = '/updates/'; go.textContent = 'See Coming Events'; }
    return;
  }
  const f = function (e, o) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Asia/Karachi' }, o)).format(new Date(e.start)); };
  const day = function (t) { return Math.floor((t + 5 * 36e5) / 864e5); };   // days in Pakistan time
  const box = document.createElement('ol');
  box.className = 'upx-list';
  const card = function (e, date, body, acts) {
    return '<li class="upx" data-href="' + esc(e.href) + '">' +
      '<picture class="upx-pic"><source media="(max-width: 759px)" srcset="' + esc(e.poster) + '" /><img src="' + esc(e.image) + '" alt="' + esc(e.title) + ' poster" loading="lazy" width="1000" height="500" /></picture>' +
      '<div class="upx-in"><p class="upx-date">' + date + '</p><div class="upx-body"><h3><a href="' + esc(e.href) + '">' + esc(e.title) + '</a></h3>' + body +
        '<div class="upx-acts">' + acts + '</div></div></div></li>';
  };
  box.innerHTML = list.map(function (e) {
    if (!e.start) {
      return card(e, 'Registration open', '<p>' + esc(e.text) + '</p>',
        '<a class="is-main" href="' + esc(e.register) + '" target="_blank" rel="noopener">' + esc(e.cta) + '</a><a href="' + esc(e.href) + '">Details</a>');
    }
    const time = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' }).format(new Date(e.start)) + ' PKT';
    const place = e.mode === 'Online' ? 'Online' : (e.venue || e.place), left = day(Date.parse(e.start)) - day(Date.now());
    const text = '*' + e.title + '* with Soban Attari\n\u{1F4C5} ' + f(e, { weekday: 'long' }) + ', ' + f(e, { day: 'numeric', month: 'long' }) + ' \u00b7 ' + time + '\n\u{1F4CD} ' + place + '\n\nDetails: https://www.sobanattari.com' + e.href;
    return card(e, f(e, { weekday: 'short' }) + ' <b>' + f(e, { day: '2-digit' }) + '</b> ' + f(e, { month: 'short' }),
      '<p>' + time + ' \u00b7 ' + esc(place) + '</p>' + (e.note ? '<p class="upx-note">' + esc(e.note) + '</p>' : '') +
        '<span class="upx-days">' + (left < 1 ? 'Today' : left === 1 ? 'Tomorrow' : 'in ' + left + ' days') + '</span>',
      '<a class="is-main" href="' + esc(e.href) + '">Details</a><a href="https://wa.me/?text=' + encodeURIComponent(text) + '" target="_blank" rel="noopener">Share</a>' +
        (e.mode === 'Online' ? '' : '<a href="' + esc(e.maps || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.place)) + '" target="_blank" rel="noopener">Directions</a>'));
  }).join('');
  old.replaceWith(box);
});
