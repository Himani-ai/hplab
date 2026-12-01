/**
 * Projects Manager & Interactive Engineering Laboratory
 * Showcases ONLY the 7 finalized projects with distinct interactive visualizers,
 * domain filtering, clear individual-vs-team attribution, and accessible modals.
 */
(function () {
  // Shared Accessible Modal Manager (Focus trap, trigger restoration, and Escape handling)
  window.ModalManager = window.ModalManager || (function () {
    let activeTrigger = null;

    function open(modalEl, triggerEl) {
      if (!modalEl) return;
      activeTrigger = triggerEl || document.activeElement;
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');

      const focusable = modalEl.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (focusable.length > 0) {
        setTimeout(() => focusable[0].focus(), 50);
      }
    }

    function close(modalEl) {
      if (!modalEl) return;
      modalEl.classList.remove('open');
      modalEl.setAttribute('aria-hidden', 'true');
      if (activeTrigger && typeof activeTrigger.focus === 'function') {
        try {
          activeTrigger.focus();
        } catch (err) {}
        activeTrigger = null;
      }
    }

    function closeAll() {
      document.querySelectorAll('.modal-backdrop.open').forEach(modal => close(modal));
    }

    // Trap focus on Tab key & close on Escape
    window.addEventListener('keydown', (e) => {
      const activeModal = document.querySelector('.modal-backdrop.open');
      if (e.key === 'Escape') {
        if (activeModal) {
          close(activeModal);
        }
        if (typeof window.closeDrawer === 'function') {
          window.closeDrawer();
        }
        return;
      }

      if (e.key === 'Tab' && activeModal) {
        const focusable = Array.from(activeModal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const firstEl = focusable[0];
        const lastEl = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else {
          if (document.activeElement === lastEl) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }
    });

    return { open, close, closeAll };
  })();

  const GITHUB_PROFILE_URL = "https://github.com/Himani-ai";

  // 7 Finalized Engineering Laboratory Projects (strictly verified facts & attribution)
  const projectsData = {
    'pictournic': {
      id: 'pictournic',
      number: '01',
      title: 'Pictournic: Travel & Creative Portal',
      category: 'Web Development · Live Production',
      attribution: 'Individual · Live Client Project',
      domains: ['web'],
      domainTheme: 'pictournic',
      statusClass: 'badge-live',
      desc: '"A real client website — designed and built from scratch for an inspirational travel company, blending storytelling, navigation, and modern web craft."',
      credit: 'Individual client build — designed, engineered, and iterated directly from real client feedback.',
      problem: 'Travelers struggle to visualize destination itineraries and navigate fragmented booking and route information.',
      solution: 'Designed and developed a complete travel portal from scratch — featuring an interactive India map, destination globe, recommendation tools, and live inquiry flows.',
      impact: 'Live in production at pictournic.com. Continuously iterating branding, visual polish, and responsive navigation based on real client feedback.',
      liveUrl: 'https://pictournic.com',
      screenshot: 'assets/pictournic-preview.jpg',
      screenshotAlt: 'Pictournic interactive 3D destination globe and travel explorer',
      tech: ['Interactive India Map', '3D Destination Globe', 'Recommendation Engine', 'Live Inquiry Flow', 'HTML5 / CSS3 / JavaScript']
    },
    'ruview': {
      id: 'ruview',
      number: '02',
      title: 'RuView',
      category: 'WiFi Sensing · IoT · ESP32-S3',
      attribution: 'Individual Project',
      domains: ['iot'],
      domainTheme: 'ruview',
      statusClass: 'badge-live',
      desc: '"Individual WiFi-based sensing project using an ESP32-S3 to capture Channel State Information (CSI) from ambient WiFi signals."',
      credit: 'Individual build — ESP32-S3 firmware configuration, Docker server setup, and CSI reception pipeline.',
      problem: 'Capturing fine-grained physical Channel State Information (CSI) from WiFi frames requires custom edge firmware and reliable real-time ingestion.',
      solution: 'Configured and flashed ESP32-S3 CSI firmware, established continuous WiFi CSI streaming into a Docker-based sensing server, and verified live CSI reception and Python processing.',
      impact: 'Live ESP32-S3 CSI capture and real-time Docker server ingestion verified end-to-end. No public repository is published yet.',
      scopeNote: 'Repository Status: No public repository yet — ESP32-S3 firmware flashing, Docker streaming, and live CSI processing verified.',
      tech: ['ESP32-S3', 'WiFi CSI', 'Docker', 'Python', 'Signal Processing']
    },
    'aerofresh': {
      id: 'aerofresh',
      number: '03',
      title: 'AeroFresh',
      category: 'IoT Telemetry · ESP32 & MQTT',
      attribution: 'Team 21 · Group Project',
      domains: ['iot'],
      domainTheme: 'aerofresh',
      statusClass: 'badge-progress',
      desc: '"IoT-based food spoilage risk analytics prototype built as a group effort, combining physical ESP32 sensor monitoring with MQTT communication."',
      credit: 'Team 21 group project — worked collaboratively as a group, with my work focused on integrating physical hardware and implementing ESP32 sensor monitoring + MQTT communication.',
      problem: 'Tracking storage-environment parameters requires dependable multi-sensor hardware wiring and structured telemetry transport from embedded nodes.',
      solution: 'Integrated an ESP32 DevKit with DHT22, MQ-135 gas sensor, LDR light sensor, status LEDs, and buzzer alarms, streaming live readings over MQTT communication.',
      impact: 'Physical hardware integration, ESP32 sensor monitoring, and MQTT communication are verified and working. Python analytics processing and SQLite storage are not integrated.',
      githubUrl: 'https://github.com/Himani-ai/AeroFresh',
      scopeNote: 'Implementation Scope: ESP32 hardware + MQTT working. Python processing & SQLite storage are not integrated; direct spoilage prediction is not claimed.',
      tech: ['ESP32 DevKit', 'DHT22', 'MQ-135', 'LDR', 'LEDs & Buzzer', 'MQTT']
    },
    'pathsnap': {
      id: 'pathsnap',
      number: '04',
      title: 'PathSnap',
      category: 'ML Route Reconstruction · Full-Stack',
      attribution: 'Team 2 · Group Project',
      domains: ['web', 'research'],
      domainTheme: 'pathsnap',
      statusClass: 'badge-live',
      desc: '"Machine-learning-based route reconstruction system that cleans noisy GPS observations and snaps trajectories onto road networks."',
      credit: 'Collaborative Team 2 hackathon-style project — contributed across API development, evaluator UI, multi-laptop deployment, system integration, and technical documentation.',
      problem: 'Raw GPS telemetry frequently suffers from urban noise and drift, placing consecutive points off actual traversable road geometry.',
      solution: 'Built a route reconstruction pipeline combining machine-learning techniques with Hidden Markov Model (HMM) / Viterbi-based decoding behind a FastAPI backend and React/Vite UI.',
      impact: 'Matched noisy GPS observations cleanly to road network segments across a cohesive FastAPI + React system deployed and evaluated together as Team 2.',
      githubUrl: 'https://github.com/Hemaksh-b/PATHSNAP_TEAM2',
      tech: ['Python', 'FastAPI', 'React', 'Vite', 'Machine Learning', 'HMM / Viterbi']
    },
    'student-records': {
      id: 'student-records',
      number: '05',
      title: 'Student Record System',
      category: 'Systems & Software Engineering · C/C++',
      attribution: 'Team 11 · Group Project',
      domains: ['systems'],
      domainTheme: 'student-records',
      statusClass: 'badge-live',
      desc: '"Modular C/C++ student record management application backed by structured software engineering architecture and formal SRS/SADS specifications."',
      credit: 'Team 11 group project — implemented admin authentication, role-based menus, and record create/view/search alongside authoring SRS & SADS sections (overview, UX, open issues, appendices).',
      problem: 'Managing institutional student records in lightweight console environments demands strict access separation, clean search indexing, and documented system architecture.',
      solution: 'Engineered role-gated administrator workflows in C/C++ for secure record creation, viewing, and querying, paired with formal SRS and SADS software engineering documentation.',
      impact: 'Delivered a structured C/C++ CLI system alongside comprehensive Software Requirements (SRS) and Architecture & Design (SADS) documentation as Team 11.',
      githubUrl: 'https://github.com/Himani-PES2UG24CS194/Software-engineering-',
      tech: ['C++', 'C/C++', 'Database Management', 'Software Engineering', 'SRS & SADS']
    },
    'campustrade': {
      id: 'campustrade',
      number: '06',
      title: 'CampusTrade',
      category: 'Two-Person Full-Stack DBMS',
      attribution: 'Two-Person Team · Collaborative',
      domains: ['web', 'systems'],
      domainTheme: 'campustrade',
      statusClass: 'badge-live',
      desc: '"Campus marketplace platform developed jointly by a two-person team to facilitate trusted peer-to-peer buying and selling within a student community."',
      credit: 'Two-person collaborative project — jointly designed and implemented end-to-end with my teammate rather than divided into isolated individual ownership.',
      problem: 'Campus marketplaces handle both transactional entities that benefit from relational integrity and dynamic product attributes/reviews suited to document schemas.',
      solution: 'Jointly built a Next.js, React, and TypeScript marketplace pairing PostgreSQL for structured relational data with MongoDB for flexible listing metadata and reviews.',
      impact: 'Unified dual-DBMS persistence (PostgreSQL + MongoDB) across a modern TypeScript web marketplace through close two-person collaborative development.',
      githubUrl: 'https://github.com/Progamer24/CampusTrade-DBMS-Project',
      tech: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'MongoDB']
    },
    'tio2': {
      id: 'tio2',
      number: '07',
      title: 'TiO₂ Nanoparticle Research',
      category: 'Materials Research · Green Synthesis',
      attribution: 'Team Research · 3 Peers + Faculty Mentor',
      domains: ['research'],
      domainTheme: 'tio2',
      statusClass: 'badge-live',
      desc: '"Silver-decorated polypyrrole–titanium dioxide (Ag/PPy–TiO₂) nanocomposite for resistive humidity sensing, synthesized using a natural, plant-based approach."',
      credit: 'Team project developed with 2 peers under faculty mentorship. Presented at NCQTAM-2026, REVA University.',
      problem: 'Conventional humidity sensors often rely on synthetic industrial precursors and lack sustainable synthesis routes.',
      solution: 'TiO₂ nanoparticles made by a green combustion route using Tulsi (Ocimum tenuiflorum) leaf extract as the reducing agent, then loaded at 2–10 wt% into a silver-decorated polypyrrole matrix.',
      impact: 'XRD, SEM/EDS and FTIR confirmed uniform TiO₂ dispersion in the matrix. Thin films responded across 13–97% RH with a reversible response, and the composites were also tested for AC conductivity and EMI shielding in the S-band (2–3 GHz). Presented at NCQTAM-2026, REVA University.',
      metrics: {
        crystallite: '18nm',
        humidityRange: '13–97% RH',
        loading: '2–10 wt%',
        alsoTested: 'EMI shielding · S-band 2–3 GHz'
      },
      tech: ['Combustion Synthesis', 'Tulsi Leaf Extract', 'Ag/PPy–TiO₂', 'XRD & SEM/EDS', 'FTIR Analysis', 'Resistive Humidity Sensing', 'EMI Shielding']
    }
  };

  // DOM Elements
  const labSection = document.getElementById('act-03');
  const tabButtons = Array.from(document.querySelectorAll('.project-tab-btn'));
  const filterButtons = Array.from(document.querySelectorAll('.lab-filter-pill'));
  const specimenCounterEl = document.getElementById('featured-specimen-counter');
  const attributionBadgeEl = document.getElementById('featured-attribution-badge');
  const statusBadge = document.getElementById('featured-status-badge');
  const stageEl = document.getElementById('lab-specimen-stage');
  const titleEl = document.getElementById('featured-title');
  const categoryEl = document.getElementById('featured-category');
  const descEl = document.getElementById('featured-desc');
  const problemEl = document.getElementById('featured-problem');
  const solutionEl = document.getElementById('featured-solution');
  const impactEl = document.getElementById('featured-impact');
  const techStackEl = document.getElementById('featured-tech-stack');

  // Modal Elements
  const projectModal = document.getElementById('project-modal');
  const modalProjectClose = document.getElementById('modal-project-close');
  const modalProjectTitle = document.getElementById('modal-project-title');
  const modalProjectBadge = document.getElementById('modal-project-badge');
  const modalProjectBody = document.getElementById('modal-project-body');

  const allProjectsModal = document.getElementById('all-projects-modal');
  const btnViewAll = document.getElementById('btn-view-all-projects');
  const modalAllProjectsClose = document.getElementById('modal-all-projects-close');
  const modalAllProjectsBody = document.getElementById('modal-all-projects-body');

  let currentActiveId = 'pictournic';
  let currentDomainFilter = 'all';

  function getVisibleTabs() {
    return tabButtons.filter(btn => !btn.classList.contains('is-filtered-out'));
  }

  function applyDomainFilter(domainKey) {
    currentDomainFilter = domainKey || 'all';
    filterButtons.forEach(btn => {
      const match = btn.dataset.domainFilter === currentDomainFilter;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    tabButtons.forEach(btn => {
      const id = btn.dataset.projectId;
      const data = projectsData[id];
      const matches = currentDomainFilter === 'all' || (data && data.domains.includes(currentDomainFilter));
      btn.classList.toggle('is-filtered-out', !matches);
    });

    const visibleTabs = getVisibleTabs();
    const activeStillVisible = visibleTabs.some(btn => btn.dataset.projectId === currentActiveId);
    if (!activeStillVisible && visibleTabs.length > 0) {
      updateFeaturedCard(visibleTabs[0].dataset.projectId);
    }
  }

  function updateFeaturedCard(projectId) {
    const data = projectsData[projectId];
    if (!data) return;

    currentActiveId = projectId;

    // Switch domain lighting & theme on #act-03
    if (labSection) {
      labSection.setAttribute('data-project-theme', data.domainTheme || 'pictournic');
    }

    // Update active tab styling & aria-selected state
    tabButtons.forEach(btn => {
      const isActive = btn.dataset.projectId === projectId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const featuredCard = document.getElementById('featured-project-card');
    if (featuredCard) {
      featuredCard.setAttribute('aria-labelledby', `tab-${projectId}`);
    }

    // Subtle workbench refresh feedback
    const container = document.getElementById('featured-project-container');
    if (container) {
      container.style.opacity = '0.84';
      container.style.transform = 'translateY(3px)';
      setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, 120);
    }

    // Header badges & counter
    if (specimenCounterEl) specimenCounterEl.textContent = `SPECIMEN ${data.number} / 07`;
    if (attributionBadgeEl) attributionBadgeEl.textContent = data.attribution;
    if (statusBadge) {
      statusBadge.textContent = data.category;
      statusBadge.className = 'badge-status ' + data.statusClass;
    }

    // Mount distinctive interactive specimen visual inside workbench stage
    if (stageEl && window.LabVisuals) {
      window.LabVisuals.mount(stageEl, projectId);
    }

    // Dossier copy
    if (titleEl) titleEl.textContent = `${data.number} — ${data.title}`;
    if (categoryEl) categoryEl.textContent = data.category;
    if (descEl) descEl.textContent = data.desc;

    const creditEl = document.getElementById('featured-credit');
    if (creditEl) {
      if (data.credit) {
        creditEl.style.display = 'block';
        creditEl.textContent = data.credit;
      } else {
        creditEl.style.display = 'none';
        creditEl.textContent = '';
      }
    }

    if (problemEl) problemEl.textContent = data.problem;
    if (solutionEl) solutionEl.textContent = data.solution;
    if (impactEl) impactEl.textContent = data.impact;

    // Metrics Row (TiO2)
    const metricsGrid = document.getElementById('featured-metrics-grid');
    if (metricsGrid) {
      if (data.metrics) {
        metricsGrid.style.display = 'grid';
        metricsGrid.innerHTML = `
          <div class="metric-item">
            <span class="metric-label">Crystallite Size</span>
            <span class="metric-value">${data.metrics.crystallite}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Humidity Range</span>
            <span class="metric-value">${data.metrics.humidityRange}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">TiO₂ Loading</span>
            <span class="metric-value">${data.metrics.loading}</span>
          </div>
          <div class="metric-item">
            <span class="metric-label">Also Tested</span>
            <span class="metric-value">${data.metrics.alsoTested}</span>
          </div>
        `;
      } else {
        metricsGrid.style.display = 'none';
        metricsGrid.innerHTML = '';
      }
    }

    // Honest Scope / Repository Note (AeroFresh & RuView)
    const extraContent = document.getElementById('featured-extra-content');
    if (extraContent) {
      extraContent.innerHTML = '';
      if (data.scopeNote) {
        extraContent.innerHTML = `
          <div class="project-scope-banner">
            <span class="scope-icon" aria-hidden="true">ℹ</span>
            <span>${data.scopeNote}</span>
          </div>
        `;
      }
    }

    // Dynamic Action Buttons (Live Site, Verified GitHub Repo, Deep Dive, Inquire)
    const actionsContainer = document.getElementById('featured-actions-container');
    if (actionsContainer) {
      let actionsHtml = '';
      if (data.liveUrl) {
        actionsHtml += `
          <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
            <span>VIEW LIVE SITE</span>
            <span>↗</span>
          </a>
        `;
      }
      if (data.githubUrl) {
        actionsHtml += `
          <a href="${data.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn-github-repo">
            <span>GITHUB REPO</span>
            <span>↗</span>
          </a>
        `;
      }
      actionsHtml += `
        <button type="button" class="btn-featured-primary" id="btn-open-project-details">
          <span>DEEP DIVE SPEC</span>
          <span>↗</span>
        </button>
        <a href="#act-05" class="btn-featured-secondary" id="btn-featured-secondary">
          <span>INQUIRE</span>
          <span>→</span>
        </a>
      `;
      actionsContainer.innerHTML = actionsHtml;

      const newBtn = document.getElementById('btn-open-project-details');
      if (newBtn) {
        newBtn.addEventListener('click', () => openProjectModal(currentActiveId, newBtn));
      }
    }

    // Tech Stack Tags
    if (techStackEl) {
      techStackEl.innerHTML = '';
      data.tech.forEach(t => {
        const tag = document.createElement('span');
        tag.className = 'tech-tag';
        tag.textContent = t;
        techStackEl.appendChild(tag);
      });
    }
  }

  // Open Detailed Project Modal (Deep Dive Spec)
  function openProjectModal(projectId, triggerEl) {
    const data = projectsData[projectId];
    if (!data) return;

    modalProjectTitle.textContent = `${data.number} — ${data.title}`;
    modalProjectBadge.textContent = `${data.attribution} · ${data.category}`;
    modalProjectBadge.className = 'modal-badge ' + data.statusClass;

    const visualMarkup = data.screenshot
      ? `
        <div class="visual-canvas-frame has-screenshot">
          <img src="${data.screenshot}" alt="${data.screenshotAlt || data.title}" class="project-visual-img" width="1024" height="539" loading="lazy" decoding="async">
        </div>
      `
      : `
        <div class="visual-canvas-frame" style="max-height: 280px; width: 100%;">
          ${window.LabVisuals ? window.LabVisuals.getModalMarkup(projectId) : ''}
        </div>
      `;

    modalProjectBody.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.35rem;">
        ${visualMarkup}

        <div style="padding-left: 0.25rem;">
          <p style="font-size: 0.95rem; font-style: italic; color: #cbd5e1; line-height: 1.5; margin-bottom: 0.35rem;">${data.desc}</p>
          ${data.credit ? `<p class="featured-credit" style="font-size: 0.8rem; color: #94a3b8; margin-top: 0.35rem;">${data.credit}</p>` : ''}
        </div>

        <div class="breakdown-grid" style="gap: 20px;">
          <div class="breakdown-item item-problem">
            <span class="breakdown-label">The Problem</span>
            <p class="breakdown-text">${data.problem}</p>
          </div>

          <div class="breakdown-item item-solution">
            <span class="breakdown-label">Implementation</span>
            <p class="breakdown-text">${data.solution}</p>
          </div>

          <div class="breakdown-item item-impact">
            <span class="breakdown-label">Status &amp; Outcome</span>
            <p class="breakdown-text">${data.impact}</p>

            ${data.metrics ? `
              <div class="metrics-grid">
                <div class="metric-item">
                  <span class="metric-label">Crystallite Size</span>
                  <span class="metric-value">${data.metrics.crystallite}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">Humidity Range</span>
                  <span class="metric-value">${data.metrics.humidityRange}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">TiO₂ Loading</span>
                  <span class="metric-value">${data.metrics.loading}</span>
                </div>
                <div class="metric-item">
                  <span class="metric-label">Also Tested</span>
                  <span class="metric-value">${data.metrics.alsoTested}</span>
                </div>
              </div>
            ` : ''}

            ${data.scopeNote ? `
              <div class="project-scope-banner" style="margin-top: 0.65rem;">
                <span>ℹ ${data.scopeNote}</span>
              </div>
            ` : ''}
          </div>
        </div>

        ${(data.liveUrl || data.githubUrl) ? `
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
            ${data.liveUrl ? `
              <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
                <span>VIEW LIVE SITE</span>
                <span>↗</span>
              </a>
            ` : ''}
            ${data.githubUrl ? `
              <a href="${data.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn-github-repo">
                <span>VIEW ON GITHUB</span>
                <span>↗</span>
              </a>
            ` : ''}
          </div>
        ` : ''}

        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.25rem;">
          ${data.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    `;

    if (window.ModalManager) {
      window.ModalManager.open(projectModal, triggerEl || document.getElementById('btn-open-project-details'));
    } else {
      projectModal.classList.add('open');
      projectModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Open All Projects Modal (ONLY the 7 finalized projects + GitHub Spotlight)
  function openAllProjectsModal(triggerEl) {
    modalAllProjectsBody.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem;">
        <div class="github-spotlight-card">
          <div class="github-spotlight-left">
            <div class="card-icon-bubble github-icon-bubble" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
            </div>
            <div class="github-spotlight-info">
              <span class="github-spotlight-eyebrow">GITHUB · CODE &amp; REPOSITORIES</span>
              <h4 class="github-spotlight-title">github.com/Himani-ai</h4>
              <p class="github-spotlight-sub">All seven featured projects across web engineering, IoT hardware, systems, DBMS, and materials research.</p>
            </div>
          </div>
          <a href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
            <span>VISIT GITHUB</span>
            <span>↗</span>
          </a>
        </div>

        ${Object.values(projectsData).map(p => `
          <div class="contact-card all-project-item" style="flex-direction: column; align-items: flex-start; gap: 0.9rem; padding: 1.35rem; cursor: pointer; background: rgba(14, 18, 30, 0.88);" data-open-project="${p.id}" tabindex="0" role="button" aria-label="Inspect ${p.title}">
            <div style="display: flex; justify-content: space-between; align-items: baseline; width: 100%; flex-wrap: wrap; gap: 0.5rem;">
              <h4 style="font-family: var(--font-editorial); font-size: 1.45rem; color: #fff;">${p.number} — ${p.title}</h4>
              <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center;">
                <span class="badge-attribution" style="font-size: 0.65rem;">${p.attribution}</span>
                <span class="badge-status ${p.statusClass}" style="font-size: 0.68rem;">${p.category}</span>
              </div>
            </div>

            <p style="font-size: 0.84rem; font-style: italic; color: #cbd5e1; line-height: 1.48;">${p.desc}</p>
            ${p.credit ? `<p style="font-family: var(--font-mono); font-size: 0.72rem; color: #94a3b8;">${p.credit}</p>` : ''}

            <div class="breakdown-grid" style="gap: 14px; width: 100%;">
              <div class="breakdown-item item-problem" style="padding: 0.6rem 0.9rem;">
                <span class="breakdown-label" style="font-size: 0.66rem;">The Problem</span>
                <p class="breakdown-text" style="font-size: 0.8rem;">${p.problem}</p>
              </div>
              <div class="breakdown-item item-solution" style="padding: 0.6rem 0.9rem;">
                <span class="breakdown-label" style="font-size: 0.66rem;">Implementation</span>
                <p class="breakdown-text" style="font-size: 0.8rem;">${p.solution}</p>
              </div>
              <div class="breakdown-item item-impact" style="padding: 0.6rem 0.9rem;">
                <span class="breakdown-label" style="font-size: 0.66rem;">Status &amp; Outcome</span>
                <p class="breakdown-text" style="font-size: 0.8rem;">${p.impact}</p>
              </div>
            </div>

            ${(p.liveUrl || p.githubUrl) ? `
              <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 0.2rem;">
                ${p.liveUrl ? `
                  <a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live" onclick="event.stopPropagation()">
                    <span>VIEW LIVE SITE</span>
                    <span>↗</span>
                  </a>
                ` : ''}
                ${p.githubUrl ? `
                  <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn-github-repo" onclick="event.stopPropagation()">
                    <span>GITHUB REPO</span>
                    <span>↗</span>
                  </a>
                ` : ''}
              </div>
            ` : ''}

            <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
              ${p.tech.map(t => `<span class="tech-tag" style="font-size: 0.68rem;">${t}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    modalAllProjectsBody.querySelectorAll('[data-open-project]').forEach(card => {
      const openFromAllProjects = () => {
        if (window.ModalManager) {
          window.ModalManager.close(allProjectsModal);
        } else {
          allProjectsModal.classList.remove('open');
        }
        openProjectModal(card.dataset.openProject, btnViewAll || card);
      };

      card.addEventListener('click', openFromAllProjects);
      card.addEventListener('keydown', (e) => {
        if (e.target.closest('a')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFromAllProjects();
        }
      });
    });

    if (window.ModalManager) {
      window.ModalManager.open(allProjectsModal, triggerEl || btnViewAll);
    } else {
      allProjectsModal.classList.add('open');
      allProjectsModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Domain Filter Listeners
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      applyDomainFilter(btn.dataset.domainFilter || 'all');
    });
  });

  // Specimen Tab Listeners & Arrow Key Navigation Across Visible Tabs
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.projectId;
      updateFeaturedCard(id);
    });

    btn.addEventListener('keydown', (e) => {
      const visible = getVisibleTabs();
      const idx = visible.indexOf(btn);
      if (idx === -1) return;

      let nextIdx = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        nextIdx = (idx + 1) % visible.length;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + visible.length) % visible.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = visible.length - 1;
      }
      if (nextIdx !== null && visible[nextIdx]) {
        e.preventDefault();
        visible[nextIdx].focus();
        updateFeaturedCard(visible[nextIdx].dataset.projectId);
      }
    });
  });

  if (modalProjectClose) {
    modalProjectClose.addEventListener('click', () => {
      if (window.ModalManager) {
        window.ModalManager.close(projectModal);
      } else {
        projectModal.classList.remove('open');
        projectModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (btnViewAll) {
    btnViewAll.addEventListener('click', () => {
      openAllProjectsModal(btnViewAll);
    });
  }

  if (modalAllProjectsClose) {
    modalAllProjectsClose.addEventListener('click', () => {
      if (window.ModalManager) {
        window.ModalManager.close(allProjectsModal);
      } else {
        allProjectsModal.classList.remove('open');
        allProjectsModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  [projectModal, allProjectsModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          if (window.ModalManager) {
            window.ModalManager.close(modal);
          } else {
            modal.classList.remove('open');
            modal.setAttribute('aria-hidden', 'true');
          }
        }
      });
    }
  });

  // Expose Lab project switcher (resets domain filter if target project was hidden)
  window.selectLabProject = function (projectId) {
    if (!projectsData[projectId]) return;
    if (currentDomainFilter !== 'all') {
      applyDomainFilter('all');
    }
    updateFeaturedCard(projectId);
  };

  // Initial render starts on 01 — Pictournic
  applyDomainFilter('all');
  updateFeaturedCard('pictournic');
})();
