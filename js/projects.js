/* ==========================================================================
   HIMANI PRABHU PORTFOLIO — WORK EXHIBITION & PROJECT CONTROLLER
   Manages the 7 approved projects, Exhibition Dock, Slide-Over Drawer & Index
   ========================================================================== */

(function () {
  'use strict';

  /* ========================================================================
     1. SHARED ACCESSIBLE MODAL MANAGER (Focus Trap + Escape + Trigger Restore)
     ======================================================================== */
  let lastTriggerEl = null;

  function getFocusable(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function closeModalElement(modalEl) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    const stillOpen = document.querySelector('.modal-backdrop.open');
    if (!stillOpen) {
      document.body.style.overflow = '';
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      const target = lastTriggerEl;
      lastTriggerEl = null;
      requestAnimationFrame(() => target.focus());
    }
  }

  window.ModalManager = {
    open(modalEl, triggerEl) {
      if (!modalEl) return;
      lastTriggerEl = triggerEl || document.activeElement;
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => {
        if (m !== modalEl) {
          m.classList.remove('open');
          m.setAttribute('aria-hidden', 'true');
        }
      });
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        const focusables = getFocusable(modalEl);
        if (focusables.length) focusables[0].focus();
      });
    },
    close(modalEl) {
      closeModalElement(modalEl);
    },
    closeAll() {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => closeModalElement(m));
    }
  };

  document.addEventListener('keydown', (e) => {
    const openModal = document.querySelector('.modal-backdrop.open');
    if (e.key === 'Escape') {
      if (openModal) {
        e.preventDefault();
        window.ModalManager.close(openModal);
      } else if (typeof window.closeDrawer === 'function') {
        window.closeDrawer();
      }
      return;
    }

    if (e.key === 'Tab' && openModal) {
      const focusables = getFocusable(openModal);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close-modal], .modal-close-btn');
    if (closeBtn) {
      const backdrop = closeBtn.closest('.modal-backdrop');
      if (backdrop) window.ModalManager.close(backdrop);
      return;
    }
    if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
      window.ModalManager.close(e.target);
    }
  });

  /* ========================================================================
     2. APPROVED 7-PROJECT EXHIBITION DATASET (VERIFIED FACTS ONLY)
     ======================================================================== */
  const projectsData = [
    {
      id: 'pictournic',
      number: '01',
      shortName: 'Pictournic',
      title: 'Pictournic: Travel & Creative Portal',
      role: 'Web Developer Intern · Live Client',
      duration: 'June 1 – July 31, 2026',
      domain: 'Web & Full-Stack',
      attribution: '01 · Web Developer Intern · Jun–Jul 2026',
      summary:
        'Live custom travel portal featuring interactive India mapping, destination globe exploration, recommendation tools, and user inquiry workflows.',
      outcomeLine:
        'Shipped to production at pictournic.com using HTML, CSS, JavaScript & MERN-related web technologies.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'MERN-Related Tech', 'Interactive Maps'],
      metrics: [
        { label: 'ROLE', value: 'Web Dev Intern' },
        { label: 'TENURE', value: 'Jun–Jul 2026' },
        { label: 'STATUS', value: 'Live Production' }
      ],
      problem:
        'Travelers needed an engaging interactive interface to browse destinations across India, explore routes visually on a globe, discover curated recommendations, and submit booking inquiries seamlessly.',
      implementation:
        'Completed a Web Developer Internship at Pictournic from June 1 to July 31, 2026, building interactive India mapping, destination globe interfaces, travel recommendation flows, and live inquiry features with HTML, CSS, JavaScript, and MERN-related web technologies.',
      status: 'Deployed live in production at pictournic.com.',
      liveUrl: 'https://pictournic.com',
      githubUrl: null,
      screenshot: 'assets/pictournic-preview.jpg'
    },
    {
      id: 'ruview',
      number: '02',
      shortName: 'RuView',
      title: 'RuView',
      role: 'Individual Project',
      duration: 'Individual Hardware & DSP',
      domain: 'IoT & Hardware',
      attribution: '02 · Individual Project · Wi-Fi CSI Sensing',
      summary:
        'Wi-Fi Channel State Information (CSI) sensing system using an ESP32-S3 streaming real-time RF frames to a Docker-based Python sensing server.',
      outcomeLine:
        'ESP32-S3 CSI firmware flashed; live packet streaming, reception, and signal processing verified end-to-end.',
      tech: ['ESP32-S3', 'WiFi CSI', 'Docker', 'Python', 'Signal Processing'],
      metrics: [
        { label: 'MCU', value: 'ESP32-S3' },
        { label: 'BACKEND', value: 'Docker + Python' },
        { label: 'SCOPE', value: 'Individual Build' }
      ],
      problem:
        'Collecting sub-carrier Wi-Fi Channel State Information off embedded hardware requires customized firmware streaming into a reproducible sensing server capable of decoding incoming RF packets.',
      implementation:
        'Configured and flashed ESP32-S3 CSI firmware individually, established live CSI streaming to a Docker-based sensing server, and implemented Python signal processing scripts to confirm live frame reception.',
      status:
        'Live CSI streaming and reception verified between ESP32-S3 hardware and Docker server (no public repository yet).',
      liveUrl: null,
      githubUrl: null
    },
    {
      id: 'aerofresh',
      number: '03',
      shortName: 'AeroFresh',
      title: 'AeroFresh',
      role: 'Group Project',
      duration: 'Group IoT Hardware Build',
      domain: 'IoT & Hardware',
      attribution: '03 · Group Project · IoT Hardware & MQTT',
      summary:
        'IoT environmental monitoring prototype integrating ESP32 DevKit hardware with multi-sensor telemetry streaming over MQTT.',
      outcomeLine:
        'Physical hardware wiring (DHT22, MQ-135, LDR, LEDs, buzzer) and MQTT telemetry communication verified.',
      tech: ['ESP32 DevKit', 'DHT22', 'MQ-135', 'LDR', 'LEDs & Buzzer', 'MQTT'],
      metrics: [
        { label: 'MCU', value: 'ESP32 DevKit' },
        { label: 'SENSORS', value: 'DHT22 · MQ-135 · LDR' },
        { label: 'TRANSPORT', value: 'MQTT Broker' }
      ],
      problem:
        'Capturing temperature, humidity, gas levels, ambient light, and local alert states in storage environments demands clean embedded sensor integration paired with lightweight wireless telemetry.',
      implementation:
        'Worked collaboratively as a group integrating physical hardware around an ESP32 DevKit—connecting DHT22, MQ-135, LDR, indicator LEDs, and a buzzer—while implementing ESP32 sensor monitoring and MQTT communication.',
      status:
        'Hardware integration and MQTT communication working reliably across the group prototype; codebase published on GitHub.',
      liveUrl: null,
      githubUrl: 'https://github.com/Himani-ai/AeroFresh'
    },
    {
      id: 'pathsnap',
      number: '04',
      shortName: 'PathSnap',
      title: 'PathSnap',
      role: 'Group Project',
      duration: 'Collaborative Hackathon-Style Build',
      domain: 'Research & ML',
      attribution: '04 · Group Project · HMM / Viterbi Matching',
      summary:
        'Machine-learning route reconstruction system transforming noisy GPS traces into snapped road paths using HMM & Viterbi decoding.',
      outcomeLine:
        'FastAPI backend, React/Vite evaluator UI, and two-laptop distributed deployment completed collaboratively.',
      tech: ['Python', 'FastAPI', 'React', 'Vite', 'HMM / Viterbi'],
      metrics: [
        { label: 'ALGORITHM', value: 'HMM / Viterbi' },
        { label: 'WEB STACK', value: 'FastAPI · React' },
        { label: 'DEPLOY', value: '2-Laptop Setup' }
      ],
      problem:
        'Urban GPS recordings frequently drift away from real streets, breaking downstream route replay and corridor analytics unless decoded back onto road topology.',
      implementation:
        'Co-built in a fast-paced hackathon-style collaboration spanning FastAPI route-matching services, React/Vite evaluator UI, deployment across two laptops, end-to-end integration, and technical documentation.',
      status:
        'End-to-end HMM/Viterbi map-matching pipeline and interactive evaluator demonstrated successfully.',
      liveUrl: null,
      githubUrl: 'https://github.com/Hemaksh-b/PATHSNAP_TEAM2'
    },
    {
      id: 'student-records',
      number: '05',
      shortName: 'Student Records',
      title: 'Student Record System',
      role: 'Group Project',
      duration: 'Systems & Software Engineering',
      domain: 'Systems & DBMS',
      attribution: '05 · Group Project · C/C++ + SRS/SADS Docs',
      summary:
        'Structured C/C++ student record management application combining role-based authentication and CLI CRUD operations with formal SRS & SADS docs.',
      outcomeLine:
        'Delivered admin auth, role-based menus, record create/view/search workflows & full SRS/SADS specs.',
      tech: ['C', 'C++', 'File Persistence', 'SRS', 'SADS Architecture'],
      metrics: [
        { label: 'LANGUAGE', value: 'C / C++' },
        { label: 'FEATURES', value: 'Auth · CRUD · Search' },
        { label: 'SPECS', value: 'SRS & SADS' }
      ],
      problem:
        'Building dependable low-level record tooling requires validated C/C++ file handling, role-gated commands, and rigorous software requirements and architecture specifications.',
      implementation:
        'Contributed admin authentication, role-based menu flow, student record create/view/search workflows in C/C++, and formal SRS & SADS engineering documents covering system overview, UX, open issues, and appendices.',
      status:
        'Complete C/C++ implementation and engineering specification repository published on GitHub.',
      liveUrl: null,
      githubUrl: 'https://github.com/Himani-PES2UG24CS194/Software-engineering-'
    },
    {
      id: 'campustrade',
      number: '06',
      shortName: 'CampusTrade',
      title: 'CampusTrade',
      role: 'Two-Person Collaborative Project',
      duration: 'Polyglot DBMS Full-Stack',
      domain: 'Systems & DBMS',
      attribution: '06 · Two-Person Collaborative Project · Polyglot DBMS',
      summary:
        'Full-stack campus marketplace jointly built with a teammate, pairing PostgreSQL relational integrity with MongoDB flexible item schemas.',
      outcomeLine:
        'Co-engineered Next.js + React + TypeScript storefront with dual PostgreSQL & MongoDB persistence.',
      tech: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'MongoDB'],
      metrics: [
        { label: 'APP TIER', value: 'Next.js · TS' },
        { label: 'SQL STORE', value: 'PostgreSQL' },
        { label: 'DOC STORE', value: 'MongoDB' }
      ],
      problem:
        'Campus buy-and-sell platforms must guarantee ACID-safe accounts and transaction state while letting diverse student items store custom specifications and review payloads.',
      implementation:
        'Jointly designed and built by a two-person team using Next.js, React, and TypeScript, routing transactional relational entities to PostgreSQL and flexible listing metadata and reviews to MongoDB.',
      status:
        'Collaborative two-person polyglot marketplace source code and schemas live on GitHub.',
      liveUrl: null,
      githubUrl: 'https://github.com/Progamer24/CampusTrade-DBMS-Project'
    },
    {
      id: 'tio2',
      number: '07',
      shortName: 'TiO₂ Research',
      title: 'TiO₂ Nanoparticle Research',
      role: 'Team Research · NCQTAM-2026',
      duration: 'Experimental Materials Research',
      domain: 'Research & ML',
      attribution: '07 · Team Research · Presented at NCQTAM-2026',
      summary:
        'Green-synthesized Ag/PPy–TiO₂ nanocomposites (2–10 wt% loading with Tulsi extract) demonstrating reversible 13–97% RH sensing and S-band EMI shielding.',
      outcomeLine:
        '~18 nm Anatase TiO₂ verified via XRD/SEM/EDS/FTIR · Presented at NCQTAM-2026, REVA University.',
      tech: ['TiO₂ (~18 nm)', 'Ag/PPy Matrix', 'Tulsi Green Route', 'XRD · SEM · EDS · FTIR', 'EMI S-Band'],
      metrics: [
        { label: 'CRYSTALLITE', value: '~18 nm Anatase' },
        { label: 'SENSING', value: '13–97% RH' },
        { label: 'EMI BAND', value: 'S-Band 2–3 GHz' }
      ],
      problem:
        'Conventional oxide nanocomposite synthesis often uses hazardous reductants while struggling to maintain uniform dispersion and dual-functional EMI attenuation and humidity sensitivity.',
      implementation:
        'Executed as a team research project with two peers under faculty mentorship: synthesized Anatase TiO₂ via Tulsi (Ocimum tenuiflorum) green combustion, embedded 2–10 wt% into an Ag/PPy matrix, and verified morphology with XRD, SEM, EDS, and FTIR.',
      status:
        'Achieved reversible 13–97% RH humidity response and S-band (2–3 GHz) EMI shielding; presented at NCQTAM-2026, REVA University.',
      liveUrl: null,
      githubUrl: null
    }
  ];

  /* ========================================================================
     3. EXHIBITION STATE, DOCK SWITCHING & SLIDE-OVER DRAWER
     ======================================================================== */
  let activeIndex = 0;
  let activeModalFilter = 'All';

  const stageEl = document.getElementById('lab-specimen-stage');
  const dockListEl = document.getElementById('lab-projects-list');
  const prevBtn = document.getElementById('btn-prev-project');
  const nextBtn = document.getElementById('btn-next-project');
  const viewAllBtn = document.getElementById('btn-view-all-projects');

  const attrEl = document.getElementById('featured-attribution-badge');
  const titleEl = document.getElementById('featured-title');
  const summaryEl = document.getElementById('featured-summary');
  const outcomeEl = document.getElementById('featured-outcome');
  const metricsEl = document.getElementById('featured-metrics-grid');
  const techEl = document.getElementById('featured-tech-stack');
  const actionsEl = document.getElementById('featured-actions-container');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderDock() {
    if (!dockListEl) return;
    dockListEl.innerHTML = '';
    projectsData.forEach((proj, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'exhibition-dock-btn' + (idx === activeIndex ? ' active' : '');
      btn.dataset.projectId = proj.id;
      btn.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
      btn.setAttribute('aria-label', `Select project ${proj.number}: ${proj.title}`);
      btn.innerHTML = `
        <span class="dock-num">${escapeHtml(proj.number)}</span>
        <span class="dock-label">${escapeHtml(proj.shortName)}</span>
      `;
      btn.addEventListener('click', () => setActiveProject(idx));
      dockListEl.appendChild(btn);
    });
  }

  function updateEditorialOverlay(project) {
    if (attrEl) attrEl.textContent = project.attribution;
    if (titleEl) titleEl.textContent = project.title;
    if (summaryEl) summaryEl.textContent = project.summary;
    if (outcomeEl) outcomeEl.textContent = project.outcomeLine;

    if (metricsEl) {
      metricsEl.innerHTML = project.metrics
        .map(
          (m) => `
          <div class="exhibit-metric-chip">
            <span class="exhibit-metric-label">${escapeHtml(m.label)}</span>
            <strong class="exhibit-metric-value">${escapeHtml(m.value)}</strong>
          </div>
        `
        )
        .join('');
    }

    if (techEl) {
      techEl.innerHTML = project.tech
        .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
        .join('');
    }

    if (actionsEl) {
      let html = '';
      if (project.liveUrl) {
        html += `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-link">VISIT LIVE SITE ↗</a>`;
      }
      if (project.githubUrl) {
        html += `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-link">GITHUB REPO ↗</a>`;
      }
      html += `<button type="button" class="btn-exhibit-details" id="btn-explore-details">EXPLORE DETAILS →</button>`;
      actionsEl.innerHTML = html;

      const detailsBtn = document.getElementById('btn-explore-details');
      if (detailsBtn) {
        detailsBtn.addEventListener('click', () => openProjectModal(project, detailsBtn));
      }
    }
  }

  function setActiveProject(indexOrId, opts) {
    let nextIdx = typeof indexOrId === 'number'
      ? indexOrId
      : projectsData.findIndex((p) => p.id === indexOrId);

    if (nextIdx < 0 || nextIdx >= projectsData.length) nextIdx = 0;
    activeIndex = nextIdx;

    const project = projectsData[activeIndex];
    const shell = document.getElementById('exhibition-shell');
    if (shell) shell.dataset.activeProject = project.id;
    const actSection = document.getElementById('act-03');
    if (actSection) actSection.dataset.projectTheme = project.id;

    renderDock();
    updateEditorialOverlay(project);

    if (window.LabVisuals && stageEl) {
      window.LabVisuals.mount(stageEl, project);
    }

    if (opts && opts.focusDock) {
      const activeBtn = dockListEl && dockListEl.querySelector('.exhibition-dock-btn.active');
      if (activeBtn) activeBtn.focus();
    }
  }

  window.selectLabProject = function (projectId) {
    setActiveProject(projectId);
  };

  /* ========================================================================
     4. SLIDE-OVER PROJECT DETAIL DRAWER (#project-modal)
     ======================================================================== */
  function openProjectModal(project, triggerEl) {
    const modal = document.getElementById('project-modal');
    if (!modal || !project) return;

    const badge = document.getElementById('modal-project-badge');
    const title = document.getElementById('modal-project-title');
    const role = document.getElementById('modal-project-role');
    const problem = document.getElementById('modal-problem');
    const impl = document.getElementById('modal-implementation');
    const outcome = document.getElementById('modal-outcome');
    const visualWrap = document.getElementById('modal-visual-wrap');
    const techTags = document.getElementById('modal-tech-tags');
    const links = document.getElementById('modal-links');

    if (badge) badge.textContent = `${project.number} · ${project.domain.toUpperCase()}`;
    if (title) title.textContent = project.title;
    if (role) role.textContent = `${project.role} · ${project.duration}`;
    if (problem) problem.textContent = project.problem;
    if (impl) impl.textContent = project.implementation;
    if (outcome) outcome.textContent = project.status;

    if (visualWrap) {
      visualWrap.innerHTML =
        window.LabVisuals && typeof window.LabVisuals.getModalMarkup === 'function'
          ? window.LabVisuals.getModalMarkup(project.id)
          : '';
    }

    if (techTags) {
      techTags.innerHTML = project.tech
        .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
        .join('');
    }

    if (links) {
      const items = [];
      if (project.liveUrl) {
        items.push(
          `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-link">VISIT PICTOURNIC.COM ↗</a>`
        );
      }
      if (project.githubUrl) {
        items.push(
          `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-link">OPEN GITHUB REPOSITORY ↗</a>`
        );
      }
      if (!items.length) {
        items.push(
          `<span class="drawer-repo-note">${escapeHtml(
            project.id === 'ruview'
              ? 'Individual prototype — no public repository published yet.'
              : 'Research work presented at NCQTAM-2026, REVA University.'
          )}</span>`
        );
      }
      links.innerHTML = items.join('');
    }

    window.ModalManager.open(modal, triggerEl);
  }

  /* ========================================================================
     5. ALL 7 PROJECTS INDEX MODAL (#all-projects-modal) WITH DOMAIN FILTERS
     ======================================================================== */
  const domains = [
    { key: 'All', label: 'All (7)' },
    { key: 'Web & Full-Stack', label: 'Web & Full-Stack' },
    { key: 'IoT & Hardware', label: 'IoT & Hardware' },
    { key: 'Systems & DBMS', label: 'Systems & DBMS' },
    { key: 'Research & ML', label: 'Research & ML' }
  ];

  function renderAllProjectsGrid() {
    const grid = document.getElementById('all-projects-grid');
    if (!grid) return;

    const list =
      activeModalFilter === 'All'
        ? projectsData
        : projectsData.filter((p) => p.domain === activeModalFilter);

    grid.innerHTML = '';
    list.forEach((proj) => {
      const card = document.createElement('article');
      card.className = 'archive-project-card' + (projectsData[activeIndex].id === proj.id ? ' is-current' : '');
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Focus ${proj.title} in Exhibition stage`);

      const linkChip = proj.liveUrl
        ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="archive-ext-link">Live Site ↗</a>`
        : proj.githubUrl
          ? `<a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="archive-ext-link">GitHub ↗</a>`
          : `<span class="archive-status-label">${escapeHtml(proj.role)}</span>`;

      card.innerHTML = `
        <div class="archive-card-top">
          <span class="archive-num">${escapeHtml(proj.number)}</span>
          <span class="archive-domain">${escapeHtml(proj.domain)}</span>
        </div>
        <h4>${escapeHtml(proj.title)}</h4>
        <p class="archive-role">${escapeHtml(proj.role)}</p>
        <p class="archive-summary">${escapeHtml(proj.summary)}</p>
        <div class="archive-tags">
          ${proj.tech.slice(0, 4).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="archive-card-footer">
          <span class="archive-jump-cta">VIEW IN 3D STAGE →</span>
          ${linkChip}
        </div>
      `;

      const selectAndClose = (e) => {
        if (e.target.closest('a')) return;
        const allModal = document.getElementById('all-projects-modal');
        setActiveProject(proj.id);
        window.ModalManager.close(allModal);
      };

      card.addEventListener('click', selectAndClose);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAndClose(e);
        }
      });

      grid.appendChild(card);
    });
  }

  function renderAllProjectsFilterBar() {
    const filterBar = document.getElementById('all-projects-filter-bar');
    if (!filterBar) return;
    filterBar.innerHTML = '';

    domains.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-pill' + (activeModalFilter === d.key ? ' active' : '');
      btn.textContent = d.label;
      btn.setAttribute('aria-pressed', activeModalFilter === d.key ? 'true' : 'false');
      btn.addEventListener('click', () => {
        activeModalFilter = d.key;
        renderAllProjectsFilterBar();
        renderAllProjectsGrid();
      });
      filterBar.appendChild(btn);
    });
  }

  function openAllProjectsModal(triggerEl) {
    const modal = document.getElementById('all-projects-modal');
    if (!modal) return;
    renderAllProjectsFilterBar();
    renderAllProjectsGrid();
    window.ModalManager.open(modal, triggerEl);
  }

  /* ========================================================================
     6. PREV / NEXT, KEYBOARD & TOUCH SWIPE NAVIGATION
     ======================================================================== */
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const next = (activeIndex - 1 + projectsData.length) % projectsData.length;
      setActiveProject(next);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const next = (activeIndex + 1) % projectsData.length;
      setActiveProject(next);
    });
  }

  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => openAllProjectsModal(viewAllBtn));
  }

  const labSection = document.getElementById('act-03');
  if (labSection) {
    labSection.addEventListener('keydown', (e) => {
      if (document.querySelector('.modal-backdrop.open')) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveProject((activeIndex + 1) % projectsData.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveProject((activeIndex - 1 + projectsData.length) % projectsData.length);
      }
    });
  }

  if (stageEl) {
    let touchStartX = null;
    let touchStartY = null;
    stageEl.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    stageEl.addEventListener('touchend', (e) => {
      if (touchStartX === null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) {
          setActiveProject((activeIndex + 1) % projectsData.length);
        } else {
          setActiveProject((activeIndex - 1 + projectsData.length) % projectsData.length);
        }
      }
    }, { passive: true });
  }

  // Mount initial Exhibition stage (01 Pictournic) on load
  if (stageEl && dockListEl) {
    setActiveProject(0);
  }
})();
