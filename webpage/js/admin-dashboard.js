/* =========================================
   NEEDERS NEST - Admin Dashboard MySQL Integration
   ========================================= */
(function () {
  if (!document.getElementById('adminCoursesBody')) return;

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  if (!isHttp) return; // Keep localStorage demo mode when opened via file://

  function esc(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  let cachedOverview = null;

  async function loadAdminOverview() {
    try {
      const res = await fetch('../api/admin/overview.php', { credentials: 'same-origin' });
      if (res.status === 401) {
        window.location.href = 'login.html';
        return;
      }
      if (res.status === 403) {
        showToast('Access denied: Admin privileges required.', 'error');
        setTimeout(() => { window.location.href = 'student-dashboard.html'; }, 900);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) return;

      cachedOverview = data;
      renderAdminCoursesFromDb(data.courses || []);
      renderAdminStudentsFromDb(data.students || []);
      renderAdminPaymentsFromDb(data.payments || []);
      renderAdminAnnouncementsFromDb(data.announcements || []);
      renderAdminMessagesFromDb(data.messages || []);
    } catch (_) {}
  }

  function renderAdminCoursesFromDb(courses) {
    const tbody = document.getElementById('adminCoursesBody');
    if (!tbody) return;
    const labels = { school: 'School Students', adults: 'Adults' };
    tbody.innerHTML = courses.map(c => {
      const cats = (c.categories_csv ? c.categories_csv.split(',') : [])
        .map(a => `<span class="aud-pill">${esc(labels[a] || a)}</span>`).join(' ');
      const typeBadge = c.course_type === 'free'
        ? '<span class="status-badge badge-free" style="position:static">Free</span>'
        : (c.course_type === 'paid'
          ? `<span class="status-badge badge-paid" style="position:static">Paid (₹${Number(c.price).toFixed(0)})</span>`
          : '<span style="color:var(--grey-mid);font-size:0.8rem">Not Configured</span>');
      const availBadge = Number(c.is_available) === 1
        ? '<span class="status-badge status-active">Available</span>'
        : '<span class="status-badge status-inactive">Unavailable</span>';
      return `
        <tr>
          <td><strong>${esc(c.title)}</strong><div style="font-size:0.75rem;color:var(--grey-mid)">${esc(c.topic)}${c.duration ? ' · ' + esc(c.duration) : ''}</div></td>
          <td><div style="display:flex;flex-wrap:wrap;gap:4px;">${cats || '<span style="color:var(--grey-mid)">None</span>'}</div></td>
          <td>${c.level ? esc(c.level) : '<span style="color:var(--grey-mid)">—</span>'}</td>
          <td>${typeBadge}</td>
          <td><button type="button" onclick="adminToggleCourse(${Number(c.id)})" style="background:none;border:none;cursor:pointer">${availBadge}</button></td>
          <td>
            <div class="action-btns">
              <a href="courses.html" class="action-btn view" title="View">👁</a>
              <button type="button" class="action-btn edit" onclick="adminEditCourse(${Number(c.id)})" title="Edit">✏️</button>
              <button type="button" class="action-btn delete" onclick="adminDeleteCourse(${Number(c.id)})" title="Delete">🗑</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function renderAdminStudentsFromDb(students) {
    const tbody = document.querySelector('#dash-students tbody');
    if (!tbody) return;
    tbody.innerHTML = students.map(s => `
      <tr>
        <td><strong>${esc(s.first_name)} ${esc(s.last_name)}</strong><div style="font-size:0.75rem;color:var(--grey-mid)">${esc(s.email)} · ${esc(s.mobile)}</div></td>
        <td>${esc(s.user_category)}</td>
        <td>${Number(s.course_count)}</td>
        <td>${esc(s.created_at)}</td>
        <td><span class="status-badge ${s.status === 'active' ? 'status-active' : 'status-inactive'}">${esc(s.status)}</span></td>
        <td><button type="button" class="btn btn-outline-green btn-sm" onclick="adminToggleStudent(${Number(s.id)}, '${s.status === 'active' ? 'inactive' : 'active'}')">Toggle</button></td>
      </tr>`).join('') || '<tr><td colspan="6">No registered students yet.</td></tr>';
  }

  function renderAdminPaymentsFromDb(payments) {
    const tbody = document.querySelector('#dash-payments tbody');
    if (!tbody) return;
    tbody.innerHTML = payments.map(p => `
      <tr>
        <td><code style="font-size:0.75rem">${esc(p.transaction_ref)}</code></td>
        <td>${esc(p.student_name)}</td>
        <td>${esc(p.course_title)}</td>
        <td>₹${Number(p.amount).toFixed(0)}</td>
        <td>${esc(p.created_at)}</td>
        <td><span class="status-badge ${p.payment_status === 'paid' ? 'status-active' : 'status-pending'}">${esc(p.payment_status)}</span></td>
      </tr>`).join('') || '<tr><td colspan="6">No payment records yet.</td></tr>';
  }

  function renderAdminAnnouncementsFromDb(list) {
    const tbody = document.querySelector('#dash-announcements tbody');
    if (!tbody) return;
    tbody.innerHTML = list.map(a => `
      <tr>
        <td><strong>${esc(a.title)}</strong></td>
        <td>${esc(a.created_at)}</td>
        <td>${esc(a.audience)}</td>
        <td><span class="status-badge status-active">${Number(a.is_published) ? 'Published' : 'Draft'}</span></td>
        <td><button type="button" class="action-btn delete" onclick="adminDeleteAnnouncement(${Number(a.id)})">🗑</button></td>
      </tr>`).join('') || '<tr><td colspan="5">No announcements yet.</td></tr>';
  }

  function renderAdminMessagesFromDb(messages) {
    const tbody = document.querySelector('#dash-overview .admin-table:last-of-type tbody');
    if (!tbody || !messages.length) return;
    tbody.innerHTML = messages.slice(0, 10).map(m => `
      <tr>
        <td><strong>${esc(m.name)}</strong><div style="font-size:0.75rem;color:var(--grey-mid)">${esc(m.email)}</div></td>
        <td>${esc(m.subject)}</td>
        <td>${esc(m.created_at)}</td>
        <td><span class="status-badge ${m.status === 'resolved' ? 'status-active' : 'status-pending'}">${esc(m.status)}</span></td>
        <td><button type="button" class="action-btn view" onclick="showToast('${esc(m.message).replace(/'/g, '')}','success')">👁</button></td>
      </tr>`).join('');
  }

  async function postAdmin(endpoint, payload) {
    const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showToast(data.error || 'Operation failed.', 'error');
      return false;
    }
    showToast(data.message || 'Saved!', 'success');
    await loadAdminOverview();
    return true;
  }

  window.adminToggleCourse = (id) => postAdmin('../api/admin/courses.php', { action: 'toggle_availability', id });
  window.adminDeleteCourse = (id) => confirm('Delete this course?') && postAdmin('../api/admin/courses.php', { action: 'delete', id });
  window.adminToggleStudent = (id, status) => postAdmin('../api/admin/manage.php', { action: 'update_student_status', id, status });
  window.adminDeleteAnnouncement = (id) => postAdmin('../api/admin/manage.php', { action: 'delete_announcement', id });

  window.adminEditCourse = function (id) {
    const form = document.getElementById('addCourseForm');
    if (!form || !cachedOverview) return;
    const c = (cachedOverview.courses || []).find(x => Number(x.id) === id);
    if (!c) return;
    document.getElementById('editCourseId').value = c.id;
    document.getElementById('courseModalTitle').textContent = 'Edit Course';
    form.title.value = c.title || '';
    form.topic.value = c.topic || 'Tamil';
    form.level.value = c.level || '';
    form.type.value = c.course_type || '';
    form.price.value = c.course_type === 'paid' ? String(Number(c.price)) : '';
    form.duration.value = c.duration || '';
    form.available.value = Number(c.is_available) === 1 ? 'true' : 'false';
    form.desc.value = c.short_description || '';
    const cats = c.categories_csv ? c.categories_csv.split(',') : [];
    form.querySelectorAll('input[name="audience"]').forEach(cb => { cb.checked = cats.includes(cb.value); });
    openModal('addCourseModal');
  };

  // Override Add/Edit Course form submission when running on HTTP/PHP
  const addCourseForm = document.getElementById('addCourseForm');
  if (addCourseForm) {
    addCourseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const audience = Array.from(addCourseForm.querySelectorAll('input[name="audience"]:checked')).map(cb => cb.value);
      const ok = await postAdmin('../api/admin/courses.php', {
        action: 'save',
        id: Number(document.getElementById('editCourseId').value || 0),
        title: addCourseForm.title.value.trim(),
        topic: addCourseForm.topic.value.trim() || 'General',
        level: addCourseForm.level.value,
        type: addCourseForm.type.value,
        price: addCourseForm.price.value,
        duration: addCourseForm.duration.value.trim(),
        available: addCourseForm.available.value === 'true',
        desc: addCourseForm.desc.value.trim(),
        audience
      });
      if (ok) closeModal('addCourseModal');
    }, true);
  }

  loadAdminOverview();
})();

/* =========================================
   ADMIN GALLERY MANAGEMENT (Upload, Edit, Publish/Unpublish, Delete)
   ========================================= */
(function () {
  const tbody = document.getElementById('adminGalleryBody');
  const form = document.getElementById('galleryPhotoForm');
  const catSelect = document.getElementById('galleryCategorySelect');
  if (!tbody || !form || !catSelect) return;

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const DEFAULT_CATS = [
    { id: 1, name: 'Achievements & Awards', slug: 'achievements-awards' },
    { id: 2, name: 'Educational Events', slug: 'educational-events' },
    { id: 3, name: 'Workshops & Seminars', slug: 'workshops-seminars' },
    { id: 4, name: 'Guest Lectures', slug: 'guest-lectures' },
    { id: 5, name: 'Institutional Visits', slug: 'institutional-visits' },
    { id: 6, name: 'Social Activities', slug: 'social-activities' },
    { id: 7, name: 'Personal Milestones', slug: 'personal-milestones' },
    { id: 8, name: 'Other Events', slug: 'other-events' }
  ];

  let galleryCats = [];
  let galleryPhotos = [];
  let phpBackendActive = false;

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str == null ? '' : String(str);
    return d.innerHTML;
  }

  function renderCategorySelect() {
    catSelect.innerHTML = galleryCats.map(c => `<option value="${Number(c.id)}">${esc(c.name)}</option>`).join('');
  }

  function renderAdminGalleryTable() {
    if (!galleryPhotos.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--grey-mid);padding:24px;">No photos uploaded yet. Click "+ Upload Photos" to add your first achievement or event photo.</td></tr>';
      return;
    }
    tbody.innerHTML = galleryPhotos.map(p => {
      const src = p.image_path.startsWith('data:') || p.image_path.startsWith('http') ? p.image_path : `../${p.image_path}`;
      const isPub = p.visibility_status === 'published';
      return `
        <tr>
          <td><img src="${esc(src)}" alt="${esc(p.title)}" style="width:64px;height:48px;object-fit:cover;border-radius:8px;"></td>
          <td><strong>${esc(p.title)}</strong><div style="font-size:0.75rem;color:var(--grey-mid)">${esc((p.description || '').slice(0, 70))}</div></td>
          <td>${esc(p.location || '—')}<div style="font-size:0.75rem;color:var(--grey-mid)">${esc(p.event_date || '')}</div></td>
          <td><span class="aud-pill">${esc(p.category_name || '')}</span></td>
          <td>
            <button type="button" onclick="adminToggleGalleryVis(${Number(p.id)})" style="background:none;border:none;cursor:pointer" title="Publish / Unpublish">
              <span class="status-badge ${isPub ? 'status-active' : 'status-inactive'}">${isPub ? 'Published' : 'Unpublished'}</span>
            </button>
          </td>
          <td>
            <div class="action-btns">
              <button type="button" class="action-btn edit" onclick="openGalleryPhotoModal(${Number(p.id)})" title="Edit">✏️</button>
              <button type="button" class="action-btn delete" onclick="adminDeleteGalleryPhoto(${Number(p.id)})" title="Delete">🗑</button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  async function loadAdminGallery() {
    if (isHttp) {
      try {
        const res = await fetch('../api/admin/gallery.php', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          if (data.ok) {
            phpBackendActive = true;
            galleryCats = data.categories || DEFAULT_CATS;
            galleryPhotos = data.photos || [];
            renderCategorySelect();
            renderAdminGalleryTable();
            return;
          }
        }
      } catch (_) {}
    }
    phpBackendActive = false;
    galleryCats = JSON.parse(localStorage.getItem('nn_gallery_cats_v1') || 'null') || DEFAULT_CATS;
    galleryPhotos = JSON.parse(localStorage.getItem('nn_gallery_photos_v1') || '[]');
    renderCategorySelect();
    renderAdminGalleryTable();
  }

  window.openGalleryPhotoModal = function (id) {
    form.reset();
    const idInput = document.getElementById('editGalleryPhotoId');
    const filesGroup = document.getElementById('galleryFilesGroup');
    const filesInput = document.getElementById('galleryFilesInput');
    const titleEl = document.getElementById('galleryModalTitle');
    renderCategorySelect();

    const photo = id ? galleryPhotos.find(x => Number(x.id) === Number(id)) : null;
    idInput.value = photo ? photo.id : '';
    if (photo) {
      titleEl.textContent = 'Edit Photo Details';
      filesGroup.style.display = 'none';
      filesInput.required = false;
      form.title.value = photo.title || '';
      form.location.value = photo.location || '';
      form.event_date.value = photo.event_date || '';
      form.category_id.value = photo.category_id || '';
      form.visibility_status.value = photo.visibility_status || 'published';
      form.description.value = photo.description || '';
    } else {
      titleEl.textContent = 'Upload Achievement / Event Photos';
      filesGroup.style.display = 'block';
      filesInput.required = true;
    }
    openModal('galleryPhotoModal');
  };

  window.adminToggleGalleryVis = async function (id) {
    if (phpBackendActive) {
      try {
        const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        const res = await fetch('../api/admin/gallery.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
          body: JSON.stringify({ action: 'toggle_visibility', id })
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          showToast(data.message, 'success');
          loadAdminGallery();
        } else {
          showToast(data.error || 'Update failed.', 'error');
        }
        return;
      } catch (_) {}
    }
    galleryPhotos = galleryPhotos.map(p => Number(p.id) === Number(id) ? { ...p, visibility_status: p.visibility_status === 'published' ? 'unpublished' : 'published' } : p);
    localStorage.setItem('nn_gallery_photos_v1', JSON.stringify(galleryPhotos));
    renderAdminGalleryTable();
    showToast('Visibility updated!', 'success');
  };

  window.adminDeleteGalleryPhoto = async function (id) {
    if (!confirm('Delete this photo from the gallery?')) return;
    if (phpBackendActive) {
      try {
        const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        const res = await fetch('../api/admin/gallery.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
          body: JSON.stringify({ action: 'delete', id })
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          showToast(data.message, 'success');
          loadAdminGallery();
        } else {
          showToast(data.error || 'Delete failed.', 'error');
        }
        return;
      } catch (_) {}
    }
    galleryPhotos = galleryPhotos.filter(p => Number(p.id) !== Number(id));
    localStorage.setItem('nn_gallery_photos_v1', JSON.stringify(galleryPhotos));
    renderAdminGalleryTable();
    showToast('Photo deleted.', 'success');
  };

  document.getElementById('addGalleryCategoryBtn')?.addEventListener('click', async () => {
    const input = document.getElementById('newGalleryCategoryName');
    const name = input?.value.trim() || '';
    if (!name) return;
    if (phpBackendActive) {
      try {
        const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        const res = await fetch('../api/admin/gallery.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
          body: JSON.stringify({ action: 'add_category', name })
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          input.value = '';
          showToast('Category added!', 'success');
          loadAdminGallery();
        } else {
          showToast(data.error || 'Could not add category.', 'error');
        }
        return;
      } catch (_) {}
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    galleryCats.push({ id: Date.now(), name, slug });
    localStorage.setItem('nn_gallery_cats_v1', JSON.stringify(galleryCats));
    input.value = '';
    renderCategorySelect();
    showToast('Category added!', 'success');
  });

  function readAndCompressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('editGalleryPhotoId').value;

    if (phpBackendActive) {
      try {
        const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        if (editId) {
          const res = await fetch('../api/admin/gallery.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
            body: JSON.stringify({
              action: 'edit',
              id: Number(editId),
              title: form.title.value.trim(),
              location: form.location.value.trim(),
              event_date: form.event_date.value,
              category_id: Number(form.category_id.value),
              visibility_status: form.visibility_status.value,
              description: form.description.value.trim()
            })
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            closeModal('galleryPhotoModal');
            showToast(data.message, 'success');
            loadAdminGallery();
          } else {
            showToast(data.error || 'Update failed.', 'error');
          }
          return;
        }

        const fd = new FormData(form);
        fd.append('action', 'upload');
        fd.append('csrf_token', token);
        const res = await fetch('../api/admin/gallery.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'X-CSRF-Token': token },
          body: fd
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          closeModal('galleryPhotoModal');
          showToast(data.message, 'success');
          loadAdminGallery();
        } else {
          showToast(data.error || 'Upload failed.', 'error');
        }
        return;
      } catch (err) {
        showToast('PHP upload failed. Switching to local browser preview.', 'warning');
      }
    }

    // Browser localStorage fallback (when opened via file:// or Live Server without XAMPP)
    try {
      const cat = galleryCats.find(c => Number(c.id) === Number(form.category_id.value)) || galleryCats[0];
      if (editId) {
        galleryPhotos = galleryPhotos.map(p => Number(p.id) === Number(editId) ? {
          ...p,
          title: form.title.value.trim(),
          location: form.location.value.trim(),
          event_date: form.event_date.value,
          category_id: cat.id,
          category_name: cat.name,
          category_slug: cat.slug,
          visibility_status: form.visibility_status.value,
          description: form.description.value.trim()
        } : p);
        localStorage.setItem('nn_gallery_photos_v1', JSON.stringify(galleryPhotos));
        closeModal('galleryPhotoModal');
        renderAdminGalleryTable();
        showToast('Photo updated!', 'success');
        return;
      }

      const files = Array.from(document.getElementById('galleryFilesInput').files || []);
      if (!files.length) {
        showToast('Please select at least one photo.', 'warning');
        return;
      }
      for (const file of files) {
        const dataUrl = await readAndCompressImage(file);
        galleryPhotos.unshift({
          id: Date.now() + Math.floor(Math.random() * 1000),
          title: form.title.value.trim(),
          location: form.location.value.trim(),
          event_date: form.event_date.value,
          category_id: cat.id,
          category_name: cat.name,
          category_slug: cat.slug,
          visibility_status: form.visibility_status.value,
          description: form.description.value.trim(),
          image_path: dataUrl
        });
      }
      localStorage.setItem('nn_gallery_photos_v1', JSON.stringify(galleryPhotos));
      closeModal('galleryPhotoModal');
      renderAdminGalleryTable();
      showToast(`${files.length} photo(s) uploaded! View them on the Gallery page.`, 'success');
    } catch (err) {
      showToast('Browser storage is full. Please delete older local preview photos or run via XAMPP.', 'error');
    }
  });

  loadAdminGallery();
})();
