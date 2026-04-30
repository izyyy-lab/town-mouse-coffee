/* ============================================================
   MAIN.JS — Town Mouse Coffee
   Status pill · kitchen pill · mobile nav · active link
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   UTILITY: Berlin local time (reused by multiple inits)
   ---------------------------------------------------------- */
function getBerlinNow() {
  const berlin = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })
  );
  return {
    day:     berlin.getDay(),
    decimal: berlin.getHours() + berlin.getMinutes() / 60,
    hours:   berlin.getHours(),
    minutes: berlin.getMinutes(),
  };
}

function isDE() {
  return document.documentElement.lang !== 'en';
}

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initStatus();
  initKitchenPill();
  initMobileNav();
  initActiveLink();
  initMapConsent();
});

/* ----------------------------------------------------------
   LIVE CAFÉ OPEN / CLOSED STATUS BAR
   Mon–Fri 08:00–18:00 · Sat–Sun 09:00–18:00
   ---------------------------------------------------------- */
function initStatus() {
  const bar        = document.getElementById('status-bar');
  const textEl     = document.getElementById('status-text');
  const drawerText = document.getElementById('drawer-status-text');
  if (!bar || !textEl) return;

  const HOURS = {
    0: { open: 9,  close: 18, de: 'So', en: 'Sun' },
    1: { open: 8,  close: 18, de: 'Mo', en: 'Mon' },
    2: { open: 8,  close: 18, de: 'Di', en: 'Tue' },
    3: { open: 8,  close: 18, de: 'Mi', en: 'Wed' },
    4: { open: 8,  close: 18, de: 'Do', en: 'Thu' },
    5: { open: 8,  close: 18, de: 'Fr', en: 'Fri' },
    6: { open: 9,  close: 18, de: 'Sa', en: 'Sat' },
  };

  function nextOpenDay(day) {
    for (let i = 1; i <= 7; i++) {
      const next = (day + i) % 7;
      if (HOURS[next]) return next;
    }
    return (day + 1) % 7;
  }

  function buildMessage() {
    const { day, decimal } = getBerlinNow();
    const today  = HOURS[day];
    const open   = decimal >= today.open && decimal < today.close;
    const de     = isDE();

    if (open) {
      return de
        ? `Geöffnet · Schließt um ${today.close}:00 Uhr`
        : `Open · Closes at ${today.close}:00`;
    }

    const nd        = nextOpenDay(day);
    const next      = HOURS[nd];
    const isTomorrow = ((day + 1) % 7) === nd;

    return de
      ? `Geschlossen · Öffnet ${isTomorrow ? 'morgen' : next.de} um ${next.open}:00 Uhr`
      : `Closed · Opens ${isTomorrow ? 'tomorrow' : next.en} at ${next.open}:00`;
  }

  function update() {
    const { day, decimal } = getBerlinNow();
    const open = decimal >= HOURS[day].open && decimal < HOURS[day].close;
    const msg  = buildMessage();

    textEl.textContent = msg;
    if (drawerText) drawerText.textContent = msg;
    bar.classList.toggle('is-closed', !open);
  }

  update();
  setInterval(update, 5 * 60 * 1000);
}

/* ----------------------------------------------------------
   KITCHEN STATUS PILL  (menu page)
   Mon–Fri 09:30–15:00 · Sat–Sun 09:00–18:00
   ---------------------------------------------------------- */
function initKitchenPill() {
  const pill = document.getElementById('kitchen-pill');
  if (!pill) return;

  const KITCHEN = {
    0: { open: 9,   close: 18 },   // Sun
    1: { open: 9.5, close: 15 },   // Mon  (9:30)
    2: { open: 9.5, close: 15 },   // Tue
    3: { open: 9.5, close: 15 },   // Wed
    4: { open: 9.5, close: 15 },   // Thu
    5: { open: 9.5, close: 15 },   // Fri
    6: { open: 9,   close: 18 },   // Sat
  };

  function fmtTime(decimal) {
    const h = Math.floor(decimal);
    const m = Math.round((decimal % 1) * 60);
    return `${h}:${String(m).padStart(2, '0')}`;
  }

  function update() {
    const { day, decimal } = getBerlinNow();
    const k      = KITCHEN[day];
    const open   = decimal >= k.open && decimal < k.close;
    const de     = isDE();

    if (open) {
      pill.textContent = de
        ? `Küche geöffnet · bis ${fmtTime(k.close)} Uhr`
        : `Kitchen open · until ${fmtTime(k.close)}`;
      pill.className = 'kitchen-pill is-open';
    } else {
      // Is café itself open? (drinks still served)
      const cafeOpen = decimal >= (day === 0 || day === 6 ? 9 : 8) && decimal < 18;
      pill.textContent = de
        ? (cafeOpen ? 'Küche geschlossen · Getränke bis 18:00 Uhr' : 'Küche heute geschlossen')
        : (cafeOpen ? 'Kitchen closed · Drinks until 18:00' : 'Kitchen closed today');
      pill.className = 'kitchen-pill is-closed';
    }
  }

  update();
  setInterval(update, 5 * 60 * 1000);
}

/* ----------------------------------------------------------
   MOBILE NAV DRAWER
   ---------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('nav-drawer');
  if (!toggle || !drawer) return;

  function open() {
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Menü schließen');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Menü öffnen');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    toggle.getAttribute('aria-expanded') === 'true' ? close() : open();
  });

  drawer.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', close)
  );

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      close();
      toggle.focus();
    }
  });

  window.matchMedia('(min-width: 1101px)')
    .addEventListener('change', e => { if (e.matches) close(); });
}

/* ----------------------------------------------------------
   MAP CONSENT (besuch.html)
   Loads OpenStreetMap iframe on user click — DSGVO-friendly
   ---------------------------------------------------------- */
function initMapConsent() {
  const btn     = document.getElementById('load-map-btn');
  const wrapper = document.getElementById('map-wrapper');
  if (!btn || !wrapper) return;

  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    // OSM embed: centred on Marienburger Str. 5, Berlin
    iframe.src = 'https://www.openstreetmap.org/export/embed.html?bbox=13.428%2C52.528%2C13.445%2C52.536&layer=mapnik&marker=52.5317%2C13.4354';
    iframe.title    = 'Town Mouse Coffee — Marienburger Str. 5, Berlin';
    iframe.loading  = 'lazy';
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('referrerpolicy', 'no-referrer');

    wrapper.innerHTML = '';
    wrapper.appendChild(iframe);
    wrapper.classList.add('is-loaded');
  });
}

/* ----------------------------------------------------------
   ACTIVE NAV LINK HIGHLIGHT
   ---------------------------------------------------------- */
function initActiveLink() {
  const path = window.location.pathname
    .replace(/\/index\.html$/, '/')
    .replace(/\.html$/, '');

  document.querySelectorAll('.main-nav a, .drawer-nav a').forEach(link => {
    const href = link.getAttribute('href')
      ?.replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '');
    if (!href) return;

    const isHome  = (href === '/' || href === '') && (path === '/' || path === '');
    const isMatch = !isHome && href !== '/' && path.endsWith(href.replace(/^\.?\//, '/'));

    if (isHome || isMatch) link.classList.add('is-active');
  });
}
