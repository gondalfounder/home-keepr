document.addEventListener('DOMContentLoaded', () => {
  const signedOutView = document.getElementById('signedOutView');
  const dashboard = document.getElementById('accountDashboard');
  const headerActions = document.getElementById('accountHeaderActions');

  let currentUser = null;
  let bookingsCache = [];
  let reviewsCache = [];
  let catalogCache = { services: [], durationPlans: [], societies: [] };
  let bkState = {
    mode: 'INSTANT',
    durationCode: '1h',
    selectedTasks: new Set(['Hourly bookings']),
    couponCode: null,
    discountPkr: 0,
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    return 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
  }

  function showToast(msg, isErr) {
    const el = document.getElementById('acctToast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'text-xs font-semibold px-3 py-1.5 rounded-full border ' + (
      isErr
        ? 'bg-red-50 text-red-700 border-red-200'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
    );
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 3500);
  }

  const SVG_BOOK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="m9 16 2 2 4-4"></path></svg>';
  const SVG_STAR_OUTLINE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  const SVG_PHONE = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>';
  const SVG_STAR = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  const SVG_CHECK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  function getUserSticker(user) {
    if (!user) return '/brand/stickers/female.svg';
    if (user.avatarUrl) return user.avatarUrl;
    return user.gender === 'MALE' ? '/brand/stickers/male.svg' : '/brand/stickers/female.svg';
  }

  function renderProfileBanner() {
    if (!currentUser) return;
    document.getElementById('acctName').textContent = currentUser.name;
    document.getElementById('acctEmail').textContent = currentUser.email;
    document.getElementById('acctPhoneBadge').innerHTML = currentUser.phone
      ? `${SVG_PHONE}<span>${esc(currentUser.phone)}</span>`
      : 'Add phone number in Edit Profile';
    document.getElementById('acctAvatar').src = getUserSticker(currentUser);
    const tag = document.getElementById('acctGenderStickerTag');
    if (tag) {
      if (currentUser.gender === 'MALE') {
        tag.textContent = '♂';
        tag.classList.remove('hidden');
      } else if (currentUser.gender === 'FEMALE') {
        tag.textContent = '♀';
        tag.classList.remove('hidden');
      } else {
        tag.classList.add('hidden');
      }
    }
  }

  let acctGateGender = '';
  const acctGenderGateModal = document.getElementById('acctGenderGateModal');
  const acctGateBtns = document.querySelectorAll('.acct-gate-gender-btn');
  acctGateBtns.forEach((b) => {
    b.addEventListener('click', () => {
      acctGateGender = b.dataset.gender || '';
      acctGateBtns.forEach((x) => x.classList.toggle('is-selected', x.dataset.gender === acctGateGender));
      document.getElementById('acctGenderGateError')?.classList.add('hidden');
    });
  });

  document.getElementById('acctSaveGenderGateBtn')?.addEventListener('click', async () => {
    const errEl = document.getElementById('acctGenderGateError');
    if (!acctGateGender) {
      errEl.textContent = 'Please select Male or Female to continue.';
      errEl.classList.remove('hidden');
      return;
    }
    const btn = document.getElementById('acctSaveGenderGateBtn');
    btn.disabled = true;
    try {
      const resp = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ gender: acctGateGender }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not save sticker.');
      currentUser = data.user;
      renderProfileBanner();
      acctGenderGateModal?.classList.remove('open');
      showToast('Sticker avatar saved!');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  });

  async function init() {
    const meResp = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' });
    const me = await meResp.json();
    const adminBlockedView = document.getElementById('adminAccountBlockedView');

    if (!me.authenticated || !me.user) {
      signedOutView.classList.remove('hidden');
      dashboard.classList.add('hidden');
      adminBlockedView?.classList.add('hidden');
      return;
    }

    signedOutView.classList.add('hidden');

    // Admin accounts cannot access or act as a Customer User account
    if (me.isAdmin) {
      dashboard.classList.add('hidden');
      if (adminBlockedView) {
        adminBlockedView.classList.remove('hidden');
        const emailEl = document.getElementById('acctBlockedAdminEmail');
        if (emailEl) emailEl.textContent = me.user.email || 'Admin';
      }
      headerActions.innerHTML = `
        <a href="/admin" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--dark">Admin Portal</a>
        <button id="acctLogoutBtn" type="button" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline">Sign out</button>
      `;
      const doLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
        window.location.reload();
      };
      document.getElementById('acctLogoutBtn')?.addEventListener('click', doLogout);
      document.getElementById('acctAdminLogoutBtn')?.addEventListener('click', doLogout);
      return;
    }

    adminBlockedView?.classList.add('hidden');
    currentUser = me.user;
    dashboard.classList.remove('hidden');
    renderProfileBanner();

    if (!currentUser.gender && acctGenderGateModal) {
      acctGenderGateModal.classList.add('open');
    }

    headerActions.innerHTML = `
      <button id="acctLogoutBtn" type="button" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline">Logout</button>
    `;
    document.getElementById('acctLogoutBtn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      window.location.href = '/';
    });

    await Promise.all([loadCatalog(), loadBookings(), loadAddresses(), loadMyReviews()]);
    setInterval(loadBookings, 12000);
  }

  // --- Signed-Out Email + Password + Code Verification Auth Gate ---
  (function initSignedOutAuth() {
    const tabLogin = document.getElementById('acctTabLogin');
    const tabSignup = document.getElementById('acctTabSignup');
    const tabsWrap = document.getElementById('acctAuthTabs');
    const loginForm = document.getElementById('acctLoginForm');
    const signupWrap = document.getElementById('acctSignupWrap');
    const signupForm = document.getElementById('acctSignupForm');
    const verifyForm = document.getElementById('acctVerifyForm');
    const forgotWrap = document.getElementById('acctForgotWrap');
    const forgotStartForm = document.getElementById('acctForgotStartForm');
    const forgotVerifyForm = document.getElementById('acctForgotVerifyForm');

    let signupGender = 'FEMALE';
    let pendingVerifyEmail = '';
    let pendingResetEmail = '';

    function showEl(el, on) {
      if (el) el.classList.toggle('hidden', !on);
    }
    function setErr(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg || '';
      el.classList.toggle('hidden', !msg);
    }

    function switchMode(mode) {
      ['acctLoginError', 'acctSignupError', 'acctVerifyError', 'acctForgotError', 'acctForgotVerifyError'].forEach((id) => setErr(id, ''));
      if (mode === 'signup') {
        tabLogin?.classList.remove('is-active');
        tabSignup?.classList.add('is-active');
        showEl(tabsWrap, true);
        showEl(loginForm, false);
        showEl(signupWrap, true);
        showEl(signupForm, true);
        showEl(verifyForm, false);
        showEl(forgotWrap, false);
      } else if (mode === 'forgot') {
        showEl(tabsWrap, false);
        showEl(loginForm, false);
        showEl(signupWrap, false);
        showEl(forgotWrap, true);
        showEl(forgotStartForm, true);
        showEl(forgotVerifyForm, false);
      } else {
        tabLogin?.classList.add('is-active');
        tabSignup?.classList.remove('is-active');
        showEl(tabsWrap, true);
        showEl(loginForm, true);
        showEl(signupWrap, false);
        showEl(forgotWrap, false);
      }
    }

    tabLogin?.addEventListener('click', () => switchMode('login'));
    tabSignup?.addEventListener('click', () => switchMode('signup'));
    document.getElementById('acctShowForgotBtn')?.addEventListener('click', () => switchMode('forgot'));
    document.getElementById('acctForgotBackBtn')?.addEventListener('click', () => switchMode('login'));
    document.getElementById('acctVerifyBackBtn')?.addEventListener('click', () => {
      showEl(signupForm, true);
      showEl(verifyForm, false);
    });

    const genderBtns = document.querySelectorAll('.acct-signup-gender-btn');
    function syncGender() {
      genderBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.gender === signupGender));
    }
    syncGender();
    genderBtns.forEach((b) => b.addEventListener('click', () => {
      signupGender = b.dataset.gender || 'FEMALE';
      syncGender();
    }));

    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('acctLoginError', '');
      const btn = document.getElementById('acctLoginSubmit');
      btn.disabled = true;
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            email: document.getElementById('acctLoginEmail')?.value.trim(),
            password: document.getElementById('acctLoginPassword')?.value || '',
            portal: 'account',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Sign in failed.');
        await init();
      } catch (err) {
        setErr('acctLoginError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    signupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('acctSignupError', '');
      const btn = document.getElementById('acctSignupSubmit');
      btn.disabled = true;
      try {
        const email = document.getElementById('acctSignupEmail')?.value.trim();
        const res = await fetch('/api/auth/register/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            name: document.getElementById('acctSignupName')?.value.trim(),
            email,
            phone: document.getElementById('acctSignupPhone')?.value.trim(),
            password: document.getElementById('acctSignupPassword')?.value || '',
            gender: signupGender,
            portal: 'customer',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not send verification code.');
        pendingVerifyEmail = data.email || email;
        document.getElementById('acctVerifyEmailDisplay').textContent = pendingVerifyEmail;
        showEl(signupForm, false);
        showEl(verifyForm, true);
      } catch (err) {
        setErr('acctSignupError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    verifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('acctVerifyError', '');
      const btn = document.getElementById('acctVerifySubmit');
      btn.disabled = true;
      try {
        const res = await fetch('/api/auth/register/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            email: pendingVerifyEmail,
            code: document.getElementById('acctVerifyCode')?.value.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Verification failed.');
        await init();
      } catch (err) {
        setErr('acctVerifyError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    forgotStartForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('acctForgotError', '');
      const btn = document.getElementById('acctForgotStartBtn');
      btn.disabled = true;
      try {
        const email = document.getElementById('acctForgotEmail')?.value.trim();
        const res = await fetch('/api/auth/forgot/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, portal: 'customer' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not send reset code.');
        pendingResetEmail = data.email || email;
        document.getElementById('acctForgotEmailDisplay').textContent = pendingResetEmail;
        showEl(forgotStartForm, false);
        showEl(forgotVerifyForm, true);
      } catch (err) {
        setErr('acctForgotError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    forgotVerifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('acctForgotVerifyError', '');
      const btn = document.getElementById('acctForgotVerifyBtn');
      btn.disabled = true;
      try {
        const res = await fetch('/api/auth/forgot/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            email: pendingResetEmail,
            code: document.getElementById('acctForgotCode')?.value.trim(),
            password: document.getElementById('acctForgotPassword')?.value || '',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Password reset failed.');
        await init();
      } catch (err) {
        setErr('acctForgotVerifyError', err.message);
      } finally {
        btn.disabled = false;
      }
    });
  })();

  async function loadCatalog() {
    const r = await fetch('/api/catalog');
    const d = await r.json();
    catalogCache = d;

    const societyOpts = '<option value="">Select Lahore Society...</option>' +
      (d.societies || []).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');

    const addrSel = document.getElementById('addrSociety');
    if (addrSel) addrSel.innerHTML = societyOpts;

    const bkSocSel = document.getElementById('acctBkSociety');
    if (bkSocSel) bkSocSel.innerHTML = societyOpts;
  }

  async function loadBookings() {
    const r = await fetch('/api/bookings/my', { credentials: 'include' });
    if (!r.ok) return;
    const d = await r.json();
    bookingsCache = d.bookings || [];
    renderBookings();
    renderRecurring();
    hydrateReviewBookingDropdown();
  }

  async function loadMyReviews() {
    const r = await fetch('/api/account/reviews', { credentials: 'include' });
    if (!r.ok) return;
    const d = await r.json();
    reviewsCache = d.reviews || [];
    renderMyReviews();
  }

  function hydrateReviewBookingDropdown() {
    const sel = document.getElementById('revBookingId');
    if (!sel) return;
    const eligible = bookingsCache.filter((b) => b.status !== 'CANCELLED' && !b.review);
    sel.innerHTML = '<option value="">General Service Review</option>' +
      eligible.map((b) => `<option value="${esc(b.id)}">${esc(b.orderCode)} — ${esc(b.society?.name || 'Lahore')}</option>`).join('');
  }

  function renderMyReviews() {
    const list = document.getElementById('myReviewsList');
    if (!list) return;
    if (!reviewsCache.length) {
      list.innerHTML = '<div class="bg-white border border-[#e5e7eb] rounded-2xl p-6 text-xs text-gray-500">You have not submitted any reviews yet. Use the form to share your feedback!</div>';
      return;
    }
    list.innerHTML = reviewsCache.map((r) => `
      <div class="bg-white border border-[#e5e7eb] rounded-2xl p-4 shadow-sm space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div class="inline-flex items-center gap-1 text-xs font-semibold text-[#D52A63]">${SVG_STAR}<span>${r.rating || 5} / 5</span> <span class="text-gray-400 font-normal ml-1">· ${esc(r.cityLabel)}</span></div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${r.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">
            ${r.isApproved ? 'Approved' : 'Pending Review'}
          </span>
        </div>
        <p class="text-xs text-gray-700 leading-relaxed">"${esc(r.comment)}"</p>
        ${r.booking ? `<p class="text-[11px] text-gray-400">Booking ${esc(r.booking.orderCode)}</p>` : ''}
      </div>
    `).join('');
  }

  function statusBadgeColor(status) {
    const map = {
      PENDING: 'bg-amber-100 text-amber-800',
      ASSIGNED: 'bg-sky-100 text-sky-800',
      EN_ROUTE: 'bg-cyan-100 text-cyan-800',
      IN_PROGRESS: 'bg-pink-100 text-[#D52A63]',
      COMPLETED: 'bg-emerald-100 text-emerald-800',
      CANCELLED: 'bg-gray-100 text-gray-500',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }

  function renderBookings() {
    const wrap = document.getElementById('tabBookings');
    if (!bookingsCache.length) {
      wrap.innerHTML = `
        <div class="bg-white border border-[#e5e7eb] rounded-2xl p-8 text-center">
          <p class="text-sm text-gray-600 mb-4">You haven't placed any bookings yet.</p>
          <button type="button" id="emptyBookBtn" class="hk-portal-pill hk-portal-pill--primary">
            ${SVG_BOOK}
            <span>Book Your First Service</span>
          </button>
        </div>`;
      document.getElementById('emptyBookBtn')?.addEventListener('click', () => openBookingModal(null));
      return;
    }

    wrap.innerHTML = bookingsCache.map((b) => {
      const canCancel = ['PENDING', 'ASSIGNED', 'EN_ROUTE'].includes(b.status);
      const canReview = b.status !== 'CANCELLED' && !b.review;
      const tasksList = (b.tasks || []).map((t) => t.serviceName).join(', ');
      return `
        <div class="bg-white border border-[#e5e7eb] rounded-2xl p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="hk-pill hk-pill-xs font-mono font-semibold">${esc(b.orderCode)}</span>
                <span class="hk-pill hk-pill-xs">${esc(b.status)}</span>
                <span class="hk-pill hk-pill-xs">${esc(b.mode)}</span>
              </div>
              <p class="text-xs text-gray-500 mt-1">${esc(b.addressSnapshot)}</p>
              <p class="text-xs text-gray-700 mt-1"><b>Tasks:</b> ${esc(tasksList)} (${esc(b.durationCode)})</p>
            </div>
            <div class="text-right">
              <p class="text-base font-bold text-[#111827]">${fmtRs(b.totalPkr)}</p>
              <p class="text-[11px] text-gray-500">COD (${esc(b.payment?.status || 'PENDING')})</p>
              <p class="text-xs font-mono font-semibold text-[#D52A63] mt-1">PIN: ${esc(b.safetyPin)}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e5e7eb] text-xs">
            <div class="inline-flex items-center gap-1.5">
              ${b.pro ? `<span class="font-semibold text-[#111827]">Pro: ${esc(b.pro.fullName)}</span> · <span class="inline-flex items-center gap-1 text-[#0f7488] font-semibold">${Number(b.pro.ratingAvg).toFixed(2)} ${SVG_STAR}</span>` : '<span class="text-gray-500">Pro assignment pending</span>'}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" data-book-again="${esc(b.id)}" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--primary">
                ${SVG_BOOK}
                <span>Book Again</span>
              </button>
              ${canCancel ? `<button type="button" data-cancel="${esc(b.orderCode)}" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--danger">Cancel</button>` : ''}
            </div>
          </div>

          ${canReview ? `
            <form class="review-submit-form pt-3 border-t border-[#e5e7eb] flex flex-col sm:flex-row gap-2" data-booking-id="${esc(b.id)}" data-society="${esc(b.society?.name || 'Lahore')}">
              <select name="rating" class="text-xs p-2 rounded-xl border border-[#e5e7eb] bg-white">
                <option value="5">5 / 5 Excellent</option>
                <option value="4">4 / 5 Good</option>
                <option value="3">3 / 5 Okay</option>
              </select>
              <input type="text" name="comment" placeholder="Share how your Home Keepr Pro did..." required minlength="5" class="flex-1 text-xs p-2 rounded-xl border border-[#e5e7eb]">
              <button type="submit" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--dark">
                ${SVG_STAR_OUTLINE}
                <span>Submit Review</span>
              </button>
            </form>
          ` : b.review ? `<p class="inline-flex items-center gap-1.5 text-xs text-emerald-700 pt-2 border-t border-[#e5e7eb]">${SVG_CHECK} <span>Reviewed (${b.review.rating}/5): "${esc(b.review.comment)}"</span></p>` : ''}
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-book-again]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = bookingsCache.find((item) => item.id === btn.getAttribute('data-book-again'));
        openBookingModal(b || null);
      });
    });

    wrap.querySelectorAll('[data-cancel]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.getAttribute('data-cancel');
        await fetch(`/api/bookings/${encodeURIComponent(code)}/cancel`, { method: 'PATCH', credentials: 'include' });
        showToast('Booking cancelled');
        loadBookings();
      });
    });

    wrap.querySelectorAll('.review-submit-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const bookingId = form.getAttribute('data-booking-id');
        const cityLabel = form.getAttribute('data-society') || 'Lahore';
        const rating = form.querySelector('[name="rating"]').value;
        const comment = form.querySelector('[name="comment"]').value;
        const resp = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ bookingId, rating, comment, cityLabel }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          showToast(data.error || 'Failed to submit review', true);
          return;
        }
        showToast('Review submitted!');
        await Promise.all([loadBookings(), loadMyReviews()]);
      });
    });
  }

  function renderRecurring() {
    const wrap = document.getElementById('tabRecurring');
    const plans = bookingsCache.filter((b) => b.recurringPlan);
    if (!plans.length) {
      wrap.innerHTML = '<div class="bg-white border border-[#e5e7eb] rounded-2xl p-8 text-center text-sm text-gray-600">No active recurring plans yet.</div>';
      return;
    }
    wrap.innerHTML = plans.map((b) => {
      const rp = b.recurringPlan;
      return `
        <div class="bg-white border border-[#e5e7eb] rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2">
              <span class="hk-pill hk-pill-xs font-mono font-semibold">${esc(b.orderCode)} · ${esc(b.durationCode)}</span>
              <span class="hk-pill hk-pill-xs">${esc(rp.planStatus)}</span>
            </div>
            <p class="text-xs text-gray-600 mt-1">Days: ${esc((rp.daysOfWeek || []).join(', '))} at ${esc(rp.startTime)} · ${rp.visitsCompleted}/${rp.totalVisits} visits</p>
            <p class="text-xs text-gray-500 mt-0.5">${esc(b.addressSnapshot)}</p>
          </div>
          <div class="flex gap-2">
            ${rp.planStatus === 'ACTIVE' ? `<button type="button" data-rec="${esc(rp.id)}" data-status="PAUSED" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline">Pause</button>` : ''}
            ${rp.planStatus === 'PAUSED' ? `<button type="button" data-rec="${esc(rp.id)}" data-status="ACTIVE" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--primary">Resume</button>` : ''}
            ${rp.planStatus !== 'CANCELLED' ? `<button type="button" data-rec="${esc(rp.id)}" data-status="CANCELLED" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--danger">Cancel Plan</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-rec]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await fetch(`/api/recurring/${btn.getAttribute('data-rec')}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ planStatus: btn.getAttribute('data-status') }),
        });
        showToast('Recurring plan updated');
        loadBookings();
      });
    });
  }

  async function loadAddresses() {
    const r = await fetch('/api/account/addresses', { credentials: 'include' });
    if (!r.ok) return;
    const d = await r.json();
    const list = document.getElementById('addressList');
    const items = d.addresses || [];
    if (!items.length) {
      list.innerHTML = '<div class="bg-white border border-[#e5e7eb] rounded-2xl p-6 text-xs text-gray-500">No saved Lahore addresses yet.</div>';
      return;
    }
    list.innerHTML = items.map((a) => `
      <div class="bg-white border border-[#e5e7eb] rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
        <div>
          <span class="text-xs font-bold text-[#D52A63] uppercase">${esc(a.label)} ${a.isDefault ? '· Default' : ''}</span>
          <p class="text-sm font-semibold text-[#111827]">${esc(a.houseStreet)}</p>
          <p class="text-xs text-gray-500">${esc(a.society?.name || '')}, Lahore</p>
        </div>
        <button type="button" data-del-addr="${esc(a.id)}" class="text-xs text-red-600 font-semibold hover:underline">Delete</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-del-addr]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await fetch(`/api/account/addresses/${btn.getAttribute('data-del-addr')}`, { method: 'DELETE', credentials: 'include' });
        showToast('Address deleted');
        loadAddresses();
      });
    });
  }

  // --- Edit Profile Modal (Name, Phone, Male/Female Sticker Only) ---
  const profileModal = document.getElementById('acctProfileModal');
  let editSelectedGender = 'FEMALE';
  const editGenderBtns = document.querySelectorAll('.acct-edit-gender-btn');
  function syncEditGender() {
    editGenderBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.gender === editSelectedGender));
  }
  editGenderBtns.forEach((b) => b.addEventListener('click', () => {
    editSelectedGender = b.dataset.gender || 'FEMALE';
    syncEditGender();
  }));

  document.getElementById('openEditProfileBtn')?.addEventListener('click', () => {
    if (!currentUser) return;
    document.getElementById('editProfileName').value = currentUser.name || '';
    document.getElementById('editProfilePhone').value = currentUser.phone || '';
    editSelectedGender = currentUser.gender || 'FEMALE';
    syncEditGender();
    profileModal.classList.add('open');
  });
  document.getElementById('closeProfileModal')?.addEventListener('click', () => profileModal.classList.remove('open'));
  profileModal?.addEventListener('click', (e) => { if (e.target === profileModal) profileModal.classList.remove('open'); });

  document.getElementById('acctProfileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveProfileBtn');
    btn.disabled = true;
    try {
      const resp = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: document.getElementById('editProfileName').value.trim(),
          phone: document.getElementById('editProfilePhone').value.trim(),
          gender: editSelectedGender,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to update profile');
      currentUser = data.user;
      renderProfileBanner();
      profileModal.classList.remove('open');
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  // --- Direct Book Again / New Booking Modal ---
  const bkModal = document.getElementById('acctBookingModal');
  document.getElementById('openNewBookingBtn')?.addEventListener('click', () => openBookingModal(null));
  document.getElementById('closeAcctBookingModal')?.addEventListener('click', () => bkModal.classList.remove('open'));
  bkModal?.addEventListener('click', (e) => { if (e.target === bkModal) bkModal.classList.remove('open'); });

  const FALLBACK_PLANS = [
    { code: '30m', label: '0.5 hr', pricePkr: 450, minutes: 30 },
    { code: '1h', label: '1 hr', pricePkr: 750, minutes: 60 },
    { code: '1.5h', label: '1.5 hrs', pricePkr: 1050, minutes: 90 },
    { code: '2h', label: '2 hrs', pricePkr: 1350, minutes: 120 },
    { code: '3h', label: '3 hrs', pricePkr: 1950, minutes: 180 },
  ];

  function getBkPlan() {
    const plans = catalogCache.durationPlans?.length ? catalogCache.durationPlans : FALLBACK_PLANS;
    return plans.find((p) => p.code === bkState.durationCode) || plans[1] || plans[0];
  }

  function updateAcctBkPrice() {
    const plan = getBkPlan();
    let visits = 1;
    if (bkState.mode === 'RECURRING') {
      const s = new Date(document.getElementById('acctRecStart').value || Date.now());
      const e = new Date(document.getElementById('acctRecEnd').value || Date.now());
      const activeDays = new Set(Array.from(document.querySelectorAll('.acct-rec-day[data-active="true"]')).map((b) => b.dataset.day));
      const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      let cnt = 0;
      const cur = new Date(s);
      for (let i = 0; i < 180 && cur <= e; i++) {
        if (activeDays.has(dayNames[cur.getDay()])) cnt++;
        cur.setDate(cur.getDate() + 1);
      }
      visits = Math.max(1, cnt);
    }
    const subtotal = plan.pricePkr * visits;
    const total = Math.max(0, subtotal - Math.min(bkState.discountPkr || 0, subtotal));
    document.getElementById('acctBkTotalPrice').textContent = fmtRs(total);
    const lbl = document.getElementById('acctBkConfirmLabel');
    if (lbl) lbl.textContent = `Confirm Booking · ${fmtRs(total)} (COD)`;
    else document.getElementById('acctBkConfirmBtn').textContent = `Confirm Booking · ${fmtRs(total)} (COD)`;
  }

  function setAcctBkMode(mode) {
    bkState.mode = mode;
    document.querySelectorAll('.acct-bk-mode').forEach((btn) => {
      const active = btn.dataset.bkMode === mode;
      btn.classList.toggle('is-active', active);
    });
    document.getElementById('acctScheduleWrap').classList.toggle('hidden', mode !== 'SCHEDULED');
    document.getElementById('acctRecurringWrap').classList.toggle('hidden', mode !== 'RECURRING');
    updateAcctBkPrice();
  }

  let acctStep = 0;
  const ACCT_CHECK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  function setAcctStep(toStep, dir) {
    const prev = acctStep;
    acctStep = Math.max(0, Math.min(2, toStep));
    const direction = dir !== undefined ? dir : (acctStep >= prev ? 1 : -1);

    for (let i = 0; i < 4; i++) {
      const circle = document.querySelector(`[data-acct-circle="${i}"]`);
      const label = document.querySelector(`[data-acct-label="${i}"]`);
      const fill = document.querySelector(`[data-acct-fill="${i}"]`);
      const isComplete = i < acctStep;
      const isCurrent = i === acctStep;
      if (circle) {
        circle.classList.toggle('is-complete', isComplete);
        circle.classList.toggle('is-current', isCurrent);
        circle.innerHTML = isComplete ? ACCT_CHECK_SVG : String(i + 1);
      }
      if (label) label.classList.toggle('is-active', isCurrent || isComplete);
      if (fill) fill.style.width = i < acctStep ? '100%' : '0%';
    }

    document.querySelectorAll('[data-acct-pane]').forEach((pane) => {
      const idx = Number(pane.getAttribute('data-acct-pane'));
      pane.classList.remove('slide-next', 'slide-prev');
      if (idx === acctStep) {
        pane.classList.remove('hidden');
        void pane.offsetWidth;
        pane.classList.add(direction >= 0 ? 'slide-next' : 'slide-prev');
      } else {
        pane.classList.add('hidden');
      }
    });

    const backBtn = document.getElementById('acctStepBackBtn');
    const nextBtn = document.getElementById('acctStepNextBtn');
    const confirmBtn = document.getElementById('acctBkConfirmBtn');
    if (backBtn) {
      const showBack = acctStep > 0;
      backBtn.classList.toggle('opacity-0', !showBack);
      backBtn.classList.toggle('pointer-events-none', !showBack);
    }
    if (nextBtn) nextBtn.classList.toggle('hidden', acctStep >= 2);
    if (confirmBtn) confirmBtn.classList.toggle('hidden', acctStep !== 2);
  }

  document.getElementById('acctStepBackBtn')?.addEventListener('click', () => {
    if (acctStep > 0) setAcctStep(acctStep - 1, -1);
  });

  document.getElementById('acctStepNextBtn')?.addEventListener('click', () => {
    if (acctStep === 1 && bkState.selectedTasks.size === 0) {
      showToast('Select at least one chore to continue', true);
      return;
    }
    if (acctStep < 2) setAcctStep(acctStep + 1, 1);
  });

  function renderAcctDurationPills() {
    const grid = document.getElementById('acctDurationGrid');
    const plans = catalogCache.durationPlans?.length ? catalogCache.durationPlans : FALLBACK_PLANS;
    grid.innerHTML = plans.map((p) => {
      const active = p.code === bkState.durationCode;
      return `
        <button type="button" class="duration-pill ${active ? 'active-pill' : ''}" data-code="${esc(p.code)}">
          <span class="text-xs font-bold ${active ? 'text-[#D52A63]' : 'text-[#111827]'}">${esc(p.label)}</span>
          <span class="pill-price text-[11px] font-bold ${active ? 'text-[#D52A63]' : 'text-[#111827]'}">${fmtRs(p.pricePkr)}</span>
        </button>
      `;
    }).join('');
    grid.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        bkState.durationCode = btn.dataset.code;
        renderAcctDurationPills();
        updateAcctBkPrice();
        syncAcctChoreBudgetUI(true);
      });
    });
  }

  function syncAcctChoreBudgetUI(trimExcess) {
    const grid = document.getElementById('acctServicesGrid');
    if (!grid) return;
    const plan = getBkPlan();
    const budgetMins = Number(plan.minutes) || ({ '30m': 30, '1h': 60, '1.5h': 90, '2h': 120, '3h': 180 }[plan.code] || 60);
    const checkboxes = Array.from(grid.querySelectorAll('.acct-svc-cb'));

    if (trimExcess) {
      let running = 0;
      checkboxes.forEach((cb) => {
        if (!cb.checked) return;
        const m = Number(cb.dataset.mins || 20);
        if (running + m <= budgetMins) {
          running += m;
        } else {
          cb.checked = false;
          bkState.selectedTasks.delete(cb.value);
        }
      });
    }

    let usedMins = 0;
    checkboxes.forEach((cb) => {
      if (cb.checked) usedMins += Number(cb.dataset.mins || 20);
    });
    const remainingMins = Math.max(0, budgetMins - usedMins);

    checkboxes.forEach((cb) => {
      const m = Number(cb.dataset.mins || 20);
      const label = cb.closest('.acct-svc-label');
      const pill = label?.querySelector('.acct-svc-mins');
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
          ? 'acct-svc-mins text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D52A63]/15 text-[#D52A63] shrink-0'
          : 'acct-svc-mins text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0';
      }
    });

    const hintEl = document.getElementById('acctEstTimeHint');
    if (hintEl) hintEl.textContent = `Used ${usedMins} / ${budgetMins} mins (${remainingMins}m left)`;

    const badgeEl = document.getElementById('acctBudgetBadge');
    if (badgeEl) {
      badgeEl.textContent = remainingMins === 0
        ? `${usedMins} / ${budgetMins}m · Slot full`
        : `Used ${usedMins} / ${budgetMins}m · ${remainingMins}m left`;
      badgeEl.className = remainingMins === 0
        ? 'text-[11px] font-bold text-[#D52A63] bg-[#D52A63]/10 px-2.5 py-0.5 rounded-full'
        : 'text-[11px] font-bold text-[#0f7488] bg-[#2AB9D5]/15 px-2.5 py-0.5 rounded-full';
    }

    const barEl = document.getElementById('acctBudgetBar');
    if (barEl) {
      const pct = Math.min(100, Math.round((usedMins / budgetMins) * 100));
      barEl.style.width = `${pct}%`;
    }
  }

  function renderAcctServicesCheckboxes() {
    const grid = document.getElementById('acctServicesGrid');
    const services = catalogCache.services || [];
    grid.innerHTML = services.map((s) => {
      const checked = bkState.selectedTasks.has(s.name);
      const mins = s.estimatedMinutes || 20;
      return `
        <label class="acct-svc-label flex items-center justify-between gap-2 p-2 rounded-lg border border-[#e5e7eb] hover:bg-[#f9fafb] cursor-pointer transition-opacity">
          <span class="flex items-center gap-2 min-w-0">
            <input type="checkbox" value="${esc(s.name)}" data-mins="${mins}" class="acct-svc-cb accent-[#D52A63] shrink-0" ${checked ? 'checked' : ''}>
            <span class="truncate text-[#111827] font-medium">${esc(s.name)}</span>
          </span>
          <span class="acct-svc-mins text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">~${mins}m</span>
        </label>
      `;
    }).join('');

    syncAcctChoreBudgetUI(true);
    grid.querySelectorAll('.acct-svc-cb').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) bkState.selectedTasks.add(cb.value);
        else bkState.selectedTasks.delete(cb.value);
        syncAcctChoreBudgetUI(false);
      });
    });
  }

  async function openBookingModal(sourceBooking) {
    if (!catalogCache.services?.length || !catalogCache.societies?.length) {
      try { await loadCatalog(); } catch {}
    }
    document.getElementById('acctBkError').classList.add('hidden');
    document.getElementById('acctCouponFeedback').classList.add('hidden');
    bkState.couponCode = null;
    bkState.discountPkr = 0;
    document.getElementById('acctCouponInput').value = '';

    const todayIso = new Date().toISOString().slice(0, 10);
    const plus30Iso = new Date(Date.now() + 29 * 86400000).toISOString().slice(0, 10);
    document.getElementById('acctSchDate').value = todayIso;
    document.getElementById('acctRecStart').value = todayIso;
    document.getElementById('acctRecEnd').value = plus30Iso;

    if (sourceBooking) {
      document.getElementById('acctBookingModalTitle').textContent = `Book Again (${sourceBooking.orderCode})`;
      bkState.durationCode = sourceBooking.durationCode || '1h';
      const taskNames = (sourceBooking.tasks || []).map((t) => t.serviceName).filter(Boolean);
      bkState.selectedTasks = new Set(taskNames.length ? taskNames : ['Hourly bookings']);
      setAcctBkMode(sourceBooking.mode || 'INSTANT');
      document.getElementById('acctBkSociety').value = sourceBooking.societyId || '';
      const rawAddr = String(sourceBooking.addressSnapshot || '').split(',')[0] || '';
      document.getElementById('acctBkAddress').value = rawAddr;
      document.getElementById('acctBkName').value = sourceBooking.customerName || currentUser?.name || '';
      document.getElementById('acctBkPhone').value = sourceBooking.customerPhone || currentUser?.phone || '';
    } else {
      document.getElementById('acctBookingModalTitle').textContent = 'Book House Help';
      bkState.durationCode = '1h';
      bkState.selectedTasks = new Set(['Hourly bookings']);
      setAcctBkMode('INSTANT');
      document.getElementById('acctBkName').value = currentUser?.name || '';
      document.getElementById('acctBkPhone').value = currentUser?.phone || '';
    }

    renderAcctDurationPills();
    renderAcctServicesCheckboxes();
    updateAcctBkPrice();
    setAcctStep(0, 1);
    bkModal.classList.add('open');
  }

  document.querySelectorAll('.acct-bk-mode').forEach((btn) => {
    btn.addEventListener('click', () => setAcctBkMode(btn.dataset.bkMode));
  });
  document.querySelectorAll('.acct-rec-day').forEach((btn) => {
    btn.addEventListener('click', () => {
      const on = btn.dataset.active === 'true';
      btn.dataset.active = on ? 'false' : 'true';
      btn.classList.toggle('bg-zinc-900', !on);
      btn.classList.toggle('text-white', !on);
      btn.classList.toggle('border-zinc-900', !on);
      updateAcctBkPrice();
    });
  });

  document.getElementById('acctApplyCouponBtn')?.addEventListener('click', async () => {
    const code = document.getElementById('acctCouponInput').value.trim();
    const fb = document.getElementById('acctCouponFeedback');
    if (!code) return;
    const plan = getBkPlan();
    const resp = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotalPkr: plan.pricePkr }),
    });
    const d = await resp.json();
    fb.classList.remove('hidden');
    if (resp.ok && d.valid) {
      bkState.couponCode = d.coupon.code;
      bkState.discountPkr = d.discountPkr;
      fb.textContent = `${d.coupon.code} applied! Saving ${fmtRs(d.discountPkr)}`;
      fb.className = 'text-[11px] font-semibold text-emerald-700';
    } else {
      bkState.couponCode = null;
      bkState.discountPkr = 0;
      fb.textContent = d.error || 'Invalid coupon';
      fb.className = 'text-[11px] font-semibold text-red-600';
    }
    updateAcctBkPrice();
  });

  document.getElementById('acctBookingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (acctStep < 2) {
      document.getElementById('acctStepNextBtn')?.click();
      return;
    }
    const errEl = document.getElementById('acctBkError');
    errEl.classList.add('hidden');
    const tasks = Array.from(bkState.selectedTasks);
    if (!tasks.length) {
      errEl.textContent = 'Please select at least one chore.';
      errEl.classList.remove('hidden');
      return;
    }

    const payload = {
      durationCode: bkState.durationCode,
      tasks,
      mode: bkState.mode,
      societyId: document.getElementById('acctBkSociety').value,
      addressSnapshot: document.getElementById('acctBkAddress').value.trim(),
      customerName: document.getElementById('acctBkName').value.trim(),
      customerPhone: document.getElementById('acctBkPhone').value.trim(),
      couponCode: bkState.couponCode,
    };

    if (bkState.mode === 'SCHEDULED') {
      payload.scheduledFor = `${document.getElementById('acctSchDate').value}T${document.getElementById('acctSchTime').value}:00`;
    }
    if (bkState.mode === 'RECURRING') {
      payload.recurring = {
        daysOfWeek: Array.from(document.querySelectorAll('.acct-rec-day[data-active="true"]')).map((b) => b.dataset.day),
        startDate: document.getElementById('acctRecStart').value,
        endDate: document.getElementById('acctRecEnd').value,
        startTime: document.getElementById('acctRecTime').value,
      };
    }

    const btn = document.getElementById('acctBkConfirmBtn');
    btn.disabled = true;
    try {
      const resp = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const d = await resp.json();
      if (!resp.ok) throw new Error(d.error || 'Booking failed');
      bkModal.classList.remove('open');
      showToast(`Confirmed ${d.booking.orderCode} · PIN ${d.booking.safetyPin}`);
      await loadBookings();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  });

  // --- Tab Switching & Review Quick Button ---
  function switchAccountTab(tab) {
    document.querySelectorAll('.acct-tab').forEach((b) => {
      const active = b.getAttribute('data-tab') === tab;
      b.className = active
        ? 'acct-tab hk-portal-pill hk-portal-pill-sm hk-portal-pill--primary'
        : 'acct-tab hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline';
    });
    document.getElementById('tabBookings').classList.toggle('hidden', tab !== 'bookings');
    document.getElementById('tabRecurring').classList.toggle('hidden', tab !== 'recurring');
    document.getElementById('tabAddresses').classList.toggle('hidden', tab !== 'addresses');
    document.getElementById('tabReviews').classList.toggle('hidden', tab !== 'reviews');
  }

  document.querySelectorAll('.acct-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchAccountTab(btn.getAttribute('data-tab')));
  });

  document.getElementById('openWriteReviewBtn')?.addEventListener('click', () => {
    switchAccountTab('reviews');
    document.getElementById('revComment')?.focus();
  });

  document.getElementById('acctReviewForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('revSubmitBtn');
    btn.disabled = true;
    try {
      const resp = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          bookingId: document.getElementById('revBookingId').value || null,
          rating: Number(document.getElementById('revRating').value),
          cityLabel: document.getElementById('revCityLabel').value.trim() || 'Lahore',
          comment: document.getElementById('revComment').value.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to submit review');
      document.getElementById('revComment').value = '';
      showToast('Review submitted for verification!');
      await Promise.all([loadBookings(), loadMyReviews()]);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('addAddressForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        label: document.getElementById('addrLabel').value,
        societyId: document.getElementById('addrSociety').value,
        houseStreet: document.getElementById('addrStreet').value,
        isDefault: document.getElementById('addrDefault').checked,
      }),
    });
    document.getElementById('addrStreet').value = '';
    showToast('Address saved');
    loadAddresses();
  });

  init();
});
