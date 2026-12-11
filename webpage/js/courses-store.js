/* =========================================
   NEEDERS NEST - Shared Course Data & Category Filtering
   ========================================= */
(function () {
  const STORAGE_KEY = 'nn_courses_v2';

  const SCHOOL_COURSE_SEEDS = [
    [1, 'Tamil Alphabet and Reading Basics', 'Tamil', 'images/tamil-alphabet.png'],
    [2, 'Tamil Handwriting', 'Tamil', 'images/tamil-handwriting.jpg'],
    [3, 'Creative Writing in Tamil', 'Tamil', 'images/tamil-creative-writing.jpg'],
    [4, 'Tamil Public Speaking', 'Tamil', 'images/tamil-public-speaking.jpg'],
    [5, 'Phonics', 'English', 'images/phonics.jpg'],
    [6, 'Spoken English', 'English', 'images/spoken-english.jpg'],
    [7, 'English Grammar', 'English', 'images/english-grammar.jpg'],
    [8, 'Paragraph and Essay Writing', 'English', 'images/paragraph-essay-writing.png'],
    [9, 'Story Telling', 'English', 'images/story-telling.jpg'],
    [10, 'Public Speaking and Presentation', 'English', 'images/public-speaking-presentation.jpg'],
    [11, 'Number Ninjas', 'Mathematics', 'images/number-ninjas.jpg'],
    [12, 'Tables and Operation Boot Camp', 'Mathematics', 'images/tables-operation-bootcamp.jpg'],
    [13, 'Basic Math', 'Mathematics', 'images/basic-math.png'],
    [14, 'Computer Basics', 'Technology', 'images/computer-basics.png'],
    [15, 'Web Design Basics', 'Technology', 'images/web-design-basics.png'],
    [16, 'Presentation Pro', 'Technology', 'images/presentation-pro.jpg'],
    [17, 'MS Office', 'Technology', 'images/ms-office.png'],
    [18, 'Introduction to AI', 'Technology', 'images/introduction-to-ai.png'],
    [19, 'Canva', 'Technology', 'images/canva.png'],
    [20, 'Chess', 'Games', 'images/chess.jpg'],
    [21, "Rubik's Cube", 'Games', 'images/rubiks-cube.jpg']
  ];

  const DEFAULT_COURSES = SCHOOL_COURSE_SEEDS.map(([id, title, topic, image]) => ({
    id,
    detailId: id,
    title,
    topic,
    audience: ['school'],
    level: '',
    type: '',
    price: '',
    oldPrice: '',
    duration: '',
    students: '',
    badge: '',
    badgeClass: '',
    image: image || '',
    desc: '',
    available: true
  }));

  const AUDIENCE_LABELS = {
    all: 'All Courses',
    school: 'School Students',
    adults: 'Adults'
  };

  const SUBJECT_ORDER = ['Tamil', 'English', 'Mathematics', 'Technology', 'Games'];
  const SUBJECT_ICONS = {
    Tamil: 'அ',
    English: '📖',
    Mathematics: '🧮',
    Technology: '💻',
    Games: '♟️'
  };

  function getCourses() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_COURSES.map(c => ({ ...c, audience: [...c.audience] }));
  }

  function saveCourses(courses) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (_) {}
  }

  window.NNCoursesStore = {
    getCourses,
    saveCourses,
    AUDIENCE_LABELS,
    DEFAULT_COURSES
  };

  /* =========================================
     COURSES PAGE: Category, Search, Type & Level Filtering
     ========================================= */
  const coursesGrid = document.getElementById('coursesGrid');
  if (coursesGrid) {
    const catTabs = document.querySelectorAll('.cat-filter-card[data-audience]');
    const typeBtns = document.querySelectorAll('.filter-btn[data-type]');
    const levelSelect = document.getElementById('levelFilter');
    const searchInput = document.getElementById('courseSearch');
    const searchBtn = document.getElementById('courseSearchBtn');
    const emptyEl = document.getElementById('coursesEmpty');
    const countEl = document.getElementById('coursesCount');
    const resetBtn = document.getElementById('resetFiltersBtn');

    const params = new URLSearchParams(window.location.search);
    const urlCat = params.get('cat');
    const urlFilter = params.get('filter');

    let state = {
      audience: ['school', 'adults'].includes(urlCat) ? urlCat : 'all',
      type: ['free', 'paid'].includes(urlFilter) ? urlFilter : 'all',
      level: 'all',
      query: ''
    };

    function syncActiveUI() {
      catTabs.forEach(card => {
        card.classList.toggle('active', card.dataset.audience === state.audience);
      });
      typeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.type === state.type);
      });
      if (levelSelect) levelSelect.value = state.level;
    }

    async function renderCourses() {
      let filtered = [];
      const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';

      if (isHttp) {
        try {
          const qs = new URLSearchParams({
            cat: state.audience,
            type: state.type,
            level: state.level,
            q: state.query.trim()
          });
          const res = await fetch(`../api/courses/list.php?${qs.toString()}`, { credentials: 'same-origin' });
          const data = await res.json();
          if (res.ok && data.ok && Array.isArray(data.courses)) {
            filtered = data.courses;
          } else {
            throw new Error('Fallback to local store');
          }
        } catch (_) {
          filtered = filterLocalCourses();
        }
      } else {
        filtered = filterLocalCourses();
      }

      renderCourseCards(filtered);
    }

    function filterLocalCourses() {
      const allCourses = getCourses().filter(c => c.available !== false);
      return allCourses.filter(c => {
        const aud = Array.isArray(c.audience) ? c.audience : [];
        const matchAudience = state.audience === 'all'
          ? (aud.includes('school') || aud.includes('adults'))
          : aud.includes(state.audience);
        const matchType = state.type === 'all' || c.type === state.type;
        const matchLevel = state.level === 'all' || c.level === state.level;
        const q = state.query.toLowerCase().trim();
        const matchQuery = !q ||
          (c.title || '').toLowerCase().includes(q) ||
          (c.desc || '').toLowerCase().includes(q) ||
          (c.topic || '').toLowerCase().includes(q);
        return matchAudience && matchType && matchLevel && matchQuery;
      });
    }

    function buildCourseCardHtml(c, idx) {
      const aud = Array.isArray(c.audience) ? c.audience : [];
      const catParam = state.audience !== 'all' ? state.audience : (aud[0] || '');
      const regUrl = `registration.html?course=${encodeURIComponent(c.title)}${catParam ? '&cat=' + encodeURIComponent(catParam) : ''}`;
      const detailUrl = `course-detail.html?id=${c.detailId || c.id}`;

      const hasType = c.type === 'free' || c.type === 'paid';
      const badgeClass = c.type === 'free' ? (c.badgeClass || 'badge-free') : 'badge-paid';
      const badgeText = c.type === 'free' ? (c.badge || 'Free') : 'Paid';
      const badgeHtml = hasType ? `<span class="course-badge ${badgeClass}"${!c.image ? ' style="position:static"' : ''}>${badgeText}</span>` : '';

      const priceHtml = c.type === 'free'
        ? '<div class="course-price free">FREE</div>'
        : (c.type === 'paid' ? `<div class="course-price">${c.price || 'Paid'}${c.oldPrice ? ` <del>${c.oldPrice}</del>` : ''}</div>` : '');

      const descText = (c.desc || '').trim();
      const descHtml = descText ? `<p class="course-desc">${descText}</p>` : '';

      const durationText = (c.duration || '').trim();
      const levelText = (c.level || '').trim();
      const metaHtml = (durationText || levelText)
        ? `<div class="course-meta">${durationText ? `<span>⏱ ${durationText}</span>` : ''}${levelText ? `<span>📶 ${levelText}</span>` : ''}</div>`
        : '';

      const audBadges = aud.map(a => `<span class="aud-pill">${AUDIENCE_LABELS[a] || a}</span>`).join('');

      const imgSrc = c.image
        ? ((c.image.startsWith('http://') || c.image.startsWith('https://') || c.image.startsWith('../') || c.image.startsWith('/'))
          ? c.image
          : '../' + c.image)
        : '';

      const mediaHtml = imgSrc
        ? `<div class="course-img"><img src="${imgSrc}" alt="${c.title}">${badgeHtml}</div>`
        : (badgeHtml ? `<div class="course-card-top-bar">${badgeHtml}</div>` : '');

      return `
        <div class="course-card course-fade-in" style="animation-delay:${Math.min(idx * 45, 270)}ms">
          ${mediaHtml}
          <div class="course-body">
            <div class="course-category">${c.topic}</div>
            <h3 class="course-title">${c.title}</h3>
            ${descHtml}
            <div class="course-aud-pills">${audBadges}</div>
            ${metaHtml}
          </div>
          <div class="course-footer" style="flex-wrap:wrap;gap:10px;${priceHtml ? '' : 'justify-content:flex-end;'}">
            ${priceHtml}
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="${detailUrl}" class="btn btn-outline-green btn-sm">View Details</a>
              <a href="${regUrl}" class="btn btn-primary btn-sm">Register <span class="btn-arrow">→</span></a>
            </div>
          </div>
        </div>
      `;
    }

    function renderCourseCards(filtered) {
      const seen = new Set();
      const deduped = filtered.filter(c => {
        if (seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      });

      if (countEl) {
        const label = AUDIENCE_LABELS[state.audience] || 'All Courses';
        countEl.textContent = `Showing ${deduped.length} ${deduped.length === 1 ? 'course' : 'courses'} in ${label}`;
      }

      if (deduped.length === 0) {
        if (state.audience === 'adults' && state.type === 'all' && state.level === 'all' && !state.query.trim()) {
          if (emptyEl) emptyEl.style.display = 'none';
          coursesGrid.innerHTML = `
            <div class="adults-coming-soon">
              <div class="adults-coming-soon-icon">👨‍💼</div>
              <h3 style="font-size:1.3rem;font-weight:800;color:var(--charcoal);margin-bottom:8px;">Adult Learning Courses Coming Soon</h3>
              <p style="color:var(--grey-mid);font-size:0.95rem;max-width:520px;margin:0 auto 20px;line-height:1.6;">We are preparing practical upskilling and career-oriented courses for adult learners. Check back soon or explore our School Students courses.</p>
              <button type="button" class="btn btn-outline-green btn-sm" onclick="document.querySelector('.cat-filter-card[data-audience=\\'school\\']')?.click()">Explore School Students Courses →</button>
            </div>
          `;
          return;
        }
        coursesGrid.innerHTML = '';
        if (emptyEl) emptyEl.style.display = 'block';
        return;
      }

      if (emptyEl) emptyEl.style.display = 'none';

      if (state.audience === 'school') {
        const grouped = {};
        deduped.forEach(c => {
          const subj = (c.topic || 'Other').trim();
          if (!grouped[subj]) grouped[subj] = [];
          grouped[subj].push(c);
        });
        const orderedSubjects = [
          ...SUBJECT_ORDER.filter(s => grouped[s]),
          ...Object.keys(grouped).filter(s => !SUBJECT_ORDER.includes(s)).sort()
        ];

        coursesGrid.innerHTML = orderedSubjects.map(subj => {
          const list = grouped[subj];
          const icon = SUBJECT_ICONS[subj] || '📚';
          return `
            <div class="subject-section">
              <div class="subject-header">
                <div class="subject-title-wrap">
                  <span class="subject-icon">${icon}</span>
                  <h3 class="subject-title">${subj}</h3>
                </div>
                <span class="subject-count">${list.length} ${list.length === 1 ? 'Course' : 'Courses'}</span>
              </div>
              <div class="courses-grid">
                ${list.map((c, idx) => buildCourseCardHtml(c, idx)).join('')}
              </div>
            </div>
          `;
        }).join('');
        return;
      }

      coursesGrid.innerHTML = `<div class="courses-grid">${deduped.map((c, idx) => buildCourseCardHtml(c, idx)).join('')}</div>`;
    }

    catTabs.forEach(card => {
      card.addEventListener('click', () => {
        const selected = window.getSelection ? window.getSelection().toString().trim() : '';
        if (selected.length > 0) return;
        state.audience = card.dataset.audience;
        syncActiveUI();
        renderCourses();
      });
    });

    typeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.type = btn.dataset.type;
        syncActiveUI();
        renderCourses();
      });
    });

    levelSelect?.addEventListener('change', () => {
      state.level = levelSelect.value;
      renderCourses();
    });

    searchInput?.addEventListener('input', () => {
      state.query = searchInput.value;
      renderCourses();
    });

    searchBtn?.addEventListener('click', () => {
      state.query = searchInput?.value || '';
      renderCourses();
    });

    resetBtn?.addEventListener('click', () => {
      state = { audience: 'all', type: 'all', level: 'all', query: '' };
      if (searchInput) searchInput.value = '';
      syncActiveUI();
      renderCourses();
    });

    syncActiveUI();
    renderCourses();

    /* =========================================
       SECTOR CATEGORY EXPLORER (Hover & Click Animation)
       ========================================= */
    const sectorExplorer = document.getElementById('sectorExplorer');
    if (sectorExplorer) {
      const sectorItems = sectorExplorer.querySelectorAll('.sector-item');
      const sectorTitle = document.getElementById('sectorPanelTitle');
      const sectorCount = document.getElementById('sectorPanelCount');
      const sectorGrid = document.getElementById('sectorCardsGrid');
      const sectorViewAllBtn = document.getElementById('sectorViewAllBtn');
      let cachedSectorCourses = null;

      async function getSectorCoursePool() {
        if (cachedSectorCourses) return cachedSectorCourses;
        const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        if (isHttp) {
          try {
            const res = await fetch('../api/courses/list.php', { credentials: 'same-origin' });
            const data = await res.json();
            if (res.ok && data.ok && Array.isArray(data.courses)) {
              cachedSectorCourses = data.courses;
              return cachedSectorCourses;
            }
          } catch (_) {}
        }
        cachedSectorCourses = getCourses().filter(c => c.available !== false);
        return cachedSectorCourses;
      }

      async function activateSector(btn, syncMainGrid) {
        sectorItems.forEach(item => item.classList.remove('active'));
        btn.classList.add('active');

        const kind = btn.dataset.sectorKind;
        const val = btn.dataset.sectorVal;
        const label = btn.dataset.sectorLabel || val;
        if (sectorTitle) sectorTitle.textContent = label;

        const pool = await getSectorCoursePool();
        const matches = pool.filter(c => {
          if (kind === 'audience') {
            return val === 'all' || (Array.isArray(c.audience) && c.audience.includes(val));
          }
          return c.topic === val;
        });

        if (sectorCount) {
          sectorCount.textContent = `${matches.length} ${matches.length === 1 ? 'Course' : 'Courses'}`;
        }

        if (sectorGrid) {
          if (kind === 'audience' && val === 'adults' && matches.length === 0) {
            sectorGrid.innerHTML = '<p style="color:var(--grey-mid);font-size:0.92rem;grid-column:1/-1;padding:16px;background:var(--grey);border-radius:var(--radius);text-align:center;">Adult Learning Courses Coming Soon.</p>';
          } else {
            sectorGrid.innerHTML = matches.slice(0, 4).map((c, idx) => {
              const hasType = c.type === 'free' || c.type === 'paid';
              const badgeClass = c.type === 'free' ? 'badge-free' : 'badge-paid';
              const badgeText = c.type === 'free' ? 'FREE' : (c.price || 'Paid');
              return `
                <a href="course-detail.html?id=${c.detailId || c.id}" class="sector-mini-card" style="animation-delay:${idx * 55}ms">
                  <div>
                    <div class="sector-mini-top">
                      <span class="sector-mini-topic">${c.topic}</span>
                      ${hasType ? `<span class="status-badge ${badgeClass}" style="position:static;font-size:0.7rem;">${badgeText}</span>` : ''}
                    </div>
                    <div class="sector-mini-title">${c.title}</div>
                  </div>
                  ${(c.duration || c.level) ? `<div class="sector-mini-meta">${c.duration ? `<span>⏱ ${c.duration}</span>` : ''}${c.level ? `<span>📶 ${c.level}</span>` : ''}</div>` : ''}
                </a>
              `;
            }).join('') || '<p style="color:var(--grey-mid);font-size:0.9rem;">No courses available in this category yet.</p>';
          }
        }

        if (syncMainGrid && kind === 'audience') {
          state.audience = val;
          syncActiveUI();
          renderCourses();
        }
      }

      sectorItems.forEach(btn => {
        btn.addEventListener('mouseenter', () => activateSector(btn, false));
        btn.addEventListener('click', () => {
          activateSector(btn, true);
          if (btn.dataset.sectorKind === 'topic') {
            state.audience = 'all';
            state.query = btn.dataset.sectorVal;
            if (searchInput) searchInput.value = btn.dataset.sectorVal;
            syncActiveUI();
            renderCourses();
          }
        });
      });

      sectorViewAllBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('coursesGrid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      const initialBtn = sectorExplorer.querySelector(`.sector-item[data-sector-val="${state.audience}"]`) || sectorItems[0];
      if (initialBtn) activateSector(initialBtn, false);
    }
  }

  /* =========================================
     REGISTRATION PAGE: Auto-fill Selected Course & Category
     ========================================= */
  const regForm = document.getElementById('regForm');
  if (regForm) {
    const params = new URLSearchParams(window.location.search);
    const selectedCourse = params.get('course');
    const selectedCat = params.get('cat');

    const userTypeSelect = regForm.querySelector('[name="userType"]');
    if (selectedCat && userTypeSelect) {
      const validCats = ['school', 'college', 'adult', 'adults'];
      const mapped = selectedCat === 'adults' ? 'adult' : selectedCat;
      if (validCats.includes(selectedCat) && userTypeSelect.querySelector(`option[value="${mapped}"]`)) {
        userTypeSelect.value = mapped;
      }
    }

    if (selectedCourse) {
      const banner = document.getElementById('selectedCourseBanner');
      const courseNameEl = document.getElementById('selectedCourseName');
      const courseInput = document.getElementById('selectedCourseInput');
      if (banner && courseNameEl && courseInput) {
        courseNameEl.textContent = selectedCourse;
        courseInput.value = selectedCourse;
        banner.style.display = 'flex';
      }
    }
  }
  /* =========================================
     COURSE DETAIL PAGE: Load from MySQL & Handle Real Enrollment
     ========================================= */
  const detailTitleEl = document.getElementById('courseTitle');
  const detailEnrollBtn = document.getElementById('detailEnrollBtn');
  if (detailTitleEl && detailEnrollBtn) {
    const params = new URLSearchParams(window.location.search);
    const courseId = parseInt(params.get('id') || '1', 10);
    let loadedCourse = null;

    async function loadCourseDetail() {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        try {
          const res = await fetch(`../api/courses/detail.php?id=${courseId}`, { credentials: 'same-origin' });
          const data = await res.json();
          if (res.ok && data.ok && data.course) {
            loadedCourse = data.course;
          }
        } catch (_) {}
      }
      if (!loadedCourse) {
        loadedCourse = getCourses().find(c => c.id === courseId || c.detailId === courseId) || DEFAULT_COURSES[0];
      }

      detailTitleEl.textContent = loadedCourse.title;
      const descEl = document.getElementById('courseDesc');
      if (descEl) descEl.textContent = loadedCourse.desc || 'Course details will be updated by Needers Nest.';
      const priceEl = document.getElementById('detailStickyPrice');
      if (priceEl) {
        if (loadedCourse.type === 'free') {
          priceEl.className = 'sticky-price free-price';
          priceEl.innerHTML = `FREE${loadedCourse.oldPrice ? ` <span>${loadedCourse.oldPrice}</span>` : ''}`;
        } else if (loadedCourse.type === 'paid') {
          priceEl.className = 'sticky-price';
          priceEl.innerHTML = `${loadedCourse.price || 'Paid'}${loadedCourse.oldPrice ? ` <span>${loadedCourse.oldPrice}</span>` : ''}`;
        } else {
          priceEl.className = 'sticky-price';
          priceEl.textContent = loadedCourse.topic || 'Course';
        }
      }
      const previewImg = document.getElementById('detailPreviewImg');
      if (previewImg && loadedCourse.image) {
        const dImg = (loadedCourse.image.startsWith('http://') || loadedCourse.image.startsWith('https://') || loadedCourse.image.startsWith('../') || loadedCourse.image.startsWith('/'))
          ? loadedCourse.image
          : '../' + loadedCourse.image;
        previewImg.src = dImg;
        previewImg.alt = loadedCourse.title;
      }
      const enrollName = document.getElementById('enrollCourseName');
      if (enrollName) enrollName.textContent = loadedCourse.title;
      const regLink = document.getElementById('enrollRegisterLink');
      if (regLink) {
        const cat = (loadedCourse.audience && loadedCourse.audience[0]) || 'school';
        regLink.href = `registration.html?course=${encodeURIComponent(loadedCourse.title)}&cat=${encodeURIComponent(cat)}`;
      }
      if (loadedCourse.enrolled) {
        detailEnrollBtn.textContent = 'Enrolled ✓ (Go to Dashboard)';
        detailEnrollBtn.dataset.enrolled = '1';
      } else if (loadedCourse.type === 'free') {
        detailEnrollBtn.innerHTML = 'Enroll for Free <span class="btn-arrow">→</span>';
      } else if (loadedCourse.type === 'paid') {
        detailEnrollBtn.innerHTML = `Enroll Now (${loadedCourse.price || 'Paid'}) <span class="btn-arrow">→</span>`;
      } else {
        detailEnrollBtn.innerHTML = 'Register Now <span class="btn-arrow">→</span>';
      }
    }

    detailEnrollBtn.addEventListener('click', async () => {
      if (detailEnrollBtn.dataset.enrolled === '1') {
        window.location.href = 'student-dashboard.html';
        return;
      }
      if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
        openModal('enrollModal');
        return;
      }
      try {
        const token = typeof fetchCsrfToken === 'function' ? await fetchCsrfToken() : '';
        const res = await fetch('../api/courses/enroll.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token },
          body: JSON.stringify({
            course_id: loadedCourse ? loadedCourse.id : courseId,
            category: (loadedCourse && loadedCourse.audience && loadedCourse.audience[0]) || 'school'
          })
        });
        if (res.status === 401) {
          openModal('enrollModal');
          return;
        }
        const data = await res.json();
        if (res.ok && data.ok) {
          showToast(data.message || 'Enrolled successfully!', 'success');
          detailEnrollBtn.textContent = 'Enrolled ✓ (Go to Dashboard)';
          detailEnrollBtn.dataset.enrolled = '1';
        } else {
          showToast(data.error || 'Could not enroll.', 'error');
        }
      } catch (_) {
        openModal('enrollModal');
      }
    });

    loadCourseDetail();
  }
})();
