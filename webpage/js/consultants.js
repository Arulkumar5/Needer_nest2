/* =========================================
   NEEDERS NEST - Consultants Directory & Booking
   ========================================= */
(function () {
  const grid = document.getElementById('consultantsGrid');
  if (!grid) return;

  const statusMsg = document.getElementById('consultantsStatusMsg');
  const scopeBanner = document.getElementById('categoryGuidanceBanner');
  const catFilterBtns = document.querySelectorAll('[data-consultant-cat]');
  const heroCatBtns = document.querySelectorAll('[data-cat-btn]');

  const EDUCATION_TOPICS = [
    'School Education Guidance',
    'College Education Guidance',
    'Course Selection',
    'Higher Education Guidance',
    'Study Planning',
    'Academic Improvement',
    'Scholarship Guidance',
    'Admission Guidance'
  ];

  const CAREER_TOPICS = [
    'Career Path Guidance',
    'Job Opportunities',
    'Resume Preparation',
    'Interview Preparation',
    'Skill Development',
    'Career Planning',
    'Career Transition Guidance'
  ];

  let allConsultants = [];
  let activeCategory = 'all';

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

  function initials(name) {
    return String(name || 'C')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(p => p[0] ? p[0].toUpperCase() : '')
      .join('') || 'C';
  }

  function renderScopeBanner() {
    if (!scopeBanner) return;
    if (activeCategory === 'all') {
      scopeBanner.style.display = 'none';
      return;
    }
    const isEdu = activeCategory === 'education';
    const title = isEdu ? 'Education Consultants – Areas of Guidance' : 'Career Consultants – Areas of Guidance';
    const topics = isEdu ? EDUCATION_TOPICS : CAREER_TOPICS;
    scopeBanner.style.display = 'block';
    scopeBanner.innerHTML = `
      <div style="font-size:0.95rem;font-weight:700;color:var(--charcoal);margin-bottom:10px;">${esc(title)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${topics.map(t => `<span class="aud-pill">${esc(t)}</span>`).join('')}
      </div>
    `;
  }

  function renderConsultants() {
    renderScopeBanner();

    const filtered = activeCategory === 'all'
      ? allConsultants
      : allConsultants.filter(c => c.category_slug === activeCategory);

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.innerHTML = `
          <div class="adults-coming-soon">
            <div class="adults-coming-soon-icon">🧭</div>
            <h3 style="font-size:1.25rem;font-weight:800;color:var(--charcoal);margin-bottom:8px;">New consultants will be available soon. Stay connected with NEEDERS NEST.</h3>
            <p style="color:var(--grey-mid);font-size:0.92rem;max-width:520px;margin:0 auto;">Our team is onboarding verified consultants for this category.</p>
          </div>
        `;
      }
      return;
    }

    if (statusMsg) statusMsg.style.display = 'none';

    grid.innerHTML = filtered.map((c, idx) => {
      const img = photoUrl(c.profile_photo);
      const avatarHtml = img
        ? `<img src="${esc(img)}" alt="${esc(c.full_name)}" loading="lazy">`
        : `<div class="consultant-initials">${esc(initials(c.full_name))}</div>`;

      const details = [
        c.qualification ? `<div><strong>Qualification:</strong> ${esc(c.qualification)}</div>` : '',
        c.experience ? `<div><strong>Experience:</strong> ${esc(c.experience)}</div>` : '',
        c.specialization ? `<div><strong>Specialization:</strong> ${esc(c.specialization)}</div>` : '',
        c.languages ? `<div><strong>Languages:</strong> ${esc(c.languages)}</div>` : ''
      ].filter(Boolean).join('');

      const freeBadge = c.free_initial_consultation
        ? `<span class="status-badge badge-free" style="position:static;">Free Initial Consultation</span>`
        : '';

      return `
        <article class="consultant-card course-fade-in" style="animation-delay:${Math.min(idx * 50, 250)}ms">
          <div class="consultant-card-head">
            <div class="consultant-avatar">${avatarHtml}</div>
            <div>
              <span class="aud-pill" style="margin-bottom:6px;display:inline-block;">${esc(c.category_name)}</span>
              <h3 class="consultant-name">${esc(c.full_name)}</h3>
              <div class="consultant-designation">${esc(c.designation)}</div>
              ${freeBadge}
            </div>
          </div>
          ${details ? `<div class="consultant-meta-list">${details}</div>` : ''}
          ${c.introduction ? `<p class="consultant-intro">${esc(c.introduction)}</p>` : ''}
          <div class="consultant-card-actions">
            <button type="button" class="btn btn-outline-green btn-sm" data-view-consultant="${c.id}">View Profile</button>
            <button type="button" class="btn btn-primary btn-sm" data-book-consultant="${c.id}">Book Consultation <span class="btn-arrow">→</span></button>
          </div>
        </article>
      `;
    }).join('');
  }

  function openConsultantProfile(id) {
    const c = allConsultants.find(x => Number(x.id) === Number(id));
    if (!c) return;
    const container = document.getElementById('consultantProfileContent');
    if (!container) return;

    const img = photoUrl(c.profile_photo);
    const avatarHtml = img
      ? `<img src="${esc(img)}" alt="${esc(c.full_name)}" style="width:120px;height:120px;border-radius:18px;object-fit:cover;object-position:top center;border:3px solid var(--green);">`
      : `<div class="consultant-initials" style="width:120px;height:120px;font-size:2rem;border-radius:18px;">${esc(initials(c.full_name))}</div>`;

    const slotsHtml = (c.availability || []).length
      ? `<div style="display:flex;flex-wrap:wrap;gap:8px;">${c.availability.slice(0, 8).map(s => `<span class="aud-pill">${esc(s.available_date)} · ${esc(s.label)}</span>`).join('')}</div>`
      : `<p style="color:var(--grey-mid);font-size:0.88rem;">No upcoming time slots published yet.</p>`;

    const reviewsHtml = (c.reviews || []).length
      ? `<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--grey);">
          <h4 style="font-size:0.95rem;font-weight:700;color:var(--charcoal);margin-bottom:10px;">Verified Student Reviews (${c.review_count} · ⭐ ${c.avg_rating})</h4>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${c.reviews.slice(0, 4).map(r => `
              <div style="padding:10px 12px;border-radius:var(--radius);background:var(--grey);">
                <div style="font-size:0.82rem;font-weight:700;color:var(--charcoal);">${esc(r.student_name)} · ${'⭐'.repeat(r.rating)}</div>
                <div style="font-size:0.84rem;color:var(--grey-dark);margin-top:4px;">${esc(r.review_text)}</div>
              </div>
            `).join('')}
          </div>
        </div>`
      : '';

    container.innerHTML = `
      <div style="display:flex;gap:20px;flex-wrap:wrap;align-items:center;margin-bottom:20px;">
        ${avatarHtml}
        <div>
          <span class="aud-pill">${esc(c.category_name)}</span>
          <h2 id="cpModalName" style="font-size:1.45rem;font-weight:800;color:var(--charcoal);margin:6px 0 4px;">${esc(c.full_name)}</h2>
          <div style="font-size:0.95rem;font-weight:600;color:var(--green);">${esc(c.designation)}</div>
          ${c.free_initial_consultation ? '<div style="margin-top:6px;"><span class="status-badge badge-free" style="position:static;">Free Initial Consultation Available</span></div>' : ''}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;padding:14px;background:var(--grey);border-radius:var(--radius);margin-bottom:16px;font-size:0.88rem;">
        ${c.qualification ? `<div><strong>Qualifications:</strong> ${esc(c.qualification)}</div>` : ''}
        ${c.experience ? `<div><strong>Experience:</strong> ${esc(c.experience)}</div>` : ''}
        ${c.specialization ? `<div><strong>Specializations:</strong> ${esc(c.specialization)}</div>` : ''}
        ${c.languages ? `<div><strong>Languages Known:</strong> ${esc(c.languages)}</div>` : ''}
        ${c.consultation_fee ? `<div><strong>Consultation Fee:</strong> ${esc(c.consultation_fee)}</div>` : ''}
        <div><strong>Modes:</strong> ${esc(c.consultation_modes)}</div>
      </div>
      ${c.introduction ? `<div style="margin-bottom:16px;"><h4 style="font-size:0.95rem;font-weight:700;color:var(--charcoal);margin-bottom:6px;">About Consultant</h4><p style="font-size:0.92rem;color:var(--grey-dark);line-height:1.7;">${esc(c.introduction)}</p></div>` : ''}
      <div style="margin-bottom:18px;">
        <h4 style="font-size:0.95rem;font-weight:700;color:var(--charcoal);margin-bottom:8px;">Upcoming Availability</h4>
        ${slotsHtml}
      </div>
      ${reviewsHtml}
      <div style="margin-top:20px;display:flex;justify-content:flex-end;">
        <button type="button" class="btn btn-primary" id="profileBookNowBtn">Book Consultation <span class="btn-arrow">→</span></button>
      </div>
    `;

    document.getElementById('profileBookNowBtn')?.addEventListener('click', () => {
      closeModal('consultantProfileModal');
      openBookingModal(c.id);
    });

    openModal('consultantProfileModal');
  }

  function populateBookingConsultantDropdown(selectedId) {
    const sel = document.getElementById('bookConsultantSelect');
    const askSel = document.getElementById('askConsultantSelect');
    if (sel) {
      sel.innerHTML = allConsultants.length
        ? allConsultants.map(c => `<option value="${c.id}">${esc(c.full_name)} (${esc(c.category_name)})</option>`).join('')
        : '<option value="">No consultants available</option>';
      if (selectedId) sel.value = String(selectedId);
    }
    if (askSel) {
      askSel.innerHTML = '<option value="">General Consultant Team</option>' +
        allConsultants.map(c => `<option value="${c.id}">${esc(c.full_name)}</option>`).join('');
    }
  }

  function syncBookingConsultantFields() {
    const sel = document.getElementById('bookConsultantSelect');
    const typeSel = document.getElementById('bookTypeSelect');
    const dateSel = document.getElementById('bookDateSelect');
    const slotSel = document.getElementById('bookSlotSelect');
    const modeSel = document.getElementById('bookModeSelect');
    if (!sel) return;

    const cid = Number(sel.value || 0);
    const c = allConsultants.find(x => Number(x.id) === cid);

    if (typeSel) {
      const topics = c && c.category_slug === 'career' ? CAREER_TOPICS : EDUCATION_TOPICS;
      typeSel.innerHTML = topics.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
    }

    if (modeSel && c) {
      const modes = (c.consultation_modes || 'online,offline').toLowerCase().split(',').map(m => m.trim());
      const opts = [];
      if (modes.includes('online')) opts.push('<option value="Online">Online</option>');
      if (modes.includes('offline')) opts.push('<option value="Offline">Offline</option>');
      modeSel.innerHTML = opts.length ? opts.join('') : '<option value="Online">Online</option>';
    }

    if (dateSel && slotSel) {
      const slots = c ? (c.availability || []) : [];
      const dates = [...new Set(slots.map(s => s.available_date))];
      if (dates.length === 0) {
        dateSel.innerHTML = '<option value="">No available dates</option>';
        slotSel.innerHTML = '<option value="">No time slots available</option>';
      } else {
        dateSel.innerHTML = dates.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
        syncBookingSlots();
      }
    }
  }

  function syncBookingSlots() {
    const sel = document.getElementById('bookConsultantSelect');
    const dateSel = document.getElementById('bookDateSelect');
    const slotSel = document.getElementById('bookSlotSelect');
    if (!sel || !dateSel || !slotSel) return;

    const cid = Number(sel.value || 0);
    const dateVal = dateSel.value;
    const c = allConsultants.find(x => Number(x.id) === cid);
    const slots = (c ? c.availability : []).filter(s => s.available_date === dateVal);
    slotSel.innerHTML = slots.length
      ? slots.map(s => `<option value="${s.id}">${esc(s.label)}</option>`).join('')
      : '<option value="">No slots available for this date</option>';
  }

  function openBookingModal(consultantId) {
    if (allConsultants.length === 0) {
      showToast('No consultants are currently available for booking.', 'warning');
      return;
    }
    const successBanner = document.getElementById('bookingSuccessBanner');
    if (successBanner) successBanner.style.display = 'none';
    populateBookingConsultantDropdown(consultantId);
    syncBookingConsultantFields();
    openModal('bookConsultationModal');
  }

  async function loadConsultants() {
    if (statusMsg) {
      statusMsg.style.display = 'block';
      statusMsg.innerHTML = '<p style="text-align:center;color:var(--grey-mid);padding:32px;">Loading consultants...</p>';
    }
    try {
      const res = await fetch('../api/consultants/list.php', { credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to load consultants');
      allConsultants = Array.isArray(data.consultants) ? data.consultants : [];
      populateBookingConsultantDropdown();
      renderConsultants();
    } catch (err) {
      allConsultants = [];
      if (statusMsg) {
        statusMsg.style.display = 'block';
        statusMsg.innerHTML = `
          <div class="adults-coming-soon">
            <div class="adults-coming-soon-icon">🧭</div>
            <h3 style="font-size:1.25rem;font-weight:800;color:var(--charcoal);margin-bottom:8px;">New consultants will be available soon. Stay connected with NEEDERS NEST.</h3>
            <p style="color:var(--grey-mid);font-size:0.9rem;">Run via XAMPP (Apache + MySQL) to load live consultant profiles and booking slots.</p>
          </div>
        `;
      }
      grid.innerHTML = '';
    }
  }

  // Prefill logged-in user info if available
  fetch('../api/auth/me.php', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(d => {
      if (d && d.ok && d.user) {
        const bn = document.getElementById('bookStudentName');
        const be = document.getElementById('bookEmail');
        const bp = document.getElementById('bookContactNumber');
        const an = document.getElementById('askName');
        const ae = document.getElementById('askEmail');
        if (bn && !bn.value) bn.value = d.user.full_name || '';
        if (be && !be.value) be.value = d.user.email || '';
        if (bp && !bp.value && d.user.phone) bp.value = d.user.phone;
        if (an && !an.value) an.value = d.user.full_name || '';
        if (ae && !ae.value) ae.value = d.user.email || '';
      }
    })
    .catch(() => {});

  catFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.consultantCat || 'all';
      catFilterBtns.forEach(b => b.classList.toggle('active', b === btn));
      renderConsultants();
    });
  });

  heroCatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.catBtn || 'all';
      activeCategory = cat;
      catFilterBtns.forEach(b => b.classList.toggle('active', b.dataset.consultantCat === cat));
      renderConsultants();
      document.getElementById('consultantsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  grid.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view-consultant]');
    if (viewBtn) {
      openConsultantProfile(viewBtn.dataset.viewConsultant);
      return;
    }
    const bookBtn = e.target.closest('[data-book-consultant]');
    if (bookBtn) {
      openBookingModal(bookBtn.dataset.bookConsultant);
    }
  });

  document.getElementById('openBookConsultationBtn')?.addEventListener('click', () => openBookingModal());
  document.getElementById('openAskConsultantBtn')?.addEventListener('click', () => {
    populateBookingConsultantDropdown();
    openModal('askConsultantModal');
  });
  document.getElementById('bookConsultantSelect')?.addEventListener('change', syncBookingConsultantFields);
  document.getElementById('bookDateSelect')?.addEventListener('change', syncBookingSlots);

  document.getElementById('bookConsultationForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn = document.getElementById('bookSubmitBtn');
    const successBanner = document.getElementById('bookingSuccessBanner');
    if (btn) btn.disabled = true;

    try {
      const csrf = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
      const payload = {
        consultant_id: Number(this.consultant_id.value || 0),
        consultation_type: this.consultation_type.value,
        student_name: this.student_name.value.trim(),
        contact_number: this.contact_number.value.trim(),
        email: this.email.value.trim(),
        booking_date: this.booking_date.value,
        availability_id: Number(this.availability_id.value || 0),
        consultation_mode: this.consultation_mode.value,
        requirement: this.requirement.value.trim()
      };
      const res = await fetch('../api/consultants/book.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Booking failed.', 'warning');
        return;
      }

      if (successBanner) {
        successBanner.style.display = 'block';
        successBanner.innerHTML = `
          <div style="font-weight:800;color:var(--green);margin-bottom:4px;">Consultation Booked Successfully!</div>
          <div style="font-size:0.9rem;color:var(--charcoal);">Your Booking Reference: <strong>${esc(data.booking_reference)}</strong></div>
          <div style="font-size:0.82rem;color:var(--grey-dark);margin-top:4px;">Status: Pending confirmation. You can track this in your Student Dashboard under My Consultations.</div>
        `;
      }
      showToast(`Booked! Reference: ${data.booking_reference}`, 'success');
      this.requirement.value = '';
      await loadConsultants();
      syncBookingConsultantFields();
    } catch (_) {
      showToast('Server unavailable. Run via XAMPP to book consultations.', 'warning');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('askConsultantForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      const csrf = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
      const res = await fetch('../api/consultants/ask.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({
          consultant_id: Number(this.consultant_id.value || 0) || null,
          student_name: this.student_name.value.trim(),
          email: this.email.value.trim(),
          question: this.question.value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Could not submit question.', 'warning');
        return;
      }
      showToast(data.message || 'Question submitted!', 'success');
      this.question.value = '';
      closeModal('askConsultantModal');
    } catch (_) {
      showToast('Server unavailable. Run via XAMPP to submit questions.', 'warning');
    }
  });

  loadConsultants();
})();
