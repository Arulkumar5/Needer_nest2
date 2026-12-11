/* =========================================
   NEEDERS NEST - Student Dashboard Integration
   ========================================= */
(function () {
  if (!document.getElementById('studentEnrolledList')) return;

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (!isHttp) return; // Preserve static demo preview when opened directly via file://

  function esc(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  async function loadStudentDashboard() {
    try {
      const res = await fetch('../api/student/dashboard.php', { credentials: 'same-origin' });
      if (res.status === 401) {
        window.location.href = 'login.html';
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) return;

      const p = data.profile;
      const stats = data.stats;

      // Update sidebar & greeting
      const fullName = `${p.first_name} ${p.last_name}`.trim();
      const avatar = document.getElementById('studentAvatar');
      const sideName = document.getElementById('studentSidebarName');
      const sideRole = document.getElementById('studentSidebarRole');
      const greetingTitle = document.getElementById('studentGreetingTitle');
      const badgeCourses = document.getElementById('studentCoursesBadge');

      if (avatar) avatar.textContent = (p.first_name || 'S').charAt(0).toUpperCase();
      if (sideName) sideName.textContent = fullName;
      if (sideRole) sideRole.textContent = `Student · ${p.user_category}`;
      if (greetingTitle) greetingTitle.textContent = `Welcome, ${p.first_name}! 👋`;
      if (badgeCourses) badgeCourses.textContent = stats.enrolled_count;

      // Stats
      const sEnrolled = document.getElementById('statEnrolled');
      const sCompleted = document.getElementById('statCompleted');
      const sUpcoming = document.getElementById('statUpcoming');
      const sCerts = document.getElementById('statCerts');
      if (sEnrolled) sEnrolled.textContent = stats.enrolled_count;
      if (sCompleted) sCompleted.textContent = stats.completed_count;
      if (sUpcoming) sUpcoming.textContent = stats.upcoming_count;
      if (sCerts) sCerts.textContent = stats.certificate_count;

      // Enrolled Courses
      const enrolledList = document.getElementById('studentEnrolledList');
      if (enrolledList) {
        if (!data.enrollments.length) {
          enrolledList.innerHTML = `
            <div style="padding:18px;background:var(--grey);border-radius:var(--radius);text-align:center;">
              <p style="font-size:0.9rem;color:var(--grey-mid);margin-bottom:12px;">You have not enrolled in any courses yet.</p>
              <a href="courses.html" class="btn btn-primary btn-sm">Explore Courses →</a>
            </div>`;
        } else {
          enrolledList.innerHTML = data.enrollments.map(en => `
            <div class="enrolled-item">
              <div class="enrolled-thumb">📚</div>
              <div class="enrolled-info">
                <div class="enrolled-name">${esc(en.title)}</div>
                <div class="enrolled-progress">
                  <div class="ep-bar"><div class="ep-fill" style="width:${Number(en.progress_percent)}%"></div></div>
                  <span class="ep-pct">${Number(en.progress_percent)}%</span>
                </div>
              </div>
              <a href="course-detail.html?id=${Number(en.course_id)}" class="btn btn-primary btn-sm">${en.status === 'completed' ? 'Review' : 'Continue'}</a>
            </div>
          `).join('');
        }
      }

      // Upcoming Classes & Learning Materials
      const classesList = document.getElementById('studentClassesList');
      if (classesList) {
        if (!data.upcoming_classes.length) {
          classesList.innerHTML = '<p style="font-size:0.88rem;color:var(--grey-mid);">No upcoming classes scheduled yet for your enrolled courses.</p>';
        } else {
          classesList.innerHTML = data.upcoming_classes.map(cl => `
            <div style="display:flex;gap:14px;align-items:center;padding:14px;background:var(--green-light);border-radius:var(--radius);border-left:4px solid var(--green)">
              <div>
                <div style="font-weight:700;font-size:0.9rem;color:var(--charcoal)">${esc(cl.class_title)} — ${esc(cl.course_title)}</div>
                <div style="font-size:0.8rem;color:var(--grey-mid)">${esc(cl.class_date)} · ${esc(cl.start_time)} · ${Number(cl.duration_minutes)} min${cl.trainer_name ? ' · ' + esc(cl.trainer_name) : ''}</div>
              </div>
              <div style="margin-left:auto;display:flex;gap:6px;">
                ${cl.material_url ? `<a href="${esc(cl.material_url)}" target="_blank" rel="noopener" class="btn btn-outline-green btn-sm">Notes</a>` : ''}
                ${cl.meeting_link ? `<a href="${esc(cl.meeting_link)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Join</a>` : ''}
              </div>
            </div>
          `).join('');
        }
      }

      // Certificates
      const certBox = document.getElementById('studentCertificatesBox');
      if (certBox) {
        if (!data.certificates.length) {
          certBox.innerHTML = '<p style="font-size:0.88rem;color:var(--grey-mid);">Complete a course to earn your NEEDERS NEST certificate.</p>';
        } else {
          certBox.innerHTML = data.certificates.map(cert => `
            <div style="background:linear-gradient(135deg,var(--charcoal),#1a4a2e);border-radius:var(--radius);padding:22px;text-align:center;color:white;margin-bottom:12px;">
              <div style="font-size:1.8rem;margin-bottom:6px">🎓</div>
              <div style="font-size:0.72rem;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,0.65)">Certificate · ${esc(cert.certificate_code)}</div>
              <div style="font-size:1.05rem;font-weight:800;margin:6px 0">${esc(cert.course_title)}</div>
            </div>
          `).join('');
        }
      }

      // Announcements
      const annBox = document.getElementById('studentAnnouncementsList');
      if (annBox && data.announcements.length) {
        annBox.innerHTML = data.announcements.map(a => `
          <div style="padding:14px;border-radius:var(--radius);background:var(--grey);border-left:4px solid var(--green)">
            <div style="font-size:0.85rem;font-weight:700;color:var(--charcoal);margin-bottom:4px">${esc(a.title)}</div>
            <div style="font-size:0.8rem;color:var(--grey-mid)">${esc(a.content)}</div>
            <div style="font-size:0.75rem;color:var(--green);margin-top:6px">Posted: ${esc(a.created_at)}</div>
          </div>
        `).join('');
      }

      // Pre-fill profile modal if present
      const profForm = document.getElementById('studentProfileForm');
      if (profForm) {
        profForm.first_name.value = p.first_name || '';
        profForm.last_name.value = p.last_name || '';
        profForm.mobile.value = p.mobile || '';
        profForm.user_category.value = p.user_category || 'school';
      }
    } catch (_) {}
  }

  document.getElementById('studentProfileForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
      const res = await fetch('../api/student/profile.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
        body: JSON.stringify({
          first_name: this.first_name.value.trim(),
          last_name: this.last_name.value.trim(),
          mobile: this.mobile.value.trim(),
          user_category: this.user_category.value
        })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        showToast('Profile updated!', 'success');
        closeModal('studentProfileModal');
        loadStudentDashboard();
      } else {
        showToast(data.error || 'Could not update profile.', 'error');
      }
    } catch (_) {
      showToast('Failed to update profile.', 'error');
    }
  });

  loadStudentDashboard();
})();


/* =========================================
   MY CONSULTATIONS (Student Dashboard)
   ========================================= */
(function initStudentConsultations() {
  const container = document.getElementById('studentConsultationsContainer');
  if (!container) return;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusClass(st) {
    if (st === 'Confirmed' || st === 'Completed') return 'status-active';
    if (st === 'Pending') return 'status-pending';
    return 'status-inactive';
  }

  async function loadConsultations() {
    try {
      const res = await fetch('../api/student/consultations.php', { credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed');
      const list = Array.isArray(data.bookings) ? data.bookings : [];

      if (list.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:24px 16px;background:var(--grey);border-radius:var(--radius);">
            <div style="font-size:0.95rem;font-weight:700;color:var(--charcoal);margin-bottom:6px;">No consultation bookings yet</div>
            <p style="font-size:0.85rem;color:var(--grey-mid);margin-bottom:14px;">Book a session with an Education or Career Consultant for personalized guidance.</p>
            <a href="consultants.html" class="btn btn-primary btn-sm">Explore Consultants →</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Consultant</th>
                <th>Type &amp; Mode</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(b => {
                const canCancel = b.booking_status === 'Pending' || b.booking_status === 'Confirmed';
                const canReview = b.booking_status === 'Completed' && !b.has_review;
                return `
                  <tr>
                    <td><strong>${esc(b.booking_reference)}</strong></td>
                    <td>
                      <strong>${esc(b.consultant_name)}</strong>
                      <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.category_name)}</div>
                    </td>
                    <td>
                      <div>${esc(b.consultation_type)}</div>
                      <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.consultation_mode)}</div>
                    </td>
                    <td>
                      <div>${esc(b.booking_date)}</div>
                      <div style="font-size:0.75rem;color:var(--grey-mid)">${esc(b.booking_time)}</div>
                    </td>
                    <td>
                      <span class="status-badge ${statusClass(b.booking_status)}" style="position:static">${esc(b.booking_status)}</span>
                      ${b.meeting_link ? `<div style="margin-top:6px;"><a href="${esc(b.meeting_link)}" target="_blank" rel="noopener" style="font-size:0.78rem;font-weight:700;color:var(--green);">Join Online Meeting →</a></div>` : ''}
                    </td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${canCancel ? `<button type="button" class="btn btn-outline btn-sm" style="color:#EF4444;border-color:#EF4444;" data-cancel-booking="${b.id}">Cancel</button>` : ''}
                        ${canReview ? `<button type="button" class="btn btn-outline-green btn-sm" data-review-booking="${b.id}">Review</button>` : ''}
                        ${b.has_review ? '<span style="font-size:0.78rem;color:var(--green);font-weight:600;">Reviewed ✓</span>' : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (_) {
      container.innerHTML = '<p style="color:var(--grey-mid);font-size:0.88rem;">Unable to load consultations right now. Run via XAMPP and ensure you are logged in.</p>';
    }
  }

  container.addEventListener('click', async (e) => {
    const cancelBtn = e.target.closest('[data-cancel-booking]');
    if (cancelBtn) {
      if (!confirm('Are you sure you want to cancel this consultation booking?')) return;
      try {
        const csrf = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        const res = await fetch('../api/student/consultations.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
          body: JSON.stringify({ action: 'cancel', booking_id: Number(cancelBtn.dataset.cancelBooking) })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showToast(data.error || 'Could not cancel booking.', 'warning');
          return;
        }
        showToast(data.message || 'Booking cancelled.', 'success');
        loadConsultations();
      } catch (_) {
        showToast('Server unavailable.', 'warning');
      }
      return;
    }

    const revBtn = e.target.closest('[data-review-booking]');
    if (revBtn) {
      document.getElementById('reviewBookingId').value = revBtn.dataset.reviewBooking;
      openModal('reviewConsultantModal');
    }
  });

  document.getElementById('reviewConsultantForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    try {
      const csrf = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
      const res = await fetch('../api/consultants/review.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({
          booking_id: Number(this.booking_id.value),
          rating: Number(this.rating.value),
          review_text: this.review_text.value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Could not submit review.', 'warning');
        return;
      }
      showToast(data.message || 'Review submitted!', 'success');
      this.review_text.value = '';
      closeModal('reviewConsultantModal');
      loadConsultations();
    } catch (_) {
      showToast('Server unavailable.', 'warning');
    }
  });

  loadConsultations();
})();
