(function () {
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
  // load and the remaining cards close up. Add a line here for every new
  // event; events without an entry (e.g. dates not announced yet) never expire.
  const EVENT_ENDS = {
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
    { slug: 'youth-talks-karachi', uni: 'Youth Talks · Karachi', title: 'Youth Talks Karachi with 800+ Students and Professionals', text: 'A full hall at Sadabahar Banquet for an evening on motivation, career and character.' },
    { slug: 'uet-lahore', uni: 'UET Lahore', title: 'Seerat Seminar and Ilm-o-Iftar at UET Lahore', text: 'A packed main auditorium of professors and students.' },
    { slug: 'bahria-university-karachi', uni: 'Bahria University Karachi', title: 'International Seerah Conference and “Confusion to Clarity”', text: 'Finding your purpose in life, with future doctors and faculty.' },
    { slug: 'arid-university-gujrat', uni: 'Arid University Gujrat', title: 'Istiqbal-e-Ramadan Seminar at Arid University', text: 'Welcoming the holy month with professors and students.' },
    { slug: 'punjab-university', uni: 'Punjab University · Lahore', title: 'Seerah & Business Seminar, Milaad and Plantation Drive', text: 'Sessions across departments, from HCBF to Space Science.' }
  ];
  (function renderHomeRecaps() {
    const rail = document.getElementById('home-recaps');
    if (!rail) return;
    const arrow = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    rail.innerHTML = HOME_RECAPS.map(function (r) {
      const img = '/brand_assets/sessions/' + r.slug + '-1-opt.webp';
      return '<a class="recap-card" role="listitem" href="/blog/' + r.slug + '/">' +
        '<span class="recap-media"><img class="sp-bg" src="' + img + '" alt="" aria-hidden="true" loading="lazy" />' +
        '<img class="sp-fg" src="' + img + '" alt="Soban Attari at ' + r.uni + '" loading="lazy" /></span>' +
        '<span class="recap-body"><span class="recap-uni">' + r.uni + '</span>' +
        '<span class="recap-title">' + r.title + '</span>' +
        '<span class="recap-text">' + r.text + '</span>' +
        '<span class="recap-more">Read recap ' + arrow + '</span></span></a>';
    }).join('') +
      '<a class="recap-card recap-card-all" role="listitem" href="/blog/"><span class="recap-all-inner">' +
      '<span class="recap-title">Explore all university sessions</span>' +
      '<span class="recap-more">View all ' + arrow + '</span></span></a>';

    const wrap = rail.closest('.recap-rail-wrap');
    const prev = wrap.querySelector('.recap-nav[data-dir="-1"]');
    const next = wrap.querySelector('.recap-nav[data-dir="1"]');
    function step() {
      const card = rail.querySelector('.recap-card');
      return card ? card.getBoundingClientRect().width + 20 : rail.clientWidth * 0.8;
    }
    function update() {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
      wrap.classList.toggle('at-start', rail.scrollLeft <= 2);
      wrap.classList.toggle('at-end', rail.scrollLeft >= max);
    }
    [prev, next].forEach(function (b) {
      b.addEventListener('click', function () {
        rail.scrollBy({ left: step() * Number(b.dataset.dir), behavior: 'smooth' });
      });
    });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  (function removeEndedEvents() {
    const now = Date.now();
    const ended = Object.keys(EVENT_ENDS).filter(function (path) {
      return Date.parse(EVENT_ENDS[path]) <= now;
    });
    const grids = new Set();

    document.querySelectorAll('[data-event-end]').forEach(function (card) {
      if (Date.parse(card.dataset.eventEnd) <= now) {
        if (card.parentElement) grids.add(card.parentElement);
        card.remove();
      }
    });

    ended.forEach(function (path) {
      // Plain event cards are the link itself; a course spotlight holds the
      // link inside it, and may sit in a wrapper that only exists for it.
      document.querySelectorAll('a.event-teaser-link[href="' + path + '"]').forEach(function (card) {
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

    // Close up the grids that lost cards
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
      } else if (left === 2 && !grid.classList.contains('event-teasers-1up')) {
        grid.classList.add('event-teasers-2up');
      }
    });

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
  })();


  // ---- Updates page: every event lives here; the page builds itself ----
  // Dated events are sorted by start time, grouped by month, and drop off
  // once `end` passes. `soon` holds confirmed events with no date yet.
  // `city` drives the city filter; online events also match "Online".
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
      { title: 'Grand Youth Talks · Karachi', href: '/events/grand-youth-talks-karachi-jan-2027/', image: '/brand_assets/grand-youth-talks-karachi-jan2027-card-v2.webp', poster: '/brand_assets/grand-youth-talks-karachi-jan2027-poster-v2.webp', start: '2027-01-07T20:45:00+05:00', end: '2027-01-07T23:00:00+05:00', showEnd: true, mode: 'Onsite', city: 'Karachi', place: 'Faysal Marquee, Main Shahrah-e-Faisal, Karachi', venue: 'Faysal Marquee, Karachi', maps: 'https://maps.app.goo.gl/Fyi6Z3yb4xkSVC9f8', note: 'Only for males · Free entry' },
      { title: 'Khawateen Session · Part 6', href: '/events/khawateen-session-6-jan-2027/', image: '/brand_assets/khawateen-session-6-card.webp', poster: '/brand_assets/khawateen-session-6-poster.webp', start: '2027-01-08T21:00:00+05:00', end: '2027-01-08T23:00:00+05:00', mode: 'Online', note: 'Only for females · Registration required', colour: ['#ffe4ef', '#fbc4dc'] },
    ],
    soon: [
      { title: 'Youth Night Karachi', image: '/brand_assets/youth-night-karachi-card.webp', city: 'Karachi' },
      { title: 'Youth Night Lahore', image: '/brand_assets/youth-night-lahore-card.webp', city: 'Lahore' },
      { title: 'Lyari Youth Talks', image: '/brand_assets/lyari-youth-talks-card.webp', city: 'Karachi' }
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

  (function updatesPage() {
    const nextEl = document.getElementById('ue-next');
    if (!nextEl) return;

    const SITE = 'https://www.sobanattari.com';
    const TZ = 'Asia/Karachi';

    const fmt = function (opts) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, opts)); };
    const fWeekday = fmt({ weekday: 'short' });
    const fWeekdayLong = fmt({ weekday: 'long' });
    const fYear = fmt({ year: 'numeric' });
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

    const esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
    };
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
    function actionsHtml(e) {
      const out = [];
      if (e.href) out.push('<a class="ue-act ue-act-main" href="' + esc(e.href) + '">Details<span class="evf-sr">: ' + esc(e.title) + '</span></a>');
      out.push('<a class="ue-act ue-share" data-share="' + ALL.indexOf(e.src) + '" href="' + esc(waLink(e)) + '" target="_blank" rel="noopener">' + ICON.wa + 'Share<span class="evf-sr"> on WhatsApp (opens in a new tab)</span></a>');
      if (e.mode !== 'Online') out.push('<a class="ue-act" href="' + (e.src && e.src.maps ? esc(e.src.maps) : 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(e.place)) + '" target="_blank" rel="noopener">' + ICON.map + 'Directions<span class="evf-sr"> (opens Google Maps)</span></a>');
      return '<div class="ue-acts">' + out.join('') + '</div>';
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
        }).join('') + '</div>';
      } else {
        listEl.innerHTML = '';
      }

      const empty = document.getElementById('ue-empty');
      empty.hidden = !!spot;
      if (!spot) {
        empty.textContent = city === 'All'
          ? 'No dated events right now. See the confirmed events below; their dates are coming soon.'
          : 'No dated events ' + (city === 'Online' ? 'online' : 'in ' + city) + ' right now.';
      }

      shown = { spot: spot, live: live, day: pkDay(now), text: untilEl ? untilEl.innerHTML : '' };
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
          '<img src="/brand_assets/sessions/' + esc(r.slug) + '-1-opt.webp" alt="Soban Attari at ' + esc(r.uni) + '" loading="lazy" width="600" height="450" />' +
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
          if (!err || err.name !== 'AbortError') window.open(a.href, '_blank', 'noopener');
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
  })();


  // Small pulsing live-dot next to "Updates" — desktop nav, every page,
  // same treatment as the home page (the old hand-drawn circle is retired).
  const updatesScribble = '';
  const updatesDot = `<span class="updates-dot" aria-hidden="true"></span>`;

  const nav = document.getElementById('navbar');
  const mobileMenu = document.getElementById('mobile-menu');

  if (nav && mobileMenu) {
    nav.querySelector('.nav-inner').innerHTML = `
      <a href="${home}" class="site-logo" aria-label="Soban Attari Home">
        <span class="logo-mark"><span class="logo-line-1">SOBAN</span><span class="logo-line-2">ATTARI</span></span>
      </a>
      <div class="nav-links" id="nav-links">
        <a href="${home}" data-nav="home">Home</a>
        <a href="${about}" data-nav="about">About</a>
        <a href="${updates}" data-nav="updates"><span class="updates-shine"></span>Updates${updatesDot}${updatesScribble}</a>
        <a href="${projects}" data-nav="projects">Projects</a>
        <a href="${videos}" data-nav="videos">Videos</a>
        <a href="${books}" data-nav="books">Books</a>
        <a href="${home}#contact" data-nav="contact">Contact</a>
        <a href="${home}#book-session" class="nav-cta">Book a Session</a>
      </div>
      <button class="nav-hamburger" id="nav-hamburger" onclick="toggleMenu()" aria-label="Open menu" aria-controls="mobile-menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>`;

    /* ---- Mobile drawer: brand header, numbered links, pinned CTA + socials ---- */
    const MOBILE_LINKS = [
      { href: home, nav: 'home', label: 'Home' },
      { href: about, nav: 'about', label: 'About' },
      { href: updates, nav: 'updates', label: 'Updates', live: true },
      { href: projects, nav: 'projects', label: 'Projects' },
      { href: videos, nav: 'videos', label: 'Videos' },
      { href: books, nav: 'books', label: 'Books' },
      { href: home + '#contact', nav: 'contact', label: 'Contact' }
    ];
    const MOBILE_SOCIALS = [
      { label: 'YouTube', href: 'https://www.youtube.com/@SobanAttari26', path: 'M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z' },
      { label: 'Instagram', href: 'https://www.instagram.com/sobanattari26', path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z' },
      { label: 'Facebook', href: 'https://www.facebook.com/sobanattari', path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
      { label: 'X', href: 'https://twitter.com/SobanAttari26', path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sobanattari', path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' }
    ];
    const ARROW_ICON = '<svg class="nm-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

    const NM_TINTS = { home: '#F5C518', about: '#fa7e1e', projects: '#22c55e', videos: '#ff3b5c', books: '#38bdf8', contact: '#c084fc' };
    MOBILE_LINKS.forEach(function (l) { l.tint = NM_TINTS[l.nav] || '#F5C518'; });
    const svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    const NM_ICONS = {
      updates: svg('<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18M8 14h3M8 17.5h6"/>'),
      home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>'),
      about: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.3-4 4.3-6 7.5-6s6.2 2 7.5 6"/>'),
      projects: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
      videos: svg('<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
      books: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
      contact: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>')
    };
    mobileMenu.innerHTML = `
      <div class="nav-mobile-header">
        <a href="${home}" class="site-logo" onclick="closeMenu()" aria-label="Soban Attari Home">
          <span class="logo-mark"><span class="logo-line-1">SOBAN</span><span class="logo-line-2">ATTARI</span></span>
        </a>
        <button class="nav-mobile-close" type="button" onclick="closeMenu()" aria-label="Close menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <nav class="nav-mobile-links" aria-label="Main menu">
        ${MOBILE_LINKS.map(function (l) {
          if (l.nav === 'updates') {
            return `<a href="${l.href}" class="nm-updates" data-nav="updates" onclick="closeMenu()">
            <span class="nmu-glow" aria-hidden="true"></span>
            <span class="nmu-ring" aria-hidden="true"><span class="nmu-beam"></span></span>
            <span class="nmu-fill" aria-hidden="true"><span class="nmu-shine"></span></span>
            <span class="nmu-ico" aria-hidden="true">${NM_ICONS.updates}</span>
            <span class="nmu-text"><b>Updates</b><i class="nmu-dot" aria-hidden="true"></i></span>
            <span class="nmu-go" aria-hidden="true">${ARROW_ICON}</span>
          </a>`;
          }
          return `<a href="${l.href}" data-nav="${l.nav}" onclick="closeMenu()" style="--t:${l.tint}">
            <span class="nm-ico" aria-hidden="true">${NM_ICONS[l.nav]}</span>
            <span class="nm-label">${l.label}</span>
          </a>`;
        }).join('')}
      </nav>
      <div class="nav-mobile-footer">
        <a href="${home}#book-session" class="nav-mobile-cta" onclick="closeMenu()">Book a Session</a>
        <div class="nav-mobile-socials">
          ${MOBILE_SOCIALS.map(function (s) {
            return `<a href="${s.href}" target="_blank" rel="noopener" aria-label="${s.label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${s.path}"/></svg></a>`;
          }).join('')}
        </div>
        <a href="mailto:team@sobanattari.com" class="nav-mobile-email">team@sobanattari.com</a>
      </div>`;

    /* ---- Pages that open on a light breadcrumb bar (no dark hero) start
            with the solid white navbar so the links are readable. ---- */
    if (document.querySelector('.breadcrumb-bar')) nav.classList.add('scrolled');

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
          if (el === mobileMenu || el === backdrop) return;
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
        mobileMenu.classList.add('open');
        if (backdrop) backdrop.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        if (hamburger) { hamburger.setAttribute('aria-expanded', 'true'); hamburger.setAttribute('aria-label', 'Close menu'); }
        document.body.classList.add('menu-open');
        setPageInert(true);
        document.addEventListener('keydown', trapTab, true);
        const close = mobileMenu.querySelector('.nav-mobile-close');
        if (close) close.focus();
      }

      function closeMenu() {
        if (!mobileMenu.classList.contains('open')) return;
        mobileMenu.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        if (hamburger) { hamburger.setAttribute('aria-expanded', 'false'); hamburger.setAttribute('aria-label', 'Open menu'); }
        document.body.classList.remove('menu-open');
        setPageInert(false);
        document.removeEventListener('keydown', trapTab, true);
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
        else if (hamburger) hamburger.focus();
      }

      function toggleMenu() {
        (mobileMenu.classList.contains('open') ? closeMenu : openMenu)();
      }

      window.toggleMenu = toggleMenu;
      window.closeMenu = closeMenu;

      let resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          if (window.innerWidth > DESKTOP_BP && mobileMenu.classList.contains('open')) closeMenu();
        }, 120);
      });
    })();
  }

  /* ---- Booking: every "Book a Session" CTA (navbar, hero, mobile menu,
         and any future one) opens a small popup with exactly two options.
         The site collects no registration data itself — University/
         Corporate hands straight off to its Google Form in a new tab;
         One-to-One isn't open for booking yet, so it's shown but inert. ---- */
  (function setupBooking() {
    const OPTIONS = [
      {
        title: 'University / Corporate Session',
        desc: 'Invite Soban Attari to speak at your campus, company, or organization.',
        href: 'https://forms.gle/5jdV6iNP5XoudCB8A'
      },
      {
        title: 'One-to-One Session',
        desc: 'A personal online session with Soban Attari.',
        soon: true
      }
    ];

    let modal, lastFocused;

    function build() {
      modal = document.createElement('div');
      modal.id = 'booking-modal';
      modal.className = 'terms-modal-overlay';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'bk-title');
      modal.setAttribute('aria-hidden', 'true');
      modal.style.display = 'none';
      modal.innerHTML = `
        <div class="terms-modal-box channels-modal-box">
          <button type="button" class="bk-close" aria-label="Close">&times;</button>
          <div class="terms-modal-header">
            <span class="terms-badge">Book</span>
            <h2 id="bk-title">Book a Session</h2>
          </div>
          <div class="channels-list">
            ${OPTIONS.map(function (o) {
              if (o.soon) {
                return `
            <div class="channels-row is-disabled" aria-disabled="true">
              <span class="channels-info"><b>${o.title}<span class="channels-soon-tag">Coming Soon</span></b><small>${o.desc}</small></span>
            </div>`;
              }
              return `
            <a class="channels-row" href="${o.href}" target="_blank" rel="noopener">
              <span class="channels-info"><b>${o.title}</b><small>${o.desc}</small></span>
              <span class="channels-arrow" aria-hidden="true">&rarr;</span>
            </a>`;
            }).join('')}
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

    /* delegated so every "Book a Session" CTA opens the popup — current or
       added later, on any page. */
    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('a[href*="book-session"], .card-cta, [data-book-trigger]');
      if (!trigger || (modal && modal.contains(trigger))) return;
      e.preventDefault();
      openModal();
    });

    // A shared link to /#book-session opens the popup straight away
    if (location.hash === '#book-session') openModal();
  })();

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
      modal.innerHTML = `
        <div class="terms-modal-box channels-modal-box">
          <button type="button" class="bk-close" aria-label="Close">&times;</button>
          <div class="terms-modal-header">
            <span class="terms-badge">${cfg.badge}</span>
            <h2 id="${cfg.modalId}-title">${cfg.title}</h2>
            <p class="terms-intro">${cfg.intro}</p>
          </div>
          <div class="channels-list">
            ${cfg.channels.map(function (c) { return `
            <a class="channels-row" href="${c.href}" target="_blank" rel="noopener">
              <span class="channels-icon">${c.icon || cfg.icon}</span>
              <span class="channels-info"><b>${c.name}</b><small>${c.count} ${cfg.unit || 'followers'}</small></span>
              <span class="channels-arrow" aria-hidden="true">&rarr;</span>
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

  const YT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28"><path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
  setupChannelsPopup({
    triggerId: 'yt-combined-card',
    unit: 'subscribers',
    modalId: 'yt-modal',
    badge: 'YouTube',
    title: 'Our YouTube Channels',
    intro: 'Lectures, shorts &amp; speeches &mdash; three channels, one message.',
    icon: YT_ICON,
    channels: [
      { name: 'Soban Attari', count: '1M', href: 'https://www.youtube.com/@SobanAttari26' },
      { name: 'Soban Attari Shorts', count: '140K', href: 'https://www.youtube.com/@sobanattarishorts26' },
      { name: 'Soban Attari Speeches', count: '69K', href: 'https://www.youtube.com/@SobanAttariSpeeches26' }
    ]
  });

  const IG_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28"><defs><radialGradient id="ig-grad-modal" cx="30%" cy="107%" r="150%"><stop offset="0%" stop-color="#fdf497"/><stop offset="5%" stop-color="#fdf497"/><stop offset="45%" stop-color="#fd5949"/><stop offset="60%" stop-color="#d6249f"/><stop offset="90%" stop-color="#285AEB"/></radialGradient></defs><path fill="url(#ig-grad-modal)" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>';
  setupChannelsPopup({
    triggerId: 'ig-combined-card',
    modalId: 'ig-modal',
    badge: 'Instagram',
    title: 'Our Instagram Accounts',
    intro: 'Daily reminders &amp; reflections &mdash; two accounts, one message.',
    icon: IG_ICON,
    channels: [
      { name: 'Soban Attari', count: '545K', href: 'https://www.instagram.com/sobanattari26/' },
      { name: 'Youth Talk', count: '24.3K', href: 'https://www.instagram.com/youthtalk.official/' }
    ]
  });

  // ---- YouTube click-to-load facades (videos page) ----
  // Swaps a thumbnail + play button for a real iframe only on click, so a
  // page with many embeds doesn't fire them all at once on load. Starting a
  // new video stops whichever one was already playing, so only one plays
  // at a time.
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

  // ---- Book page: the 3D book leans toward the finger or cursor ----
  (function bookTilt() {
    const book = document.querySelector('.bkp-book');
    if (!book || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const REST = { ry: -26, rx: 4 };
    let frame = 0, last = null;
    function apply() {
      frame = 0;
      if (!last) return;
      const r = book.getBoundingClientRect();
      const x = Math.min(Math.max((last.x - r.left) / r.width, 0), 1);
      const y = Math.min(Math.max((last.y - r.top) / r.height, 0), 1);
      book.style.setProperty('--ry', (REST.ry + 10 + (x - 0.5) * 34).toFixed(1) + 'deg');
      book.style.setProperty('--rx', (REST.rx - (y - 0.5) * 20).toFixed(1) + 'deg');
      book.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
      book.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
    }
    function move(e) {
      last = { x: e.clientX, y: e.clientY };
      book.classList.add('is-tilting');
      if (!frame) frame = requestAnimationFrame(apply);
    }
    function reset() {
      last = null;
      book.classList.remove('is-tilting');
      ['--ry', '--rx', '--gx', '--gy'].forEach(function (k) { book.style.removeProperty(k); });
    }
    book.addEventListener('pointerdown', move);
    book.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) move(e); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { book.addEventListener(t, reset); });
  })();

  // ---- Floating "Email us" button — home page only ----
  // Pinned bottom-right once the visitor has scrolled through half of the
  // home page; every other page keeps the corner clear.
  (function setupContactFab() {
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    const EMAIL = 'team@sobanattari.com';
    const HINT_KEY = 'sa-email-hint-seen';
    const MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
    const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    const SEND_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

    // Compact email bubble: a click toggles a small "Email us" pill with the
    // address; a one-time hint (and a hover label on desktop) explains it.
    const wrap = document.createElement('div');
    wrap.className = 'contact-fab-wrap';
    wrap.innerHTML = `
      <a class="contact-fab-panel" id="contact-fab-panel" href="mailto:${EMAIL}" aria-hidden="true" tabindex="-1">
        <span class="cfp-text"><small>Email us</small><b>${EMAIL}</b></span>
        <span class="cfp-go">${SEND_ICON}</span>
      </a>
      <div class="contact-fab-hint" role="status" aria-live="polite"></div>
      <button type="button" class="contact-fab-btn" aria-expanded="false" aria-controls="contact-fab-panel" aria-label="Email us">
        <span class="contact-fab-icon-open" aria-hidden="true">${MAIL_ICON}</span>
        <span class="contact-fab-icon-close" aria-hidden="true">${CLOSE_ICON}</span>
      </button>`;
    document.body.appendChild(wrap);

    const btn = wrap.querySelector('.contact-fab-btn');
    const panel = wrap.querySelector('.contact-fab-panel');
    const hint = wrap.querySelector('.contact-fab-hint');
    hint.dataset.label = 'Email us';

    function hideHint() { wrap.classList.remove('show-hint'); }
    function open() {
      hideHint();
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Hide email');
      panel.setAttribute('aria-hidden', 'false');
      panel.removeAttribute('tabindex');
    }
    function close() {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Email us');
      panel.setAttribute('aria-hidden', 'true');
      panel.setAttribute('tabindex', '-1');
    }

    btn.addEventListener('click', function () {
      if (wrap.classList.contains('is-open')) close(); else open();
    });
    hint.addEventListener('click', open);
    document.addEventListener('click', function (e) {
      if (wrap.classList.contains('is-open') && !wrap.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('is-open')) { close(); btn.focus(); }
    });

    // First-visit hint: "Questions? Email us" pops out once, then never again.
    let hintScheduled = false;
    function scheduleHint() {
      if (hintScheduled) return;
      hintScheduled = true;
      let seen = false;
      try { seen = localStorage.getItem(HINT_KEY) === '1'; } catch (err) { /* storage blocked: show it */ }
      if (seen) return;
      setTimeout(function () {
        if (wrap.classList.contains('is-open') || wrap.classList.contains('is-hidden')) { hintScheduled = false; return; }
        hint.textContent = 'Questions? Email us';
        wrap.classList.add('show-hint');
        try { localStorage.setItem(HINT_KEY, '1'); } catch (err) { /* ignore */ }
        setTimeout(hideHint, 5000);
      }, 2000);
    }

    // Hidden until the bottom of the screen reaches the middle of the page,
    // and again at the footer so it never covers the footer links. A marker
    // sits at half the page height and moves when the page grows (images).
    const footer = document.getElementById('footer');
    let pastHalf = false;
    let footerVisible = false;
    wrap.classList.add('is-hidden');
    function syncHidden() {
      const hidden = !pastHalf || footerVisible;
      wrap.classList.toggle('is-hidden', hidden);
      if (hidden) { close(); hideHint(); } else scheduleHint();
    }
    if ('IntersectionObserver' in window) {
      const anchor = document.createElement('div');
      anchor.setAttribute('aria-hidden', 'true');
      anchor.style.cssText = 'position:relative;height:0;';
      const marker = document.createElement('div');
      marker.style.cssText = 'position:absolute;left:0;width:1px;height:1px;pointer-events:none;';
      anchor.appendChild(marker);
      document.body.insertBefore(anchor, document.body.firstChild);
      const place = function () { marker.style.top = Math.round(document.documentElement.scrollHeight / 2) + 'px'; };
      place();
      if ('ResizeObserver' in window) new ResizeObserver(place).observe(document.body);
      new IntersectionObserver(function (entries) {
        pastHalf = entries[0].isIntersecting || entries[0].boundingClientRect.top < 0;
        syncHidden();
      }).observe(marker);
      if (footer) {
        new IntersectionObserver(function (entries) {
          footerVisible = entries[0].isIntersecting;
          syncHidden();
        }).observe(footer);
      }
    } else {
      wrap.classList.remove('is-hidden');
      scheduleHint();
    }
  })();

  // ---- Event pages: sticky mobile action bar ----
  // On phones the poster + details push the Register / Directions button
  // below the fold. This pins a compact copy of the page's primary action
  // (with event name + date/time) to the bottom of the screen, and hides it
  // whenever the real buttons or the footer are on screen. Built from the
  // page's own markup, so each event page needs no extra HTML.
  (function setupEventStickyCta() {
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

    const bar = document.createElement('div');
    bar.className = 'event-sticky-cta';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Event quick action');
    bar.innerHTML = '<div class="event-sticky-info"><strong></strong><span></span></div>';
    bar.querySelector('strong').textContent = title.textContent.trim();
    bar.querySelector('span').textContent = facts;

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
  })();

  // ---- Hero video: starts quietly over its first-frame poster ----
  // The poster is the video's first frame, so playback begins without a
  // visible jump and no loader is shown. Every visitor gets full quality in
  // the smallest format their browser plays: AV1 (~1.9 MB, Chrome/Android/
  // Firefox), HEVC (~2.1 MB, Safari/iPhone), else the H.264 file (~4.3 MB).
  // All are faststart, so playback begins while the rest downloads.
  // Only skipped for people who turned on "reduce motion" in their OS.
  (function heroVideo() {
    const videos = document.querySelectorAll('video[data-src]');
    if (!videos.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const probe = document.createElement('video');
    const plays = function (type) { return !!probe.canPlayType && probe.canPlayType(type) === 'probably'; };
    function pickSource(v) {
      if (v.dataset.srcAv1 && plays('video/mp4; codecs="av01.0.05M.08"')) return v.dataset.srcAv1;
      if (v.dataset.srcHevc && plays('video/mp4; codecs="hvc1.1.6.L93.B0"')) return v.dataset.srcHevc;
      return v.dataset.src;
    }

    videos.forEach(function (video) {
      const host = video.parentElement;
      video.addEventListener('playing', function () { host.classList.add('video-ready'); });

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
        const source = document.createElement('source');
        source.src = pickSource(video);
        source.type = 'video/mp4';
        video.appendChild(source);
        video.removeAttribute('data-src');
        video.preload = 'auto';
        video.load();
        play();
      }
      // Let the headline fonts land first (they're small) so the video never
      // delays them on a slow line; capped so the video is never held back long.
      let started = false;
      function startOnce() { if (!started) { started = true; start(); } }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(startOnce);
      setTimeout(startOnce, 1200);

      // pause while scrolled out of view — saves battery and data on phones
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          if (!started) return;
          if (entries[0].isIntersecting) { if (video.paused) play(); }
          else if (!video.paused) video.pause();
        }).observe(host);
      }
    });
  })();

  // ---- Image loading: shimmer skeleton, then a soft fade-in ----
  // Images that aren't loaded yet get a shimmering placeholder in their box
  // (tinted for light or dark cards) instead of a flat empty block. Images
  // already in the cache skip all of this, so nothing flickers on revisit.
  (function imageSkeletons() {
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
  })();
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

  (function setupFloatingEvents() {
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
    function esc(s) {
      return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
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
    setTimeout(whenReady, preview ? 600 : SHOW_DELAY_MS);
  })();


  // ---- Home page: book chat bubble ----
  // A round book button sits in the bottom-left corner. Shortly after the
  // page opens it grows diagonally (up and to the right) into a chat-style
  // card, stays a few seconds, then folds back into the button. Tapping the
  // button opens it again; it folds back by itself after a while. The card
  // has a clear ✕. It waits while the visitor is hovering or touching it.
  // It opens by itself on every Home page load.
  const BOOK_BUBBLE = {
    cover: '/brand_assets/seerat-e-mustafa-book-title-opt.webp',
    title: 'Seerat & Modern Science',
    urdu: 'سیرت النبی ﷺ اور جدید سائنس',
    text: 'Get your copy today. <b class="bkb-price">Rs. 500</b>',
    register: 'https://forms.gle/jwZgS352GqtLy6Gr8',
    details: '/seerat-mustafa-modern-science/',
    stayMs: 5000         // how long it stays open each time
  };
  (function bookBubble() {
    const path = location.pathname;
    if (path !== '/' && path !== '/index.html') return;

    const root = document.createElement('div');
    root.className = 'bkb';
    root.innerHTML =
      '<section class="bkb-panel" id="bkb-panel" role="dialog" aria-label="New book: ' + BOOK_BUBBLE.title + '" aria-hidden="true">' +
        '<button type="button" class="bkb-close" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="bkb-top">' +
          '<img class="bkb-cover" src="' + BOOK_BUBBLE.cover + '" alt="" width="52" height="78" draggable="false" />' +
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

    function scheduleClose(ms) {
      clearTimeout(closeTimer);
      remaining = ms; startedAt = Date.now();
      timer.style.animation = 'none'; void timer.offsetWidth;
      timer.style.animation = 'bkbTimer ' + ms + 'ms linear forwards';
      closeTimer = setTimeout(close, ms);
    }
    function open() {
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
      if (root.classList.contains('is-open')) close(); else open();
    });
    root.querySelector('.bkb-close').addEventListener('click', function () { close(); fab.focus({ preventScroll: true }); });
    // Anywhere on the card opens the book page; only Register goes to the form
    panel.addEventListener('click', function (e) {
      if (e.target.closest('.bkb-btn, .bkb-close, .bkb-link')) return;
      location.href = BOOK_BUBBLE.details;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('is-open')) close(); });
    panel.addEventListener('mouseenter', pause);
    panel.addEventListener('mouseleave', resume);
    panel.addEventListener('focusin', pause);
    panel.addEventListener('focusout', resume);
    panel.addEventListener('touchstart', function () { pause(); setTimeout(resume, 2500); }, { passive: true });

    // Starts once the Grow pill is in its corner (it sends 'gwb:done'); the
    // fallback covers pages where that pill never runs.
    let started = false;
    function start() {
      if (started) return;
      started = true;
      document.body.appendChild(root);
      requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-in'); }); });
      // The card no longer opens by itself; the book button opens it on tap.
    }
    document.addEventListener('gwb:done', function () { setTimeout(start, 350); }, { once: true });
    setTimeout(start, 9000);
  })();


  // ---- Home page: small "Grow With Soban" pill ----
  // A pill in the bottom-right corner (the book button is bottom-left) that
  // opens /grow/. It shows with the page, then the book card opens.
  (function growPill() {
    const path = location.pathname;
    if (path !== '/' && path !== '/index.html') return;
    const pill = document.createElement('a');
    pill.className = 'gwf';
    pill.href = '/grow/';
    pill.setAttribute('aria-label', 'Grow With Soban: English channels');
    pill.innerHTML =
      '<span class="gwf-logos" aria-hidden="true">' + ['instagram', 'youtube'].map(function (n) {
        return '<img src="/brand_assets/grow/' + n + '.webp" alt="" width="22" height="22" />';
      }).join('') + '</span>' +
      '<span class="gwf-text"><small><i aria-hidden="true"></i>In English</small><b>Grow With Soban</b></span>';
    setTimeout(function () {
      document.body.appendChild(pill);
      requestAnimationFrame(function () { requestAnimationFrame(function () { pill.classList.add('is-in'); }); });
      document.dispatchEvent(new Event('gwb:done'));
    }, 600);
  })();

  // ---- /grow/: app tiles — tap feedback and sharing ----
  // Each tile opens its app in a new tab. Tapping gives a ripple and a short
  // "Opening…" on the button; nothing is stored or counted. "Share with
  // friends" uses the phone's share sheet, or WhatsApp where that isn't there.
  (function growTiles() {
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
        if (!navigator.share) { window.open('https://wa.me/?text=' + encodeURIComponent(caption), '_blank', 'noopener'); return; }
        loadCard().then(function (file) {
          const data = { title: 'Grow With Soban', text: caption };
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
          return navigator.share(data);
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          window.open('https://wa.me/?text=' + encodeURIComponent(caption), '_blank', 'noopener');
        });
      });
    }
    const copy = document.querySelector('.gw-copy-btn');
    if (copy) copy.addEventListener('click', function () {
      const done = function () { copy.textContent = 'Copied!'; copy.classList.add('is-copied'); setTimeout(function () { copy.textContent = 'Copy all links'; copy.classList.remove('is-copied'); }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(caption).then(done, function () {});
      else { const ta = document.createElement('textarea'); ta.value = caption; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ } ta.remove(); }
    });
  })();

  // ---- Home page: small notifications (none active) ----
  const HOME_NOTES = [];
  (function homeNotes() {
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

    const esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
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
  })();

})();
// ---- Video library (videos page): search, topics, playlists, click-to-play ----
// The list lives in /data/videos.json and is fetched only on this page, so the
// rest of the site never downloads it. Thumbnails load lazily and the YouTube
// player loads only when a video is opened.
(function videoLibrary() {
  const app = document.getElementById('vl-app');
  if (!app) return;

  // ---------- data & settings ----------
  const TOPICS = [
    { k: 'youth', label: 'Youth & Gen Z', icon: '🎓', c: ['#feda75', '#fa7e1e'], re: /youth|gen ?z|student|universit|young|teen|nojawan|naujawan/ },
    { k: 'success', label: 'Success & Career', icon: '🚀', c: ['#5ab0ff', '#4f5bd5'], re: /success|motivat|dream|goal|career|job|business|win |winner|promotion|discipline|productiv|potential|failure|money|rich|rizq|kamai|planning|interview|leader/ },
    { k: 'mind', label: 'Self-Growth', icon: '🧠', c: ['#c084fc', '#7c3aed'], re: /mind|happi|lonel|compar|past|mistake|narciss|inferior|confiden|fear|habit|morning|wasting|personality|grooming|design your life|brain|focus|overthink|anger|emotion|self|life|stress|depress|anxiety/ },
    { k: 'family', label: 'Family & Marriage', icon: '🏡', c: ['#fb7185', '#d62976'], re: /marri|parent|child|kids|mother|father|family|husband|wife|nikah|daughter|\bson\b|home/ },
    { k: 'women', label: 'For Women', icon: '🌸', c: ['#ffd1e3', '#f472b6'], re: /women|woman|girl|female|sister|khawateen|ladies/ },
    { k: 'ai', label: 'AI & Tech', icon: '🤖', c: ['#2dd4bf', '#0e7490'], re: /\bai\b|technolog|\btech|social media|mobile|phone|internet|robot|digital|screen|instagram|tiktok|gadget/ },
    { k: 'science', label: 'Science & World', icon: '🌍', c: ['#67e8f9', '#0284c7'], re: /science|creation|universe|mars|space|plastic|wonder|planet|earth|moon|research|bird|mosquito|weather|climate|earthquake|\bwar\b|crisis|tragedy|fire|petrol|explained|bomber|rain/ },
    { k: 'health', label: 'Health', icon: '💪', c: ['#a3e635', '#16a34a'], re: /health|disease|food|eating|sleep|doctor|liver|diet|diabet|insulin|skincare|benefit|fayde|exercise|body/ },
    { k: 'seerat', label: 'Seerat & Prophets', icon: '🌙', c: ['#fde68a', '#d4a000'], re: /seerat|prophet|nabi|sahaba|ﷺ|rasool|mustafa|madina|rabi|milad|hazrat|karbala|hussain|ashura|stories/ },
    { k: 'deen', label: 'Quran & Deen', icon: '📖', c: ['#34d399', '#0f9f6e'], re: /quran|allah|dua|namaz|salah|prayer|fajr|ramadan|ramzan|rajab|juma|darood|bayan|islam|deen|jannah|jannat|tauba|tawbah|istighfar|shab|hajj|zakat|iman|akhirat|death|qabar|muharram|eid|dajjal|yajooj|qayamat|surah|laylat|iftar|naat|durood/ }
  ];
  const CH_NAME = ['Soban Attari', 'Soban Attari Speeches', 'Soban Attari Clips'];
  const DEFAULT_C = ['#F5C518', '#fa7e1e'];
  const TABS = [
    { k: '', label: 'Home' }, { k: 'playlists', label: 'Playlists' }, { k: 'topics', label: 'Topics' },
    { k: 'clips', label: 'Short clips' }, { k: 'saved', label: 'My list' }
  ];
  const POPULAR = ['Marriage', 'Success', 'AI', 'Ramadan', 'Parents', 'Youth', 'Seerat', 'Health'];
  const PAGE = window.matchMedia('(min-width: 900px)').matches ? 12 : 8;
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l8.5 6L6 18zM16 6h2.5v12H16z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6l-8.5 6L18 18zM5.5 6H8v12H5.5z" fill="currentColor"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    fs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 108-8H8M8 1L4.5 4 8 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h13M3 11h13M3 16h8M17 14v7l5-3.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.6 0 2.8-1.2 3.8-2.8M14 9.6C15 8 16.2 7 17.5 7H21M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // Preview-only design switch (?look=cinema|tube|colour)
  const LOOKS = { cinema: 'A · Cinema', tube: 'B · Tube', colour: 'C · Colour' };
  let look = new URLSearchParams(location.search).get('look');
  try { if (look && LOOKS[look]) sessionStorage.setItem('vl-look', look); else look = sessionStorage.getItem('vl-look'); } catch (e) { /* storage blocked */ }
  if (!LOOKS[look]) look = 'cinema';
  document.body.setAttribute('data-look', look);

  const $ = function (id) { return document.getElementById(id); };
  const els = {
    bar: $('vl-bar'), back: $('vl-back'), form: $('vl-search'), q: $('vl-q'), clear: $('vl-clear'), suggest: $('vl-suggest'),
    tabs: $('vl-tabs'), watch: $('vl-watch'), view: $('vl-view'), info: $('vl-winfo'), side: $('vl-side'), toast: $('vl-toast'),
    vp: $('vp'), poster: $('vp-poster'), posterImg: $('vp-poster-img'), msg: $('vp-msg'), hit: $('vp-hit'), buffer: $('vp-buffer'),
    flash: $('vp-flash'), sound: $('vp-sound'), end: $('vp-end'), ctrl: $('vp-ctrl'), expand: $('vp-expand'), close: $('vp-close')
  };

  function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  let hist = load('vl-hist', {});      // id -> [seconds, duration, timestamp]
  let saved = load('vl-saved', []);    // ids
  let recent = load('vl-recent', []);  // searches
  let autoplay = load('vl-auto', true);

  let ALL = [], BY_ID = {}, PLAYLISTS = [], PL_BY_ID = {};

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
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
  function colours(v) { const t = topicOf(v); return t ? t.c : DEFAULT_C; }
  function thumb(id, q) { return 'https://i.ytimg.com/vi/' + id + '/' + (q || 'mqdefault') + '.jpg'; }
  function byDate(a, b) { return (b.date || '').localeCompare(a.date || ''); }
  function byViews(a, b) { return b.views - a.views; }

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
  function depth() { return (history.state && history.state.vlDepth) || 0; }
  function go(r, replace) {
    if (!replace) history.replaceState(Object.assign({}, history.state, { vlY: window.scrollY }), '');
    const st = { vlDepth: replace ? depth() : depth() + 1, vlY: 0 };
    history[replace ? 'replaceState' : 'pushState'](st, '', url(r));
    render(false);
  }
  window.addEventListener('popstate', function (e) { render(true, e.state && e.state.vlY); });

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
  function toast(msg, action, fn) {
    els.toast.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action) + '</button>' : '');
    els.toast.hidden = false;
    requestAnimationFrame(function () { els.toast.classList.add('is-on'); });
    if (action) els.toast.querySelector('button').onclick = function () { fn(); hideToast(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 6000 : 2600);
  }
  function hideToast() { els.toast.classList.remove('is-on'); setTimeout(function () { els.toast.hidden = true; }, 250); }

  function isSaved(id) { return saved.indexOf(id) !== -1; }
  function toggleSave(id) {
    if (isSaved(id)) { saved = saved.filter(function (x) { return x !== id; }); toast('Removed from My list'); }
    else { saved.unshift(id); toast('Saved to My list'); }
    store('vl-saved', saved);
    document.querySelectorAll('[data-save="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(isSaved(id))); });
  }
  function share(v) {
    const link = location.origin + watchUrl(v.id);
    if (navigator.share) { navigator.share({ title: v.t, text: v.t + ' · Soban Attari', url: link }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { toast('Link copied'); }, function () { toast(link); });
  }

  // ---------- cards ----------
  function card(v, list) {
    const c = colours(v), t = topicOf(v), h = hist[v.id];
    const prog = h && h[1] ? Math.min(1, h[0] / h[1]) : 0;
    const meta = [fmtViews(v.views), ago(v.date)].filter(Boolean).join(' · ');
    return '<a class="vl-card" href="' + watchUrl(v.id, list) + '" data-v="' + v.id + '" style="--c1:' + c[0] + ';--c2:' + c[1] + '">' +
      '<span class="vl-thumb"><img src="' + thumb(v.id) + '" alt="" loading="lazy" decoding="async" width="320" height="180" />' +
        (v.d ? '<span class="vl-dur">' + esc(v.d) + '</span>' : '') +
        (prog > 0.02 ? '<span class="vl-prog"><i style="transform:scaleX(' + prog.toFixed(3) + ')"></i></span>' : '') +
        '<span class="vl-play">' + ICON.play + '</span></span>' +
      '<span class="vl-strip">' + (t ? '<span aria-hidden="true">' + t.icon + '</span> ' + esc(t.label) : esc(CH_NAME[v.ch])) + '</span>' +
      '<span class="vl-body"><span class="vl-av" aria-hidden="true">SA</span><span class="vl-txt"><span class="vl-t">' + esc(v.t) + '</span>' +
        '<span class="vl-m"><span class="vl-ch">' + esc(CH_NAME[v.ch]) + '</span>' + (meta ? '<span class="vl-mm">' + meta + '</span>' : '') + '</span></span></span>' +
    '</a>';
  }
  function plCard(p, i) {
    const c = TOPICS[i % TOPICS.length].c;
    return '<a class="vl-pl" href="' + url({ list: p.id }) + '" style="--c1:' + c[0] + ';--c2:' + c[1] + '">' +
      '<span class="vl-pl-img"><span class="vl-pl-stack" aria-hidden="true"></span><img src="' + thumb(p.ids[0]) + '" alt="" loading="lazy" decoding="async" width="320" height="180" />' +
      '<span class="vl-pl-n">' + ICON.list + p.ids.length + ' videos</span></span>' +
      '<span class="vl-pl-t">' + esc(p.t) + '</span></a>';
  }
  function topicTile(t) {
    const n = ALL.filter(function (v) { return v.tp.indexOf(t.k) !== -1; }).length;
    return '<a class="vl-tile" href="' + url({ topic: t.k }) + '" style="--c1:' + t.c[0] + ';--c2:' + t.c[1] + '"><span class="vl-tile-i" aria-hidden="true">' + t.icon + '</span><span class="vl-tile-t">' + esc(t.label) + '</span><span class="vl-tile-n">' + n + ' videos</span></a>';
  }
  function row(title, sub, items, more, id, cls) {
    return '<section class="vl-shelf" aria-labelledby="' + id + '"><div class="container">' +
      '<div class="vl-shelf-head"><div><h2 class="vl-h2" id="' + id + '">' + title + '</h2>' + (sub ? '<p class="vl-shelf-sub">' + sub + '</p>' : '') + '</div>' +
      (more ? '<a class="vl-see" href="' + more + '">See all' + ICON.right + '</a>' : '') + '</div>' +
      '<div class="vl-row-wrap"><button type="button" class="vl-arrow vl-arrow-l" data-scroll="-1" aria-label="Scroll left">' + ICON.left + '</button>' +
      '<div class="vl-row' + (cls ? ' ' + cls : '') + '">' + items + '</div>' +
      '<button type="button" class="vl-arrow vl-arrow-r" data-scroll="1" aria-label="Scroll right">' + ICON.right + '</button></div></div></section>';
  }

  // Grid with automatic "load more" when the visitor reaches the bottom
  let gridIO = null;
  function grid(list, opts) {
    opts = opts || {};
    return '<div class="vl-grid" data-grid></div>' +
      '<p class="vl-empty" ' + (list.length ? 'hidden' : '') + '>' + (opts.empty || 'No videos here yet.') + '</p>' +
      '<div class="vl-more-wrap"><button type="button" class="vl-more" data-more hidden>Show more videos</button><span class="vl-sentinel" data-sentinel></span></div>';
  }
  function mountGrid(list, listId) {
    const g = els.view.querySelector('[data-grid]');
    if (!g) return;
    const more = els.view.querySelector('[data-more]'), sentinel = els.view.querySelector('[data-sentinel]');
    let shown = 0;
    function add() {
      const next = list.slice(shown, shown + PAGE);
      g.insertAdjacentHTML('beforeend', next.map(function (v) { return card(v, listId); }).join(''));
      shown += next.length;
      more.hidden = shown >= list.length;
      more.textContent = 'Show more videos (' + (list.length - shown) + ' left)';
    }
    add();
    more.onclick = add;
    if (gridIO) gridIO.disconnect();
    if ('IntersectionObserver' in window) {
      gridIO = new IntersectionObserver(function (en) { if (en[0].isIntersecting && shown < list.length) add(); }, { rootMargin: '600px 0px' });
      gridIO.observe(sentinel);
    }
  }

  // ---------- views ----------
  let bbTimer = null;
  function viewHome() {
    const latest = ALL.filter(function (v) { return v.ch !== 2; }).sort(byDate);
    const yearAgo = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
    const popular = ALL.filter(function (v) { return v.date >= yearAgo && v.ch !== 2; }).sort(byViews);
    const clips = ALL.filter(function (v) { return v.ch === 2; }).sort(byDate);
    const featured = [];
    latest.slice(0, 3).concat(popular.slice(0, 3)).forEach(function (v) { if (featured.indexOf(v) === -1 && featured.length < 5) featured.push(v); });
    const cont = Object.keys(hist).map(function (id) { return { v: BY_ID[id], h: hist[id] }; })
      .filter(function (x) { return x.v && x.h[1] && x.h[0] / x.h[1] > 0.02 && x.h[0] / x.h[1] < 0.95; })
      .sort(function (a, b) { return b.h[2] - a.h[2]; }).slice(0, 10).map(function (x) { return x.v; });

    let html = '<section class="vl-bb" aria-label="Featured videos"><div class="vl-bb-track" id="vl-bb-track">' +
      featured.map(function (v, i) {
        const c = colours(v);
        return '<article class="vl-bb-slide" style="--c1:' + c[0] + ';--c2:' + c[1] + '" data-i="' + i + '">' +
          '<img class="vl-bb-img" src="' + thumb(v.id, 'maxresdefault') + '" data-fallback="' + thumb(v.id, 'hqdefault') + '" alt="" ' + (i ? 'loading="lazy" ' : 'fetchpriority="high" ') + 'decoding="async" width="1280" height="720" />' +
          '<div class="container vl-bb-txt"><p class="vl-bb-kick">' + (i < 3 && latest.indexOf(v) < 3 ? 'New' : 'Most watched') + ' · ' + esc(CH_NAME[v.ch]) + '</p>' +
          '<h2 class="vl-bb-t">' + esc(v.t) + '</h2><p class="vl-bb-m">' + [v.d, fmtViews(v.views), ago(v.date)].filter(Boolean).join(' · ') + '</p>' +
          '<div class="vl-bb-acts"><a class="vl-btn vl-btn-play" href="' + watchUrl(v.id) + '" data-v="' + v.id + '">' + ICON.play + 'Play</a>' +
          '<button type="button" class="vl-btn vl-btn-ghost" data-save="' + v.id + '" aria-pressed="' + isSaved(v.id) + '">' + ICON.heart + '<span>My list</span></button></div></div></article>';
      }).join('') + '</div><div class="vl-bb-dots" id="vl-bb-dots">' +
      featured.map(function (v, i) { return '<button type="button" data-dot="' + i + '" aria-label="Show featured video ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('') + '</div></section>';

    html += '<section class="vl-chipbar" aria-label="Topics"><div class="container"><div class="vl-chips">' +
      TOPICS.map(function (t) { return '<a class="vl-chip" href="' + url({ topic: t.k }) + '" style="--c1:' + t.c[0] + ';--c2:' + t.c[1] + '"><span aria-hidden="true">' + t.icon + '</span>' + esc(t.label) + '</a>'; }).join('') + '</div></div></section>';

    if (cont.length) html += row('Continue watching', 'Pick up where you left off', cont.map(function (v) { return card(v); }).join(''), url({ tab: 'saved' }), 'vl-s-cont');
    html += row('Latest uploads', 'New talks from Soban Attari', latest.slice(0, 12).map(function (v) { return card(v); }).join(''), url({ tab: 'all' }), 'vl-s-latest');
    html += row('Explore by topic', 'What do you want to learn today?', TOPICS.map(topicTile).join(''), url({ tab: 'topics' }), 'vl-s-topics', 'vl-row-tiles');
    html += row('Series & playlists', 'Watch in order, one after another', PLAYLISTS.map(plCard).join(''), url({ tab: 'playlists' }), 'vl-s-pl', 'vl-row-pl');
    html += row('Most watched this year', '', popular.slice(0, 12).map(function (v) { return card(v); }).join(''), url({ tab: 'all', sort: 'views' }), 'vl-s-pop');
    ['youth', 'family', 'deen', 'success'].forEach(function (k) {
      const t = TOPICS.find(function (x) { return x.k === k; });
      const list = ALL.filter(function (v) { return v.tp.indexOf(k) !== -1 && v.ch !== 2; }).sort(byViews).slice(0, 12);
      html += row('<span aria-hidden="true">' + t.icon + '</span> ' + esc(t.label), '', list.map(function (v) { return card(v); }).join(''), url({ topic: k }), 'vl-s-' + k);
    });
    html += row('Short clips', 'Quick reminders in a few minutes', clips.slice(0, 12).map(function (v) { return card(v); }).join(''), url({ tab: 'clips' }), 'vl-s-clips');
    html += '<section class="vl-shelf"><div class="container"><div class="vl-shelf-head"><div><h2 class="vl-h2">All videos</h2><p class="vl-shelf-sub">' + ALL.length.toLocaleString('en') + ' videos, newest first</p></div></div>' + grid(ALL) + '</div></section>';
    els.view.innerHTML = html;
    mountGrid(ALL.slice().sort(byDate));
    startBillboard();
  }

  function startBillboard() {
    const track = $('vl-bb-track'), dots = $('vl-bb-dots');
    if (!track) return;
    track.querySelectorAll('img[data-fallback]').forEach(function (img) {
      img.addEventListener('error', function () { if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback; }, { once: true });
      // maxresdefault returns a tiny grey placeholder (120x90) instead of a 404 for some videos
      img.addEventListener('load', function () { if (img.naturalWidth < 200 && img.src !== img.dataset.fallback) img.src = img.dataset.fallback; });
    });
    let cur = 0;
    const slides = track.children;
    function show(i) { cur = (i + slides.length) % slides.length; track.scrollTo({ left: slides[cur].offsetLeft, behavior: 'smooth' }); }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (!x.isIntersecting) return;
          cur = Number(x.target.dataset.i);
          dots.querySelectorAll('button').forEach(function (b, j) { if (j === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        });
      }, { root: track, threshold: 0.6 });
      Array.prototype.forEach.call(slides, function (s) { io.observe(s); });
    }
    dots.onclick = function (e) { const b = e.target.closest('[data-dot]'); if (b) { stop(); show(Number(b.dataset.dot)); } };
    function stop() { clearInterval(bbTimer); bbTimer = null; }
    track.addEventListener('pointerdown', stop, { once: true });
    track.addEventListener('touchstart', stop, { once: true, passive: true });
    clearInterval(bbTimer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) bbTimer = setInterval(function () { if (!document.hidden && els.watch.hidden) show(cur + 1); }, 7000);
  }

  function header(kicker, title, sub, c, extra) {
    return '<header class="vl-phead" style="--c1:' + c[0] + ';--c2:' + c[1] + '"><div class="container"><p class="vl-phead-k">' + kicker + '</p><h2 class="vl-phead-t">' + title + '</h2>' +
      (sub ? '<p class="vl-phead-s">' + sub + '</p>' : '') + (extra || '') + '</div></header>';
  }
  function sortSelect(r) {
    return '<label class="vl-sort"><span class="evf-sr">Sort videos</span><select data-sort><option value="">Latest</option><option value="views"' + (r.sort === 'views' ? ' selected' : '') + '>Most viewed</option><option value="old"' + (r.sort === 'old' ? ' selected' : '') + '>Oldest</option></select></label>';
  }
  function sorted(list, s) {
    list = list.slice();
    if (s === 'views') return list.sort(byViews);
    if (s === 'old') return list.sort(function (a, b) { return byDate(b, a); });
    return list.sort(byDate);
  }
  function listView(kicker, title, sub, c, list, r, empty) {
    els.view.innerHTML = header(kicker, title, sub, c) +
      '<section class="vl-shelf"><div class="container"><div class="vl-tools"><p class="vl-count">' + list.length.toLocaleString('en') + (list.length === 1 ? ' video' : ' videos') + '</p>' + sortSelect(r) + '</div>' + grid(list, { empty: empty }) + '</div></section>';
    mountGrid(sorted(list, r.sort));
  }

  function search(q) {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return ALL.filter(function (v) { for (let i = 0; i < words.length; i++) if (v.s.indexOf(words[i]) === -1) return false; return true; });
  }
  function viewSearch(r) {
    const list = search(r.q);
    const sugg = POPULAR.map(function (p) { return '<a class="vl-chip" href="' + url({ q: p }) + '">' + esc(p) + '</a>'; }).join('');
    const topics = TOPICS.filter(function (t) { return norm(t.label).indexOf(norm(r.q)) !== -1; });
    listView('Search', '“' + esc(r.q) + '”', topics.length ? 'Topic: ' + topics.map(function (t) { return '<a href="' + url({ topic: t.k }) + '">' + esc(t.label) + '</a>'; }).join(', ') : '', DEFAULT_C, list, r,
      'No videos found for “' + esc(r.q) + '”. Try one of these:<span class="vl-chips vl-chips-c">' + sugg + '</span>');
  }
  function viewTopic(r) {
    const t = TOPICS.find(function (x) { return x.k === r.topic; });
    if (!t) return viewHome();
    const list = ALL.filter(function (v) { return v.tp.indexOf(t.k) !== -1; });
    const others = TOPICS.filter(function (x) { return x !== t; }).map(function (x) { return '<a class="vl-chip" href="' + url({ topic: x.k }) + '" style="--c1:' + x.c[0] + ';--c2:' + x.c[1] + '"><span aria-hidden="true">' + x.icon + '</span>' + esc(x.label) + '</a>'; }).join('');
    listView('Topic', '<span aria-hidden="true">' + t.icon + '</span> ' + esc(t.label), 'Talks, speeches and clips about ' + esc(t.label.toLowerCase()), t.c, list, r);
    els.view.querySelector('.vl-phead .container').insertAdjacentHTML('beforeend', '<div class="vl-chips vl-chips-sm">' + others + '</div>');
  }
  function viewPlaylist(r) {
    const p = PL_BY_ID[r.list];
    if (!p) return viewHome();
    const vids = p.ids.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    const i = PLAYLISTS.indexOf(p), c = TOPICS[i % TOPICS.length].c;
    const total = vids.reduce(function (s, v) { const a = (v.d || '0').split(':').map(Number); return s + a.reduce(function (x, y) { return x * 60 + y; }, 0); }, 0);
    els.view.innerHTML = '<header class="vl-plhead" style="--c1:' + c[0] + ';--c2:' + c[1] + '"><img class="vl-plhead-bg" src="' + thumb(p.ids[0], 'hqdefault') + '" alt="" />' +
      '<div class="container vl-plhead-in"><img class="vl-plhead-cover" src="' + thumb(p.ids[0], 'hqdefault') + '" alt="" width="480" height="270" />' +
      '<div><p class="vl-phead-k">Playlist · ' + esc(CH_NAME[p.ch]) + '</p><h2 class="vl-phead-t">' + esc(p.t) + '</h2>' +
      '<p class="vl-phead-s">' + vids.length + ' videos · ' + (total >= 3600 ? Math.floor(total / 3600) + ' hr ' : '') + Math.round((total % 3600) / 60) + ' min</p>' +
      '<div class="vl-bb-acts"><a class="vl-btn vl-btn-play" href="' + watchUrl(vids[0].id, p.id) + '">' + ICON.play + 'Play all</a>' +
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
    els.view.innerHTML = header('Library', 'Series & playlists', PLAYLISTS.length + ' collections, watch them in order', ['#c084fc', '#4f5bd5']) +
      '<section class="vl-shelf"><div class="container"><div class="vl-grid vl-grid-pl">' + PLAYLISTS.map(plCard).join('') + '</div></div></section>';
  }
  function viewTopics() {
    els.view.innerHTML = header('Library', 'Explore by topic', 'Pick a topic and start watching', ['#34d399', '#0284c7']) +
      '<section class="vl-shelf"><div class="container"><div class="vl-tiles">' + TOPICS.map(topicTile).join('') + '</div></div></section>';
  }
  function viewSaved() {
    const s = saved.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    const h = Object.keys(hist).sort(function (a, b) { return hist[b][2] - hist[a][2]; }).map(function (id) { return BY_ID[id]; }).filter(Boolean);
    els.view.innerHTML = header('Just for you', 'My list', 'Saved videos and watch history stay on this device', ['#fb7185', '#d62976']) +
      '<section class="vl-shelf"><div class="container"><h2 class="vl-h2">Saved</h2>' +
      (s.length ? '<div class="vl-grid">' + s.map(function (v) { return card(v); }).join('') + '</div>' : '<p class="vl-empty">Tap <b>My list</b> under any video to save it here.</p>') + '</div></section>' +
      '<section class="vl-shelf"><div class="container"><div class="vl-shelf-head"><h2 class="vl-h2">Watch history</h2>' + (h.length ? '<button type="button" class="vl-link" data-clear-hist>Clear history</button>' : '') + '</div>' +
      (h.length ? '<div class="vl-grid">' + h.slice(0, 40).map(function (v) { return card(v); }).join('') + '</div>' : '<p class="vl-empty">Videos you watch will show here.</p>') + '</div></section>';
  }

  // ---------- render ----------
  let lastRouteKey = '';
  function render(fromPop, y) {
    const r = readRoute();
    const watching = !!(r.v && BY_ID[r.v]);
    app.classList.toggle('is-watching', watching);
    els.back.hidden = !(r.v || r.list || r.topic || r.q || r.tab);
    els.tabs.querySelectorAll('a').forEach(function (a) {
      const on = !r.v && !r.q && !r.list && !r.topic && (a.dataset.tab === r.tab || (a.dataset.tab === '' && r.tab === 'all'));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (document.activeElement !== els.q) els.q.value = r.q;
    els.clear.hidden = !els.q.value;

    if (watching) {
      els.view.hidden = true;
      openWatch(r.v, r.list);
    } else {
      els.view.hidden = false;
      setMini(!!player.id);
      document.title = 'Videos · Soban Attari';
      const key = [r.list, r.topic, r.q, r.tab, r.sort].join('|');
      if (key !== lastRouteKey || !els.view.children.length || fromPop) {
        clearInterval(bbTimer);
        if (r.q) viewSearch(r);
        else if (r.list) viewPlaylist(r);
        else if (r.topic) viewTopic(r);
        else if (r.tab === 'playlists') viewPlaylists();
        else if (r.tab === 'topics') viewTopics();
        else if (r.tab === 'clips') listView('Library', 'Short clips', 'Quick reminders, most under 6 minutes', ['#5ab0ff', '#4f5bd5'], ALL.filter(function (v) { return v.ch === 2; }), r);
        else if (r.tab === 'saved') viewSaved();
        else if (r.tab === 'all') listView('Library', 'All videos', 'Every talk, speech and clip in one place', DEFAULT_C, ALL, r);
        else viewHome();
        lastRouteKey = key;
      }
    }
    const top = typeof y === 'number' ? y : 0;
    if (!(r.q && document.activeElement === els.q)) requestAnimationFrame(function () { window.scrollTo(0, top); });
  }

  // ---------- watch page ----------
  function related(v) {
    const scored = ALL.filter(function (x) { return x !== v; }).map(function (x) {
      let s = 0;
      x.tp.forEach(function (k) { if (v.tp.indexOf(k) !== -1) s += 3; });
      x.pls.forEach(function (k) { if (v.pls.indexOf(k) !== -1) s += 4; });
      if (x.ch === v.ch) s += 1;
      if (x.ch === 2 && v.ch !== 2) s -= 1;
      if (!v.tp.length && x.date && v.date && Math.abs(new Date(x.date) - new Date(v.date)) < 120 * 864e5) s += 2;
      s += Math.log10((x.views || 1) + 1) / 2;
      if (hist[x.id] && hist[x.id][1] && hist[x.id][0] / hist[x.id][1] > 0.9) s -= 6;
      return { x: x, s: s };
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 16).map(function (o) { return o.x; });
  }
  let watchCtx = { id: '', list: '', next: '' };
  function openWatch(id, list) {
    const v = BY_ID[id];
    const pl = list && PL_BY_ID[list] && PL_BY_ID[list].ids.indexOf(id) !== -1 ? PL_BY_ID[list] : null;
    list = pl ? pl.id : '';
    els.watch.hidden = false;
    setMini(false);
    document.title = v.t + ' · Soban Attari';
    const rel = related(v);
    let next = rel[0] ? rel[0].id : '', prev = '';
    if (pl) {
      const ids = pl.ids.filter(function (x) { return BY_ID[x]; }), at = ids.indexOf(id);
      if (at < ids.length - 1) next = ids[at + 1];
      if (at > 0) prev = ids[at - 1];
    }
    watchCtx = { id: id, list: list, next: next, prev: prev };
    if (player.id !== id) player.play(id);

    const c = colours(v);
    els.info.style.setProperty('--c1', c[0]); els.info.style.setProperty('--c2', c[1]);
    els.info.innerHTML = '<h2 class="vl-w-t">' + esc(v.t) + '</h2>' +
      '<p class="vl-w-m"><span class="vl-av" aria-hidden="true">SA</span><span><b>' + esc(CH_NAME[v.ch]) + '</b><br />' + [fmtViews(v.views), ago(v.date), v.d].filter(Boolean).join(' · ') + '</span></p>' +
      '<div class="vl-w-acts">' +
        '<button type="button" class="vl-pill" data-save="' + id + '" aria-pressed="' + isSaved(id) + '">' + ICON.heart + '<span>My list</span></button>' +
        '<button type="button" class="vl-pill" data-share="' + id + '">' + ICON.share + '<span>Share</span></button>' +
        (prev ? '<a class="vl-pill" href="' + watchUrl(prev, list) + '">' + ICON.prev + '<span>Previous</span></a>' : '') +
        (next ? '<a class="vl-pill" href="' + watchUrl(next, list) + '">' + ICON.next + '<span>Next</span></a>' : '') +
        '<label class="vl-switch"><input type="checkbox" data-autoplay' + (autoplay ? ' checked' : '') + ' /><span aria-hidden="true"></span>Autoplay</label>' +
      '</div>' +
      (v.tp.length ? '<div class="vl-chips vl-chips-sm">' + v.tp.map(function (k) { const t = TOPICS.find(function (x) { return x.k === k; }); return '<a class="vl-chip" href="' + url({ topic: k }) + '" style="--c1:' + t.c[0] + ';--c2:' + t.c[1] + '"><span aria-hidden="true">' + t.icon + '</span>' + esc(t.label) + '</a>'; }).join('') + '</div>' : '') +
      (v.pls.length && !pl ? '<p class="vl-w-pl">Part of: ' + v.pls.map(function (k) { return '<a href="' + url({ list: k }) + '">' + esc(PL_BY_ID[k].t) + '</a>'; }).join(', ') + '</p>' : '');

    let side = '';
    if (pl) {
      const ids = pl.ids.filter(function (x) { return BY_ID[x]; });
      side += '<section class="vl-queue"><header class="vl-queue-h"><a href="' + url({ list: pl.id }) + '">' + esc(pl.t) + '</a><span>' + (ids.indexOf(id) + 1) + ' / ' + ids.length + '</span></header>' +
        '<ol class="vl-list vl-list-sm" id="vl-queue">' + ids.map(function (x, n) { return listItem(BY_ID[x], pl.id, n + 1, x === id); }).join('') + '</ol></section>';
    }
    side += '<h2 class="vl-side-h">Up next</h2><ol class="vl-list vl-list-sm">' + rel.filter(function (x) { return !pl || pl.ids.indexOf(x.id) === -1; }).slice(0, 12).map(function (x) { return listItem(x); }).join('') + '</ol>';
    els.side.innerHTML = side;
    const q = $('vl-queue');
    if (q) { const curEl = q.querySelector('.is-current'); if (curEl) q.scrollTop = curEl.parentNode.offsetTop - q.offsetTop - 8; }
    els.ctrl.querySelector('[data-c="next"]').hidden = !next;
  }
  function setMini(on) {
    if (!player.id) { els.watch.hidden = !app.classList.contains('is-watching'); els.watch.classList.remove('is-mini'); return; }
    els.watch.hidden = false;
    els.watch.classList.toggle('is-mini', on);
    showCtrl();
  }
  function playNext(replace) {
    if (!watchCtx.next) return;
    go({ v: watchCtx.next, list: watchCtx.list }, replace);
  }

  // ---------- player ----------
  const player = { yt: null, ready: false, id: '', state: -1, started: false, pending: null, raf: 0, lastSave: 0, seeking: false, blockTimer: 0, endTimer: 0, rate: 1 };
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
    s.onerror = function () { showPoster('Video could not load. Check your internet and try again.', true); };
    document.head.appendChild(s);
  }

  els.ctrl.innerHTML =
    '<button type="button" class="vp-big" data-c="toggle" aria-label="Play">' + ICON.play + '</button>' +
    '<div class="vp-bottom">' +
      '<div class="vp-prog" id="vp-prog"><div class="vp-bar"><i class="vp-loaded" id="vp-loaded"></i><i class="vp-fill" id="vp-fill"></i><span class="vp-knob-track" id="vp-knob"><i class="vp-knob"></i></span></div>' +
        '<input class="vp-range" id="vp-range" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek" /><span class="vp-tip" id="vp-tip" hidden>0:00</span></div>' +
      '<div class="vp-row">' +
        '<button type="button" class="vp-btn" data-c="toggle" aria-label="Play">' + ICON.play + '</button>' +
        '<button type="button" class="vp-btn" data-c="next" aria-label="Next video">' + ICON.next + '</button>' +
        '<button type="button" class="vp-btn" data-c="mute" aria-label="Mute">' + ICON.vol + '</button>' +
        '<input class="vp-vol" id="vp-vol" type="range" min="0" max="100" step="1" value="100" aria-label="Volume" />' +
        '<span class="vp-time" id="vp-time">0:00 / 0:00</span>' +
        '<span class="vp-gap"></span>' +
        '<div class="vp-speed-wrap"><button type="button" class="vp-btn vp-speed" data-c="speed" aria-label="Playback speed" aria-expanded="false">1x</button>' +
          '<div class="vp-menu" id="vp-menu" hidden>' + [0.75, 1, 1.25, 1.5, 2].map(function (r) { return '<button type="button" data-rate="' + r + '" aria-pressed="' + (r === 1) + '">' + (r === 1 ? 'Normal' : r + 'x') + '</button>'; }).join('') + '</div></div>' +
        '<button type="button" class="vp-btn" data-c="fs" aria-label="Full screen">' + ICON.fs + '</button>' +
      '</div>' +
    '</div>';
  const pc = {
    fill: $('vp-fill'), loaded: $('vp-loaded'), knob: $('vp-knob'), range: $('vp-range'), tip: $('vp-tip'), time: $('vp-time'), vol: $('vp-vol'),
    prog: $('vp-prog'), menu: $('vp-menu'), speed: els.ctrl.querySelector('[data-c="speed"]'), mute: els.ctrl.querySelector('[data-c="mute"]'),
    toggles: els.ctrl.querySelectorAll('[data-c="toggle"]')
  };
  let volume = load('vl-vol', 100), muted = false;
  pc.vol.value = volume;

  function showPoster(msg, isError) {
    els.poster.hidden = false;
    els.poster.classList.toggle('is-error', !!isError);
    els.msg.innerHTML = msg;
  }
  function setPlayingUi(on) {
    els.vp.classList.toggle('is-playing', on);
    pc.toggles.forEach(function (b) { b.innerHTML = on ? ICON.pause : ICON.play; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); });
  }
  player.play = function (id) {
    saveProgress(true);
    const h = hist[id];
    let start = 0;
    if (h && h[1] && h[0] > 20 && h[0] < h[1] - 20) start = h[0];
    player.id = id; player.started = false; player.state = -1; els.vp.classList.remove('is-started');
    clearTimeout(player.blockTimer); clearInterval(player.endTimer);
    els.end.hidden = true; els.sound.hidden = true; els.buffer.hidden = true;
    els.posterImg.src = thumb(id, 'hqdefault');
    showPoster('Loading video…');
    setPlayingUi(false);
    updateBar(start, 0);
    loadApi(function () {
      if (!player.yt) {
        player.yt = new YT.Player('vp-media', {
          host: 'https://www.youtube-nocookie.com', videoId: id,
          playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, start: Math.floor(start), origin: location.origin },
          events: { onReady: onReady, onStateChange: onState, onError: onError }
        });
      } else if (player.ready) player.yt.loadVideoById({ videoId: id, startSeconds: start });
      else player.pending = { id: id, start: start };
    });
    player.blockTimer = setTimeout(checkBlocked, 3500);
    if (start) toast('Resumed at ' + clock(start), 'Start over', function () { if (player.yt && player.ready) player.yt.seekTo(0, true); });
  };
  function onReady() {
    player.ready = true;
    player.yt.setVolume(volume);
    if (player.pending) { player.yt.loadVideoById({ videoId: player.pending.id, startSeconds: player.pending.start }); player.pending = null; }
    else player.yt.playVideo();
  }
  function onState(e) {
    player.state = e.data;
    if (e.data === 1) {
      if (!player.started) { player.started = true; els.poster.hidden = true; els.vp.classList.add('is-started'); }
      els.buffer.hidden = true; els.end.hidden = true;
      setPlayingUi(true); loop(); hideCtrlSoon();
    } else if (e.data === 2) {
      setPlayingUi(false); showCtrl(); saveProgress(true);
    } else if (e.data === 3) {
      if (player.started) els.buffer.hidden = false;
    } else if (e.data === 0) {
      setPlayingUi(false); showCtrl();
      const d = player.yt.getDuration();
      hist[player.id] = [d, d, Date.now()]; store('vl-hist', hist);
      showEnd();
    }
  }
  function onError() {
    clearTimeout(player.blockTimer);
    showPoster('This video can’t be played here.' + (watchCtx.next ? '<br /><button type="button" class="vl-btn vl-btn-play" data-c="nextnow">' + ICON.next + 'Play next video</button>' : ''), true);
  }
  function checkBlocked() {
    if (player.started || !player.yt || !player.ready) {
      if (!player.started) showPoster('Still loading… <br /><button type="button" class="vl-btn vl-btn-play" data-c="kick">' + ICON.play + 'Tap to play</button>');
      return;
    }
    if (player.state === 1 || player.state === 3) return;
    // Browser blocked autoplay with sound: start muted and offer sound
    player.yt.mute(); muted = true; syncMute();
    player.yt.playVideo();
    els.sound.hidden = false;
    player.blockTimer = setTimeout(function () {
      if (!player.started) showPoster('<button type="button" class="vl-btn vl-btn-play" data-c="kick">' + ICON.play + 'Tap to play</button>');
    }, 3000);
  }
  function loop() {
    cancelAnimationFrame(player.raf);
    (function tick() {
      if (!player.yt || player.state !== 1) return;
      const t = player.yt.getCurrentTime(), d = player.yt.getDuration();
      if (!player.seeking) updateBar(t, d);
      pc.loaded.style.transform = 'scaleX(' + (player.yt.getVideoLoadedFraction() || 0) + ')';
      if (Date.now() - player.lastSave > 5000) saveProgress();
      player.raf = requestAnimationFrame(tick);
    })();
  }
  function updateBar(t, d) {
    const p = d ? Math.min(1, t / d) : 0;
    pc.fill.style.transform = 'scaleX(' + p + ')';
    pc.knob.style.transform = 'translateX(' + ((p - 1) * 100) + '%)';
    if (!player.seeking) pc.range.value = Math.round(p * 1000);
    pc.time.textContent = clock(t) + ' / ' + clock(d || (BY_ID[player.id] && toSec(BY_ID[player.id].d)));
  }
  function toSec(d) { return (d || '0').split(':').map(Number).reduce(function (x, y) { return x * 60 + y; }, 0); }
  function saveProgress(force) {
    if (!player.yt || !player.ready || !player.id || !player.started || typeof player.yt.getCurrentTime !== 'function') return;
    const t = player.yt.getCurrentTime(), d = player.yt.getDuration();
    if (!d || (!force && t < 5)) return;
    player.lastSave = Date.now();
    hist[player.id] = [Math.floor(t), Math.floor(d), Date.now()];
    const ids = Object.keys(hist);
    if (ids.length > 80) ids.sort(function (a, b) { return hist[a][2] - hist[b][2]; }).slice(0, ids.length - 80).forEach(function (k) { delete hist[k]; });
    store('vl-hist', hist);
  }
  window.addEventListener('pagehide', function () { saveProgress(true); });

  function toggle() {
    if (!player.yt || !player.ready) return;
    if (player.state === 1 || player.state === 3) { player.yt.pauseVideo(); flash(ICON.pause); }
    else { if (player.state === 0) player.yt.seekTo(0, true); player.yt.playVideo(); flash(ICON.play); }
  }
  function seekBy(s) {
    if (!player.yt || !player.ready) return;
    const d = player.yt.getDuration(), t = Math.max(0, Math.min(d - 0.5, player.yt.getCurrentTime() + s));
    player.yt.seekTo(t, true); updateBar(t, d);
    flash('<b>' + (s > 0 ? '+' : '−') + Math.abs(s) + 's</b>', s > 0 ? 'r' : 'l');
  }
  let flashT = 0;
  function flash(html, side) {
    els.flash.innerHTML = html;
    els.flash.className = 'vp-flash is-on' + (side ? ' is-' + side : '');
    clearTimeout(flashT);
    flashT = setTimeout(function () { els.flash.className = 'vp-flash' + (side ? ' is-' + side : ''); }, 450);
  }
  function syncMute() {
    pc.mute.innerHTML = muted || volume === 0 ? ICON.mute : ICON.vol;
    pc.mute.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    pc.vol.value = muted ? 0 : volume;
  }
  function setMuted(m) {
    muted = m;
    if (player.yt && player.ready) { if (m) player.yt.mute(); else { player.yt.unMute(); player.yt.setVolume(volume || 50); } }
    if (!m) els.sound.hidden = true;
    syncMute();
  }
  function isFs() { return document.fullscreenElement === els.vp || document.webkitFullscreenElement === els.vp || els.vp.classList.contains('is-fs'); }
  function toggleFs() {
    if (isFs()) {
      if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
      els.vp.classList.remove('is-fs'); document.body.classList.remove('vl-lock');
      return;
    }
    const req = els.vp.requestFullscreen || els.vp.webkitRequestFullscreen;
    if (req) {
      const r = req.call(els.vp);
      if (r && r.then) r.then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {});
    } else { els.vp.classList.add('is-fs'); document.body.classList.add('vl-lock'); }
  }

  // Controls visibility
  let hideT = 0;
  function showCtrl() { els.vp.classList.add('show-ctrl'); clearTimeout(hideT); if (player.state === 1) hideCtrlSoon(); }
  function hideCtrlSoon() {
    clearTimeout(hideT);
    hideT = setTimeout(function () { if (player.state === 1 && pc.menu.hidden && !els.vp.matches(':focus-within')) els.vp.classList.remove('show-ctrl'); }, 2600);
  }
  els.vp.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') showCtrl(); });
  els.vp.addEventListener('mouseleave', function () { if (player.state === 1) hideCtrlSoon(); });

  // Click/tap layer: mouse click toggles play; touch tap shows controls; double-tap the sides skips 10s
  let lastTap = 0, tapT = 0, pType = 'mouse';
  els.hit.addEventListener('pointerdown', function (e) { pType = e.pointerType; });
  els.hit.addEventListener('touchstart', function () { pType = 'touch'; }, { passive: true });
  els.hit.addEventListener('click', function (e) {
    if (els.watch.classList.contains('is-mini')) { go({ v: player.id, list: watchCtx.list }); return; }
    const rect = els.hit.getBoundingClientRect(), x = (e.clientX - rect.left) / rect.width;
    const now = Date.now();
    if (pType !== 'mouse') {
      if (now - lastTap < 300 && (x < 0.35 || x > 0.65)) { clearTimeout(tapT); seekBy(x < 0.35 ? -10 : 10); lastTap = 0; return; }
      lastTap = now;
      clearTimeout(tapT);
      tapT = setTimeout(function () {
        if (els.vp.classList.contains('show-ctrl') && player.state === 1) { els.vp.classList.remove('show-ctrl'); } else showCtrl();
      }, 260);
      return;
    }
    clearTimeout(tapT);
    tapT = setTimeout(toggle, 220);
  });
  els.hit.addEventListener('dblclick', function () { if (pType === 'mouse') { clearTimeout(tapT); toggleFs(); } });

  els.vp.addEventListener('click', function (e) {
    const b = e.target.closest('[data-c],[data-rate]');
    if (!b) return;
    showCtrl();
    const c = b.dataset.c;
    if (b.dataset.rate) {
      player.rate = Number(b.dataset.rate);
      if (player.yt && player.ready) player.yt.setPlaybackRate(player.rate);
      pc.speed.textContent = player.rate === 1 ? '1x' : player.rate + 'x';
      pc.menu.querySelectorAll('[data-rate]').forEach(function (x) { x.setAttribute('aria-pressed', String(Number(x.dataset.rate) === player.rate)); });
      pc.menu.hidden = true; pc.speed.setAttribute('aria-expanded', 'false');
    } else if (c === 'toggle') toggle();
    else if (c === 'next' || c === 'nextnow') playNext(false);
    else if (c === 'mute') setMuted(!muted);
    else if (c === 'fs') toggleFs();
    else if (c === 'speed') { pc.menu.hidden = !pc.menu.hidden; pc.speed.setAttribute('aria-expanded', String(!pc.menu.hidden)); }
    else if (c === 'kick') { if (player.yt && player.ready) { player.yt.playVideo(); showPoster('Loading video…'); } }
    else if (c === 'replay') { els.end.hidden = true; clearInterval(player.endTimer); player.yt.seekTo(0, true); player.yt.playVideo(); }
    else if (c === 'cancel') { clearInterval(player.endTimer); const r = els.end.querySelector('.vp-end-ring'); if (r) r.classList.add('is-stopped'); b.hidden = true; }
  });
  els.sound.addEventListener('click', function () { setMuted(false); });
  document.addEventListener('click', function (e) { if (!pc.menu.hidden && !e.target.closest('.vp-speed-wrap')) { pc.menu.hidden = true; pc.speed.setAttribute('aria-expanded', 'false'); } });

  // Seek bar
  pc.range.addEventListener('input', function () {
    player.seeking = true;
    const d = player.yt && player.ready ? player.yt.getDuration() : 0, p = pc.range.value / 1000;
    pc.fill.style.transform = 'scaleX(' + p + ')';
    pc.knob.style.transform = 'translateX(' + ((p - 1) * 100) + '%)';
    pc.time.textContent = clock(p * d) + ' / ' + clock(d);
    showCtrl();
  });
  pc.range.addEventListener('change', function () {
    if (player.yt && player.ready) player.yt.seekTo(pc.range.value / 1000 * player.yt.getDuration(), true);
    player.seeking = false;
  });
  pc.prog.addEventListener('pointermove', function (e) {
    if (!player.yt || !player.ready) return;
    const r = pc.prog.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    pc.tip.hidden = false;
    pc.tip.textContent = clock(p * player.yt.getDuration());
    pc.tip.style.transform = 'translateX(' + Math.max(20, Math.min(r.width - 20, p * r.width)) + 'px) translateX(-50%)';
  });
  pc.prog.addEventListener('pointerleave', function () { pc.tip.hidden = true; });
  pc.vol.addEventListener('input', function () {
    volume = Number(pc.vol.value); store('vl-vol', volume);
    if (player.yt && player.ready) { player.yt.setVolume(volume); if (volume > 0 && muted) setMuted(false); }
    syncMute();
  });

  // End screen with "Up next" countdown
  function showEnd() {
    const n = BY_ID[watchCtx.next];
    els.end.hidden = false;
    els.end.innerHTML = (n ? '<div class="vp-end-card"><p class="vp-end-k">Up next</p><img src="' + thumb(n.id) + '" alt="" width="320" height="180" /><p class="vp-end-t">' + esc(n.t) + '</p>' +
      (autoplay ? '<span class="vp-end-ring"><i></i></span>' : '') +
      '<div class="vp-end-acts"><button type="button" class="vl-btn vl-btn-play" data-c="nextnow">' + ICON.play + 'Play now</button>' +
      (autoplay ? '<button type="button" class="vl-btn vl-btn-ghost" data-c="cancel">Cancel</button>' : '') + '</div></div>' : '') +
      '<button type="button" class="vp-replay" data-c="replay">' + ICON.replay + 'Watch again</button>';
    if (n && autoplay && !els.watch.classList.contains('is-mini')) {
      let left = 8;
      clearInterval(player.endTimer);
      player.endTimer = setInterval(function () { left -= 1; if (left <= 0) { clearInterval(player.endTimer); playNext(true); } }, 1000);
    }
  }

  els.expand.addEventListener('click', function () { go({ v: player.id, list: watchCtx.list }); });
  els.close.addEventListener('click', function () {
    saveProgress(true);
    if (player.yt && player.ready) player.yt.stopVideo();
    player.id = ''; clearInterval(player.endTimer); cancelAnimationFrame(player.raf);
    els.watch.classList.remove('is-mini'); els.watch.hidden = true;
  });

  // Keyboard shortcuts (YouTube style) while the big player is open
  document.addEventListener('keydown', function (e) {
    if (els.watch.hidden || els.watch.classList.contains('is-mini') || !player.id) return;
    if (e.target.closest('input:not([type="range"]), textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'k') { if (e.target.closest('button, a')) return; e.preventDefault(); toggle(); }
    else if (k === 'ArrowLeft' || k === 'j') { if (e.target === pc.range) return; e.preventDefault(); seekBy(k === 'j' ? -10 : -5); }
    else if (k === 'ArrowRight' || k === 'l') { if (e.target === pc.range) return; e.preventDefault(); seekBy(k === 'l' ? 10 : 5); }
    else if (k === 'm') setMuted(!muted);
    else if (k === 'f') toggleFs();
    else if (k === 'N') playNext(false);
    else if (k === 'Escape' && els.vp.classList.contains('is-fs')) toggleFs();
    else return;
    showCtrl();
  });

  // ---------- global clicks (save / share / shuffle / row arrows) ----------
  app.addEventListener('click', function (e) {
    const s = e.target.closest('[data-save]'); if (s) { e.preventDefault(); toggleSave(s.dataset.save); return; }
    const sh = e.target.closest('[data-share]'); if (sh) { share(BY_ID[sh.dataset.share]); return; }
    const shuf = e.target.closest('[data-shuffle]');
    if (shuf) { const p = PL_BY_ID[shuf.dataset.shuffle]; go({ v: p.ids[Math.floor(Math.random() * p.ids.length)], list: p.id }); return; }
    const ar = e.target.closest('[data-scroll]');
    if (ar) { const r = ar.parentNode.querySelector('.vl-row'); r.scrollBy({ left: Number(ar.dataset.scroll) * r.clientWidth * 0.9, behavior: 'smooth' }); return; }
    if (e.target.closest('[data-clear-hist]')) { hist = {}; store('vl-hist', hist); viewSaved(); toast('Watch history cleared'); }
  });
  app.addEventListener('change', function (e) {
    if (e.target.matches('[data-sort]')) { const r = readRoute(); r.sort = e.target.value; go(r, true); }
    if (e.target.matches('[data-autoplay]')) { autoplay = e.target.checked; store('vl-auto', autoplay); }
  });
  // Warm up the player as soon as a visitor reaches for a video
  function warm(e) { if (e.target.closest && e.target.closest('[data-v]')) { loadApi(); app.removeEventListener('pointerover', warm); app.removeEventListener('touchstart', warm); } }
  app.addEventListener('pointerover', warm);
  app.addEventListener('touchstart', warm, { passive: true });

  // ---------- search ----------
  let typing = 0, searchPushed = false;
  function runSearch() {
    const q = els.q.value.trim(), r = readRoute();
    if (!q) { if (r.q) go({}, true); return; }
    const replace = !!r.q && searchPushed;
    searchPushed = true;
    go({ q: q }, replace);
  }
  function rememberSearch(q) {
    if (!q) return;
    recent = [q].concat(recent.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 5);
    store('vl-recent', recent);
  }
  function renderSuggest() {
    if (els.q.value.trim()) { els.suggest.hidden = true; return; }
    els.suggest.innerHTML = (recent.length ? '<p>Recent</p><div class="vl-chips">' + recent.map(function (q) { return '<a class="vl-chip" href="' + url({ q: q }) + '">' + esc(q) + '</a>'; }).join('') + '</div>' : '') +
      '<p>Popular searches</p><div class="vl-chips">' + POPULAR.map(function (q) { return '<a class="vl-chip" href="' + url({ q: q }) + '">' + esc(q) + '</a>'; }).join('') + '</div>';
    els.suggest.hidden = false;
  }
  els.q.addEventListener('focus', renderSuggest);
  els.q.addEventListener('input', function () {
    els.clear.hidden = !els.q.value;
    renderSuggest();
    clearTimeout(typing);
    typing = setTimeout(runSearch, 160);
  });
  els.q.addEventListener('blur', function () { setTimeout(function () { els.suggest.hidden = true; }, 150); rememberSearch(els.q.value.trim()); searchPushed = false; });
  els.suggest.addEventListener('mousedown', function (e) { e.preventDefault(); });
  els.suggest.addEventListener('click', function (e) {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault();
    const q = new URL(a.href, location.href).searchParams.get('q');
    els.q.value = q; els.clear.hidden = false; els.suggest.hidden = true; rememberSearch(q); els.q.blur();
    go({ q: q });
  });
  els.form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(typing); rememberSearch(els.q.value.trim()); runSearch(); els.q.blur(); });
  els.clear.addEventListener('click', function () { els.q.value = ''; els.clear.hidden = true; els.q.focus(); runSearch(); });
  els.back.addEventListener('click', function () { if (depth() > 0) history.back(); else go({}); });

  els.tabs.innerHTML = TABS.map(function (t) { return '<a href="' + url({ tab: t.k }) + '" data-tab="' + t.k + '">' + t.label + '</a>'; }).join('');
  els.tabs.addEventListener('click', function (e) { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); go({ tab: a.dataset.tab }); });

  // Preview-only design switcher
  if (new URLSearchParams(location.search).get('look') || (function () { try { return sessionStorage.getItem('vl-look'); } catch (e) { return null; } })()) {
    const sw = document.createElement('div');
    sw.className = 'vl-lookbar';
    sw.innerHTML = '<span>Design</span>' + Object.keys(LOOKS).map(function (k) { return '<button type="button" data-look="' + k + '" aria-pressed="' + (k === look) + '">' + LOOKS[k] + '</button>'; }).join('');
    sw.addEventListener('click', function (e) {
      const b = e.target.closest('[data-look]'); if (!b) return;
      look = b.dataset.look; document.body.setAttribute('data-look', look);
      try { sessionStorage.setItem('vl-look', look); } catch (err) { /* ignore */ }
      sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    });
    document.body.appendChild(sw);
    document.body.classList.add('has-lookbar');
  }

  // ---------- load data ----------
  fetch('/data/videos.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
    const inPl = {};
    PLAYLISTS = data.pl;
    PLAYLISTS.forEach(function (p) { PL_BY_ID[p.id] = p; p.ids.forEach(function (id) { (inPl[id] = inPl[id] || []).push(p.id); }); });
    ALL = data.v.map(function (r) {
      const t = r[1], low = norm(t);
      const tp = TOPICS.filter(function (x) { return x.re.test(low); }).map(function (x) { return x.k; });
      const pls = inPl[r[0]] || [];
      const plNames = pls.map(function (id) { return PL_BY_ID[id].t; }).join(' ');
      const topicNames = TOPICS.filter(function (x) { return tp.indexOf(x.k) !== -1; }).map(function (x) { return x.label; }).join(' ');
      const v = { id: r[0], t: t, d: r[2], views: r[3], date: r[4], ch: r[5], tp: tp, pls: pls, s: norm(t + ' ' + topicNames + ' ' + plNames + ' ' + CH_NAME[r[5]]) };
      BY_ID[v.id] = v;
      return v;
    });
    PLAYLISTS.forEach(function (p) { p.ids = p.ids.filter(function (id) { return BY_ID[id]; }); });
    PLAYLISTS = PLAYLISTS.filter(function (p) { return p.ids.length; });
    history.replaceState(Object.assign({ vlDepth: 0 }, history.state), '');
    render(false);
  }).catch(function () {
    els.view.innerHTML = '<div class="container"><p class="vl-empty">Videos could not load. Please check your internet and refresh the page.</p></div>';
  });
})();
