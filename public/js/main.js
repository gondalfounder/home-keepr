// Home Keepr - Editorial Motion & Interactive Booking Engine
document.addEventListener('DOMContentLoaded', () => {
  // 1. Floating Auto-Hide Capsule Nav & Fullscreen Mobile Menu
  const nav = document.getElementById('nav');
  const mobileMenu = document.getElementById('menu');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeMobileNav = document.getElementById('closeMobileNav');

  if (nav) {
    let lastY = window.scrollY;
    let navTicking = false;
    const updateNav = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) > 3) {
        const menuClosed = !mobileMenu || mobileMenu.hidden;
        nav.classList.toggle('is-hidden', delta > 0 && y > 160 && menuClosed);
        lastY = y;
      }
      navTicking = false;
    };
    window.addEventListener('scroll', () => {
      if (!navTicking) {
        navTicking = true;
        requestAnimationFrame(updateNav);
      }
    }, { passive: true });
  }

  function setMobileMenu(open) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      window.hkMotionKit?.wheel?.stop();
      closeMobileNav?.focus();
    } else {
      window.hkMotionKit?.wheel?.start();
      mobileMenuBtn.focus();
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setMobileMenu(true);
    });
  }
  if (closeMobileNav && mobileMenu) {
    closeMobileNav.addEventListener('click', (e) => {
      e.preventDefault();
      setMobileMenu(false);
    });
  }
  if (mobileMenu) {
    mobileMenu.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        setMobileMenu(false);
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
      setMobileMenu(false);
    }
  });

  // 2. Editorial Motion Kit (CSS Scroll-Driven Measurement, Rise Reveal & Offscreen Pause)
  initEditorialMotionKit();

  function initEditorialMotionKit() {
    const live = document.documentElement.hasAttribute('data-hk-live');
    const measures = new Set();
    let queued = false;

    const run = (fn) => {
      try { fn(); } catch (err) { console.error('[hkMotionKit]', err); }
    };

    const realign = () => {
      if (!document.getAnimations) return;
      document.getAnimations().forEach((anim) => {
        if (anim.timeline && anim.timeline !== document.timeline && anim.playState === 'running') {
          anim.pause();
          anim.play();
        }
      });
    };

    const remeasure = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        measures.forEach(run);
        realign();
      });
    };

    const kit = (window.hkMotionKit = {
      live,
      set(el, vars) {
        if (!el) return;
        for (const [k, v] of Object.entries(vars)) {
          el.style.setProperty(k, String(v));
        }
      },
      measure(fn) {
        if (!live) return;
        measures.add(fn);
        run(fn);
      },
      remeasure,
    });

    if (!live) return;

    // 2a. Number [data-hk-items] groups (--i, --n)
    const numberGroups = () => {
      document.querySelectorAll('[data-hk-items]').forEach((group) => {
        let items;
        try {
          items = [...group.querySelectorAll(group.getAttribute('data-hk-items'))];
        } catch {
          return;
        }
        items.forEach((item, index) => {
          item.style.setProperty('--i', index);
          item.style.setProperty('--n', items.length);
        });
      });
    };
    kit.measure(numberGroups);

    // 2b. Services dealt deck horizontal stack offsets
    const deck = document.querySelector('#services .squads__deck');
    if (deck) {
      const cards = [...deck.querySelectorAll('.squads__card')];
      kit.measure(() => {
        cards.forEach((card) => {
          const offset = deck.offsetWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
          kit.set(card, { '--squads-x': `${offset}px` });
        });
      });
    }

    // 2c. Closing CTA drifting poster rows (clone before/after for seamless edges)
    const closingRows = [...document.querySelectorAll('#closing-cta .contact__row')];
    if (closingRows.length) {
      const copySpan = (el) => {
        const c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        return c;
      };
      closingRows.forEach((row) => {
        const text = row.querySelector('.contact__text');
        if (!text) return;
        row.prepend(copySpan(text));
        row.append(copySpan(text));
      });
      kit.measure(() => {
        closingRows.forEach((row) => {
          kit.set(row, { '--contact-lead': '0px' });
          const primary = row.querySelector('.contact__text:not([aria-hidden])');
          if (primary) {
            kit.set(row, { '--contact-lead': `${-(primary.offsetLeft - row.offsetLeft)}px` });
          }
        });
      });
    }

    // 2d. Rise clip-path reveals triggered as elements enter viewport
    const parseThreshold = (el) => {
      const m = /^(\d{1,3}(?:\.\d+)?)%$/.exec((el.getAttribute('data-hk-enter') || '').trim());
      return m && +m[1] <= 100 ? +m[1] / 100 : 0.88;
    };
    const riseTargets = [...document.querySelectorAll('[data-hk-motion~="rise"]')].map((el) => ({
      el,
      at: parseThreshold(el),
      y: 0,
    }));

    let riseQueued = false;
    const checkRise = () => {
      riseQueued = false;
      for (let i = riseTargets.length - 1; i >= 0; i--) {
        const item = riseTargets[i];
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * item.at) {
          item.el.classList.add('is-in');
          riseTargets.splice(i, 1);
        }
      }
    };
    const queueRise = () => {
      if (!riseQueued && riseTargets.length) {
        riseQueued = true;
        requestAnimationFrame(checkRise);
      }
    };
    window.addEventListener('scroll', queueRise, { passive: true });
    requestAnimationFrame(checkRise);

    // 2e. Subtle wheel smoothing on fine pointers (skipped inside modals/scrollable boxes)
    if (matchMedia('(pointer: fine)').matches) {
      let target = window.scrollY;
      let current = window.scrollY;
      let last = 0;
      let running = false;
      let paused = false;

      const hasScrollableParent = (node, dy) => {
        for (; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
          const ov = getComputedStyle(node).overflowY;
          if (!/(auto|scroll)/.test(ov) || node.scrollHeight <= node.clientHeight) continue;
          if (dy > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 1 : node.scrollTop > 0) return true;
        }
        return false;
      };

      const stepWheel = (now) => {
        current += (target - current) * (1 - Math.exp(-5.6 * Math.min(0.05, (now - last) / 1000)));
        last = now;
        if (Math.abs(target - current) < 0.5) current = target;
        window.scrollTo({ top: current, behavior: 'instant' });
        if (current !== target) requestAnimationFrame(stepWheel);
        else running = false;
      };

      window.addEventListener('wheel', (e) => {
        if (
          paused ||
          document.body.style.overflow === 'hidden' ||
          e.ctrlKey ||
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
          hasScrollableParent(e.target, e.deltaY)
        ) {
          return;
        }
        e.preventDefault();
        if (!running) target = current = window.scrollY;
        const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        target = Math.max(0, Math.min(maxScroll, target + e.deltaY * unit * 0.92));
        if (!running) {
          running = true;
          last = performance.now();
          requestAnimationFrame(stepWheel);
        }
      }, { passive: false });

      kit.wheel = {
        stop() { paused = true; running = false; },
        start() { paused = false; target = current = window.scrollY; },
      };
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(remeasure).observe(document.body);
    }
    document.fonts?.ready.then(remeasure);
    window.addEventListener('load', remeasure);
  }

  // 3. Featured In Continuous Sideways Logos Strip (Offscreen + Focus/Hover Paused)
  initFeaturedLogosMarquee();

  function initFeaturedLogosMarquee() {
    const viewport = document.getElementById('featuredViewport');
    const track = document.getElementById('featuredTrack');
    if (!viewport || !track) return;

    const originals = Array.from(track.children);
    const origCount = originals.length;
    if (!origCount) return;

    originals.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('inert', '');
      track.appendChild(clone);
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let loopWidth = 0;
    function measureLoopWidth() {
      const firstClone = track.children[origCount];
      if (firstClone && track.children[0]) {
        loopWidth = firstClone.offsetLeft - track.children[0].offsetLeft;
      }
    }
    measureLoopWidth();
    window.addEventListener('resize', measureLoopWidth);

    let offset = 0;
    let paused = false;
    let inView = true;
    const SPEED_PX_PER_SEC = 52;
    let lastT = performance.now();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView) lastT = performance.now();
        });
      });
      io.observe(viewport);
    }

    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; lastT = performance.now(); });
    viewport.addEventListener('focusin', () => { paused = true; });
    viewport.addEventListener('focusout', () => { paused = false; lastT = performance.now(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function step(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!loopWidth) measureLoopWidth();
      if (inView && !paused && loopWidth > 0) {
        offset = (offset + SPEED_PX_PER_SEC * dt) % loopWidth;
        track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 4. How It Works — 3D Perspective Service Ring Showcase
  initHowItWorks3DShowcase();

  function initHowItWorks3DShowcase() {
    const stage = document.getElementById('how-it-works');
    const ringEl = document.getElementById('hkRing');
    if (!stage || !ringEl) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const SERVICES = [
      { name: 'Hourly bookings',            img: '/icons/hourly-bookings.webp' },
      { name: 'Bathroom Cleaning',          img: '/icons/bathroom-surface-cleaning.webp' },
      { name: 'Fridge Cleaning',            img: '/icons/fridge-surface-cleaning.webp' },
      { name: 'Packing or Unpacking',       img: '/icons/packing-unpacking.webp' },
      { name: 'Utensils',                   img: '/icons/utensils.webp' },
      { name: 'Kitchen Prep',               img: '/icons/kitchen-prep.webp' },
      { name: 'Dusting & Wiping',           img: '/icons/dusting.webp' },
      { name: 'Sweeping & Mopping',         img: '/icons/sweeping-mopping.webp' },
      { name: 'Pre-Party Express Clean',    img: '/icons/pre-party-express-clean.webp' },
      { name: 'Complete Wardrobe Cleaning', img: '/icons/complete-wardrobe-cleaning.webp' },
      { name: 'After-Party Express Clean',  img: '/icons/after-party-express-clean.webp' },
      { name: 'Ironing & Folding',          img: '/icons/ironing-folding.webp' },
      { name: 'Window Cleaning',            img: '/icons/window.webp' },
      { name: 'Laundry',                    img: '/icons/laundry.webp' },
      { name: 'Kitchen Cleaning',           img: '/icons/kitchen-cleaning.webp' },
      { name: 'Balcony Cleaning',           img: '/icons/balcony.webp' },
      { name: 'Fan Cleaning',               img: '/icons/fan-cleaning.webp' },
      { name: 'Kitchen Cabinet Cleaning',   img: '/icons/kitchen-cabinet-cleaning.webp' },
      { name: 'Plant Care',                 img: '/icons/plant-care.webp' },
      { name: 'Car Surface Cleaning',       img: '/icons/car-surface-cleaning.webp' }
    ];

    function buildCardCreative(d) {
      return `
        <div class="hk-card-icon">
          <img alt="${d.name}" src="${d.img}">
        </div>
        <div class="hk-card-title">${d.name}</div>`;
    }

    const N = 37;
    const R = 891;
    const STEP = 360 / N;
    const CULL = 42;
    const SPEED = 1.9;
    const cards = [];

    for (let i = 0; i < N; i++) {
      const svc = SERVICES[i % SERVICES.length];
      const card = document.createElement('div');
      card.className = 'hk-card';
      card.setAttribute('title', svc.name);
      card.innerHTML = buildCardCreative(svc);

      const img = card.querySelector('img');
      if (img) {
        img.addEventListener('error', () => card.classList.add('broken'));
      }
      card.addEventListener('click', () => {
        if (typeof window.openBookingWithService === 'function') {
          window.openBookingWithService(svc.name);
        }
      });

      ringEl.appendChild(card);
      cards.push(card);
    }

    let phase = -2;

    function placeCards() {
      for (let i = 0; i < N; i++) {
        const a = ((i * STEP + phase) % 360 + 540) % 360 - 180;
        const card = cards[i];
        if (Math.abs(a) > CULL) {
          card.style.visibility = 'hidden';
          continue;
        }
        card.style.visibility = 'visible';
        const r = (a * Math.PI) / 180;
        const c = Math.cos(r);
        const x = R * Math.sin(r);
        const z = R * (1 - c);
        const b = Math.min(1.06, 0.88 + 0.35 * (1 / c - 1));
        card.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${(-a).toFixed(3)}deg)`;
        card.style.filter = `brightness(${b.toFixed(3)})`;
      }
    }

    function updateScale() {
      const vw = stage.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      const TAB_MAX = 1080;
      const TAB_MIN = 701;
      const DW_MIN = 920;
      const CW = 1172;
      const CH = 580;

      if (vw <= 700) {
        stage.style.removeProperty('--hk-k');
        stage.style.removeProperty('--hk-fill');
        stage.style.removeProperty('--hk-stshift');
        stage.style.removeProperty('--hk-sshift');
        stage.style.removeProperty('--hk-rs');
      } else if (vw <= TAB_MAX) {
        let W = DW_MIN + ((vw - TAB_MIN) * (CW - DW_MIN)) / (TAB_MAX - TAB_MIN);
        if (vh > vw * 1.15) W = Math.min(W, 900);
        const k = Math.min(vw / W, Math.max(vh, 620) / 560);
        const ramp = Math.min(1, (TAB_MAX - vw) / 120);
        let fill = Math.max(0, vh / k - CH);
        let ss = 0;
        let rs = 1;
        let st = 0;
        if (fill > 0) {
          ss = Math.min(fill * 0.35, 160) * ramp;
          rs = 1 + Math.min(fill / 1100, 0.45) * ramp;
          const slack = Math.max(0, 100 - 50 * rs + ss);
          st = Math.max(0, slack * 0.25) * ramp;
          fill -= ss;
        }
        stage.style.setProperty('--hk-k', k.toFixed(5));
        stage.style.setProperty('--hk-fill', `${fill.toFixed(1)}px`);
        stage.style.setProperty('--hk-stshift', `${st.toFixed(1)}px`);
        stage.style.setProperty('--hk-sshift', `${ss.toFixed(1)}px`);
        stage.style.setProperty('--hk-rs', rs.toFixed(4));
      } else {
        const k = Math.min(vw / CW, Math.max(vh, 640) / 560);
        stage.style.setProperty('--hk-k', k.toFixed(5));
        stage.style.setProperty('--hk-fill', '0px');
        stage.style.removeProperty('--hk-stshift');
        stage.style.removeProperty('--hk-sshift');
        stage.style.removeProperty('--hk-rs');
      }

      placeCards();
    }

    window.addEventListener('resize', updateScale);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateScale);
    }
    updateScale();

    let isRingPaused = false;
    let isRingVisible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isRingVisible = entry.isIntersecting;
          if (isRingVisible) lastT = performance.now();
        });
      }).observe(stage);
    }

    ringEl.addEventListener('mouseenter', () => { isRingPaused = true; });
    ringEl.addEventListener('mouseleave', () => { isRingPaused = false; lastT = performance.now(); });

    let lastT = performance.now();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function tick(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (isRingVisible && !isRingPaused && !reducedMotion.matches) {
        phase -= SPEED * dt;
        placeCards();
      }
      requestAnimationFrame(tick);
    }
    placeCards();
    requestAnimationFrame(tick);

    if (!reducedMotion.matches && typeof Element.prototype.animate === 'function') {
      stage.classList.add('hk-intro');
      let animIdx = 0;
      let played = false;

      const settle = () => {
        document.getAnimations().forEach((a) => {
          if (a.id && a.id.startsWith('hk-intro:')) a.cancel();
        });
        stage.classList.remove('hk-intro');
      };

      const runEntrance = () => {
        if (played) return;
        played = true;
        const failsafe = setTimeout(settle, 4000);
        const D = window.innerWidth <= 700 ? 0.66 : 1;
        const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
        const Y = (px) => `0 ${(px * D).toFixed(1)}px`;
        let lastAnim = null;

        const play = (el, from, duration, delay, easing) => {
          if (!el) return;
          const to = { opacity: 1 };
          if ('translate' in from) to.translate = '0 0';
          if ('scale' in from) to.scale = '1';
          if ('clipPath' in from) to.clipPath = 'inset(-30% 0 -30% 0)';
          const a = el.animate([from, to], { duration, delay, easing, fill: 'both' });
          a.id = 'hk-intro:' + animIdx++;
          lastAnim = a;
        };

        play(document.getElementById('hkH1a'), { opacity: 0, translate: Y(15), clipPath: 'inset(100% 0 -30% 0)' }, 900, 120, EXPO);
        play(document.getElementById('hkH1b'), { opacity: 0, translate: Y(15), clipPath: 'inset(100% 0 -30% 0)' }, 900, 210, EXPO);
        play(document.getElementById('hkSub1'), { opacity: 0, translate: Y(10) }, 620, 380, EXPO);
        play(document.getElementById('hkCta2'), { opacity: 0, translate: Y(13), scale: 0.985 }, 620, 480, EXPO);
        play(ringEl, { opacity: 0, translate: Y(18), scale: 0.99 }, 950, 420, EXPO);

        if (lastAnim && lastAnim.finished) {
          lastAnim.finished.then(() => { clearTimeout(failsafe); settle(); }).catch(() => { clearTimeout(failsafe); settle(); });
        } else {
          setTimeout(settle, 1800);
        }
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            runEntrance();
          }
        }, { threshold: 0.15 });
        io.observe(stage);
      } else {
        runEntrance();
      }
    }
  }

  // 5. Auth Hydration + Live Catalog + 3-Mode Booking Cart + Coverage & Pricing Hydration
  let currentUser = null;
  let catalogData = { services: [], durationPlans: [], societies: [], coupons: [] };
  let selectedDuration = '1h';
  let selectedMode = 'INSTANT';
  let appliedCoupon = null;
  let appliedDiscountPkr = 0;
  let dispatchPollTimer = null;

  const FALLBACK_PLANS = [
    { code: '30m',  label: '0.5 hr',  minutes: 30,  originalPricePkr: 650,  pricePkr: 450 },
    { code: '1h',   label: '1 hr',    minutes: 60,  originalPricePkr: 1100, pricePkr: 750 },
    { code: '1.5h', label: '1.5 hrs', minutes: 90,  originalPricePkr: 1500, pricePkr: 1050 },
    { code: '2h',   label: '2 hrs',   minutes: 120, originalPricePkr: 1950, pricePkr: 1350 },
    { code: '3h',   label: '3 hrs',   minutes: 180, originalPricePkr: 2800, pricePkr: 1950 }
  ];

  const bookingModal = document.getElementById('bookingModal');
  const openBookingBtns = document.querySelectorAll('.open-booking-modal');
  const closeBookingModal = document.getElementById('closeBookingModal');
  const bookingForm = document.getElementById('bookingForm');
  const dispatchView = document.getElementById('dispatchView');
  const localityModal = document.getElementById('localityModal');
  const closeLocalityModal = document.getElementById('closeLocalityModal');
  const localityForm = document.getElementById('localityForm');
  const closingLocalityForm = document.getElementById('closingLocalityForm');

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtRs(n) {
    return 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
  }

  function stopDispatchPolling() {
    if (dispatchPollTimer) {
      clearInterval(dispatchPollTimer);
      dispatchPollTimer = null;
    }
  }

  async function hydrateAuth() {
    try {
      const resp = await fetch('/api/auth/me', { credentials: 'include' });
      const data = await resp.json();
      if (data && data.authenticated && data.user) {
        currentUser = data.user;
        renderAuthUI(data.user, data.isAdmin);
        const nameEl = document.getElementById('customerNameInput');
        const phoneEl = document.getElementById('phoneInput');
        if (nameEl && !nameEl.value) nameEl.value = data.user.name || '';
        if (phoneEl && !phoneEl.value && data.user.phone) phoneEl.value = data.user.phone;
        hydrateDefaultAddress();
      }
    } catch (err) {
      console.warn('Auth check skipped:', err.message);
    }
  }

  async function hydrateDefaultAddress() {
    try {
      const r = await fetch('/api/account/addresses', { credentials: 'include' });
      if (!r.ok) return;
      const d = await r.json();
      const def = (d.addresses || []).find((a) => a.isDefault) || (d.addresses || [])[0];
      if (def) {
        const sel = document.getElementById('localitySelect');
        const addr = document.getElementById('addressInput');
        if (sel && def.societyId) sel.value = def.societyId;
        if (addr && !addr.value) addr.value = def.houseStreet;
      }
    } catch {}
  }

  function renderAuthUI(user, isAdmin) {
    const slot = document.getElementById('authHeaderSlot');
    const mobileSlot = document.getElementById('mobileAuthSlot');
    const modalBar = document.getElementById('modalAuthBar');
    const firstName = (user.name || 'Account').split(' ')[0];

    if (slot) {
      slot.innerHTML = `
        <a href="/account" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#e5e7eb] hover:border-[#D52A63] text-[13px] font-semibold text-[#111827] bg-white transition-colors">
          ${user.avatarUrl ? `<img src="${escHtml(user.avatarUrl)}" alt="${escHtml(firstName)}" class="w-5 h-5 rounded-full object-cover">` : ''}
          <span>${escHtml(firstName)}</span>
        </a>
        ${isAdmin ? `<a href="/admin" class="px-3 py-1.5 rounded-full bg-[#111827] text-white text-[12px] font-bold hover:bg-[#D52A63] transition-colors">Admin</a>` : ''}
      `;
    }

    if (mobileSlot) {
      mobileSlot.innerHTML = `
        <div class="flex flex-col gap-2">
          <a href="/account" class="w-full btn-outline py-2.5 text-sm font-semibold">My Bookings (${escHtml(firstName)})</a>
          ${isAdmin ? `<a href="/admin" class="w-full py-2.5 rounded-full bg-[#111827] text-white text-center text-sm font-bold">Open Admin Panel</a>` : ''}
        </div>
      `;
    }

    if (modalBar) {
      modalBar.innerHTML = `
        <div class="flex items-center gap-2">
          ${user.avatarUrl ? `<img src="${escHtml(user.avatarUrl)}" alt="" class="w-6 h-6 rounded-full">` : ''}
          <span class="text-[#111827] font-semibold">Signed in as ${escHtml(user.name)}</span>
        </div>
        <a href="/account" class="text-[#D52A63] font-semibold hover:underline">My Bookings →</a>
      `;
    }
  }

  async function hydrateCatalog() {
    try {
      const resp = await fetch('/api/catalog');
      if (!resp.ok) throw new Error('Catalog fetch failed');
      const data = await resp.json();
      catalogData = data;
      const plans = data.durationPlans?.length ? data.durationPlans : FALLBACK_PLANS;
      renderDurationPlans(plans);
      renderPricingTiers(plans);
      renderModalServices(data.services || []);
      renderSocietiesSelect(data.societies || []);
      renderCoverageTable(data.societies || []);
      renderCouponChips(data.coupons || []);
      updatePriceDisplay();
    } catch (err) {
      console.warn('Catalog fallback mode:', err.message);
      renderDurationPlans(FALLBACK_PLANS);
      renderPricingTiers(FALLBACK_PLANS);
    }
  }

  function renderPricingTiers(plans) {
    const stage = document.getElementById('pricingStage');
    if (!stage || !plans.length) return;
    plans.forEach((p) => {
      const col = stage.querySelector(`[data-tier-code="${CSS.escape(p.code)}"]`);
      if (!col) return;
      const priceEl = col.querySelector('[data-tier-price]');
      const origEl = col.querySelector('[data-tier-orig]');
      if (priceEl) priceEl.textContent = fmtRs(p.pricePkr);
      if (origEl) {
        if (p.originalPricePkr && p.originalPricePkr > p.pricePkr) {
          origEl.textContent = fmtRs(p.originalPricePkr);
          origEl.style.display = '';
        } else {
          origEl.style.display = 'none';
        }
      }
    });
  }

  function renderCoverageTable(societies) {
    const tbody = document.getElementById('coverageTableBody');
    if (!tbody || !societies.length) return;
    const displayList = societies.slice(0, 10);
    tbody.innerHTML = displayList.map((s) => `
      <tr>
        <th scope="row" class="m-text-3">${escHtml(s.name)}</th>
        <td>${escHtml(s.city || 'Lahore')}</td>
        <td>
          <span class="hk-eta-badge ${s.isLive ? 'hk-eta-badge--live' : 'hk-eta-badge--sched'}">
            ${s.isLive ? '15-Min Instant' : 'Scheduled'}
          </span>
        </td>
        <td>
          <button type="button" class="m-link text-sm text-[#111827]" onclick="window.openBookingWithSociety('${escHtml(s.id)}')">
            ${s.isLive ? 'Book →' : 'Schedule →'}
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderDurationPlans(plans) {
    const grid = document.getElementById('durationGrid');
    if (!grid || !plans.length) return;
    grid.innerHTML = plans.map((p) => {
      const active = p.code === selectedDuration;
      const save = Math.max(0, (p.originalPricePkr || 0) - p.pricePkr);
      return `
        <button type="button" class="duration-pill ${active ? 'active-pill' : ''}" data-duration="${p.code}" data-price="${p.pricePkr}" data-orig="${p.originalPricePkr || p.pricePkr}" data-label="${p.label}">
          <span class="text-xs font-bold ${active ? 'text-[#D52A63]' : 'text-[#111827]'}">${p.label}</span>
          <span class="pill-price text-[11px] font-bold ${active ? 'text-[#D52A63]' : 'text-[#111827]'}">${fmtRs(p.pricePkr)}</span>
          ${save > 0 ? `<span class="text-[9px] text-emerald-700 font-semibold">Save ${fmtRs(save)}</span>` : ''}
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.duration-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        selectedDuration = pill.getAttribute('data-duration') || '1h';
        appliedCoupon = null;
        appliedDiscountPkr = 0;
        const fb = document.getElementById('couponFeedback');
        if (fb) fb.classList.add('hidden');
        renderDurationPlans(plans);
        updatePriceDisplay();
        updateEstimatedTime(true);
      });
    });
  }

  function renderModalServices(services) {
    const wrap = document.getElementById('modalServicesGrid');
    if (!wrap || !services.length) return;
    wrap.innerHTML = services.map((s, idx) => `
      <label class="svc-budget-label flex items-center justify-between gap-2 p-2 rounded-xl border border-[#e5e7eb] hover:bg-[#f9fafb] cursor-pointer transition-opacity">
        <span class="flex items-center gap-2 min-w-0">
          <input type="checkbox" name="tasks" value="${escHtml(s.name)}" data-mins="${s.estimatedMinutes || 20}" class="rounded accent-[#D52A63] w-4 h-4 shrink-0" ${idx === 4 || idx === 6 ? 'checked' : ''}>
          <span class="font-medium text-[#111827] truncate">${escHtml(s.name)}</span>
        </span>
        <span class="svc-mins-pill text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">~${s.estimatedMinutes || 20}m</span>
      </label>
    `).join('');

    wrap.querySelectorAll('input[name="tasks"]').forEach((cb) => {
      cb.addEventListener('change', () => updateEstimatedTime(false));
    });
    updateEstimatedTime(true);
  }

  function renderSocietiesSelect(societies) {
    const sel = document.getElementById('localitySelect');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">Select Lahore Society...</option>' +
      societies.map((s) => `<option value="${s.id}">${escHtml(s.name)}${s.isLive ? ' (15m ETA)' : ' (Scheduled)'}</option>`).join('');
    if (current) sel.value = current;
  }

  function renderCouponChips(coupons) {
    const wrap = document.getElementById('couponQuickChips');
    if (!wrap) return;
    if (!coupons.length) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = '<span class="text-gray-500">Available:</span>' + coupons.map((c) => `
      <button type="button" data-code="${escHtml(c.code)}" class="coupon-chip px-2 py-0.5 rounded-full bg-[#D52A63]/10 text-[#D52A63] font-bold hover:bg-[#D52A63] hover:text-white transition-colors">${escHtml(c.code)}</button>
    `).join('');
    wrap.querySelectorAll('.coupon-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('couponCodeInput');
        if (inp) inp.value = btn.getAttribute('data-code') || '';
        validateCoupon();
      });
    });
  }

  function updateEstimatedTime(trimExcess) {
    const plan = getActivePlan();
    const budgetMins = Number(plan.minutes) || ({ '30m': 30, '1h': 60, '1.5h': 90, '2h': 120, '3h': 180 }[plan.code] || 60);
    const checkboxes = Array.from(document.querySelectorAll('#modalServicesGrid input[name="tasks"]'));

    if (trimExcess) {
      let running = 0;
      checkboxes.forEach((cb) => {
        if (!cb.checked) return;
        const m = Number(cb.getAttribute('data-mins') || 20);
        if (running + m <= budgetMins) {
          running += m;
        } else {
          cb.checked = false;
        }
      });
    }

    let usedMins = 0;
    checkboxes.forEach((cb) => {
      if (cb.checked) usedMins += Number(cb.getAttribute('data-mins') || 20);
    });
    const remainingMins = Math.max(0, budgetMins - usedMins);

    checkboxes.forEach((cb) => {
      const m = Number(cb.getAttribute('data-mins') || 20);
      const label = cb.closest('.svc-budget-label');
      const pill = label?.querySelector('.svc-mins-pill');
      const exceeds = !cb.checked && (usedMins + m > budgetMins);
      cb.disabled = exceeds;
      if (label) {
        label.classList.toggle('opacity-45', exceeds);
        label.classList.toggle('cursor-not-allowed', exceeds);
        label.classList.toggle('bg-gray-50', exceeds);
        label.classList.toggle('border-[#D52A63]', cb.checked);
        label.classList.toggle('bg-[#D52A63]/5', cb.checked);
      }
      if (pill) {
        pill.textContent = `~${m}m`;
        pill.className = cb.checked
          ? 'svc-mins-pill text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D52A63]/15 text-[#D52A63] shrink-0'
          : 'svc-mins-pill text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0';
      }
    });

    const el = document.getElementById('estTimeHint');
    if (el) el.textContent = `Used ${usedMins} / ${budgetMins} mins (${remainingMins}m left)`;

    const badgeEl = document.getElementById('modalBudgetBadge');
    if (badgeEl) {
      badgeEl.textContent = remainingMins === 0
        ? `${usedMins} / ${budgetMins}m · Slot full`
        : `Used ${usedMins} / ${budgetMins}m · ${remainingMins}m left`;
      badgeEl.className = remainingMins === 0
        ? 'text-[11px] font-bold text-[#D52A63] bg-[#D52A63]/10 px-2.5 py-0.5 rounded-full'
        : 'text-[11px] font-bold text-[#0f7488] bg-[#2AB9D5]/15 px-2.5 py-0.5 rounded-full';
    }

    const barEl = document.getElementById('modalBudgetBar');
    if (barEl) {
      const pct = Math.min(100, Math.round((usedMins / budgetMins) * 100));
      barEl.style.width = `${pct}%`;
    }
  }

  function getSelectedRecurringDays() {
    const days = [];
    document.querySelectorAll('.rec-day-btn[data-active="true"]').forEach((b) => {
      days.push(b.getAttribute('data-day'));
    });
    return days.length ? days : ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  }

  function countRecurringVisitsClient() {
    if (selectedMode !== 'RECURRING') return 1;
    const sVal = document.getElementById('recStartDate')?.value;
    const eVal = document.getElementById('recEndDate')?.value;
    if (!sVal || !eVal) return 30;
    const start = new Date(sVal);
    const end = new Date(eVal);
    if (end < start) return 1;
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const active = new Set(getSelectedRecurringDays());
    let visits = 0;
    const cur = new Date(start);
    let guard = 0;
    while (cur <= end && guard < 180) {
      if (active.has(dayNames[cur.getDay()])) visits++;
      cur.setDate(cur.getDate() + 1);
      guard++;
    }
    const visitsEl = document.getElementById('recVisitsCount');
    if (visitsEl) visitsEl.textContent = String(Math.max(1, visits));
    return Math.max(1, visits);
  }

  function getActivePlan() {
    const plans = catalogData.durationPlans?.length ? catalogData.durationPlans : FALLBACK_PLANS;
    return plans.find((p) => p.code === selectedDuration) || plans[1] || FALLBACK_PLANS[1];
  }

  function updatePriceDisplay() {
    const plan = getActivePlan();
    const visits = countRecurringVisitsClient();
    const subtotal = plan.pricePkr * visits;
    const discount = Math.min(appliedDiscountPkr || 0, subtotal);
    const total = Math.max(0, subtotal - discount);

    const durEl = document.getElementById('modalSelectedDuration');
    const subEl = document.getElementById('modalSubtotalPrice');
    const discRow = document.getElementById('modalDiscountRow');
    const discEl = document.getElementById('modalDiscountPrice');
    const totEl = document.getElementById('modalTotalPrice');
    const btnEl = document.getElementById('confirmBookingBtn');

    if (durEl) durEl.textContent = visits > 1 ? `${plan.label} × ${visits} visits` : plan.label;
    if (subEl) subEl.textContent = fmtRs(subtotal);
    if (discRow && discEl) {
      if (discount > 0) {
        discRow.classList.remove('hidden');
        discEl.textContent = `- ${fmtRs(discount)}`;
      } else {
        discRow.classList.add('hidden');
      }
    }
    if (totEl) totEl.textContent = fmtRs(total);
    if (btnEl) btnEl.textContent = `Confirm Booking · ${fmtRs(total)} (COD)`;
  }

  async function validateCoupon() {
    const code = document.getElementById('couponCodeInput')?.value.trim();
    const fb = document.getElementById('couponFeedback');
    if (!code) return;
    const plan = getActivePlan();
    const subtotalPkr = plan.pricePkr * countRecurringVisitsClient();
    try {
      const r = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotalPkr }),
      });
      const d = await r.json();
      if (r.ok && d.valid) {
        appliedCoupon = d.coupon.code;
        appliedDiscountPkr = d.discountPkr;
        if (fb) {
          fb.textContent = `${d.coupon.code} applied! Saving ${fmtRs(d.discountPkr)}.`;
          fb.className = 'text-[11px] font-semibold text-emerald-700';
        }
      } else {
        appliedCoupon = null;
        appliedDiscountPkr = 0;
        if (fb) {
          fb.textContent = d.error || 'Invalid coupon.';
          fb.className = 'text-[11px] font-semibold text-red-600';
        }
      }
      updatePriceDisplay();
    } catch {
      if (fb) {
        fb.textContent = 'Could not validate coupon right now.';
        fb.className = 'text-[11px] text-red-600';
      }
    }
  }

  const applyCouponBtn = document.getElementById('applyCouponBtn');
  if (applyCouponBtn) applyCouponBtn.addEventListener('click', validateCoupon);

  const modeInstant = document.getElementById('modeInstant');
  const modeSchedule = document.getElementById('modeSchedule');
  const modeRecurring = document.getElementById('modeRecurring');
  const scheduleTimeWrapper = document.getElementById('scheduleTimeWrapper');
  const recurringWrapper = document.getElementById('recurringWrapper');

  function setBookingMode(mode) {
    selectedMode = mode;
    [
      [modeInstant, mode === 'INSTANT'],
      [modeSchedule, mode === 'SCHEDULED'],
      [modeRecurring, mode === 'RECURRING'],
    ].forEach(([btn, active]) => {
      if (!btn) return;
      if (active) {
        btn.classList.add('bg-[#111827]', 'text-white', 'shadow-sm');
        btn.classList.remove('text-gray-600');
      } else {
        btn.classList.remove('bg-[#111827]', 'text-white', 'shadow-sm');
        btn.classList.add('text-gray-600');
      }
    });
    if (scheduleTimeWrapper) scheduleTimeWrapper.classList.toggle('hidden', mode !== 'SCHEDULED');
    if (recurringWrapper) recurringWrapper.classList.toggle('hidden', mode !== 'RECURRING');
    updatePriceDisplay();
  }

  if (modeInstant) modeInstant.addEventListener('click', () => setBookingMode('INSTANT'));
  if (modeSchedule) modeSchedule.addEventListener('click', () => setBookingMode('SCHEDULED'));
  if (modeRecurring) modeRecurring.addEventListener('click', () => setBookingMode('RECURRING'));

  const todayIso = new Date().toISOString().slice(0, 10);
  const plus30Iso = new Date(Date.now() + 29 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const schDateEl = document.getElementById('scheduledDateInput');
  const recStartEl = document.getElementById('recStartDate');
  const recEndEl = document.getElementById('recEndDate');
  if (schDateEl) schDateEl.value = todayIso;
  if (recStartEl) { recStartEl.value = todayIso; recStartEl.addEventListener('change', updatePriceDisplay); }
  if (recEndEl) { recEndEl.value = plus30Iso; recEndEl.addEventListener('change', updatePriceDisplay); }

  document.querySelectorAll('.rec-day-btn').forEach((btn) => {
    btn.setAttribute('data-active', 'true');
    btn.addEventListener('click', () => {
      const isOn = btn.getAttribute('data-active') === 'true';
      btn.setAttribute('data-active', isOn ? 'false' : 'true');
      btn.classList.toggle('bg-[#D52A63]', !isOn);
      btn.classList.toggle('text-white', !isOn);
      btn.classList.toggle('border-[#D52A63]', !isOn);
      btn.classList.toggle('bg-white', isOn);
      btn.classList.toggle('text-gray-600', isOn);
      btn.classList.toggle('border-[#e5e7eb]', isOn);
      updatePriceDisplay();
    });
  });

  window.openBookingWithService = function (serviceName) {
    if (!bookingModal) return;
    stopDispatchPolling();
    bookingModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (bookingForm) bookingForm.classList.remove('hidden');
    if (dispatchView) dispatchView.classList.add('hidden');
    if (serviceName) {
      document.querySelectorAll('#modalServicesGrid input[name="tasks"]').forEach((cb) => {
        cb.checked = cb.value.toLowerCase().includes(serviceName.toLowerCase());
      });
    }
    updateEstimatedTime(true);
    updatePriceDisplay();
  };

  window.openBookingWithDuration = function (durationCode) {
    selectedDuration = durationCode || '1h';
    appliedCoupon = null;
    appliedDiscountPkr = 0;
    const plans = catalogData.durationPlans?.length ? catalogData.durationPlans : FALLBACK_PLANS;
    renderDurationPlans(plans);
    window.openBookingWithService();
  };

  window.openBookingWithSociety = function (societyId) {
    window.openBookingWithService();
    const sel = document.getElementById('localitySelect');
    if (sel && societyId) sel.value = societyId;
  };

  window.openLocalityModal = function () {
    if (!localityModal) return;
    localityModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  openBookingBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.openBookingWithService();
    });
  });

  function closeAllModals() {
    stopDispatchPolling();
    if (bookingModal) bookingModal.classList.remove('active');
    if (localityModal) localityModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBookingModal) closeBookingModal.addEventListener('click', closeAllModals);
  if (closeLocalityModal) closeLocalityModal.addEventListener('click', closeAllModals);
  if (bookingModal) bookingModal.addEventListener('click', (e) => { if (e.target === bookingModal) closeAllModals(); });
  if (localityModal) localityModal.addEventListener('click', (e) => { if (e.target === localityModal) closeAllModals(); });

  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('bookingError');
      if (errEl) errEl.classList.add('hidden');

      const submitBtn = document.getElementById('confirmBookingBtn');
      const prevBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Confirming & Matching Nearest Pro...';
      }

      const checkedTasks = [];
      document.querySelectorAll('#modalServicesGrid input[name="tasks"]:checked').forEach((cb) => {
        checkedTasks.push(cb.value);
      });

      let scheduledFor = null;
      if (selectedMode === 'SCHEDULED') {
        const d = document.getElementById('scheduledDateInput')?.value || todayIso;
        const t = document.getElementById('scheduledTimeInput')?.value || '12:00';
        scheduledFor = `${d}T${t}:00`;
      }

      const payload = {
        durationCode: selectedDuration,
        tasks: checkedTasks.length ? checkedTasks : ['Hourly bookings'],
        mode: selectedMode,
        scheduledFor,
        societyId: document.getElementById('localitySelect')?.value || undefined,
        addressSnapshot: document.getElementById('addressInput')?.value || '',
        customerName: document.getElementById('customerNameInput')?.value || '',
        customerPhone: document.getElementById('phoneInput')?.value || '',
        couponCode: appliedCoupon,
        recurring: selectedMode === 'RECURRING'
          ? {
              daysOfWeek: getSelectedRecurringDays(),
              startDate: document.getElementById('recStartDate')?.value,
              endDate: document.getElementById('recEndDate')?.value,
              startTime: document.getElementById('recStartTime')?.value,
            }
          : undefined,
      };

      try {
        const resp = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (!resp.ok || !data.success) {
          throw new Error(data.error || 'Booking failed');
        }
        showDispatchScreen(data.booking);
      } catch (err) {
        if (errEl) {
          errEl.textContent = err.message;
          errEl.classList.remove('hidden');
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (prevBtnText) submitBtn.textContent = prevBtnText;
        }
      }
    });
  }

  function safeSetText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function renderDispatchData(b) {
    safeSetText('dispatchOrderId', b.orderCode || 'HK-000000');
    safeSetText('dispatchStatusBadge', b.status || 'ASSIGNED');
    safeSetText('dispatchSafetyPin', b.safetyPin || '0000');
    safeSetText('dispatchTotal', fmtRs(b.totalPkr));
    safeSetText('dispatchDuration', b.durationCode || '1h');

    if (b.pro) {
      safeSetText('dispatchProName', b.pro.fullName);
      safeSetText('dispatchProRating', `${Number(b.pro.ratingAvg || 4.9).toFixed(2)} ★ (${b.pro.jobsCompleted || 0}+ jobs completed)`);
      safeSetText('dispatchEtaBadge', b.mode === 'INSTANT' ? '~15 mins ETA' : b.mode);
      const photoEl = document.getElementById('dispatchProPhoto');
      if (photoEl && b.pro.photoUrl) photoEl.src = b.pro.photoUrl;
    } else {
      safeSetText('dispatchProName', 'Assigning Nearest Pro...');
      safeSetText('dispatchProRating', 'Matching verified partner in your society');
      safeSetText('dispatchEtaBadge', 'Pending');
    }
  }

  function showDispatchScreen(booking) {
    if (bookingForm && dispatchView) {
      bookingForm.classList.add('hidden');
      dispatchView.classList.remove('hidden');
      renderDispatchData(booking);

      stopDispatchPolling();
      if (booking.orderCode) {
        dispatchPollTimer = setInterval(async () => {
          try {
            const r = await fetch(`/api/bookings/${encodeURIComponent(booking.orderCode)}`);
            if (!r.ok) return;
            const d = await r.json();
            if (d.booking) renderDispatchData(d.booking);
          } catch {}
        }, 5000);
      }
    }
  }

  const closeDispatchBtn = document.getElementById('closeDispatchBtn');
  if (closeDispatchBtn) closeDispatchBtn.addEventListener('click', closeAllModals);

  async function submitLocalityRequest(formEl, ids, fbEl) {
    try {
      const resp = await fetch('/api/locality-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: 'Lahore',
          areaName: document.getElementById(ids.area)?.value,
          customerName: document.getElementById(ids.name)?.value,
          phone: document.getElementById(ids.phone)?.value,
          email: document.getElementById(ids.email)?.value,
        }),
      });
      const data = await resp.json();
      if (fbEl) {
        fbEl.textContent = resp.ok ? data.message : (data.error || 'Submission failed');
        fbEl.className = `m-text-6 font-semibold ${resp.ok ? 'text-[#2AB9D5]' : 'text-[#D52A63]'}`;
        fbEl.classList.remove('hidden');
      }
      if (resp.ok) formEl.reset();
    } catch {
      if (fbEl) {
        fbEl.textContent = 'Network error. Please try again.';
        fbEl.className = 'm-text-6 font-semibold text-[#D52A63]';
        fbEl.classList.remove('hidden');
      }
    }
  }

  if (localityForm) {
    localityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitLocalityRequest(
        localityForm,
        { area: 'locAreaInput', name: 'locNameInput', phone: 'locPhoneInput', email: 'locEmailInput' },
        document.getElementById('localityFeedback')
      );
    });
  }

  if (closingLocalityForm) {
    closingLocalityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitLocalityRequest(
        closingLocalityForm,
        { area: 'closingAreaInput', name: 'closingNameInput', phone: 'closingPhoneInput', email: 'closingEmailInput' },
        document.getElementById('closingLocalityFeedback')
      );
    });
  }

  hydrateAuth();
  hydrateCatalog();

  // 6. Client Reviews Continuous High-Contrast Marquee
  hydrateAndStartReviewsMarquee();

  async function hydrateAndStartReviewsMarquee() {
    const viewport = document.getElementById('reviewsViewport');
    const track = document.getElementById('reviewsTrack');
    if (!viewport || !track) return;

    try {
      const resp = await fetch('/api/reviews/featured');
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          track.innerHTML = data.reviews.map((r) => {
            const name = String(r.authorName || 'Customer').trim();
            return `
              <article class="voices__card">
                <blockquote class="m-text-7 voices__quote"><p>“${escHtml(r.comment)}”</p></blockquote>
                <p class="m-text-4 voices__who">${escHtml(name)}</p>
                <p class="m-text-6 voices__role">${escHtml(r.cityLabel || 'Lahore')}</p>
              </article>
            `;
          }).join('');
        }
      }
    } catch {}

    const originals = Array.from(track.children);
    const origCount = originals.length;
    if (!origCount) return;

    originals.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.setAttribute('inert', '');
      track.appendChild(clone);
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let loopWidth = 0;
    function measureLoopWidth() {
      const firstClone = track.children[origCount];
      if (firstClone && track.children[0]) {
        loopWidth = firstClone.offsetLeft - track.children[0].offsetLeft;
      }
    }
    measureLoopWidth();
    window.addEventListener('resize', measureLoopWidth);

    let offset = 0;
    let paused = false;
    let inView = true;
    const SPEED_PX_PER_SEC = 42;
    let lastT = performance.now();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView) lastT = performance.now();
        });
      });
      io.observe(viewport);
    }

    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; lastT = performance.now(); });
    viewport.addEventListener('focusin', () => { paused = true; });
    viewport.addEventListener('focusout', () => { paused = false; lastT = performance.now(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function step(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!loopWidth) measureLoopWidth();
      if (inView && !paused && loopWidth > 0) {
        offset = (offset + SPEED_PX_PER_SEC * dt) % loopWidth;
        track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 7. Smooth anchor scroll accounting for floating nav
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').substring(1);
      if (!targetId) return;
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
