/* =========================================
   NEEDERS NEST - Admin Consultant & Booking Management
   ========================================= */
(function () {
  if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
    return;
  }

  const consultantsBody = document.getElementById('adminConsultantsBody');
  const bookingsBody = document.getElementById('adminBookingsBody');
  if (!consultantsBody || !bookingsBody) return;

  let cache = {
    categories: [],
    consultants: [],
    availability: [],
    bookings: [],
    questions: [],
    reviews: []
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function photoUrl(path) {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('../')) return path;
    return '../' + path.replace(/^\/+/, '');
  }

  async function apiPost(payload, isFormData = false) {
    const csrf = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
    const opts = {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-CSRF-Token': csrf }
    };
    if (isFormData) {
      payload.append('csrf_token', csrf);
      opts.body = payload;
    } else {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    const res = await fetch('../api/admin/consultants.php', opts);
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showToast(data.error || 'Action failed.', 'warning');
      return false;
    }
    showToast(data.message || 'Saved!', 'success');
    await loadAll();
    return true;
  }

  function renderConsultants() {
    if (cache.consultants.length === 0) {
      consultantsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--grey-mid);padding:24px;">No consultants added yet. Click "+ Add Consultant" to create one.</td></tr>';
      return;
    }
    consultantsBody.innerHTML = cache.consultants.map(c => {
      const img = photoUrl(c.profile_photo);
      const avatar = img
        ? `<img src="${esc(img)}" alt="${esc(c.full_name)}" style="width:42px;height:42px;border-radius:10px;object-fit:cover;object-position:top center;">`
        : `<div style="width:42px;height:42px;border-radius:10px;background:var(--green-light);color:var(--green);display:flex;align-items:center;justify-content:center;font-weight:800;">${esc((c.full_name || 'C')[0])}</div>`;
      const isPub = c.status === 'published';
      const slotCount = cache.availability.filter(a => Number(a.consultant_id) === Number(c.id) && a.slot_status === 'available').length;
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:10px;">
              ${avatar}
              <div>
                <strong>${esc(c.full_name)}</strong>
                <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(c.designation)}</div>
              </div>
            </div>
          </td>
          <td><span class="aud-pill">${esc(c.category_name)}</span></td>
          <td>
            <div>${esc(c.qualification || '—')}</div>
            <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(c.experience || '')}</div>
          </td>
          <td>
            <div>${esc(c.consultation_fee || 'Not set')}${Number(c.free_initial_consultation) === 1 ? ' · <span style="color:var(--green);font-weight:700;">Free Initial</span>' : ''}</div>
            <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(c.consultation_modes)}</div>
          </td>
          <td>
            <button type="button" onclick="adminToggleConsultantStatus(${Number(c.id)})" style="background:none;border:none;cursor:pointer;">
              <span class="status-badge ${isPub ? 'status-active' : 'status-inactive'}">${isPub ? 'Published' : 'Unpublished'}</span>
            </button>
          </td>
          <td>
            <div class="action-btns">
              <button type="button" class="action-btn view" onclick="adminManageSlots(${Number(c.id)})" title="Manage Slots (${slotCount} available)">🗓</button>
              <button type="button" class="action-btn edit" onclick="adminEditConsultant(${Number(c.id)})" title="Edit">✏️</button>
              <button type="button" class="action-btn delete" onclick="adminDeleteConsultant(${Number(c.id)})" title="Delete">🗑</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function populateBookingFilters() {
    const sel = document.getElementById('adminBookingConsultantFilter');
    if (sel) {
      const current = sel.value;
      sel.innerHTML = '<option value="">All Consultants</option>' +
        cache.consultants.map(c => `<option value="${c.id}">${esc(c.full_name)}</option>`).join('');
      sel.value = current;
    }
  }

  function renderBookings() {
    const q = (document.getElementById('adminBookingSearch')?.value || '').toLowerCase().trim();
    const cid = document.getElementById('adminBookingConsultantFilter')?.value || '';
    const cat = document.getElementById('adminBookingCategoryFilter')?.value || '';
    const dt = document.getElementById('adminBookingDateFilter')?.value || '';
    const st = document.getElementById('adminBookingStatusFilter')?.value || '';

    const filtered = cache.bookings.filter(b => {
      if (q && !(b.student_name || '').toLowerCase().includes(q) && !(b.booking_reference || '').toLowerCase().includes(q)) return false;
      if (cid && String(b.consultant_id) !== cid) return false;
      if (cat && b.category_slug !== cat) return false;
      if (dt && b.booking_date !== dt) return false;
      if (st && b.booking_status !== st) return false;
      return true;
    });

    if (filtered.length === 0) {
      bookingsBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--grey-mid);padding:24px;">No consultation bookings match the selected filters.</td></tr>';
      return;
    }

    bookingsBody.innerHTML = filtered.map(b => {
      const cls = (b.booking_status === 'Confirmed' || b.booking_status === 'Completed')
        ? 'status-active'
        : (b.booking_status === 'Pending' ? 'status-pending' : 'status-inactive');
      return `
        <tr>
          <td><strong>${esc(b.booking_reference)}</strong></td>
          <td>
            <strong>${esc(b.student_name)}</strong>
            <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.contact_number)} · ${esc(b.email)}</div>
          </td>
          <td>
            <div>${esc(b.consultant_name)}</div>
            <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.category_name)}</div>
          </td>
          <td>
            <div>${esc(b.booking_date)}</div>
            <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.booking_time)}</div>
          </td>
          <td>${esc(b.consultation_mode)}<div style="font-size:0.74rem;color:var(--grey-mid)">${esc(b.consultation_type)}</div></td>
          <td><span class="status-badge ${cls}">${esc(b.booking_status)}</span></td>
          <td>
            <div class="action-btns">
              <button type="button" class="action-btn view" onclick="adminViewBooking(${Number(b.id)})" title="View Details">👁</button>
              <button type="button" class="action-btn edit" onclick="adminSetBookingStatus(${Number(b.id)}, 'Confirmed')" title="Confirm">✓</button>
              <button type="button" class="action-btn edit" onclick="adminSetBookingStatus(${Number(b.id)}, 'Completed')" title="Mark Completed">🏁</button>
              <button type="button" class="action-btn delete" onclick="adminSetBookingStatus(${Number(b.id)}, 'Rejected')" title="Reject">✕</button>
              <button type="button" class="action-btn delete" onclick="adminSetBookingStatus(${Number(b.id)}, 'Cancelled')" title="Cancel">🚫</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderQuestionsAndReviews() {
    const qList = document.getElementById('adminQuestionsList');
    if (qList) {
      qList.innerHTML = cache.questions.length
        ? cache.questions.map(q => `
            <div style="padding:12px;border-radius:var(--radius);background:var(--grey);font-size:0.84rem;">
              <div style="font-weight:700;color:var(--charcoal);">${esc(q.student_name)} (${esc(q.email)}) · <span style="color:var(--green);">${esc(q.consultant_name || 'General')}</span></div>
              <div style="margin:6px 0;color:var(--grey-dark);">${esc(q.question)}</div>
              <div style="display:flex;gap:8px;align-items:center;">
                <span class="aud-pill">${esc(q.status)}</span>
                ${q.status === 'pending' ? `<button type="button" class="btn btn-outline-green btn-sm" onclick="adminMarkQuestionAnswered(${Number(q.id)})">Mark Answered</button>` : ''}
              </div>
            </div>
          `).join('')
        : '<p style="color:var(--grey-mid);font-size:0.86rem;">No student questions yet.</p>';
    }

    const rList = document.getElementById('adminReviewsList');
    if (rList) {
      rList.innerHTML = cache.reviews.length
        ? cache.reviews.map(r => `
            <div style="padding:12px;border-radius:var(--radius);background:var(--grey);font-size:0.84rem;">
              <div style="font-weight:700;color:var(--charcoal);">${esc(r.student_name)} → ${esc(r.consultant_name)} (${'⭐'.repeat(Number(r.rating))})</div>
              <div style="margin:6px 0;color:var(--grey-dark);">${esc(r.review_text)}</div>
              <div style="display:flex;gap:8px;align-items:center;">
                <span class="aud-pill">${esc(r.status)}</span>
                <button type="button" class="btn btn-outline-green btn-sm" onclick="adminModerateReview(${Number(r.id)}, 'approved')">Approve</button>
                <button type="button" class="btn btn-outline btn-sm" style="color:#EF4444;border-color:#EF4444;" onclick="adminModerateReview(${Number(r.id)}, 'rejected')">Reject</button>
              </div>
            </div>
          `).join('')
        : '<p style="color:var(--grey-mid);font-size:0.86rem;">No consultant reviews yet.</p>';
    }
  }

  async function loadAll() {
    try {
      const res = await fetch('../api/admin/consultants.php', { credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok || !data.ok) return;
      cache = {
        categories: data.categories || [],
        consultants: data.consultants || [],
        availability: data.availability || [],
        bookings: data.bookings || [],
        questions: data.questions || [],
        reviews: data.reviews || []
      };
      const catSel = document.getElementById('consultantCategorySelect');
      if (catSel) {
        catSel.innerHTML = cache.categories.map(c => `<option value="${c.id}">${esc(c.category_name)}</option>`).join('');
      }
      renderConsultants();
      populateBookingFilters();
      renderBookings();
      renderQuestionsAndReviews();
    } catch (_) {}
  }

  function renderSlotsList(consultantId) {
    const listEl = document.getElementById('consultantSlotsList');
    if (!listEl) return;
    const slots = cache.availability.filter(s => Number(s.consultant_id) === Number(consultantId));
    listEl.innerHTML = slots.length
      ? slots.map(s => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--grey);border-radius:var(--radius);font-size:0.85rem;">
            <div><strong>${esc(s.available_date)}</strong> · ${esc(String(s.start_time).slice(0, 5))} - ${esc(String(s.end_time).slice(0, 5))} <span class="aud-pill">${esc(s.slot_status)}</span></div>
            <button type="button" class="action-btn delete" onclick="adminDeleteSlot(${Number(s.id)}, ${Number(consultantId)})">🗑</button>
          </div>
        `).join('')
      : '<p style="color:var(--grey-mid);font-size:0.85rem;">No time slots configured yet.</p>';
  }

  window.adminToggleConsultantStatus = (id) => apiPost({ action: 'toggle_consultant_status', id });
  window.adminDeleteConsultant = (id) => confirm('Delete this consultant and their availability?') && apiPost({ action: 'delete_consultant', id });
  window.adminSetBookingStatus = (id, booking_status) => apiPost({ action: 'update_booking_status', id, booking_status });
  window.adminMarkQuestionAnswered = (id) => apiPost({ action: 'reply_question', id, status: 'answered', admin_reply: 'Reviewed by team' });
  window.adminModerateReview = (id, status) => apiPost({ action: 'moderate_review', id, status });

  window.adminEditConsultant = function (id) {
    const form = document.getElementById('consultantEditorForm');
    const c = cache.consultants.find(x => Number(x.id) === Number(id));
    if (!form || !c) return;
    form.reset();
    document.getElementById('editConsultantId').value = c.id;
    document.getElementById('consultantModalTitle').textContent = 'Edit Consultant';
    form.category_id.value = c.category_id;
    form.full_name.value = c.full_name || '';
    form.designation.value = c.designation || '';
    form.qualification.value = c.qualification || '';
    form.experience.value = c.experience || '';
    form.languages.value = c.languages || '';
    form.specialization.value = c.specialization || '';
    form.consultation_fee.value = c.consultation_fee || '';
    form.consultation_modes.value = c.consultation_modes || 'online,offline';
    form.meeting_link.value = c.meeting_link || '';
    form.status.value = c.status || 'published';
    form.introduction.value = c.introduction || '';
    form.free_initial_consultation.checked = Number(c.free_initial_consultation) === 1;
    openModal('consultantEditorModal');
  };

  window.adminManageSlots = function (consultantId) {
    const c = cache.consultants.find(x => Number(x.id) === Number(consultantId));
    document.getElementById('slotConsultantId').value = consultantId;
    document.getElementById('slotsModalTitle').textContent = c ? `Manage Slots – ${c.full_name}` : 'Manage Slots';
    renderSlotsList(consultantId);
    openModal('consultantSlotsModal');
  };

  window.adminDeleteSlot = async function (slotId, consultantId) {
    const ok = await apiPost({ action: 'delete_slot', id: slotId });
    if (ok) renderSlotsList(consultantId);
  };

  window.adminViewBooking = function (id) {
    const b = cache.bookings.find(x => Number(x.id) === Number(id));
    const body = document.getElementById('bookingDetailBody');
    if (!b || !body) return;
    body.innerHTML = `
      <div><strong>Booking Reference:</strong> ${esc(b.booking_reference)}</div>
      <div><strong>Status:</strong> ${esc(b.booking_status)}</div>
      <div><strong>Consultant:</strong> ${esc(b.consultant_name)} (${esc(b.category_name)})</div>
      <div><strong>Consultation Type:</strong> ${esc(b.consultation_type)} (${esc(b.consultation_mode)})</div>
      <div><strong>Date &amp; Time:</strong> ${esc(b.booking_date)} · ${esc(b.booking_time)}</div>
      <div><strong>Student Name:</strong> ${esc(b.student_name)}</div>
      <div><strong>Contact Number:</strong> ${esc(b.contact_number)}</div>
      <div><strong>Email:</strong> ${esc(b.email)}</div>
      <div style="margin-top:10px;padding:12px;background:var(--grey);border-radius:var(--radius);"><strong>Requirement:</strong><br>${esc(b.requirement)}</div>
    `;
    openModal('bookingDetailModal');
  };

  document.getElementById('adminAddConsultantBtn')?.addEventListener('click', () => {
    const form = document.getElementById('consultantEditorForm');
    if (!form) return;
    form.reset();
    document.getElementById('editConsultantId').value = '';
    document.getElementById('consultantModalTitle').textContent = 'Add New Consultant';
    openModal('consultantEditorModal');
  });

  document.getElementById('consultantEditorForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    const fd = new FormData(this);
    fd.append('action', 'save_consultant');
    if (!this.free_initial_consultation.checked) {
      fd.set('free_initial_consultation', '0');
    }
    const ok = await apiPost(fd, true);
    if (ok) closeModal('consultantEditorModal');
  });

  document.getElementById('addSlotForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    const cid = Number(this.consultant_id.value || 0);
    const ok = await apiPost({
      action: 'add_slot',
      consultant_id: cid,
      available_date: this.available_date.value,
      start_time: this.start_time.value,
      end_time: this.end_time.value
    });
    if (ok) {
      this.reset();
      document.getElementById('slotConsultantId').value = cid;
      renderSlotsList(cid);
    }
  });

  ['adminBookingSearch', 'adminBookingConsultantFilter', 'adminBookingCategoryFilter', 'adminBookingDateFilter', 'adminBookingStatusFilter']
    .forEach(id => {
      document.getElementById(id)?.addEventListener('input', renderBookings);
      document.getElementById(id)?.addEventListener('change', renderBookings);
    });

  loadAll();
})();
