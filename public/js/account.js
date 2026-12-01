document.addEventListener('DOMContentLoaded', async () => {
  const signedOutView = document.getElementById('signedOutView');
  const dashboard = document.getElementById('accountDashboard');
  const headerActions = document.getElementById('accountHeaderActions');

  let bookingsCache = [];
  let societiesCache = [];

  function fmtRs(n) {
    return 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
  }

  async function init() {
    const meResp = await fetch('/api/auth/me', { credentials: 'include' });
    const me = await meResp.json();

    if (!me.authenticated || !me.user) {
      signedOutView.classList.remove('hidden');
      return;
    }

    dashboard.classList.remove('hidden');
    document.getElementById('acctName').textContent = me.user.name;
    document.getElementById('acctEmail').textContent = me.user.email;
    document.getElementById('acctPhoneInput').value = me.user.phone || '';
    if (me.user.avatarUrl) document.getElementById('acctAvatar').src = me.user.avatarUrl;

    headerActions.innerHTML = `
      ${me.isAdmin ? '<a href="/admin" class="px-3 py-1.5 rounded-full bg-[#111827] text-white text-xs font-bold">Admin Panel</a>' : ''}
      <button id="acctLogoutBtn" type="button" class="px-3 py-1.5 rounded-full border border-[#e5e7eb] text-xs font-semibold text-gray-700 hover:border-[#D52A63]">Logout</button>
    `;
    document.getElementById('acctLogoutBtn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      window.location.href = '/';
    });

    await Promise.all([loadCatalog(), loadBookings(), loadAddresses()]);
    setInterval(loadBookings, 10000);
  }

  async function loadCatalog() {
    const r = await fetch('/api/catalog');
    const d = await r.json();
    societiesCache = d.societies || [];
    const sel = document.getElementById('addrSociety');
    if (sel) {
      sel.innerHTML = '<option value="">Select Lahore Society...</option>' +
        societiesCache.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
    }
  }

  async function loadBookings() {
    const r = await fetch('/api/bookings/my', { credentials: 'include' });
    if (!r.ok) return;
    const d = await r.json();
    bookingsCache = d.bookings || [];
    renderBookings();
    renderRecurring();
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
          <a href="/" class="btn-primary text-xs font-bold">Book Your First Service</a>
        </div>`;
      return;
    }

    wrap.innerHTML = bookingsCache.map((b) => {
      const canCancel = ['PENDING', 'ASSIGNED', 'EN_ROUTE'].includes(b.status);
      const canReview = b.status === 'COMPLETED' && !b.review;
      const tasksList = (b.tasks || []).map((t) => t.serviceName).join(', ');
      return `
        <div class="bg-white border border-[#e5e7eb] rounded-2xl p-5 shadow-sm space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-sm font-bold text-[#111827]">${b.orderCode}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadgeColor(b.status)}">${b.status}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">${b.mode}</span>
              </div>
              <p class="text-xs text-gray-500 mt-1">${b.addressSnapshot}</p>
              <p class="text-xs text-gray-700 mt-1"><b>Tasks:</b> ${tasksList} (${b.durationCode})</p>
            </div>
            <div class="text-right">
              <p class="text-lg font-extrabold text-[#111827]">${fmtRs(b.totalPkr)}</p>
              <p class="text-[11px] text-gray-500">COD (${b.payment?.status || 'PENDING'})</p>
              <p class="text-xs font-mono font-bold text-[#D52A63] mt-1">PIN: ${b.safetyPin}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#e5e7eb] text-xs">
            <div>
              ${b.pro ? `<span class="font-semibold text-[#111827]">Pro: ${b.pro.fullName}</span> · <span class="text-[#2AB9D5] font-semibold">${Number(b.pro.ratingAvg).toFixed(2)} ★</span>` : '<span class="text-gray-500">Pro assignment pending</span>'}
            </div>
            <div class="flex items-center gap-2">
              <a href="/" class="px-3 py-1.5 rounded-lg border border-[#e5e7eb] hover:border-[#D52A63] font-semibold">Book Again</a>
              ${canCancel ? `<button type="button" data-cancel="${b.orderCode}" class="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold">Cancel</button>` : ''}
            </div>
          </div>

          ${canReview ? `
            <form class="review-submit-form pt-3 border-t border-[#e5e7eb] flex flex-col sm:flex-row gap-2" data-booking-id="${b.id}">
              <select name="rating" class="text-xs p-2 rounded-lg border border-[#e5e7eb]">
                <option value="5">5 ★ Excellent</option>
                <option value="4">4 ★ Good</option>
                <option value="3">3 ★ Okay</option>
              </select>
              <input type="text" name="comment" placeholder="Share how your Home Keepr Pro did..." required class="flex-1 text-xs p-2 rounded-lg border border-[#e5e7eb]">
              <button type="submit" class="px-4 py-2 rounded-lg bg-[#D52A63] text-white text-xs font-bold">Submit Review</button>
            </form>
          ` : b.review ? `<p class="text-xs text-emerald-700 pt-2 border-t border-[#e5e7eb]">✓ Reviewed (${b.review.rating} ★): "${b.review.comment}"</p>` : ''}
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-cancel]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.getAttribute('data-cancel');
        await fetch(`/api/bookings/${encodeURIComponent(code)}/cancel`, { method: 'PATCH', credentials: 'include' });
        loadBookings();
      });
    });

    wrap.querySelectorAll('.review-submit-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const bookingId = form.getAttribute('data-booking-id');
        const rating = form.querySelector('[name="rating"]').value;
        const comment = form.querySelector('[name="comment"]').value;
        await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ bookingId, rating, comment }),
        });
        loadBookings();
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
              <span class="font-bold text-sm text-[#111827]">${b.orderCode} · ${b.durationCode}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#2AB9D5]/10 text-[#2AB9D5]">${rp.planStatus}</span>
            </div>
            <p class="text-xs text-gray-600 mt-1">Days: ${(rp.daysOfWeek || []).join(', ')} at ${rp.startTime} · ${rp.visitsCompleted}/${rp.totalVisits} visits</p>
            <p class="text-xs text-gray-500 mt-0.5">${b.addressSnapshot}</p>
          </div>
          <div class="flex gap-2">
            ${rp.planStatus === 'ACTIVE' ? `<button type="button" data-rec="${rp.id}" data-status="PAUSED" class="px-3 py-1.5 rounded-lg border border-[#e5e7eb] text-xs font-semibold">Pause</button>` : ''}
            ${rp.planStatus === 'PAUSED' ? `<button type="button" data-rec="${rp.id}" data-status="ACTIVE" class="px-3 py-1.5 rounded-lg bg-[#D52A63] text-white text-xs font-semibold">Resume</button>` : ''}
            ${rp.planStatus !== 'CANCELLED' ? `<button type="button" data-rec="${rp.id}" data-status="CANCELLED" class="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold">Cancel Plan</button>` : ''}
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
          <span class="text-xs font-bold text-[#D52A63] uppercase">${a.label} ${a.isDefault ? '· Default' : ''}</span>
          <p class="text-sm font-semibold text-[#111827]">${a.houseStreet}</p>
          <p class="text-xs text-gray-500">${a.society?.name || ''}, Lahore</p>
        </div>
        <button type="button" data-del-addr="${a.id}" class="text-xs text-red-600 font-semibold hover:underline">Delete</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-del-addr]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await fetch(`/api/account/addresses/${btn.getAttribute('data-del-addr')}`, { method: 'DELETE', credentials: 'include' });
        loadAddresses();
      });
    });
  }

  document.getElementById('acctPhoneForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/auth/phone', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ phone: document.getElementById('acctPhoneInput').value }),
    });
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
    loadAddresses();
  });

  document.querySelectorAll('.acct-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.acct-tab').forEach((b) => {
        b.className = 'acct-tab px-4 py-2 rounded-full text-xs font-bold bg-white border border-[#e5e7eb] text-gray-700';
      });
      btn.className = 'acct-tab px-4 py-2 rounded-full text-xs font-bold bg-[#D52A63] text-white';
      const tab = btn.getAttribute('data-tab');
      document.getElementById('tabBookings').classList.toggle('hidden', tab !== 'bookings');
      document.getElementById('tabRecurring').classList.toggle('hidden', tab !== 'recurring');
      document.getElementById('tabAddresses').classList.toggle('hidden', tab !== 'addresses');
    });
  });

  init();
});
