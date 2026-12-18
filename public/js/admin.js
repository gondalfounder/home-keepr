(function () {
  'use strict';

  const STATE = {
    user: null,
    activeTab: 'bookings',
    pros: [],
    societies: [],
    bookings: [],
  };

  const STATUS_OPTIONS = ['PENDING', 'ASSIGNED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
  const VERIF_OPTIONS = ['VERIFIED', 'PENDING', 'SUSPENDED'];
  const AVAIL_OPTIONS = ['ONLINE', 'BUSY', 'OFFLINE'];
  const LEAD_STATUSES = ['NEW', 'CONTACTED', 'LAUNCHED'];

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPkr(amount) {
    return 'PKR ' + Number(amount || 0).toLocaleString('en-PK');
  }

  function statusBadgeClass(status) {
    const map = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      ASSIGNED: 'bg-sky-50 text-sky-700 border-sky-200',
      EN_ROUTE: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      IN_PROGRESS: 'bg-pink-50 text-[#D52A63] border-pink-200',
      COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      CANCELLED: 'bg-gray-100 text-gray-500 border-gray-200',
      PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      SUSPENDED: 'bg-red-50 text-red-700 border-red-200',
      ONLINE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      BUSY: 'bg-amber-50 text-amber-700 border-amber-200',
      OFFLINE: 'bg-gray-100 text-gray-600 border-gray-200',
      NEW: 'bg-pink-50 text-[#D52A63] border-pink-200',
      CONTACTED: 'bg-sky-50 text-sky-700 border-sky-200',
      LAUNCHED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return map[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  }

  function showToast(msg, isError) {
    const el = document.getElementById('adminToast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'text-xs font-semibold px-3 py-1.5 rounded-full border ' + (
      isError
        ? 'bg-red-50 text-red-700 border-red-200'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
    );
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 3500);
  }

  async function api(url, options) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(options && options.headers ? options.headers : {}) },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    window.location.href = '/';
  }

  const SVG_STAR = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  const SVG_CHECK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const SVG_UPLOAD = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>';
  const SVG_FILE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>';
  const SVG_PIN = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const SVG_CASH = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/></svg>';
  const SVG_USER_CHECK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>';
  const SVG_TRUCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  const SVG_SPARKLE = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  function statusIcon(status) {
    if (status === 'COMPLETED' || status === 'PAID' || status === 'VERIFIED' || status === 'ONLINE') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    }
    if (status === 'ASSIGNED') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>';
    }
    if (status === 'EN_ROUTE') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>';
    }
    if (status === 'IN_PROGRESS') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D52A63" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
    }
    if (status === 'CANCELLED' || status === 'SUSPENDED') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';
    }
    return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  }

  function modeIcon(mode) {
    if (mode === 'SCHEDULED') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
    }
    if (mode === 'RECURRING') {
      return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
    }
    return '';
  }

  function formatLabel(val) {
    return String(val || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function getAdminAvatar(user) {
    if (!user) return '/brand/stickers/male.svg';
    return user.avatarUrl || (user.gender === 'FEMALE' ? '/brand/stickers/female.svg' : '/brand/stickers/male.svg');
  }

  function renderHeaderUser(user, isAdminFlag) {
    const hdr = document.getElementById('adminHeaderUser');
    if (!hdr || !user) return;
    const avatar = getAdminAvatar(user);
    hdr.innerHTML = `
      <button type="button" id="headerAdminProfileBtn" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline hidden sm:inline-flex">
        <img src="${esc(avatar)}" alt="" class="w-5 h-5 rounded-full object-cover">
        <span>${esc(user.name)}</span>
      </button>
      <button type="button" id="adminLogoutBtn" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline">Sign out</button>
    `;
    document.getElementById('adminLogoutBtn')?.addEventListener('click', logout);
    document.getElementById('headerAdminProfileBtn')?.addEventListener('click', () => {
      if (isAdminFlag) switchTab('admins');
    });
  }

  function renderAdminBanner(user) {
    if (!user) return;
    const avatar = getAdminAvatar(user);
    const avEl = document.getElementById('adminBannerAvatar');
    const nameEl = document.getElementById('adminBannerName');
    const roleEl = document.getElementById('adminBannerRole');
    const emailEl = document.getElementById('adminBannerEmail');
    const phoneEl = document.getElementById('adminBannerPhone');
    if (avEl) avEl.src = avatar;
    if (nameEl) nameEl.textContent = user.name || 'Admin';
    if (roleEl) roleEl.textContent = user.role || 'ADMIN';
    if (emailEl) emailEl.textContent = user.email || '';
    if (phoneEl) phoneEl.textContent = user.phone ? `· ${user.phone}` : '· Add phone in Admin Profile';

    const myName = document.getElementById('myAdminName');
    const myEmail = document.getElementById('myAdminEmail');
    const myPhone = document.getElementById('myAdminPhone');
    const myAvUrl = document.getElementById('myAdminAvatarUrl');
    const myAvPrev = document.getElementById('myAdminAvatarPreview');
    if (myName) myName.value = user.name || '';
    if (myEmail) myEmail.value = user.email || '';
    if (myPhone) myPhone.value = user.phone || '';
    if (myAvUrl) myAvUrl.value = user.avatarUrl || '';
    if (myAvPrev) myAvPrev.src = avatar;
  }

  async function init() {
    try {
      const me = await api('/api/auth/me');
      document.getElementById('adminLoadingGate').classList.add('hidden');

      if (!me.authenticated || !me.user) {
        document.getElementById('adminLoginGate').classList.remove('hidden');
        document.getElementById('adminDashboard').classList.add('hidden');
        document.getElementById('adminDeniedGate').classList.add('hidden');
        return;
      }

      document.getElementById('adminLoginGate').classList.add('hidden');
      renderHeaderUser(me.user, me.isAdmin);

      if (!me.isAdmin) {
        document.getElementById('deniedUserEmail').textContent = me.user.email || '';
        document.getElementById('adminDeniedGate').classList.remove('hidden');
        document.getElementById('deniedLogoutBtn')?.addEventListener('click', logout);
        return;
      }

      document.getElementById('adminDeniedGate').classList.add('hidden');
      STATE.user = me.user;
      renderAdminBanner(STATE.user);
      document.getElementById('adminDashboard').classList.remove('hidden');
      bindEvents();
      await loadAllCore();
    } catch (err) {
      document.getElementById('adminLoadingGate').innerHTML = `<p class="text-sm text-red-600 font-semibold">${esc(err.message)}</p>`;
    }
  }

  // --- Admin Login / Signup + Email Code Verification Gate ---
  (function initAdminAuthGate() {
    const tabLogin = document.getElementById('adminTabLogin');
    const tabSignup = document.getElementById('adminTabSignup');
    const tabsWrap = document.getElementById('adminAuthTabs');
    const loginForm = document.getElementById('adminLoginForm');
    const signupWrap = document.getElementById('adminSignupWrap');
    const signupForm = document.getElementById('adminSignupForm');
    const verifyForm = document.getElementById('adminVerifyForm');
    const forgotWrap = document.getElementById('adminForgotWrap');
    const forgotStartForm = document.getElementById('adminForgotStartForm');
    const forgotVerifyForm = document.getElementById('adminForgotVerifyForm');

    let signupGender = 'MALE';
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
      ['adminLoginError', 'adminSignupError', 'adminVerifyError', 'adminForgotError', 'adminForgotVerifyError'].forEach((id) => setErr(id, ''));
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
    document.getElementById('adminShowForgotBtn')?.addEventListener('click', () => switchMode('forgot'));
    document.getElementById('adminForgotBackBtn')?.addEventListener('click', () => switchMode('login'));
    document.getElementById('adminVerifyBackBtn')?.addEventListener('click', () => {
      showEl(signupForm, true);
      showEl(verifyForm, false);
    });

    const genderBtns = document.querySelectorAll('.admin-signup-gender-btn');
    function syncGender() {
      genderBtns.forEach((b) => b.classList.toggle('is-selected', b.dataset.gender === signupGender));
    }
    syncGender();
    genderBtns.forEach((b) => b.addEventListener('click', () => {
      signupGender = b.dataset.gender || 'MALE';
      syncGender();
    }));

    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('adminLoginError', '');
      const btn = document.getElementById('adminLoginSubmit');
      btn.disabled = true;
      try {
        await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: document.getElementById('adminLoginEmail')?.value.trim(),
            password: document.getElementById('adminLoginPassword')?.value || '',
            portal: 'admin',
          }),
        });
        await init();
      } catch (err) {
        setErr('adminLoginError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    signupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('adminSignupError', '');
      const btn = document.getElementById('adminSignupSubmit');
      btn.disabled = true;
      try {
        const email = document.getElementById('adminSignupEmail')?.value.trim();
        const data = await api('/api/auth/register/start', {
          method: 'POST',
          body: JSON.stringify({
            name: document.getElementById('adminSignupName')?.value.trim(),
            email,
            phone: document.getElementById('adminSignupPhone')?.value.trim(),
            password: document.getElementById('adminSignupPassword')?.value || '',
            gender: signupGender,
            portal: 'admin',
          }),
        });
        pendingVerifyEmail = data.email || email;
        document.getElementById('adminVerifyEmailDisplay').textContent = pendingVerifyEmail;
        showEl(signupForm, false);
        showEl(verifyForm, true);
      } catch (err) {
        setErr('adminSignupError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    verifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('adminVerifyError', '');
      const btn = document.getElementById('adminVerifySubmit');
      btn.disabled = true;
      try {
        await api('/api/auth/register/verify', {
          method: 'POST',
          body: JSON.stringify({
            email: pendingVerifyEmail,
            code: document.getElementById('adminVerifyCode')?.value.trim(),
          }),
        });
        await init();
      } catch (err) {
        setErr('adminVerifyError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    forgotStartForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('adminForgotError', '');
      const btn = document.getElementById('adminForgotStartBtn');
      btn.disabled = true;
      try {
        const email = document.getElementById('adminForgotEmail')?.value.trim();
        const data = await api('/api/auth/forgot/start', {
          method: 'POST',
          body: JSON.stringify({ email, portal: 'admin' }),
        });
        pendingResetEmail = data.email || email;
        document.getElementById('adminForgotEmailDisplay').textContent = pendingResetEmail;
        showEl(forgotStartForm, false);
        showEl(forgotVerifyForm, true);
      } catch (err) {
        setErr('adminForgotError', err.message);
      } finally {
        btn.disabled = false;
      }
    });

    forgotVerifyForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setErr('adminForgotVerifyError', '');
      const btn = document.getElementById('adminForgotVerifyBtn');
      btn.disabled = true;
      try {
        await api('/api/auth/forgot/verify', {
          method: 'POST',
          body: JSON.stringify({
            email: pendingResetEmail,
            code: document.getElementById('adminForgotCode')?.value.trim(),
            password: document.getElementById('adminForgotPassword')?.value || '',
          }),
        });
        await init();
      } catch (err) {
        setErr('adminForgotVerifyError', err.message);
      } finally {
        btn.disabled = false;
      }
    });
  })();

  function bindEvents() {
    if (STATE.eventsBound) return;
    STATE.eventsBound = true;

    document.querySelectorAll('.admin-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.adminTab));
    });
    document.getElementById('adminBannerEditBtn')?.addEventListener('click', () => switchTab('admins'));

    document.getElementById('refreshAllBtn')?.addEventListener('click', () => loadAllCore(true));
    document.getElementById('applyBookingFilterBtn')?.addEventListener('click', loadBookings);
    document.getElementById('filterBookingStatus')?.addEventListener('change', loadBookings);
    document.getElementById('filterBookingMode')?.addEventListener('change', loadBookings);
    document.getElementById('filterBookingQuery')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        loadBookings();
      }
    });

    document.getElementById('createProForm')?.addEventListener('submit', handleCreatePro);
    document.getElementById('createCouponForm')?.addEventListener('submit', handleCreateCoupon);
    document.getElementById('myAdminProfileForm')?.addEventListener('submit', handleSaveMyAdminProfile);
    document.getElementById('createAdminForm')?.addEventListener('submit', handleCreateAdmin);

    document.getElementById('myAdminAvatarFile')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusEl = document.getElementById('myAdminStatus');
      if (statusEl) {
        statusEl.textContent = 'Uploading profile photo...';
        statusEl.className = 'md:col-span-4 text-xs font-semibold text-gray-500';
      }
      try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/account/avatar', { method: 'POST', credentials: 'same-origin', body: fd });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Upload failed');
        document.getElementById('myAdminAvatarUrl').value = d.url;
        document.getElementById('myAdminAvatarPreview').src = d.url;
        STATE.user = d.user;
        renderHeaderUser(STATE.user, true);
        if (statusEl) {
          statusEl.textContent = 'Profile photo uploaded & saved!';
          statusEl.className = 'md:col-span-4 text-xs font-semibold text-emerald-700';
        }
        showToast('Admin profile photo updated');
        await loadAdminsTab();
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = err.message;
          statusEl.className = 'md:col-span-4 text-xs font-semibold text-red-600';
        }
        showToast(err.message, true);
      }
    });

    const proDetailModal = document.getElementById('proDetailModal');
    document.getElementById('closeProDetailModal')?.addEventListener('click', () => proDetailModal?.classList.remove('open'));
    proDetailModal?.addEventListener('click', (e) => {
      if (e.target === proDetailModal) proDetailModal.classList.remove('open');
    });

    document.querySelectorAll('.blob-upload-input').forEach((input) => {
      input.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const targetId = input.dataset.blobTarget;
        const folder = input.dataset.blobFolder || 'professionals';
        try {
          const url = await uploadToBlob(file, folder);
          const targetInput = document.getElementById(targetId);
          if (targetInput) targetInput.value = url;
          showToast('File uploaded successfully');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function uploadToBlob(file, folder) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder || 'general');
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'same-origin',
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data.url;
  }

  async function switchTab(tab) {
    STATE.activeTab = tab;
    document.querySelectorAll('.admin-tab').forEach((btn) => {
      const active = btn.dataset.adminTab === tab;
      btn.className = active
        ? 'admin-tab hk-portal-pill hk-portal-pill-sm hk-portal-pill--primary'
        : 'admin-tab hk-portal-pill hk-portal-pill-sm hk-portal-pill--outline';
    });
    document.querySelectorAll('.admin-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`panel-${tab}`)?.classList.remove('hidden');

    if (tab === 'bookings') await loadBookings();
    if (tab === 'professionals') await loadProfessionals();
    if (tab === 'catalog') await Promise.all([loadPlans(), loadServices()]);
    if (tab === 'coupons') await loadCoupons();
    if (tab === 'societies') await Promise.all([loadLocalityRequests(), loadSocieties()]);
    if (tab === 'reviews') await loadReviews();
    if (tab === 'admins') await loadAdminsTab();
  }

  async function loadAllCore(showNotice) {
    await Promise.all([loadDashboardKpis(), loadProfessionals(), loadSocieties()]);
    await switchTab(STATE.activeTab);
    if (showNotice) showToast('Dashboard refreshed');
  }

  async function loadDashboardKpis() {
    const { kpis } = await api('/api/admin/dashboard');
    document.getElementById('kpiActiveDispatches').textContent = kpis.activeDispatches;
    document.getElementById('kpiTotalBookingsSub').textContent = `Total: ${kpis.totalBookings} • Today: ${kpis.todayBookings}`;
    document.getElementById('kpiCodPending').textContent = formatPkr(kpis.codPendingPkr);
    document.getElementById('kpiCodPendingCount').textContent = `${kpis.codPendingCount} bookings unpaid`;
    document.getElementById('kpiRevenueCollected').textContent = formatPkr(kpis.revenueCollectedPkr);
    document.getElementById('kpiProsOnline').textContent = `${kpis.onlinePros} online`;
    document.getElementById('kpiProsTotal').textContent = `Total roster: ${kpis.totalPros}`;
    document.getElementById('kpiInboxCount').textContent = kpis.newLocalityRequests + kpis.pendingReviews;
    document.getElementById('kpiInboxSub').textContent = `${kpis.newLocalityRequests} leads • ${kpis.pendingReviews} reviews`;
  }

  async function loadBookings() {
    const status = document.getElementById('filterBookingStatus')?.value || 'ALL';
    const mode = document.getElementById('filterBookingMode')?.value || 'ALL';
    const q = document.getElementById('filterBookingQuery')?.value?.trim() || '';
    const params = new URLSearchParams({ status, mode });
    if (q) params.set('q', q);

    const container = document.getElementById('adminBookingsList');
    container.innerHTML = '<div class="bg-white border border-[#e5e7eb] rounded-2xl p-6 text-xs text-gray-500">Loading bookings...</div>';

    const { bookings } = await api('/api/admin/bookings?' + params.toString());
    STATE.bookings = bookings;

    if (!bookings.length) {
      container.innerHTML = '<div class="bg-white border border-[#e5e7eb] rounded-2xl p-8 text-center text-sm text-gray-500">No bookings match the current filter.</div>';
      return;
    }

    container.innerHTML = bookings.map((b) => {
      const taskPills = (b.tasks || []).map((t) => `<span class="hk-pill hk-pill-xs">${SVG_SPARKLE}<span>${esc(t.serviceName)}</span></span>`).join(' ');
      const proOpts = ['<option value="">Unassigned</option>']
        .concat(STATE.pros.map((p) => `<option value="${esc(p.id)}" ${b.pro && b.pro.id === p.id ? 'selected' : ''}>${esc(p.fullName)} (${esc(formatLabel(p.availability))})</option>`))
        .join('');
      const statusOpts = STATUS_OPTIONS.map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${formatLabel(s)}</option>`).join('');
      const payStatus = b.payment ? b.payment.status : 'PENDING';
      const canCollectCod = payStatus !== 'PAID' && b.status !== 'CANCELLED';

      return `
        <article class="bg-white border border-zinc-200 rounded-2xl p-4 sm:p-5 space-y-3" data-booking-id="${esc(b.id)}">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="hk-pill hk-pill-xs font-semibold">${esc(b.orderCode)}</span>
                <span class="hk-pill hk-pill-xs">${statusIcon(b.status)}<span>${esc(formatLabel(b.status))}</span></span>
                <span class="hk-pill hk-pill-xs">${modeIcon(b.mode)}<span>${esc(formatLabel(b.mode))} · ${esc(b.durationCode)}</span></span>
                <span class="hk-pill hk-pill-xs font-mono">${SVG_PIN}<span>${esc(b.safetyPin)}</span></span>
              </div>
              <p class="text-xs text-zinc-700">
                <strong class="font-semibold text-zinc-900">${esc(b.customerName)}</strong> (${esc(b.customerPhone)}) · ${esc(b.society ? b.society.name : 'Lahore')} — ${esc(b.addressSnapshot)}
              </p>
              <p class="text-[11px] text-zinc-500">
                ${b.scheduledFor ? new Date(b.scheduledFor).toLocaleString() : 'Instant 15-min dispatch'} · ${new Date(b.createdAt).toLocaleString()}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-right space-y-1">
                <p class="text-base font-bold text-zinc-900">${formatPkr(b.totalPkr)}</p>
                <span class="hk-pill hk-pill-xs">
                  ${payStatus === 'PAID' ? statusIcon('PAID') : SVG_CASH}
                  <span>COD ${esc(formatLabel(payStatus))}${b.couponCode ? ` · ${esc(b.couponCode)}` : ''}</span>
                </span>
              </div>
              ${canCollectCod ? `<button type="button" data-action="collect-cod" data-id="${esc(b.id)}" class="hk-pill hk-pill-sm">${SVG_CASH}<span>Mark COD Paid</span></button>` : ''}
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5">${taskPills || '<span class="text-[11px] text-zinc-400">No tasks recorded</span>'}</div>

          <div class="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div class="flex flex-wrap items-center gap-2">
              <span class="hk-pill hk-pill-xs">${SVG_USER_CHECK}<span>Pro</span></span>
              <select data-action="assign-pro" data-id="${esc(b.id)}" class="text-xs font-medium px-3 py-1.5 rounded-full border border-zinc-200 bg-[#f4f4f5] text-zinc-900 focus:border-zinc-400 focus:outline-none">
                ${proOpts}
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="hk-pill hk-pill-xs">${SVG_TRUCK}<span>Dispatch</span></span>
              <select data-action="update-status" data-id="${esc(b.id)}" class="text-xs font-medium px-3 py-1.5 rounded-full border border-zinc-200 bg-[#f4f4f5] text-zinc-900 focus:border-zinc-400 focus:outline-none">
                ${statusOpts}
              </select>
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('[data-action="assign-pro"]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        if (!sel.value) return;
        try {
          await api(`/api/admin/bookings/${sel.dataset.id}/assign-pro`, {
            method: 'PATCH',
            body: JSON.stringify({ proId: sel.value }),
          });
          showToast('Professional assigned');
          await Promise.all([loadBookings(), loadDashboardKpis()]);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    container.querySelectorAll('[data-action="update-status"]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/admin/bookings/${sel.dataset.id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          showToast(`Status updated to ${sel.value}`);
          await Promise.all([loadBookings(), loadDashboardKpis()]);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    container.querySelectorAll('[data-action="collect-cod"]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/admin/bookings/${btn.dataset.id}/collect-cod`, { method: 'PATCH' });
          showToast('COD marked as PAID');
          await Promise.all([loadBookings(), loadDashboardKpis()]);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function loadProfessionals() {
    const { professionals } = await api('/api/admin/professionals');
    STATE.pros = professionals;

    const list = document.getElementById('adminProsList');
    if (!list) return;

    list.innerHTML = professionals.map((p) => {
      const verifOpts = VERIF_OPTIONS.map((v) => `<option value="${v}" ${p.verificationStatus === v ? 'selected' : ''}>${v}</option>`).join('');
      const availOpts = AVAIL_OPTIONS.map((a) => `<option value="${a}" ${p.availability === a ? 'selected' : ''}>${a}</option>`).join('');

      return `
        <article class="pro-card bg-white border border-zinc-200 hover:border-zinc-400 rounded-2xl p-4 space-y-3 transition-colors cursor-pointer" data-pro-card="${esc(p.id)}">
          <div class="flex items-start gap-3">
            <img src="${esc(p.photoUrl || '/brand/hero-team.png')}" alt="${esc(p.fullName)}" class="w-12 h-12 rounded-full object-cover border border-zinc-200 shrink-0">
            <div class="min-w-0 flex-1">
              <h3 class="text-sm font-semibold text-zinc-900 truncate">${esc(p.fullName)}</h3>
              <p class="text-xs text-zinc-500">${esc(p.phone)}</p>
              <p class="text-[11px] text-zinc-400">CNIC: ${esc(p.cnicNumber || 'Not added')} · ${esc(p.society ? p.society.name : 'All Lahore')}</p>
            </div>
            <span class="hk-pill hk-pill-xs">${statusIcon(p.availability)}<span>${esc(formatLabel(p.availability))}</span></span>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div class="flex flex-wrap gap-1.5">
              <span class="hk-pill hk-pill-xs">${SVG_STAR}<span>${Number(p.ratingAvg || 5).toFixed(1)} (${p.jobsCompleted || 0})</span></span>
              ${p.cnicDocUrl ? `<span class="hk-pill hk-pill-xs">${SVG_CHECK}<span>CNIC</span></span>` : '<span class="hk-pill hk-pill-xs text-zinc-400">No CNIC</span>'}
              ${p.policeDocUrl ? `<span class="hk-pill hk-pill-xs">${SVG_CHECK}<span>Police</span></span>` : '<span class="hk-pill hk-pill-xs text-zinc-400">No Police</span>'}
            </div>
            <button type="button" data-open-pro="${esc(p.id)}" class="hk-pill hk-pill-xs">View Details</button>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100" onclick="event.stopPropagation()">
            <div>
              <label class="block text-[10px] font-medium text-zinc-400 uppercase mb-1">Verification</label>
              <select data-pro-field="verificationStatus" data-id="${esc(p.id)}" class="pro-patch w-full text-xs font-medium px-2.5 py-1.5 rounded-full border border-zinc-200 bg-[#f4f4f5]">
                ${verifOpts}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-medium text-zinc-400 uppercase mb-1">Availability</label>
              <select data-pro-field="availability" data-id="${esc(p.id)}" class="pro-patch w-full text-xs font-medium px-2.5 py-1.5 rounded-full border border-zinc-200 bg-[#f4f4f5]">
                ${availOpts}
              </select>
            </div>
          </div>
        </article>
      `;
    }).join('');

    list.querySelectorAll('.pro-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('select') || e.target.closest('a')) return;
        openProDetailModal(card.dataset.proCard);
      });
    });

    list.querySelectorAll('.pro-patch').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/admin/professionals/${sel.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ [sel.dataset.proField]: sel.value }),
          });
          showToast('Professional updated');
          await Promise.all([loadProfessionals(), loadDashboardKpis()]);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function handleCreatePro(e) {
    e.preventDefault();
    const btn = document.getElementById('createProBtn');
    btn.disabled = true;
    try {
      await api('/api/admin/professionals', {
        method: 'POST',
        body: JSON.stringify({
          fullName: document.getElementById('proFullName').value.trim(),
          phone: document.getElementById('proPhone').value.trim(),
          cnicNumber: document.getElementById('proCnic').value.trim(),
          societyId: document.getElementById('proSocietyId').value || null,
          verificationStatus: document.getElementById('proVerifStatus').value,
          photoUrl: document.getElementById('proPhotoUrl').value.trim() || null,
          cnicDocUrl: document.getElementById('proCnicDocUrl').value.trim() || null,
          policeDocUrl: document.getElementById('proPoliceDocUrl').value.trim() || null,
        }),
      });
      e.target.reset();
      showToast('Professional added');
      await Promise.all([loadProfessionals(), loadDashboardKpis()]);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  async function loadPlans() {
    const { plans } = await api('/api/admin/plans');
    const container = document.getElementById('adminPlansList');
    container.innerHTML = plans.map((pl) => `
      <form class="plan-form border border-[#e5e7eb] rounded-xl p-3.5 bg-[#f9fafb] space-y-2" data-id="${esc(pl.id)}">
        <div class="flex items-center justify-between">
          <span class="text-xs font-extrabold text-[#111827]">${esc(pl.code)}</span>
          <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold">
            <input type="checkbox" name="isActive" ${pl.isActive ? 'checked' : ''} class="accent-[#D52A63]"> Active
          </label>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-[10px] text-gray-500">Label</label>
            <input type="text" name="label" value="${esc(pl.label)}" class="w-full text-xs px-2 py-1.5 rounded-lg border border-[#e5e7eb] bg-white">
          </div>
          <div>
            <label class="block text-[10px] text-gray-500">Strike PKR</label>
            <input type="number" name="originalPricePkr" value="${esc(pl.originalPricePkr)}" class="w-full text-xs px-2 py-1.5 rounded-lg border border-[#e5e7eb] bg-white">
          </div>
          <div>
            <label class="block text-[10px] text-gray-500">Price PKR</label>
            <input type="number" name="pricePkr" value="${esc(pl.pricePkr)}" class="w-full text-xs px-2 py-1.5 rounded-lg border border-[#e5e7eb] bg-white">
          </div>
        </div>
        <button type="submit" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--dark w-full">Save Plan</button>
      </form>
    `).join('');

    container.querySelectorAll('.plan-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api(`/api/admin/plans/${form.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              label: form.label.value.trim(),
              originalPricePkr: Number(form.originalPricePkr.value),
              pricePkr: Number(form.pricePkr.value),
              isActive: form.isActive.checked,
            }),
          });
          showToast('Duration plan saved');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function loadServices() {
    const { services } = await api('/api/admin/services');
    const container = document.getElementById('adminServicesList');
    container.innerHTML = services.map((s) => `
      <form class="service-form border border-[#e5e7eb] rounded-xl p-3 bg-[#f9fafb] flex flex-wrap items-center gap-2 justify-between" data-id="${esc(s.id)}">
        <div class="flex-1 min-w-[160px] space-y-1">
          <input type="text" name="name" value="${esc(s.name)}" class="w-full text-xs font-bold px-2.5 py-1.5 rounded-lg border border-[#e5e7eb] bg-white">
          <div class="flex gap-2">
            <input type="text" name="category" value="${esc(s.category)}" class="w-1/2 text-[11px] px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white">
            <input type="number" name="estimatedMinutes" value="${esc(s.estimatedMinutes)}" class="w-1/2 text-[11px] px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white" title="Minutes">
          </div>
        </div>
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1 text-[11px] font-semibold">
            <input type="checkbox" name="isActive" ${s.isActive ? 'checked' : ''} class="accent-[#D52A63]"> Live
          </label>
          <button type="submit" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--dark">Save</button>
        </div>
      </form>
    `).join('');

    container.querySelectorAll('.service-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api(`/api/admin/services/${form.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              name: form.name.value.trim(),
              category: form.category.value.trim(),
              estimatedMinutes: Number(form.estimatedMinutes.value),
              isActive: form.isActive.checked,
            }),
          });
          showToast('Service updated');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function loadCoupons() {
    const { coupons } = await api('/api/admin/coupons');
    const container = document.getElementById('adminCouponsList');
    container.innerHTML = coupons.map((c) => `
      <div class="bg-white border border-[#e5e7eb] rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
        <div>
          <span class="text-sm font-extrabold text-[#D52A63]">${esc(c.code)}</span>
          <p class="text-xs font-semibold text-[#111827]">${esc(c.title)}</p>
          <p class="text-[11px] text-gray-500">${esc(c.discountType)} ${esc(c.value)} • Min ${formatPkr(c.minOrderPkr)}${c.maxDiscountPkr ? ` • Max ${formatPkr(c.maxDiscountPkr)}` : ''}</p>
        </div>
        <button type="button" data-id="${esc(c.id)}" data-active="${!c.isActive}" class="coupon-toggle hk-pill hk-pill-sm">
          ${c.isActive ? statusIcon('PAID') : statusIcon('PENDING')}
          <span>${c.isActive ? 'Active' : 'Paused'}</span>
        </button>
      </div>
    `).join('');

    container.querySelectorAll('.coupon-toggle').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/admin/coupons/${btn.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isActive: btn.dataset.active === 'true' }),
          });
          showToast('Coupon updated');
          await loadCoupons();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function handleCreateCoupon(e) {
    e.preventDefault();
    try {
      await api('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: document.getElementById('cpnCode').value.trim().toUpperCase(),
          title: document.getElementById('cpnTitle').value.trim(),
          discountType: document.getElementById('cpnType').value,
          value: Number(document.getElementById('cpnValue').value),
          minOrderPkr: Number(document.getElementById('cpnMinOrder').value || 0),
        }),
      });
      e.target.reset();
      showToast('Coupon created');
      await loadCoupons();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function loadSocieties() {
    const { societies } = await api('/api/admin/societies');
    STATE.societies = societies;

    const proSocSel = document.getElementById('proSocietyId');
    if (proSocSel) {
      const currentVal = proSocSel.value;
      proSocSel.innerHTML = '<option value="">All Lahore</option>' + societies.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
      if (currentVal) proSocSel.value = currentVal;
    }

    const container = document.getElementById('adminSocietiesList');
    if (!container) return;

    container.innerHTML = societies.map((s) => `
      <div class="border border-[#e5e7eb] rounded-xl p-3 bg-[#f9fafb] flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-bold text-[#111827] truncate">${esc(s.name)}</p>
          <p class="text-[11px] text-gray-500">${esc(s.zone || 'Lahore')} • ${esc(s.city)}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-id="${esc(s.id)}" data-live="${!s.isLive}" class="soc-live-toggle hk-pill hk-pill-sm">
            ${s.isLive ? statusIcon('PAID') : statusIcon('PENDING')}
            <span>${s.isLive ? 'Live' : 'Paused'}</span>
          </button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.soc-live-toggle').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/admin/societies/${btn.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isLive: btn.dataset.live === 'true' }),
          });
          showToast('Society status updated');
          await loadSocieties();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function loadLocalityRequests() {
    const { requests } = await api('/api/admin/locality-requests');
    const container = document.getElementById('adminLeadsList');
    if (!requests.length) {
      container.innerHTML = '<p class="text-xs text-gray-500">No new locality expansion requests yet.</p>';
      return;
    }

    container.innerHTML = requests.map((r) => `
      <div class="border border-[#e5e7eb] rounded-xl p-3 bg-[#f9fafb] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p class="text-xs font-extrabold text-[#111827]">${esc(r.areaName)}${r.societyName ? ' (' + esc(r.societyName) + ')' : ''}, ${esc(r.city)}</p>
          <p class="text-[11px] text-gray-600">${esc(r.customerName ? r.customerName + ' • ' : '')}${esc(r.phone)}${r.email ? ' • ' + esc(r.email) : ''}</p>
        </div>
        <select data-id="${esc(r.id)}" class="lead-status text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#e5e7eb] bg-white">
          ${LEAD_STATUSES.map((st) => `<option value="${st}" ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select>
      </div>
    `).join('');

    container.querySelectorAll('.lead-status').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/admin/locality-requests/${sel.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          showToast('Locality lead updated');
          await loadDashboardKpis();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function loadReviews() {
    const { reviews } = await api('/api/admin/reviews');
    const container = document.getElementById('adminReviewsList');
    container.innerHTML = reviews.map((r) => `
      <article class="border border-[#e5e7eb] rounded-xl p-4 bg-[#f9fafb] space-y-2">
        <div class="flex items-center justify-between gap-2">
          <div>
            <p class="text-xs font-extrabold text-[#111827]">${esc(r.authorName)} <span class="text-gray-400 font-normal">(${esc(r.cityLabel)})</span></p>
            <p class="inline-flex items-center gap-1 text-xs text-amber-500 font-semibold">${SVG_STAR} <span>${r.rating || 5} / 5</span></p>
          </div>
          <div class="flex items-center gap-2 text-[11px] font-bold">
            <label class="inline-flex items-center gap-1 cursor-pointer">
              <input type="checkbox" data-id="${esc(r.id)}" data-field="isApproved" ${r.isApproved ? 'checked' : ''} class="rev-toggle accent-emerald-600"> Approved
            </label>
            <label class="inline-flex items-center gap-1 cursor-pointer">
              <input type="checkbox" data-id="${esc(r.id)}" data-field="isFeatured" ${r.isFeatured ? 'checked' : ''} class="rev-toggle accent-[#D52A63]"> Featured
            </label>
          </div>
        </div>
        <p class="text-xs text-gray-700 leading-relaxed">"${esc(r.comment)}"</p>
      </article>
    `).join('');

    container.querySelectorAll('.rev-toggle').forEach((chk) => {
      chk.addEventListener('change', async () => {
        try {
          await api(`/api/admin/reviews/${chk.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ [chk.dataset.field]: chk.checked }),
          });
          showToast('Review moderation saved');
          await loadDashboardKpis();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  function renderDocPreview(label, url) {
    if (!url) {
      return `
        <div class="p-3 rounded-xl border border-dashed border-gray-300 bg-gray-50 text-center text-[11px] text-gray-400">
          ${esc(label)}: Not uploaded yet
        </div>`;
    }
    const isPdf = /\.pdf(\?|$)/i.test(url);
    return `
      <div class="p-3 rounded-xl border border-[#e5e7eb] bg-[#f9fafb] space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold text-[#111827]">${esc(label)}</span>
          <a href="${esc(url)}" target="_blank" rel="noopener" class="text-[11px] font-semibold text-[#D52A63] hover:underline">Open Full</a>
        </div>
        ${isPdf
          ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="inline-flex items-center justify-center gap-1.5 w-full py-6 rounded-lg bg-white border border-[#e5e7eb] text-xs font-semibold text-[#0f7488]">${SVG_FILE}<span>View PDF Document</span></a>`
          : `<a href="${esc(url)}" target="_blank" rel="noopener" class="block"><img src="${esc(url)}" alt="${esc(label)}" class="w-full h-36 object-cover rounded-lg border border-[#e5e7eb] bg-white"></a>`}
      </div>`;
  }

  async function openProDetailModal(proId) {
    const modal = document.getElementById('proDetailModal');
    const body = document.getElementById('proDetailBody');
    if (!modal || !body) return;
    body.innerHTML = '<p class="text-xs text-gray-500">Loading complete professional details...</p>';
    modal.classList.add('open');

    try {
      const { professional: p } = await api(`/api/admin/professionals/${proId}`);
      document.getElementById('proDetailAvatar').src = p.photoUrl || '/brand/Character.png';
      document.getElementById('proDetailTitle').textContent = p.fullName;
      document.getElementById('proDetailSub').textContent = `${p.phone} • CNIC: ${p.cnicNumber || 'N/A'} • ${p.society ? p.society.name : 'All Lahore'}`;

      const socOpts = '<option value="">All Lahore</option>' +
        STATE.societies.map((s) => `<option value="${esc(s.id)}" ${p.societyId === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('');

      const recentJobsHtml = (p.bookings || []).length
        ? p.bookings.map((b) => `
          <div class="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
            <div>
              <span class="font-bold text-[#111827]">${esc(b.orderCode)}</span>
              <span class="text-gray-500 ml-1">${esc(b.society ? b.society.name : '')} · ${new Date(b.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-[#111827]">${formatPkr(b.totalPkr)}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadgeClass(b.status)}">${esc(b.status)}</span>
            </div>
          </div>
        `).join('')
        : '<p class="text-xs text-gray-400">No bookings assigned yet.</p>';

      body.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
            <p class="text-[10px] font-bold uppercase text-gray-400">Status</p>
            <p class="text-xs font-extrabold text-[#111827] mt-0.5">${esc(p.verificationStatus)}</p>
          </div>
          <div class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
            <p class="text-[10px] font-bold uppercase text-gray-400">Availability</p>
            <p class="text-xs font-extrabold text-[#2AB9D5] mt-0.5">${esc(p.availability)}</p>
          </div>
          <div class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
            <p class="text-[10px] font-semibold uppercase text-gray-400">Rating</p>
            <p class="inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#D52A63] mt-0.5">${SVG_STAR}<span>${Number(p.ratingAvg || 5).toFixed(2)}</span></p>
          </div>
          <div class="p-3 rounded-xl bg-[#f9fafb] border border-[#e5e7eb]">
            <p class="text-[10px] font-bold uppercase text-gray-400">Bookings</p>
            <p class="text-xs font-extrabold text-[#111827] mt-0.5">${p._count?.bookings || p.jobsCompleted || 0}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${renderDocPreview('CNIC Scan', p.cnicDocUrl)}
          ${renderDocPreview('Police Verification Certificate', p.policeDocUrl)}
        </div>

        <form id="editProDetailForm" class="p-4 rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] space-y-3">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#111827]">Edit Professional Details</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Full Name</label>
              <input type="text" name="fullName" value="${esc(p.fullName)}" required class="w-full text-xs px-3 py-2 rounded-xl border border-[#e5e7eb] bg-white">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Phone</label>
              <input type="text" name="phone" value="${esc(p.phone)}" required class="w-full text-xs px-3 py-2 rounded-xl border border-[#e5e7eb] bg-white">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">CNIC Number</label>
              <input type="text" name="cnicNumber" value="${esc(p.cnicNumber || '')}" class="w-full text-xs px-3 py-2 rounded-xl border border-[#e5e7eb] bg-white">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Primary Society</label>
              <select name="societyId" class="w-full text-xs px-3 py-2 rounded-xl border border-[#e5e7eb] bg-white">${socOpts}</select>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Update Photo</label>
              <input type="file" accept="image/*" data-edit-pro-upload="photoUrl" class="block w-full text-[11px] text-gray-500">
              <input type="url" name="photoUrl" value="${esc(p.photoUrl || '')}" class="mt-1 w-full text-[11px] px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Update CNIC Scan</label>
              <input type="file" accept="image/*,.pdf" data-edit-pro-upload="cnicDocUrl" class="block w-full text-[11px] text-gray-500">
              <input type="url" name="cnicDocUrl" value="${esc(p.cnicDocUrl || '')}" class="mt-1 w-full text-[11px] px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-500 mb-1">Update Police Doc</label>
              <input type="file" accept="image/*,.pdf" data-edit-pro-upload="policeDocUrl" class="block w-full text-[11px] text-gray-500">
              <input type="url" name="policeDocUrl" value="${esc(p.policeDocUrl || '')}" class="mt-1 w-full text-[11px] px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white">
            </div>
          </div>
          <button type="submit" class="hk-portal-pill hk-portal-pill--primary w-full">Save Complete Details</button>
        </form>

        <div class="space-y-2">
          <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#111827]">Recent Dispatches</h4>
          ${recentJobsHtml}
        </div>
      `;

      body.querySelectorAll('[data-edit-pro-upload]').forEach((inp) => {
        inp.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const folder = inp.dataset.editProUpload === 'photoUrl' ? 'pro-photos' : 'pro-docs';
            const url = await uploadToBlob(file, folder);
            const field = body.querySelector(`[name="${inp.dataset.editProUpload}"]`);
            if (field) field.value = url;
            showToast('Document uploaded');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      document.getElementById('editProDetailForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        try {
          await api(`/api/admin/professionals/${p.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              fullName: form.fullName.value.trim(),
              phone: form.phone.value.trim(),
              cnicNumber: form.cnicNumber.value.trim() || null,
              societyId: form.societyId.value || null,
              photoUrl: form.photoUrl.value.trim() || null,
              cnicDocUrl: form.cnicDocUrl.value.trim() || null,
              policeDocUrl: form.policeDocUrl.value.trim() || null,
            }),
          });
          showToast('Professional details updated');
          await loadProfessionals();
          await openProDetailModal(p.id);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    } catch (err) {
      body.innerHTML = `<p class="text-xs text-red-600 font-semibold">${esc(err.message)}</p>`;
    }
  }

  async function loadAdminsTab() {
    if (STATE.user) {
      document.getElementById('myAdminName').value = STATE.user.name || '';
      document.getElementById('myAdminEmail').value = STATE.user.email || '';
      document.getElementById('myAdminPhone').value = STATE.user.phone || '';
      document.getElementById('myAdminAvatarUrl').value = STATE.user.avatarUrl || '';
      document.getElementById('myAdminAvatarPreview').src = STATE.user.avatarUrl || '/brand/Character.png';
    }

    const { admins } = await api('/api/admin/admins');
    const list = document.getElementById('adminTeamList');
    if (!list) return;

    list.innerHTML = admins.map((a) => `
      <form class="admin-team-form bg-white border border-[#e5e7eb] rounded-2xl p-4 shadow-sm space-y-3" data-id="${esc(a.id)}">
        <div class="flex items-center gap-3">
          <img src="${esc(a.avatarUrl || '/brand/Character.png')}" alt="${esc(a.name)}" class="team-avatar-preview w-12 h-12 rounded-full object-cover border border-[#e5e7eb] shrink-0">
          <div class="min-w-0 flex-1">
            <p class="text-sm font-extrabold text-[#111827] truncate">${esc(a.name)}</p>
            <p class="text-[11px] text-gray-500 truncate">${esc(a.email)}</p>
          </div>
          <span class="hk-pill hk-pill-xs">${SVG_USER_CHECK}<span>${esc(formatLabel(a.role))}</span></span>
        </div>
        <div>
          <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Update Photo</label>
          <input type="file" accept="image/*" class="team-avatar-file block w-full text-[11px] text-gray-500">
          <input type="hidden" name="avatarUrl" value="${esc(a.avatarUrl || '')}">
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Name</label>
            <input type="text" name="name" value="${esc(a.name)}" class="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#e5e7eb]">
          </div>
          <div>
            <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Phone</label>
            <input type="tel" name="phone" value="${esc(a.phone || '')}" placeholder="+92..." class="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#e5e7eb]">
          </div>
        </div>
        <div>
          <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Email</label>
          <input type="email" name="email" value="${esc(a.email)}" class="w-full text-xs px-2.5 py-1.5 rounded-xl border border-[#e5e7eb]">
        </div>
        <div class="flex items-center gap-2 pt-2 border-t border-[#e5e7eb]">
          <select name="role" class="flex-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#e5e7eb] bg-white">
            <option value="ADMIN" ${a.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
            <option value="DISPATCHER" ${a.role === 'DISPATCHER' ? 'selected' : ''}>DISPATCHER</option>
            <option value="CUSTOMER">REVOKE TO CUSTOMER</option>
          </select>
          <button type="submit" class="hk-portal-pill hk-portal-pill-sm hk-portal-pill--dark">Save</button>
        </div>
      </form>
    `).join('');

    list.querySelectorAll('.team-avatar-file').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const form = inp.closest('.admin-team-form');
        try {
          const url = await uploadToBlob(file, 'admins');
          form.avatarUrl.value = url;
          const img = form.querySelector('.team-avatar-preview');
          if (img) img.src = url;
          showToast('Photo uploaded — click Save to apply');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    list.querySelectorAll('.admin-team-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const res = await api(`/api/admin/admins/${form.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              name: form.name.value.trim(),
              phone: form.phone.value.trim(),
              email: form.email.value.trim(),
              avatarUrl: form.avatarUrl.value.trim() || null,
              role: form.role.value,
            }),
          });
          if (STATE.user && res.admin?.id === STATE.user.id) {
            STATE.user = res.admin;
            renderHeaderUser(STATE.user, true);
            renderAdminBanner(STATE.user);
          }
          showToast('Admin profile updated');
          await loadAdminsTab();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function handleSaveMyAdminProfile(e) {
    e.preventDefault();
    const btn = document.getElementById('saveMyAdminBtn');
    const statusEl = document.getElementById('myAdminStatus');
    btn.disabled = true;
    try {
      const data = await api('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: document.getElementById('myAdminName').value.trim(),
          phone: document.getElementById('myAdminPhone').value.trim(),
          avatarUrl: document.getElementById('myAdminAvatarUrl').value.trim(),
        }),
      });
      STATE.user = data.user;
      renderHeaderUser(STATE.user, true);
      renderAdminBanner(STATE.user);
      if (statusEl) {
        statusEl.textContent = 'Admin profile saved!';
        statusEl.className = 'md:col-span-4 text-xs font-semibold text-emerald-700';
      }
      showToast('Your admin profile is saved');
      await loadAdminsTab();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.className = 'md:col-span-4 text-xs font-semibold text-red-600';
      }
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  async function handleCreateAdmin(e) {
    e.preventDefault();
    const btn = document.getElementById('createAdminBtn');
    const statusEl = document.getElementById('createAdminStatus');
    btn.disabled = true;
    try {
      await api('/api/admin/admins', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('newAdminName').value.trim(),
          email: document.getElementById('newAdminEmail').value.trim(),
          phone: document.getElementById('newAdminPhone').value.trim(),
          role: document.getElementById('newAdminRole').value,
          avatarUrl: document.getElementById('newAdminAvatarUrl').value.trim() || null,
        }),
      });
      e.target.reset();
      if (statusEl) {
        statusEl.textContent = 'Admin team member saved!';
        statusEl.className = 'sm:col-span-2 md:col-span-6 text-xs font-semibold text-emerald-700';
      }
      showToast('Admin team member saved');
      await loadAdminsTab();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.className = 'sm:col-span-2 md:col-span-6 text-xs font-semibold text-red-600';
      }
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
