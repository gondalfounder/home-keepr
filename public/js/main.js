// Home Keepr - Main Interactive Script
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const closeMobileNav = document.getElementById('closeMobileNav');

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.preventDefault();
      mobileNav.classList.remove('hidden');
    });
  }
  if (closeMobileNav && mobileNav) {
    closeMobileNav.addEventListener('click', (e) => {
      e.preventDefault();
      mobileNav.classList.add('hidden');
    });
  }

  // Close mobile nav on link click
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (mobileNav) mobileNav.classList.add('hidden');
    });
  });

  // 2. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-button');
    if (btn) {
      btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  // Open first FAQ by default
  if (faqItems.length > 0) {
    faqItems[0].classList.add('active');
  }

  // 2b. Featured In Continuous Sideways Logos Reveal Strip (4 visible at once on PC)
  initFeaturedLogosMarquee();

  function initFeaturedLogosMarquee() {
    const viewport = document.getElementById('featuredViewport');
    const track = document.getElementById('featuredTrack');
    if (!viewport || !track) return;

    const originals = Array.from(track.children);
    const origCount = originals.length;
    if (!origCount) return;

    // Clone items once for seamless continuous sideways looping
    originals.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });

    // Subtle reveal-in entrance when scrolled into view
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

    // 3a. All 20 Home Keepr Services (screenshot 2 icons & names only) cycling across 37 3D ring cards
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

    // Build 37 cards on the 3D cylinder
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

    // 3b. Responsive design-canvas scaling (continuous across desktop & tablet, flow column on phone)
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

    // 3c. Continuous cylinder rotation with visibilitychange guard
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

    // 3d. Scroll-triggered entrance timeline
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

  // 4. Booking Modal & Interactive Flow
  const bookingModal = document.getElementById('bookingModal');
  const openBookingBtns = document.querySelectorAll('.open-booking-modal');
  const closeBookingModal = document.getElementById('closeBookingModal');
  const bookingForm = document.getElementById('bookingForm');
  const dispatchView = document.getElementById('dispatchView');

  // Duration prices
  const pricingMatrix = {
    '30m': { duration: '30 Minutes', price: '₹249', eta: '12 mins' },
    '1h': { duration: '1 Hour', price: '₹399', eta: '15 mins' },
    '1.5h': { duration: '1.5 Hours', price: '₹549', eta: '15 mins' },
    '2h': { duration: '2 Hours', price: '₹699', eta: '15 mins' },
    '3h': { duration: '3 Hours', price: '₹999', eta: '20 mins' }
  };

  let selectedDuration = '1h';
  let selectedMode = 'instant';

  window.openBookingWithService = function(serviceName) {
    if (bookingModal) {
      bookingModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      // Reset view to form
      if (bookingForm) bookingForm.classList.remove('hidden');
      if (dispatchView) dispatchView.classList.add('hidden');
      
      // Auto-check task if matched
      if (serviceName) {
        document.querySelectorAll('input[name="tasks"]').forEach(cb => {
          if (cb.value.toLowerCase().includes(serviceName.toLowerCase())) {
            cb.checked = true;
          }
        });
      }
      updatePriceDisplay();
    }
  };

  openBookingBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.openBookingWithService();
    });
  });

  if (closeBookingModal && bookingModal) {
    closeBookingModal.addEventListener('click', () => {
      bookingModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Click outside modal card to close
  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) {
        bookingModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // Duration selection pills
  const durationPills = document.querySelectorAll('.duration-pill');
  durationPills.forEach(pill => {
    pill.addEventListener('click', () => {
      durationPills.forEach(p => {
        p.classList.remove('active-pill');
        const s1 = p.querySelector('span:first-child');
        const s2 = p.querySelector('.pill-price');
        if (s1) {
          s1.classList.remove('text-[#D52A63]');
          s1.classList.add('text-[#111827]');
        }
        if (s2) {
          s2.classList.remove('text-[#D52A63]', 'font-semibold');
          s2.classList.add('text-gray-500');
        }
      });

      pill.classList.add('active-pill');
      const activeS1 = pill.querySelector('span:first-child');
      const activeS2 = pill.querySelector('.pill-price');
      if (activeS1) {
        activeS1.classList.remove('text-[#111827]');
        activeS1.classList.add('text-[#D52A63]');
      }
      if (activeS2) {
        activeS2.classList.remove('text-gray-500');
        activeS2.classList.add('text-[#D52A63]', 'font-semibold');
      }

      selectedDuration = pill.getAttribute('data-duration') || '1h';
      updatePriceDisplay();
    });
  });

  // Arrival mode selection
  const modeInstant = document.getElementById('modeInstant');
  const modeSchedule = document.getElementById('modeSchedule');
  const scheduleTimeWrapper = document.getElementById('scheduleTimeWrapper');

  if (modeInstant && modeSchedule) {
    modeInstant.addEventListener('click', () => {
      selectedMode = 'instant';
      modeInstant.classList.add('border-[#D52A63]', 'bg-[#D52A63]/5');
      modeSchedule.classList.remove('border-[#D52A63]', 'bg-[#D52A63]/5');
      if (scheduleTimeWrapper) scheduleTimeWrapper.classList.add('hidden');
    });

    modeSchedule.addEventListener('click', () => {
      selectedMode = 'scheduled';
      modeSchedule.classList.add('border-[#D52A63]', 'bg-[#D52A63]/5');
      modeInstant.classList.remove('border-[#D52A63]', 'bg-[#D52A63]/5');
      if (scheduleTimeWrapper) scheduleTimeWrapper.classList.remove('hidden');
    });
  }

  function updatePriceDisplay() {
    const slot = pricingMatrix[selectedDuration] || pricingMatrix['1h'];
    const priceDisplay = document.getElementById('modalTotalPrice');
    const durationDisplay = document.getElementById('modalSelectedDuration');
    if (priceDisplay) priceDisplay.textContent = slot.price;
    if (durationDisplay) durationDisplay.textContent = slot.duration;
  }

  // Handle Booking Form Submit
  if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('confirmBookingBtn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="inline-block animate-spin mr-2">⟳</span> Connecting to Nearest Hub...`;
      }

      // Collect tasks
      const checkedTasks = [];
      document.querySelectorAll('input[name="tasks"]:checked').forEach(cb => {
        checkedTasks.push(cb.value);
      });

      const payload = {
        duration: selectedDuration,
        tasks: checkedTasks.length > 0 ? checkedTasks : ['General Upkeep / Sweeping'],
        mode: selectedMode,
        scheduledTime: selectedMode === 'scheduled' ? document.getElementById('scheduledInput')?.value : 'Instant 15-Minute Dispatch',
        locality: document.getElementById('localitySelect')?.value || 'DHA Phase 5, Lahore',
        address: document.getElementById('addressInput')?.value || 'Sector J, Street 4, House 12',
        customerName: document.getElementById('customerNameInput')?.value || 'Home Owner',
        phone: document.getElementById('phoneInput')?.value || '0300-1234567',
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked')?.value || 'Cash on Delivery (COD)'
      };

      try {
        const resp = await fetch('/api/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await resp.json();

        if (data && data.success && data.order) {
          showDispatchScreen(data.order);
        } else {
          showDispatchScreen(createFallbackOrder());
        }
      } catch (err) {
        console.error('Network notice, showing simulated confirmation:', err);
        showDispatchScreen(createFallbackOrder());
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Confirm &amp; Request Pro (15-min ETA)`;
        }
      }
    });
  }

  function createFallbackOrder() {
    return {
      id: 'HK-' + Math.floor(100000 + Math.random() * 900000),
      duration: pricingMatrix[selectedDuration]?.duration || '1 Hour',
      totalPrice: pricingMatrix[selectedDuration]?.price || '₹399',
      assignedPro: {
        name: 'Sunita Devi',
        rating: '4.95',
        jobs: '520',
        distance: '1.2 km away',
        badge: 'Identity & Police Verified'
      },
      safetyPin: Math.floor(1000 + Math.random() * 9000),
      status: 'Pro Dispatched from Local Hub'
    };
  }

  function safeSetText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function showDispatchScreen(order) {
    if (bookingForm && dispatchView) {
      bookingForm.classList.add('hidden');
      dispatchView.classList.remove('hidden');

      safeSetText('dispatchOrderId', order.id || 'HK-893120');
      safeSetText('dispatchProName', order.assignedPro?.name || 'Sunita Devi');
      safeSetText('dispatchProRating', `${order.assignedPro?.rating || '4.95'} ★ (${order.assignedPro?.jobs || '520'}+ orders)`);
      safeSetText('dispatchProBadge', order.assignedPro?.badge || 'Identity & Police Background Verified');
      safeSetText('dispatchSafetyPin', order.safetyPin || '5821');
      safeSetText('dispatchTotal', order.totalPrice || '₹399');
      safeSetText('dispatchDuration', order.duration || '1 Hour');
    }
  }

  // Close dispatch and return
  const closeDispatchBtn = document.getElementById('closeDispatchBtn');
  if (closeDispatchBtn) {
    closeDispatchBtn.addEventListener('click', () => {
      if (bookingModal) {
        bookingModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // 5. Horizontal Side-Swipe Testimonials Slider
  initReviewsSlider();

  function initReviewsSlider() {
    const track = document.getElementById('reviewsTrack');
    const prevBtn = document.getElementById('reviewsPrev');
    const nextBtn = document.getElementById('reviewsNext');
    const dotsWrap = document.getElementById('reviewsDots');
    const counterEl = document.getElementById('reviewsCounter');
    if (!track) return;

    const slides = track.querySelectorAll('.review-slide');
    if (!slides.length) return;

    function getPerPage() {
      const w = window.innerWidth;
      if (w >= 1024) return 4;
      if (w >= 640) return 2;
      return 1;
    }

    function getTotalPages() {
      return Math.max(1, Math.ceil(slides.length / getPerPage()));
    }

    function getCurrentPage() {
      const perPage = getPerPage();
      const total = getTotalPages();
      const slideW = slides[0].offsetWidth + 20;
      if (slideW <= 0) return 0;
      const idx = Math.round(track.scrollLeft / (slideW * perPage));
      return Math.min(total - 1, Math.max(0, idx));
    }

    function goToPage(pageIdx) {
      const perPage = getPerPage();
      const total = getTotalPages();
      const clamped = ((pageIdx % total) + total) % total;
      const targetSlide = slides[Math.min(slides.length - 1, clamped * perPage)];
      if (targetSlide) {
        track.scrollTo({ left: targetSlide.offsetLeft, behavior: 'smooth' });
      }
    }

    function renderDotsAndCounter() {
      const total = getTotalPages();
      const current = getCurrentPage();
      if (counterEl) {
        counterEl.textContent = `${current + 1} / ${total}`;
      }
      if (dotsWrap) {
        if (dotsWrap.childElementCount !== total) {
          dotsWrap.innerHTML = '';
          for (let i = 0; i < total; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.setAttribute('aria-label', `Go to testimonials page ${i + 1}`);
            dot.className = 'h-2 rounded-full transition-all duration-200 cursor-pointer';
            dot.addEventListener('click', () => goToPage(i));
            dotsWrap.appendChild(dot);
          }
        }
        Array.from(dotsWrap.children).forEach((dot, i) => {
          if (i === current) {
            dot.style.width = '24px';
            dot.style.backgroundColor = '#D52A63';
          } else {
            dot.style.width = '8px';
            dot.style.backgroundColor = '#d1d5db';
          }
        });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToPage(getCurrentPage() - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToPage(getCurrentPage() + 1));
    }

    // Mouse drag-to-swipe support for desktop
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    track.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX;
      startScroll = track.scrollLeft;
      track.classList.add('dragging');
    });
    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('dragging');
    });
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      track.scrollLeft = startScroll - (e.pageX - startX);
    });

    let scrollTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(renderDotsAndCounter, 60);
    }, { passive: true });
    window.addEventListener('resize', renderDotsAndCounter);
    renderDotsAndCounter();
  }

  // 6. Smooth scroll for anchor tags
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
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
