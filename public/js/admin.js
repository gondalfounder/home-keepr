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

  async function init() {
    try {
      const me = await api('/api/auth/me');
      document.getElementById('adminLoadingGate').classList.add('hidden');

      if (!me.authenticated || !me.user) {
        document.getElementById('adminLoginGate').classList.remove('hidden');
        return;
      }

      const hdr = document.getElementById('adminHeaderUser');
      if (hdr) {
        hdr.innerHTML = `
          <span class="hidden md:inline text-xs font-semibold text-gray-700">${esc(me.user.name)}</span>
          <button type="button" id="adminLogoutBtn" class="px-3 py-1.5 rounded-full border border-[#e5e7eb] text-xs font-bold text-gray-700 hover:border-[#D52A63] hover:text-[#D52A63]">Sign out</button>
        `;
        document.getElementById('adminLogoutBtn')?.addEventListener('click', logout);
      }

      if (!me.isAdmin) {
        document.getElementById('deniedUserEmail').textContent = me.user.email || '';
        document.getElementById('adminDeniedGate').classList.remove('hidden');
        document.getElementById('deniedLogoutBtn')?.addEventListener('click', logout);
        return;
      }

      STATE.user = me.user;
      document.getElementById('adminDashboard').classList.remove('hidden');
      bindEvents();
      await loadAllCore();
    } catch (err) {
      document.getElementById('adminLoadingGate').innerHTML = `<p class="text-sm text-red-600 font-semibold">${esc(err.message)}</p>`;
    }
  }

  function bindEvents() {
    document.querySelectorAll('.admin-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.adminTab));
    });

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
          showToast('Uploaded to Vercel Blob');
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
    if (!res.ok) throw new Error(data.error || 'Blob upload failed');
    return data.url;
  }

  async function switchTab(tab) {
    STATE.activeTab = tab;
    document.querySelectorAll('.admin-tab').forEach((btn) => {
      const active = btn.dataset.adminTab === tab;
      btn.className = active
        ? 'admin-tab px-4 py-2 rounded-full text-xs font-bold bg-[#D52A63] text-white'
        : 'admin-tab px-4 py-2 rounded-full text-xs font-bold bg-white border border-[#e5e7eb] text-gray-700 hover:border-[#D52A63]';
    });
    document.querySelectorAll('.admin-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`panel-${tab}`)?.classList.remove('hidden');

    if (tab === 'bookings') await loadBookings();
    if (tab === 'professionals') await loadProfessionals();
    if (tab === 'catalog') await Promise.all([loadPlans(), loadServices()]);
    if (tab === 'coupons') await loadCoupons();
    if (tab === 'societies') await Promise.all([loadLocalityRequests(), loadSocieties()]);
    if (tab === 'reviews') await loadReviews();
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
      const taskPills = (b.tasks || []).map((t) => `<span class="px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700">${esc(t.serviceName)}</span>`).join(' ');
      const proOpts = ['<option value="">Unassigned</option>']
        .concat(STATE.pros.map((p) => `<option value="${esc(p.id)}" ${b.pro && b.pro.id === p.id ? 'selected' : ''}>${esc(p.fullName)} (${esc(p.availability)})</option>`))
        .join('');
      const statusOpts = STATUS_OPTIONS.map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('');
      const payStatus = b.payment ? b.payment.status : 'PENDING';
      const canCollectCod = payStatus !== 'PAID' && b.status !== 'CANCELLED';

      return `
        <article class="bg-white border border-[#e5e7eb] rounded-2xl p-4 sm:p-5 shadow-sm space-y-3" data-booking-id="${esc(b.id)}">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-extrabold text-[#111827]">${esc(b.orderCode)}</span>
                <span class="px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusBadgeClass(b.status)}">${esc(b.status)}</span>
                <span class="px-2 py-0.5 rounded-full bg-[#2AB9D5]/10 text-[#0f7488] text-[11px] font-bold">${esc(b.mode)} • ${esc(b.durationCode)}</span>
                <span class="px-2 py-0.5 rounded-full bg-gray-100 text-[#111827] text-[11px] font-bold">PIN: ${esc(b.safetyPin)}</span>
              </div>
              <p class="text-xs text-gray-700">
                <strong>${esc(b.customerName)}</strong> (${esc(b.customerPhone)}) • ${esc(b.society ? b.society.name : 'Lahore')} — ${esc(b.addressSnapshot)}
              </p>
              <p class="text-[11px] text-gray-500">
                Scheduled: ${b.scheduledFor ? new Date(b.scheduledFor).toLocaleString() : 'Instant 15-min dispatch'} • Created: ${new Date(b.createdAt).toLocaleString()}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-right mr-2">
                <p class="text-base font-extrabold text-[#111827]">${formatPkr(b.totalPkr)}</p>
                <p class="text-[11px] ${payStatus === 'PAID' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-semibold'}">
                  COD ${esc(payStatus)}${b.couponCode ? ` (${esc(b.couponCode)})` : ''}
                </p>
              </div>
              ${canCollectCod ? `<button type="button" data-action="collect-cod" data-id="${esc(b.id)}" class="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">Mark COD Paid</button>` : ''}
            </div>
          </div>

          <div class="flex flex-wrap gap-1.5">${taskPills || '<span class="text-[11px] text-gray-400">No tasks recorded</span>'}</div>

          <div class="pt-3 border-t border-[#e5e7eb] flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div class="flex flex-wrap items-center gap-2">
              <label class="text-[11px] font-bold text-gray-500">Assign Pro:</label>
              <select data-action="assign-pro" data-id="${esc(b.id)}" class="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#e5e7eb] bg-white focus:border-[#D52A63] focus:outline-none">
                ${proOpts}
              </select>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label class="text-[11px] font-bold text-gray-500">Dispatch Status:</label>
              <select data-action="update-status" data-id="${esc(b.id)}" class="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#e5e7eb] bg-white focus:border-[#D52A63] focus:outline-none">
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
        <article class="bg-white border border-[#e5e7eb] rounded-2xl p-4 shadow-sm space-y-3">
          <div class="flex items-start gap-3">
            <img src="${esc(p.photoUrl || '/brand/Character.png')}" alt="${esc(p.fullName)}" class="w-12 h-12 rounded-full object-cover border border-[#e5e7eb] shrink-0">
            <div class="min-w-0 flex-1">
              <h3 class="text-sm font-extrabold text-[#111827] truncate">${esc(p.fullName)}</h3>
              <p class="text-xs text-gray-500">${esc(p.phone)}</p>
              <p class="text-[11px] text-gray-400">CNIC: ${esc(p.cnicNumber)} • ${esc(p.society ? p.society.name : 'All Lahore')}</p>
            </div>
            <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusBadgeClass(p.availability)}">${esc(p.availability)}</span>
          </div>

          <div class="flex flex-wrap gap-2 text-[11px]">
            <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold">★ ${Number(p.ratingAvg || 5).toFixed(1)} (${p.jobsCompleted || 0} jobs)</span>
            ${p.cnicDocUrl ? `<a href="${esc(p.cnicDocUrl)}" target="_blank" rel="noopener" class="px-2 py-0.5 rounded bg-[#2AB9D5]/10 text-[#0f7488] font-bold hover:underline">CNIC Doc ↗</a>` : ''}
            ${p.policeDocUrl ? `<a href="${esc(p.policeDocUrl)}" target="_blank" rel="noopener" class="px-2 py-0.5 rounded bg-[#D52A63]/10 text-[#D52A63] font-bold hover:underline">Police Doc ↗</a>` : ''}
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-[#e5e7eb]">
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Verification</label>
              <select data-pro-field="verificationStatus" data-id="${esc(p.id)}" class="pro-patch w-full text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#e5e7eb] bg-white">
                ${verifOpts}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Availability</label>
              <select data-pro-field="availability" data-id="${esc(p.id)}" class="pro-patch w-full text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#e5e7eb] bg-white">
                ${availOpts}
              </select>
            </div>
          </div>
        </article>
      `;
    }).join('');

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
        <button type="submit" class="w-full py-1.5 rounded-lg bg-[#111827] text-white text-[11px] font-bold hover:bg-[#D52A63] transition-colors">Save Plan</button>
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
          <button type="submit" class="px-3 py-1.5 rounded-lg bg-[#111827] text-white text-[11px] font-bold hover:bg-[#D52A63]">Save</button>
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
        <button type="button" data-id="${esc(c.id)}" data-active="${!c.isActive}" class="coupon-toggle px-3 py-1.5 rounded-full text-[11px] font-bold border ${c.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'}">
          ${c.isActive ? 'Active' : 'Paused'}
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
          <p class="text-xs font-extrabold text-[#111827] truncate">${esc(s.name)}</p>
          <p class="text-[11px] text-gray-500">${esc(s.zone)} • ${esc(s.city)}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <label class="cursor-pointer px-2 py-1 rounded-lg border border-[#e5e7eb] bg-white text-[10px] font-bold hover:border-[#2AB9D5]" title="Upload logo to Vercel Blob">
            Logo ⬆
            <input type="file" accept="image/*" class="hidden soc-logo-upload" data-id="${esc(s.id)}">
          </label>
          <button type="button" data-id="${esc(s.id)}" data-live="${!s.isLive}" class="soc-live-toggle px-2.5 py-1 rounded-full text-[11px] font-bold border ${s.isLive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'}">
            ${s.isLive ? 'Live' : 'Paused'}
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

    container.querySelectorAll('.soc-logo-upload').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const url = await uploadToBlob(file, 'societies');
          await api(`/api/admin/societies/${inp.dataset.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ logoUrl: url }),
          });
          showToast('Society logo uploaded to Blob');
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
            <p class="text-xs text-amber-500 font-bold">${'★'.repeat(r.rating || 5)}</p>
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

  document.addEventListener('DOMContentLoaded', init);
})();
