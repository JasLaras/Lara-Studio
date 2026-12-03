// Edit this block. Everything on the page that you will want to change lives here.
const SITE = {
  name: 'Lara Studio',          // shows in the header, footer and browser tab
  city: 'Davis | Los Angeles',
  song: 'Indigo Puff, Sundara Karma',    // shown until the live lookup below works
  email: 'jasminesaldano@gmail.com',

  // Live "Now playing" from Last.fm, through your Cloudflare Worker.
  lastfm: {
    proxyUrl: 'https://now-playing.jazsaldano.workers.dev',
    user: '',
    apiKey: '',
  },

  // Paste your real profile URLs. Leave a link as '' to hide it.
  links: {
    // pinterest: 'https://www.pinterest.com/',
    // tiktok: 'https://www.tiktok.com/',
    // amazon: 'https://www.amazon.com/',
    // linktree: 'https://linktr.ee/laramuse',
    github: 'https://github.com/JasLaras',
    linkedin: 'https://www.linkedin.com/in/jaslaras'
  },

  // Photos go in an "images" folder next to index.html.
  // The first 3 replace the gray tiles at the top.
  photos: [
    { src: 'images/foto1.png', caption: 'Laguna Beach, California' },
    { src: 'images/foto2.png', caption: "Grandmother's figs, Izmir" },
    { src: 'images/foto3.png', caption: "Calzedonia and rain, Davis" },
  ],

  // The photo in the Info section.
  infoPhoto: { src: 'images/foto4.png', alt: 'Portrait behind a fan' },

  units: [
    {
      name: 'Unitrans',
      bubble: 'images/logos/unitrans.png',
      logo: 'images/logos/Unitrans_Lockup_Color.png',
      bullets: [
        'Supporting the public site and employee portal with 21,000+ daily users and 200+ employees',
        'Improved best accessibility practices to meet federal ADA compliance standards',
        'Utilizing PostgreSQL for database management and APIs for real-time bus route tracking',
      ],
      skills: ['Full-Stack Development', 'Django', 'Python', 'Database Management (SQL)', 'REST APIs'],
    },
    {
      name: 'ASUCD IT',
      bubble: 'images/logos/IT.png',
      logo: 'images/logos/IT_Lockup_Color.png',
      bullets: ['Supporting 8+ ASUCD units and 20,000+ users with hardware and software troubleshooting', 'Managing 700+ devices according to campus security regulations', 'Managing student IT team with training, documentation, and task delegation'],
      skills: ['Linux System Administraton', 'Amazon Web Services (AWS)', 'Network Security','Access Control','Project Management'],
    },
  ],
};

// ---- Nothing below needs editing ----

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((el) => { el.textContent = value; });
}

document.title = SITE.name;
setText('[data-site-name]', SITE.name);
setText('[data-city]', SITE.city);
setText('[data-song]', SITE.song);
setText('[data-year]', String(new Date().getFullYear()));

document.querySelectorAll('[data-email]').forEach((el) => {
  el.textContent = SITE.email;
  el.href = 'mailto:' + SITE.email;
});

document.querySelectorAll('[data-link]').forEach((el) => {
  const url = SITE.links[el.dataset.link];
  if (url) {
    el.href = url;
  } else {
    el.hidden = true;
  }
});

const songLink = document.querySelector('[data-song-link]');
const spotifySearch = (query) =>
  'https://open.spotify.com/search/' + encodeURIComponent(query);

// Until the live lookup answers, link the typed song
if (songLink) songLink.href = spotifySearch(SITE.song);

async function loadNowPlaying() {
  const url = SITE.lastfm && SITE.lastfm.proxyUrl;
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Now playing returned ' + res.status);
    const data = await res.json();
    if (!data || !data.name) return;
    setText('[data-song-label]', data.playing ? 'Now playing in the studio:' : 'Last played:');
    setText('[data-song]', data.name + ' - ' + data.artist);
    if (songLink) songLink.href = spotifySearch(data.name + ' ' + data.artist);
  } catch (err) {
    // Keep the fallback text from SITE.song.
  }
}

loadNowPlaying();
setInterval(loadNowPlaying, 60000);

document.querySelectorAll('[data-photo]').forEach((tile, i) => {
  const photo = SITE.photos[i];
  if (!photo) return;
  const img = document.createElement('img');
  img.src = photo.src;
  img.alt = photo.alt || photo.caption || '';
  img.loading = 'lazy';
  tile.replaceChildren(img);
  tile.classList.add('has-photo');

  if (photo.caption) {
    const cap = document.createElement('span');
    cap.className = 'tile-caption mono';
    cap.textContent = photo.caption;
    tile.append(cap);

    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-expanded', 'false');

    const toggle = () => {
      const open = !tile.classList.contains('show');
      document.querySelectorAll('.tile.show').forEach((t) => {
        t.classList.remove('show');
        t.setAttribute('aria-expanded', 'false');
      });
      if (open) {
        tile.classList.add('show');
        tile.setAttribute('aria-expanded', 'true');
      }
    };
    tile.addEventListener('click', toggle);
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  }
});

const infoSlot = document.querySelector('[data-info-photo]');
if (infoSlot && SITE.infoPhoto) {
  const img = document.createElement('img');
  img.src = SITE.infoPhoto.src;
  img.alt = SITE.infoPhoto.alt || '';
  img.loading = 'lazy';
  infoSlot.replaceChildren(img);
  infoSlot.classList.add('has-photo');
}

// Fade in on load and on scroll
const revealEls = document.querySelectorAll(
  '.tile, .statement > *, .block > :not(.rows):not(.contact), .row, .contact > *'
);

// Stagger siblings so they arrive one after another
const seen = new Map();
revealEls.forEach((el) => {
  el.classList.add('reveal');
  const parent = el.parentElement;
  const n = seen.get(parent) || 0;
  el.style.setProperty('--delay', Math.min(n * 0.12, 0.4) + 's');
  seen.set(parent, n + 1);
});

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// ---- Serving units: bubbles that open a description panel ----
(function () {
  const bubbleRow = document.querySelector('[data-unit-bubbles]');
  const panel = document.querySelector('[data-unit-panel]');
  const units = SITE.units || [];
  if (!bubbleRow || !panel || !units.length) return;

  const initials = (name) =>
    name.split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase();

  const buttons = [];
  let open = -1;

  function makeBubble(u, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'unit-bubble';
    b.setAttribute('aria-label', u.name);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'unit-panel');
    const fallback = () => b.replaceChildren(document.createTextNode(initials(u.name)));
    if (u.bubble) {
      const img = document.createElement('img');
      img.src = u.bubble;
      img.alt = '';
      img.addEventListener('error', fallback);
      b.append(img);
    } else {
      fallback();
    }
    b.addEventListener('click', () => select(i));
    return b;
  }

  function fillPanel(u) {
    const side = document.createElement('div');
    side.className = 'unit-logo';
    const nameText = () => {
      const s = document.createElement('span');
      s.className = 'mono';
      s.textContent = u.name;
      return s;
    };
    if (u.logo) {
      const img = document.createElement('img');
      img.src = u.logo;
      img.alt = u.name;
      img.addEventListener('error', () => side.replaceChildren(nameText()));
      side.append(img);
    } else {
      side.append(nameText());
    }

    const main = document.createElement('div');
    main.className = 'unit-main';
    const list = document.createElement('ul');
    list.className = 'unit-list';
    (u.bullets || []).forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      list.append(li);
    });
    main.append(list);

    if (u.skills && u.skills.length) {
      const head = document.createElement('p');
      head.className = 'mono unit-subhead';
      head.textContent = 'Skills applied';
      const tags = document.createElement('div');
      tags.className = 'mono tags';
      u.skills.forEach((t) => {
        const sp = document.createElement('span');
        sp.textContent = t;
        tags.append(sp);
      });
      main.append(head, tags);
    }

    panel.replaceChildren(side, main);
    panel.setAttribute('aria-label', u.name);
  }

  function select(i) {
    if (open === i) {
      open = -1;
      panel.hidden = true;
    } else {
      open = i;
      fillPanel(units[i]);
      panel.hidden = false;
      panel.classList.remove('flash');
      void panel.offsetWidth;          // restart the fade
      panel.classList.add('flash');
    }
    buttons.forEach((b, j) => {
      const on = j === open;
      b.classList.toggle('is-open', on);
      b.setAttribute('aria-expanded', String(on));
    });
  }

  units.forEach((u, i) => {
    const b = makeBubble(u, i);
    buttons.push(b);
    bubbleRow.append(b);
  });
})();

const highlightsVideo = document.querySelector('.highlights-video');
if (highlightsVideo && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  highlightsVideo.removeAttribute('autoplay');
  highlightsVideo.pause();
}

// ---- Thesis toggle ----
(function () {
  const btn = document.querySelector('.thesis-toggle');
  const panel = document.getElementById('thesis-panel');
  const block = document.getElementById('info');
  if (!btn || !panel || !block) return;
  const frame = panel.querySelector('.thesis-frame');

  function toggle() {
    const opening = panel.hidden;
    panel.hidden = !opening;
    block.classList.toggle('thesis-open', opening);
    btn.setAttribute('aria-expanded', String(opening));
    if (opening) {
      if (frame && !frame.getAttribute('src')) frame.setAttribute('src', frame.dataset.src); // loads the PDF only on first open
      panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash');
    }
  }
  btn.addEventListener('click', toggle);

  const video = document.querySelector('.highlights-video');
  if (video) video.addEventListener('click', toggle);   // clicking the animation opens it too
})();