// Home Keepr - Main Interactive Script (with 4-Step OnboardingStepper & Minimal Menu)
document.addEventListener('DOMContentLoaded', () => {
  // 1. Minimal "..." Menu Popover (Screenshot 4 & 5)
  const moreMenuBtn = document.getElementById('moreMenuBtn');
  const moreMenuPopover = document.getElementById('moreMenuPopover');

  window.closeMoreMenu = function () {
    if (!moreMenuPopover || !moreMenuBtn) return;
    moreMenuPopover.classList.add('hidden');
    moreMenuBtn.setAttribute('aria-expanded', 'false');
  };

  if (moreMenuBtn && moreMenuPopover) {
    moreMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = moreMenuPopover.classList.contains('hidden');
      moreMenuPopover.classList.toggle('hidden', !willOpen);
      moreMenuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    moreMenuPopover.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => window.closeMoreMenu());
    });

    document.addEventListener('click', (e) => {
      if (!moreMenuPopover.classList.contains('hidden') && !e.target.closest('#moreMenuWrap')) {
        window.closeMoreMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !moreMenuPopover.classList.contains('hidden')) {
        window.closeMoreMenu();
        moreMenuBtn.focus();
      }
    });
  }

  // 2. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-button');
    if (btn) {
      btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach((i) => i.classList.remove('active'));
        if (!isActive) item.classList.add('active');
      });
    }
  });
  if (faqItems.length > 0) faqItems[0].classList.add('active');

  // 2b. Featured In Continuous Sideways Logos Reveal Strip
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
      track.appendChild(clone);
    });

    if (typeof Element.prototype.animate === 'function' && 'IntersectionObserver' in window) {
      viewport.style.opacity = '0';
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          viewport.animate(
            [
              { opacity: 0, translate: '24px 0' },
              { opacity: 1, translate: '0 0' }
            ],
            { duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
          );
          viewport.style.opacity = '1';
        }
      }, { threshold: 0.1 });
      io.observe(viewport);
    }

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
    const SPEED_PX_PER_SEC = 55;
    let lastT = performance.now();

    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; lastT = performance.now(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function step(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!loopWidth) measureLoopWidth();
      if (!paused && loopWidth > 0) {
        offset = (offset + SPEED_PX_PER_SEC * dt) % loopWidth;
        track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 3. How It Works — 3D Perspective Service Ring Showcase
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
      if (img) img.addEventListener('error', () => card.classList.add('broken'));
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
    if (window.visualViewport) window.visualViewport.addEventListener('resize', updateScale);
    updateScale();

    let isRingPaused = false;
    ringEl.addEventListener('mouseenter', () => { isRingPaused = true; });
    ringEl.addEventListener('mouseleave', () => { isRingPaused = false; lastT = performance.now(); });

    let lastT = performance.now();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function tick(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!isRingPaused) {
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

  // 4. Auth Hydration + Live Catalog + 4-Step OnboardingStepper Booking Cart
  let currentUser = null;
  let currentUserIsAdmin = false;
  let catalogData = { services: [], durationPlans: [], societies: [], coupons: [] };
  let selectedDuration = '1h';
  let selectedMode = 'INSTANT';
  let appliedCoupon = null;
  let appliedDiscountPkr = 0;
  let dispatchPollTimer = null;
  let currentStep = 0;

  const CHECK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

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
  const stepBackBtn = document.getElementById('stepBackBtn');
  const stepNextBtn = document.getElementById('stepNextBtn');
  const confirmBookingBtn = document.getElementById('confirmBookingBtn');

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

  // Stepper UI Synchronization
  function setBookingStep(toStep, dir) {
    const prev = currentStep;
    currentStep = Math.max(0, Math.min(3, toStep));
    const direction = dir !== undefined ? dir : (currentStep >= prev ? 1 : -1);

    // Update 4-step header circles, labels, and progress connectors
    for (let i = 0; i < 4; i++) {
      const circle = document.querySelector(`[data-step-circle="${i}"]`);
      const label = document.querySelector(`[data-step-label="${i}"]`);
      const fill = document.querySelector(`[data-step-fill="${i}"]`);
      const isComplete = i < currentStep || currentStep === 3;
      const isCurrent = i === currentStep && currentStep !== 3;

      if (circle) {
        circle.classList.toggle('is-complete', isComplete);
        circle.classList.toggle('is-current', isCurrent);
        circle.innerHTML = isComplete ? CHECK_SVG : String(i + 1);
      }
      if (label) {
        label.classList.toggle('is-active', isCurrent || isComplete);
      }
      if (fill) {
        fill.style.width = i < currentStep ? '100%' : '0%';
      }
    }

    // Switch visible step pane or Done view
    const panes = document.querySelectorAll('[data-step-pane]');
    if (currentStep === 3) {
      if (bookingForm) bookingForm.classList.add('hidden');
      if (dispatchView) {
        dispatchView.classList.remove('hidden');
        dispatchView.classList.remove('slide-next', 'slide-prev');
        void dispatchView.offsetWidth;
        dispatchView.classList.add('slide-next');
      }
      return;
    }

    if (bookingForm) bookingForm.classList.remove('hidden');
    if (dispatchView) dispatchView.classList.add('hidden');

    panes.forEach((pane) => {
      const idx = Number(pane.getAttribute('data-step-pane'));
      pane.classList.remove('slide-next', 'slide-prev');
      if (idx === currentStep) {
        pane.classList.remove('hidden');
        void pane.offsetWidth;
        pane.classList.add(direction >= 0 ? 'slide-next' : 'slide-prev');
      } else {
        pane.classList.add('hidden');
      }
    });

    if (stepBackBtn) {
      const showBack = currentStep > 0;
      stepBackBtn.classList.toggle('opacity-0', !showBack);
      stepBackBtn.classList.toggle('pointer-events-none', !showBack);
    }
    if (stepNextBtn) stepNextBtn.classList.toggle('hidden', currentStep >= 2);
    if (confirmBookingBtn) confirmBookingBtn.classList.toggle('hidden', currentStep !== 2);
  }

  function setFieldError(boxId, errId, show) {
    const box = document.getElementById(boxId);
    const err = document.getElementById(errId);
    if (box) {
      box.classList.remove('is-error');
      if (show) {
        void box.offsetWidth;
        box.classList.add('is-error');
      }
    }
    if (err) err.classList.toggle('hidden', !show);
  }

  function validateStep(stepIdx) {
    if (stepIdx === 0) return true;
    if (stepIdx === 1) {
      const checked = document.querySelectorAll('#modalServicesGrid input[name="tasks"]:checked').length;
      const errEl = document.getElementById('stepChoresError');
      if (errEl) errEl.classList.toggle('hidden', checked > 0);
      return checked > 0;
    }
    if (stepIdx === 2) {
      const soc = document.getElementById('localitySelect')?.value.trim();
      const addr = document.getElementById('addressInput')?.value.trim();
      const name = document.getElementById('customerNameInput')?.value.trim();
      const phone = document.getElementById('phoneInput')?.value.trim();

      const badSoc = !soc;
      const badAddr = !addr || addr.length < 3;
      const badName = !name || name.length < 2;
      const badPhone = !phone || phone.replace(/\D/g, '').length < 7;

      setFieldError('fieldBoxSociety', 'errSociety', badSoc);
      setFieldError('fieldBoxAddress', 'errAddress', badAddr);
      setFieldError('fieldBoxName', 'errName', badName);
      setFieldError('fieldBoxPhone', 'errPhone', badPhone);

      return !(badSoc || badAddr || badName || badPhone);
    }
    return true;
  }

  // Clear inline errors on input
  [
    ['localitySelect', 'fieldBoxSociety', 'errSociety', 'change'],
    ['addressInput', 'fieldBoxAddress', 'errAddress', 'input'],
    ['customerNameInput', 'fieldBoxName', 'errName', 'input'],
    ['phoneInput', 'fieldBoxPhone', 'errPhone', 'input'],
  ].forEach(([inpId, boxId, errId, evt]) => {
    document.getElementById(inpId)?.addEventListener(evt, () => setFieldError(boxId, errId, false));
  });

  if (stepBackBtn) {
    stepBackBtn.addEventListener('click', () => {
      if (currentStep > 0) setBookingStep(currentStep - 1, -1);
    });
  }

  if (stepNextBtn) {
    stepNextBtn.addEventListener('click', () => {
      if (validateStep(currentStep) && currentStep < 2) {
        setBookingStep(currentStep + 1, 1);
      }
    });
  }

  async function hydrateAuth() {
    try {
      const resp = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' });
      const data = await resp.json();
      if (data && data.authenticated && data.user) {
        currentUser = data.user;
        currentUserIsAdmin = Boolean(data.isAdmin);
        renderAuthUI(data.user, data.isAdmin);
        const nameEl = document.getElementById('customerNameInput');
        const phoneEl = document.getElementById('phoneInput');
        if (!data.isAdmin) {
          if (nameEl && !nameEl.value) nameEl.value = data.user.name || '';
          if (phoneEl && !phoneEl.value && data.user.phone) phoneEl.value = data.user.phone;
          hydrateDefaultAddress();
          if (!data.user.gender && typeof window.openGenderGate === 'function') {
            window.openGenderGate();
          }
        }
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
    const menuProfileLink = document.getElementById('menuProfileBookingsLink');
    const firstName = (user.name || 'Account').split(' ')[0];
    const stickerUrl = user.avatarUrl || (user.gender === 'FEMALE' ? '/brand/stickers/female.svg' : user.gender === 'MALE' ? '/brand/stickers/male.svg' : '');

    if (menuProfileLink) {
      if (isAdmin) {
        menuProfileLink.setAttribute('href', '/admin');
        const span = menuProfileLink.querySelector('span');
        if (span) span.textContent = 'Admin Portal';
      } else {
        menuProfileLink.setAttribute('href', '/account');
        const span = menuProfileLink.querySelector('span');
        if (span) span.textContent = 'Profile & Bookings';
      }
    }

    if (slot) {
      if (isAdmin) {
        slot.innerHTML = `
          <a href="/admin" class="hk-pill hk-pill-sm">
            ${stickerUrl ? `<img src="${escHtml(stickerUrl)}" alt="${escHtml(firstName)}" class="w-4 h-4 rounded-full object-cover">` : ''}
            <span>Admin Portal (${escHtml(firstName)})</span>
          </a>
        `;
      } else {
        slot.innerHTML = `
          <a href="/account" class="hk-pill hk-pill-sm">
            ${stickerUrl ? `<img src="${escHtml(stickerUrl)}" alt="${escHtml(firstName)}" class="w-4 h-4 rounded-full object-cover">` : ''}
            <span>${escHtml(firstName)}</span>
          </a>
        `;
      }
    }

    if (mobileSlot) {
      mobileSlot.innerHTML = isAdmin
        ? `
          <a href="/admin" class="hk-menu-item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
            <span>Admin Portal (${escHtml(firstName)})</span>
          </a>
        `
        : `
          <a href="/account" class="hk-menu-item" role="menuitem">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span>My Bookings (${escHtml(firstName)})</span>
          </a>
        `;
    }

    if (modalBar) {
      modalBar.innerHTML = isAdmin
        ? `
          <a href="/admin" class="hk-pill hk-pill-xs">
            <span>Admin (${escHtml(firstName)})</span>
          </a>
        `
        : `
          <a href="/account" class="hk-pill hk-pill-xs">
            ${stickerUrl ? `<img src="${escHtml(stickerUrl)}" alt="" class="w-4 h-4 rounded-full object-cover">` : ''}
            <span>${escHtml(firstName)}</span>
          </a>
        `;
    }
  }

  async function hydrateCatalog() {
    try {
      const resp = await fetch('/api/catalog');
      if (!resp.ok) throw new Error('Catalog fetch failed');
      const data = await resp.json();
      catalogData = data;
      renderDurationPlans(data.durationPlans?.length ? data.durationPlans : FALLBACK_PLANS);
      renderModalServices(data.services || []);
      renderSocietiesSelect(data.societies || []);
      renderCouponChips(data.coupons || []);
      updatePriceDisplay();
    } catch (err) {
      console.warn('Catalog fallback mode:', err.message);
      renderDurationPlans(FALLBACK_PLANS);
    }
  }

  function renderDurationPlans(plans) {
    const grid = document.getElementById('durationGrid');
    if (!grid || !plans.length) return;
    grid.innerHTML = plans.map((p) => {
      const active = p.code === selectedDuration;
      return `
        <button type="button" class="duration-pill ${active ? 'active-pill' : ''}" data-duration="${p.code}" data-price="${p.pricePkr}" data-orig="${p.originalPricePkr || p.pricePkr}" data-label="${p.label}">
          <span class="text-xs font-semibold text-zinc-900">${p.label}</span>
          <span class="pill-price text-[11px] font-semibold text-zinc-900">${fmtRs(p.pricePkr)}</span>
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
      <label class="svc-budget-label flex items-center justify-between gap-2 p-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 cursor-pointer transition-opacity">
        <span class="flex items-center gap-2 min-w-0">
          <input type="checkbox" name="tasks" value="${escHtml(s.name)}" data-mins="${s.estimatedMinutes || 20}" class="rounded accent-zinc-900 w-4 h-4 shrink-0" ${idx === 4 || idx === 6 ? 'checked' : ''}>
          <span class="font-medium text-zinc-900 truncate">${escHtml(s.name)}</span>
        </span>
        <span class="svc-mins-pill text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 shrink-0">~${s.estimatedMinutes || 20}m</span>
      </label>
    `).join('');

    wrap.querySelectorAll('input[name="tasks"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const errEl = document.getElementById('stepChoresError');
        if (errEl) errEl.classList.add('hidden');
        updateEstimatedTime(false);
      });
    });
    updateEstimatedTime(true);
  }

  function renderSocietiesSelect(societies) {
    const sel = document.getElementById('localitySelect');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">Select Society...</option>' +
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
    wrap.innerHTML = '<span class="text-zinc-500">Available:</span>' + coupons.map((c) => `
      <button type="button" data-code="${escHtml(c.code)}" class="coupon-chip hk-pill hk-pill-xs">${escHtml(c.code)}</button>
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
        if (running + m <= budgetMins) running += m;
        else cb.checked = false;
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
        label.classList.toggle('bg-zinc-50', exceeds);
        label.classList.toggle('border-zinc-900', cb.checked);
        label.classList.toggle('bg-zinc-100/60', cb.checked);
      }
      if (pill) {
        pill.textContent = `~${m}m`;
        pill.className = cb.checked
          ? 'svc-mins-pill text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-900 text-white shrink-0'
          : 'svc-mins-pill text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 shrink-0';
      }
    });

    const el = document.getElementById('estTimeHint');
    if (el) el.textContent = `Used ${usedMins} / ${budgetMins} mins (${remainingMins}m left)`;

    const badgeEl = document.getElementById('modalBudgetBadge');
    if (badgeEl) {
      badgeEl.textContent = remainingMins === 0
        ? `${usedMins} / ${budgetMins}m · Full`
        : `Used ${usedMins} / ${budgetMins}m · ${remainingMins}m left`;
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
    const btnLbl = document.getElementById('confirmBookingLabel');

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
    if (btnLbl) btnLbl.textContent = `Confirm · ${fmtRs(total)} (COD)`;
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
      if (fb) fb.classList.remove('hidden');
      if (r.ok && d.valid) {
        appliedCoupon = d.coupon.code;
        appliedDiscountPkr = d.discountPkr;
        if (fb) {
          fb.textContent = `${d.coupon.code} applied! Saving ${fmtRs(d.discountPkr)}.`;
          fb.className = 'text-[11px] font-medium text-emerald-700';
        }
      } else {
        appliedCoupon = null;
        appliedDiscountPkr = 0;
        if (fb) {
          fb.textContent = d.error || 'Invalid coupon.';
          fb.className = 'text-[11px] font-medium text-rose-500';
        }
      }
      updatePriceDisplay();
    } catch {
      if (fb) {
        fb.textContent = 'Could not validate coupon right now.';
        fb.className = 'text-[11px] text-rose-500';
        fb.classList.remove('hidden');
      }
    }
  }

  document.getElementById('applyCouponBtn')?.addEventListener('click', validateCoupon);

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
      btn.classList.toggle('is-active', active);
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
      btn.classList.toggle('bg-zinc-900', !isOn);
      btn.classList.toggle('text-white', !isOn);
      btn.classList.toggle('border-zinc-900', !isOn);
      updatePriceDisplay();
    });
  });

  window.openBookingWithService = function (serviceName) {
    if (!bookingModal) return;
    stopDispatchPolling();
    bookingModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    setBookingStep(0, 1);

    if (serviceName) {
      document.querySelectorAll('#modalServicesGrid input[name="tasks"]').forEach((cb) => {
        cb.checked = cb.value.toLowerCase().includes(serviceName.toLowerCase());
      });
    }
    updateEstimatedTime(true);
    updatePriceDisplay();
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

  // Handle Booking Form Submit (Step 3 -> Step 4 Done)
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (currentStep < 2) {
        if (validateStep(currentStep)) setBookingStep(currentStep + 1, 1);
        return;
      }
      if (!validateStep(2)) return;

      const errEl = document.getElementById('bookingError');
      if (errEl) errEl.classList.add('hidden');
      if (currentUserIsAdmin) {
        if (errEl) {
          errEl.textContent = 'Admin accounts cannot place customer bookings. Sign out first to book as a customer.';
          errEl.classList.remove('hidden');
        }
        return;
      }

      const btnLbl = document.getElementById('confirmBookingLabel');
      const prevBtnText = btnLbl ? btnLbl.textContent : '';
      if (confirmBookingBtn) confirmBookingBtn.disabled = true;
      if (btnLbl) btnLbl.textContent = 'Matching Nearest Pro…';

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
        if (confirmBookingBtn) confirmBookingBtn.disabled = false;
        if (btnLbl && prevBtnText) btnLbl.textContent = prevBtnText;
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
      safeSetText('dispatchProRating', `${Number(b.pro.ratingAvg || 4.9).toFixed(2)} ★ (${b.pro.jobsCompleted || 0}+ jobs)`);
      safeSetText('dispatchEtaBadge', b.mode === 'INSTANT' ? '~15 mins ETA' : b.mode);
      const photoEl = document.getElementById('dispatchProPhoto');
      if (photoEl && b.pro.photoUrl) photoEl.src = b.pro.photoUrl;
    } else {
      safeSetText('dispatchProName', 'Assigning Nearest Pro…');
      safeSetText('dispatchProRating', 'Matching verified partner in your society');
      safeSetText('dispatchEtaBadge', 'Pending');
    }
  }

  function showDispatchScreen(booking) {
    setBookingStep(3, 1);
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

  const closeDispatchBtn = document.getElementById('closeDispatchBtn');
  if (closeDispatchBtn) closeDispatchBtn.addEventListener('click', closeAllModals);

  if (localityForm) {
    localityForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fb = document.getElementById('localityFeedback');
      try {
        const resp = await fetch('/api/locality-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            city: 'Lahore',
            areaName: document.getElementById('locAreaInput')?.value,
            customerName: document.getElementById('locNameInput')?.value,
            phone: document.getElementById('locPhoneInput')?.value,
            email: document.getElementById('locEmailInput')?.value,
          }),
        });
        const data = await resp.json();
        if (fb) {
          fb.textContent = resp.ok ? data.message : (data.error || 'Submission failed');
          fb.className = `text-xs font-medium ${resp.ok ? 'text-emerald-700' : 'text-rose-500'}`;
        }
        if (resp.ok) localityForm.reset();
      } catch {
        if (fb) {
          fb.textContent = 'Network error. Please try again.';
          fb.className = 'text-xs font-medium text-rose-500';
        }
      }
    });
  }

  hydrateAuth();
  hydrateCatalog();

  // 5. Client Reviews Continuous Reveal Marquee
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
            const initial = name.charAt(0).toUpperCase() || 'H';
            return `
              <article class="ref-review-card">
                <div class="ref-review-avatar bg-[#f4f4f5] text-[#18181b]">${escHtml(initial)}</div>
                <p class="text-sm font-semibold text-[#18181b]">${escHtml(name)}</p>
                <p class="text-[11px] font-medium text-[#71717a]">${escHtml(r.cityLabel || 'Lahore')}</p>
                <div class="ref-quote-box">
                  <span class="ref-quote-mark-open" aria-hidden="true">“</span>
                  <p class="text-xs sm:text-[13px] text-[#52525b] leading-relaxed relative z-10">${escHtml(r.comment)}</p>
                  <span class="ref-quote-mark-close" aria-hidden="true">”</span>
                </div>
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
      track.appendChild(clone);
    });

    if (typeof Element.prototype.animate === 'function' && 'IntersectionObserver' in window) {
      viewport.style.opacity = '0';
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          viewport.animate(
            [
              { opacity: 0, translate: '28px 0' },
              { opacity: 1, translate: '0 0' }
            ],
            { duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }
          );
          viewport.style.opacity = '1';
        }
      }, { threshold: 0.1 });
      io.observe(viewport);
    }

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
    const SPEED_PX_PER_SEC = 42;
    let lastT = performance.now();

    viewport.addEventListener('mouseenter', () => { paused = true; });
    viewport.addEventListener('mouseleave', () => { paused = false; lastT = performance.now(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) lastT = performance.now();
    });

    function step(now) {
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!loopWidth) measureLoopWidth();
      if (!paused && loopWidth > 0) {
        offset = (offset + SPEED_PX_PER_SEC * dt) % loopWidth;
        track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 6. Smooth scroll for anchor tags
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

  // 7. Storefront Auth Modal (Email + Password + Code Verification + Google) & Mandatory Gender Sticker Gate
  (function initAuthAndGenderModals() {
    const authModal = document.getElementById('authModal');
    const closeAuthModalBtn = document.getElementById('closeAuthModal');
    const tabLogin = document.getElementById('authTabLogin');
    const tabSignup = document.getElementById('authTabSignup');
    const modeTabs = document.getElementById('authModeTabs');
    const loginForm = document.getElementById('authLoginForm');
    const signupWrap = document.getElementById('authSignupWrap');
    const signupForm = document.getElementById('authSignupForm');
    const verifyForm = document.getElementById('authVerifyForm');
    const forgotWrap = document.getElementById('authForgotWrap');
    const forgotStartForm = document.getElementById('authForgotStartForm');
    const forgotVerifyForm = document.getElementById('authForgotVerifyForm');

    let signupGender = 'FEMALE';
    let pendingVerifyEmail = '';
    let pendingResetEmail = '';
    let gateGender = '';

    function showEl(el, on) {
      if (el) el.classList.toggle('hidden', !on);
    }

    function setErr(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg || '';
      el.classList.toggle('hidden', !msg);
    }

    function switchAuthPanel(mode) {
      setErr('authLoginError', '');
      setErr('authSignupError', '');
      setErr('authVerifyError', '');
      setErr('authForgotError', '');
      setErr('authForgotVerifyError', '');

      if (mode === 'signup') {
        tabLogin?.classList.remove('is-active');
        tabSignup?.classList.add('is-active');
        showEl(modeTabs, true);
        showEl(loginForm, false);
        showEl(signupWrap, true);
        showEl(signupForm, true);
        showEl(verifyForm, false);
        showEl(forgotWrap, false);
      } else if (mode === 'forgot') {
        showEl(modeTabs, false);
        showEl(loginForm, false);
        showEl(signupWrap, false);
        showEl(forgotWrap, true);
        showEl(forgotStartForm, true);
        showEl(forgotVerifyForm, false);
      } else {
        tabLogin?.classList.add('is-active');
        tabSignup?.classList.remove('is-active');
        showEl(modeTabs, true);
        showEl(loginForm, true);
        showEl(signupWrap, false);
        showEl(forgotWrap, false);
      }
    }

    window.openAuthModal = (mode = 'login') => {
      if (!authModal) return;
      switchAuthPanel(mode);
      authModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    function closeAuth() {
      if (!authModal) return;
      authModal.classList.remove('open');
      document.body.style.overflow = '';
    }

    closeAuthModalBtn?.addEventListener('click', closeAuth);
    authModal?.addEventListener('click', (e) => {
      if (e.target === authModal) closeAuth();
    });

    tabLogin?.addEventListener('click', () => switchAuthPanel('login'));
    tabSignup?.addEventListener('click', () => switchAuthPanel('signup'));
    document.getElementById('showForgotBtn')?.addEventListener('click', () => switchAuthPanel('forgot'));
    document.getElementById('forgotBackLoginBtn')?.addEventListener('click', () => switchAuthPanel('login'));
    document.getElementById('verifyBackBtn')?.addEventListener('click', () => {
      showEl(signupForm, true);
      showEl(verifyForm, false);
      setErr('authVerifyError', '');
    });

    // Signup gender sticker selection
    const signupGenderBtns = document.querySelectorAll('.signup-gender-btn');
    function syncSignupGender() {
      signupGenderBtns.forEach((btn) => {
        btn.classList.toggle('is-selected', btn.dataset.gender === signupGender);
      });
    }
    syncSignupGender();
    signupGenderBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        signupGender = btn.dataset.gender || 'FEMALE';
        syncSignupGender();
      });
    });

    // Login Submit
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('authLoginError', '');
      const btn = document.getElementById('authLoginSubmit');
      const email = document.getElementById('loginEmailInput')?.value.trim();
      const password = document.getElementById('loginPasswordInput')?.value || '';
      if (!email || !password) {
        return setErr('authLoginError', 'Please enter your email and password.');
      }
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Signing in...';
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password, portal: 'customer' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Sign in failed.');
        closeAuth();
        await hydrateAuth();
      } catch (err) {
        setErr('authLoginError', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    // Signup Step 1: Send Verification Code
    signupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('authSignupError', '');
      const btn = document.getElementById('authSignupSubmit');
      const name = document.getElementById('signupNameInput')?.value.trim();
      const email = document.getElementById('signupEmailInput')?.value.trim();
      const phone = document.getElementById('signupPhoneInput')?.value.trim();
      const password = document.getElementById('signupPasswordInput')?.value || '';
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending code...';
      try {
        const res = await fetch('/api/auth/register/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ name, email, phone, password, gender: signupGender, portal: 'customer' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not send verification code.');
        pendingVerifyEmail = data.email || email;
        const disp = document.getElementById('verifyEmailDisplay');
        if (disp) disp.textContent = pendingVerifyEmail;
        showEl(signupForm, false);
        showEl(verifyForm, true);
        document.getElementById('verifyCodeInput')?.focus();
      } catch (err) {
        setErr('authSignupError', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    // Signup Step 2: Verify 6-digit code
    verifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('authVerifyError', '');
      const btn = document.getElementById('authVerifySubmit');
      const code = document.getElementById('verifyCodeInput')?.value.trim();
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Verifying...';
      try {
        const res = await fetch('/api/auth/register/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: pendingVerifyEmail, code }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Verification failed.');
        closeAuth();
        await hydrateAuth();
      } catch (err) {
        setErr('authVerifyError', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    // Forgot Password Step 1
    forgotStartForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('authForgotError', '');
      const btn = document.getElementById('forgotStartBtn');
      const email = document.getElementById('forgotEmailInput')?.value.trim();
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending...';
      try {
        const res = await fetch('/api/auth/forgot/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, portal: 'customer' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not send reset code.');
        pendingResetEmail = data.email || email;
        const disp = document.getElementById('forgotEmailDisplay');
        if (disp) disp.textContent = pendingResetEmail;
        showEl(forgotStartForm, false);
        showEl(forgotVerifyForm, true);
      } catch (err) {
        setErr('authForgotError', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    // Forgot Password Step 2
    forgotVerifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('authForgotVerifyError', '');
      const btn = document.getElementById('forgotVerifyBtn');
      const code = document.getElementById('forgotCodeInput')?.value.trim();
      const password = document.getElementById('forgotPasswordInput')?.value || '';
      const orig = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Updating...';
      try {
        const res = await fetch('/api/auth/forgot/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email: pendingResetEmail, code, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Reset failed.');
        closeAuth();
        await hydrateAuth();
      } catch (err) {
        setErr('authForgotVerifyError', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }
    });

    // Mandatory Gender Sticker Gate Modal (cannot dismiss until Male/Female is selected)
    const genderModal = document.getElementById('genderModal');
    const gateBtns = document.querySelectorAll('.gate-gender-btn');
    const saveGenderBtn = document.getElementById('saveGenderGateBtn');

    function syncGateSelection() {
      gateBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.gender === gateGender));
    }

    gateBtns.forEach((b) => {
      b.addEventListener('click', () => {
        gateGender = b.dataset.gender || '';
        syncGateSelection();
        setErr('genderGateError', '');
      });
    });

    window.openGenderGate = () => {
      if (!genderModal) return;
      genderModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    saveGenderBtn?.addEventListener('click', async () => {
      if (!gateGender) {
        return setErr('genderGateError', 'Please select Male or Female to continue.');
      }
      const orig = saveGenderBtn.textContent;
      saveGenderBtn.disabled = true;
      saveGenderBtn.textContent = 'Saving...';
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ gender: gateGender }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not save sticker.');
        genderModal?.classList.remove('open');
        document.body.style.overflow = '';
        await hydrateAuth();
      } catch (err) {
        setErr('genderGateError', err.message);
      } finally {
        saveGenderBtn.disabled = false;
        saveGenderBtn.textContent = orig;
      }
    });
  })();
});
