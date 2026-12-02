/* ==========================================================================
   HIMANI PRABHU PORTFOLIO — WORK EXHIBITION & PROJECT CONTROLLER
   Design Iteration 2: De-cluttered Initial HUD, Unobtrusive Top Index, 7 Layouts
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
     2. APPROVED 7-PROJECT EXHIBITION DATASET (VERIFIED FACTS & OWNERSHIP)
     ======================================================================== */
  const projectsData = [
    {
      id: 'pictournic',
      number: '01',
      shortName: 'Pictournic',
      title: 'Pictournic',
      role: 'Web Developer Intern · Live Production',
      duration: 'June 1 – July 31, 2026',
      domain: 'Web & Full-Stack',
      layout: 'orbital-center',
      attribution: '01 / 07 · Web Developer Intern · Live Production',
      summary:
        'Live custom travel portal built during my internship, connecting destination globe exploration with interactive regional India discovery.',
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
      duration: 'ESP32-S3 · Docker + Python',
      domain: 'IoT & Hardware',
      layout: 'horizon-wide',
      attribution: '02 / 07 · Individual Project · Wi-Fi CSI Sensing',
      summary:
        'ESP32-S3 Wi-Fi Channel State Information (CSI) sensing system streaming real-time RF frames into a Docker-based Python processing server.',
      tech: ['ESP32-S3', 'WiFi CSI', 'Docker', 'Python', 'Signal Processing'],
      metrics: [
        { label: 'MCU', value: 'ESP32-S3' },
        { label: 'PIPELINE', value: 'Docker + Python' },
        { label: 'SCOPE', value: 'Individual Build' }
      ],
      problem:
        'Collecting sub-carrier Wi-Fi Channel State Information off embedded hardware requires customized firmware streaming into a reproducible sensing server capable of decoding incoming RF packets.',
      implementation:
        'Configured and flashed ESP32-S3 CSI firmware individually, established live CSI streaming to a Docker-based sensing server, and implemented Python signal processing routines to verify live frame reception.',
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
      role: 'Team IoT Project',
      duration: 'Hardware Integration & ESP32/MQTT',
      domain: 'IoT & Hardware',
      categoryLabel: 'IoT & Environmental Monitoring',
      layout: 'control-room',
      attribution: '03 / 07 · Team IoT Project · IoT & Environmental Monitoring',
      summary:
        'Environmental monitoring prototype using an ESP32 DevKit, multi-sensor array, LED/buzzer alerts, and MQTT telemetry to track storage conditions associated with food spoilage risk.',
      detailOverview:
        'AeroFresh is a team IoT prototype that monitors ambient storage parameters—temperature, relative humidity, volatile air quality, and light intensity—associated with food spoilage risk. My contribution focused on physical hardware integration and ESP32/MQTT firmware implementation.',
      tech: [
        'ESP32 DevKit',
        'Embedded C++ (Arduino)',
        'DHT22 (GPIO 4)',
        'MQ-135 (GPIO 34)',
        'LDR (GPIO 35)',
        'Buzzer (GPIO 26)',
        'Red & Green LEDs (GPIO 33/32)',
        'Wi-Fi',
        'MQTT'
      ],
      metrics: [
        { label: 'MY ROLE', value: 'Hardware & ESP32/MQTT' },
        { label: 'SENSORS', value: 'DHT22 · MQ-135 · LDR' },
        { label: 'TELEMETRY', value: 'Wi-Fi · MQTT Broker' }
      ],
      detailSections: [
        {
          heading: 'The Problem Being Addressed',
          html: '<p>Perishable food deteriorates faster when storage temperature, relative humidity, volatile gas buildup, or light exposure drift outside safe ranges. Continuous embedded sensing provides early visibility into environmental shifts associated with elevated spoilage risk instead of relying on periodic manual checks.</p>'
        },
        {
          heading: 'Hardware & Sensor Setup',
          html: '<p>The prototype is wired around an <strong>ESP32 DevKit</strong> interfacing three environmental sensing stages and three local alert outputs: <strong>DHT22</strong> on <code>GPIO 4</code> for temperature and humidity, <strong>MQ-135</strong> on <code>GPIO 34</code> for air-quality/gas readings, <strong>LDR</strong> on <code>GPIO 35</code> for ambient light intensity, <strong>Green LED</strong> on <code>GPIO 32</code>, <strong>Red LED</strong> on <code>GPIO 33</code>, and a <strong>Buzzer</strong> on <code>GPIO 26</code>.</p>'
        },
        {
          heading: 'My Implementation & Contribution',
          html: '<p>I handled the physical <strong>hardware integration</strong> and <strong>ESP32/MQTT firmware implementation</strong>—assembling and testing sensor and LED/buzzer circuits across the ESP32 GPIO/ADC pins, writing firmware routines to acquire sensor readings and drive local alert indicators, and implementing Wi-Fi + MQTT client publishing.</p>'
        },
        {
          heading: 'MQTT Communication',
          html: '<p>Over Wi-Fi, the ESP32 formats sampled temperature, humidity, air-quality, and light readings alongside threshold indicator states and publishes them to an MQTT broker. End-to-end sensor acquisition and MQTT message delivery were verified against a working broker setup.</p>'
        },
        {
          heading: 'Current Implementation Status',
          html: `
            <div class="detail-status-split">
              <div class="status-split-card is-complete">
                <span class="status-split-tag">COMPLETED &amp; VERIFIED</span>
                <ul>
                  <li>ESP32 DevKit wiring with DHT22 (GPIO 4), MQ-135 (GPIO 34), LDR (GPIO 35), Buzzer (GPIO 26), Red LED (GPIO 33), and Green LED (GPIO 32).</li>
                  <li>Live on-board sensor readings and local LED/buzzer alert signaling.</li>
                  <li>Wi-Fi connectivity and MQTT topic communication tested with a working broker.</li>
                </ul>
              </div>
              <div class="status-split-card is-future">
                <span class="status-split-tag">FUTURE BACKEND SCOPE</span>
                <ul>
                  <li>Downstream Python data-processing service and SQLite persistence remain future work.</li>
                  <li>Cloud broker deployment, automated analytics pipelines, and calibrated food-spoilage detection are outside the current hardware/MQTT build.</li>
                </ul>
              </div>
            </div>
          `
        }
      ],
      problem:
        'Capturing temperature, humidity, gas levels, ambient light, and local alert states in storage environments demands clean embedded sensor integration paired with lightweight wireless telemetry.',
      implementation:
        'Handled physical hardware integration around an ESP32 DevKit—connecting DHT22 (GPIO 4), MQ-135 (GPIO 34), LDR (GPIO 35), Green/Red LEDs (GPIO 32/33), and Buzzer (GPIO 26)—and implemented ESP32 sensor monitoring and MQTT communication.',
      status:
        'Hardware integration and ESP32 MQTT communication tested with a working broker; downstream Python processing and SQLite persistence remain future scope.',
      liveUrl: null,
      githubUrl: 'https://github.com/Himani-ai/AeroFresh'
    },
    {
      id: 'pathsnap',
      number: '04',
      shortName: 'PathSnap',
      title: 'PathSnap',
      role: 'Team Project — Team 2',
      duration: 'Systems & Report · FastAPI + Evaluator UI',
      domain: 'Research & ML',
      categoryLabel: 'Machine Learning & Route Reconstruction',
      layout: 'geospatial-lab',
      attribution: '04 / 07 · Team Project — Team 2 · Systems & Report',
      summary:
        'Machine-learning map-matching and route reconstruction system resolving noisy vehicle GPS traces onto connected road segments across a two-laptop deployment.',
      detailOverview:
        'PathSnap (Team 2) reconstructs a vehicle’s likely road trajectory from noisy GPS observations by combining candidate road-segment generation, ML candidate scoring, and HMM/Viterbi sequential decoding, served across a two-laptop FastAPI + evaluator UI architecture.',
      tech: [
        'Python',
        'FastAPI',
        'Uvicorn',
        'Pydantic',
        'React',
        'Vite',
        'Tailwind CSS',
        'Streamlit',
        'scikit-learn',
        'XGBoost / LightGBM / CatBoost',
        'HMM / Viterbi',
        'NetworkX',
        'Shapely & PyProj',
        'Folium'
      ],
      metrics: [
        { label: 'TEAM ROLE', value: 'Systems & Report' },
        { label: 'DECODING', value: 'ML + HMM / Viterbi' },
        { label: 'DEPLOYMENT', value: '2-Laptop Distributed' }
      ],
      detailSections: [
        {
          heading: 'Problem Statement',
          html: '<p>Raw urban GPS observations suffer from multipath drift, coordinate jitter, and sampling gaps—placing recorded vehicle positions off street centerlines or onto wrong parallel corridors. Point-by-point nearest-road snapping produces disconnected jumps that violate road-network topology.</p>'
        },
        {
          heading: 'Map-Matching Methodology & ML + HMM/Viterbi Pipeline',
          html: `
            <ol class="detail-ordered-list">
              <li><strong>GPS Observation Processing &amp; Candidate Generation:</strong> Projects raw coordinates and queries nearby road-network arcs within a search radius around each observation.</li>
              <li><strong>Feature Extraction:</strong> Computes spatial, geometric, heading-alignment, and temporal transition features for candidate segments.</li>
              <li><strong>ML Candidate Scoring:</strong> Uses a trained machine-learning classifier to score candidate road segments per observation.</li>
              <li><strong>HMM &amp; Viterbi Route Reconstruction:</strong> Combines classifier emission probabilities with road-graph transition constraints in a Hidden Markov Model decoded via Viterbi to recover a continuous, connected route.</li>
              <li><strong>Backend &amp; Evaluator Interface:</strong> Exposes trip evaluation endpoints over FastAPI to an interactive route-inspection UI.</li>
            </ol>
          `
        },
        {
          heading: 'Two-Laptop Distributed Architecture',
          html: '<p>The system is structured for live cross-machine evaluation across two networked laptops: <strong>Laptop 1</strong> hosts the <code>FastAPI</code> + <code>Uvicorn</code> backend serving the exported ML classifier, HMM/Viterbi decoding bridge, and request logs; <strong>Laptop 2</strong> runs the evaluator-facing web interface (<code>React</code> + <code>Vite</code> + <code>Tailwind CSS</code> in <code>ui/</code>, with <code>Streamlit</code> also included in the Python environment) communicating with Laptop 1 over LAN.</p>'
        },
        {
          heading: 'My Assigned Team Role — Systems & Report',
          html: '<p>Within the four-member Team 2 split documented in the repository, my assigned role was <strong>Systems &amp; Report</strong>, with responsibility for:</p><ul class="detail-bullet-list"><li><strong>FastAPI Backend &amp; Evaluator Pipeline (<code>api/</code>):</strong> Hosting the exported classifier and HMM/Viterbi pipeline behind structured API schemas, evaluation endpoints, and request logging.</li><li><strong>Evaluator-Facing UI (<code>ui/</code>):</strong> Interface for browsing evaluation trips, inspecting reconstructed routes, and monitoring backend connection status.</li><li><strong>Two-Laptop Deployment &amp; Documentation (<code>deployment/</code>, <code>report/</code>):</strong> Cross-laptop network configuration, startup scripts, execution guide, and contributions to the consolidated technical report (data engineering, classifier training/tuning, and core HMM/Viterbi algorithms were led by the respective domain teammates).</li></ul>'
        }
      ],
      problem:
        'Urban GPS recordings frequently drift away from real streets, breaking downstream route replay unless decoded back onto connected road topology.',
      implementation:
        'Assigned the Systems & Report role in Team 2: responsible for the FastAPI backend and evaluator pipeline, evaluator-facing UI, and two-laptop deployment configuration alongside shared technical reporting.',
      status:
        'End-to-end ML + HMM/Viterbi route reconstruction pipeline and two-laptop FastAPI/UI setup documented in the Team 2 repository.',
      liveUrl: null,
      githubUrl: 'https://github.com/Hemaksh-b/PATHSNAP_TEAM2'
    },
    {
      id: 'student-records',
      number: '05',
      shortName: 'Student Records',
      title: 'Student Record System',
      role: 'Team Project — Team 11',
      duration: 'SRS & SADS Documentation · C++ Desktop Design',
      domain: 'Systems & DBMS',
      categoryLabel: 'Software Engineering & Desktop Application',
      layout: 'records-console',
      attribution: '05 / 07 · Team Project — Team 11 · Software Engineering & SADS',
      summary:
        'Structured software engineering specification and four-layer architecture for a standalone C/C++ desktop student records and RBAC management system.',
      detailOverview:
        'Developed by Team 11 following a formal software engineering process, this project defines the requirements (SRS), layered software architecture, RBAC security model, and persistent data-store design (SADS) for a standalone C/C++ desktop student record management system.',
      tech: [
        'Software Engineering (SRS & SADS)',
        'C / C++ (Specified Target)',
        'Layered Architecture',
        'Role-Based Access Control (RBAC)',
        'UML Component & Sequence Diagrams',
        'DBMS Persistent Storage Design',
        'Requirements Traceability (RTM)',
        'WCAG 2.1 AA UX Guidelines'
      ],
      metrics: [
        { label: 'TEAM', value: 'Team 11 · 4 Members' },
        { label: 'MY FOCUS', value: 'SRS & SADS Docs' },
        { label: 'ARCHITECTURE', value: '4-Layer C/C++ Spec' }
      ],
      detailSections: [
        {
          heading: 'Problem Being Addressed & System Scope',
          html: '<p>Academic institutions require structured, auditable management of student personal profiles, course enrollments, grades, and attendance without exposing sensitive student records to unauthorized users. The specified standalone desktop system covers student, subject, grade, and attendance management, search and reporting, user/access administration, and persistent record storage—explicitly excluding external LMS integrations, fee/scholarship finance, and network dependencies in its baseline scope.</p>'
        },
        {
          heading: 'User Roles & Access Control (RBAC)',
          html: '<p>The specification defines four strictly separated roles enforced by a cross-cutting <strong>Authentication &amp; RBAC</strong> component: <strong>Administrator</strong> (full system, record, and user-account management), <strong>Faculty / Teacher</strong> (grade and attendance entry plus permitted academic lookup), <strong>Authorized Staff</strong> (assigned student-record search, viewing, and updates), and <strong>Student</strong> (read-only access restricted strictly to their own permitted record). Security requirements specify <code>bcrypt/Argon2</code> password hashing, a 15-minute inactivity timeout, 5-attempt failed-login lockouts, and 5-year CRUD audit retention.</p>'
        },
        {
          heading: 'Software Architecture',
          html: '<p>Designed around a four-tier <strong>Layered Architecture</strong>: <strong>Presentation Layer (User Interface)</strong> → <strong>Application / Logic Layer</strong> (Application Services + Authentication &amp; RBAC via internal C/C++ module interfaces such as <code>authenticateUser()</code>, <code>addStudent()</code>, and <code>updateGradeAttendance()</code>) → <strong>Data Management Layer</strong> (field, duplicate-ID, and referential validation) → <strong>Persistent Storage Layer</strong> (six logical stores covering Student, Subject, Grade, Attendance, User Account, and Audit records).</p>'
        },
        {
          heading: 'My Documentation Contribution',
          html: '<p>In Team 11, I contributed to the <strong>Software Requirements Specification (SRS)</strong> and authored <strong>Sections 1, 2, 4.5, 4.6, and 5</strong> of the <strong>Software Architecture and Design Specification (SADS)</strong>—covering the system introduction and scope, document overview, role-aware UX and validation/accessibility design, open issues and pre-implementation next steps, and technical appendices.</p>'
        },
        {
          heading: 'Documented Requirements vs. Implementation Status',
          html: `
            <div class="detail-status-split">
              <div class="status-split-card is-complete">
                <span class="status-split-tag">COMPLETED IN REPOSITORY</span>
                <ul>
                  <li>Software Architecture &amp; Design Specification (SADS) with 4-layer decomposition, UML component &amp; sequence diagrams, and internal C/C++ interface definitions.</li>
                  <li>RBAC permission matrix, security/error-handling rules, UX design guidelines, and forward/backward Requirements Traceability Matrix (RTM) mapping to SRS test cases.</li>
                </ul>
              </div>
              <div class="status-split-card is-future">
                <span class="status-split-tag">SPECIFIED TARGET IMPLEMENTATION</span>
                <ul>
                  <li>The linked repository is a formal design and specification artifact repository; compiled C/C++ desktop application source code and live DBMS tables represent the planned target implementation defined by the SRS/SADS rather than code committed in this repo.</li>
                </ul>
              </div>
            </div>
          `
        }
      ],
      problem:
        'Managing academic records across multiple institutional roles requires strict separation of concerns, input validation, role-based access control, and traceable engineering specifications.',
      implementation:
        'Contributed to Team 11 SRS and SADS documentation (Sections 1, 2, 4.5, 4.6 & 5: introduction, document overview, UX design, open issues/next steps, and appendices) defining a 4-layer C/C++ desktop system.',
      status:
        'Complete SADS architecture specification, UML diagrams, RBAC security design, and requirements traceability published on GitHub.',
      liveUrl: null,
      githubUrl: 'https://github.com/Himani-PES2UG24CS194/Software-engineering-'
    },
    {
      id: 'campustrade',
      number: '06',
      shortName: 'CampusTrade',
      title: 'CampusTrade',
      role: 'Two-Person Collaborative Project',
      duration: 'Next.js · PostgreSQL · MongoDB',
      domain: 'Systems & DBMS',
      layout: 'split-strata',
      attribution: '06 / 07 · Two-Person Collaborative Project · Polyglot DBMS',
      summary:
        'Full-stack campus marketplace co-developed with a teammate, uniting PostgreSQL relational integrity with MongoDB flexible item schemas.',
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
        'Collaborative two-person polyglot marketplace source code and schemas hosted on GitHub.',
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
      layout: 'specimen-zen',
      attribution: '07 / 07 · Team Research · Presented at NCQTAM-2026',
      summary:
        'Green-synthesized Ag/PPy–TiO₂ nanocomposites (2–10 wt% loading via Tulsi extract) demonstrating 13–97% RH sensing and S-band EMI shielding.',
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
     3. EXHIBITION STATE, TOP NUMBERED INDEX & SLIDE-OVER DRAWER
     ======================================================================== */
  let activeIndex = 0;
  let activeModalFilter = 'All';

  const stageEl = document.getElementById('lab-specimen-stage');
  const navListEl = document.getElementById('lab-projects-list');
  const activeLabelEl = document.getElementById('exhibit-active-label');
  const prevBtn = document.getElementById('btn-prev-project');
  const nextBtn = document.getElementById('btn-next-project');
  const viewAllBtn = document.getElementById('btn-view-all-projects');

  const attrEl = document.getElementById('featured-attribution-badge');
  const titleEl = document.getElementById('featured-title');
  const summaryEl = document.getElementById('featured-summary');
  const actionsEl = document.getElementById('featured-actions-container');

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTopIndex() {
    if (!navListEl) return;
    navListEl.innerHTML = '';
    projectsData.forEach((proj, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'exhibit-num-btn' + (idx === activeIndex ? ' active' : '');
      btn.dataset.projectId = proj.id;
      btn.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
      btn.setAttribute('aria-label', `Select project ${proj.number}: ${proj.title}`);
      btn.setAttribute('title', `${proj.number} · ${proj.shortName}`);
      btn.textContent = proj.number;
      btn.addEventListener('click', () => setActiveProject(idx));
      navListEl.appendChild(btn);
    });
  }

  function updateEditorialOverlay(project) {
    if (activeLabelEl) {
      activeLabelEl.textContent = `${project.number} / 07 · ${project.shortName}`;
    }
    if (attrEl) attrEl.textContent = project.attribution;
    if (titleEl) titleEl.textContent = project.title;
    if (summaryEl) summaryEl.textContent = project.summary;

    if (actionsEl) {
      let html = `<button type="button" class="btn-exhibit-details" id="btn-explore-details">Explore Details →</button>`;
      if (project.githubUrl) {
        html += `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-textlink">GitHub Repo ↗</a>`;
      } else if (project.liveUrl && project.id !== 'pictournic') {
        html += `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-textlink">Visit Site ↗</a>`;
      }
      actionsEl.innerHTML = html;

      const detailsBtn = document.getElementById('btn-explore-details');
      if (detailsBtn) {
        detailsBtn.addEventListener('click', () => openProjectModal(project, detailsBtn));
      }
    }
  }

  function setActiveProject(indexOrId, opts) {
    let nextIdx =
      typeof indexOrId === 'number'
        ? indexOrId
        : projectsData.findIndex((p) => p.id === indexOrId);

    if (nextIdx < 0 || nextIdx >= projectsData.length) nextIdx = 0;
    activeIndex = nextIdx;

    const project = projectsData[activeIndex];
    const actSection = document.getElementById('act-03');
    if (actSection) actSection.dataset.projectTheme = project.id;

    const shell = document.getElementById('exhibition-shell');
    if (shell) {
      shell.dataset.activeProject = project.id;
      shell.dataset.layout = project.layout;
    }

    renderTopIndex();
    updateEditorialOverlay(project);

    if (window.LabVisuals && stageEl) {
      window.LabVisuals.mount(stageEl, project);
    }

    if (opts && opts.focusDock) {
      const activeBtn = navListEl && navListEl.querySelector('.exhibit-num-btn.active');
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

    // Carry the project's accent identity into the details view
    modal.dataset.projectTheme = project.id;

    const badge = document.getElementById('modal-project-badge');
    const title = document.getElementById('modal-project-title');
    const role = document.getElementById('modal-project-role');
    const summary = document.getElementById('modal-project-summary');
    const metricsWrap = document.getElementById('modal-metrics-row');
    const defaultSections = document.getElementById('modal-default-sections');
    const customSections = document.getElementById('modal-custom-sections');
    const problem = document.getElementById('modal-problem');
    const impl = document.getElementById('modal-implementation');
    const outcome = document.getElementById('modal-outcome');
    const visualWrap = document.getElementById('modal-visual-wrap');
    const techTags = document.getElementById('modal-tech-tags');
    const links = document.getElementById('modal-links');

    if (badge) badge.textContent = `${project.number} / 07 · ${project.categoryLabel || project.domain}`;
    if (title) title.textContent = project.title;
    if (role) role.textContent = `${project.role} · ${project.duration}`;
    if (summary) summary.textContent = project.detailOverview || project.summary;

    if (metricsWrap) {
      metricsWrap.innerHTML = project.metrics
        .map(
          (m) => `
          <div class="drawer-metric-chip">
            <span>${escapeHtml(m.label)}</span>
            <strong>${escapeHtml(m.value)}</strong>
          </div>
        `
        )
        .join('');
    }

    if (Array.isArray(project.detailSections) && project.detailSections.length && customSections && defaultSections) {
      defaultSections.hidden = true;
      customSections.hidden = false;
      customSections.innerHTML = project.detailSections
        .map(
          (sec) => `
          <section class="drawer-detail-block">
            <h4>${escapeHtml(sec.heading)}</h4>
            ${sec.html}
          </section>
        `
        )
        .join('');
    } else {
      if (defaultSections) defaultSections.hidden = false;
      if (customSections) {
        customSections.hidden = true;
        customSections.innerHTML = '';
      }
      if (problem) problem.textContent = project.problem;
      if (impl) impl.textContent = project.implementation;
      if (outcome) outcome.textContent = project.status;
    }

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
          `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-exhibit-link">Explore the live site · pictournic.com ↗</a>`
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
    stageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    stageEl.addEventListener(
      'touchend',
      (e) => {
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
      },
      { passive: true }
    );
  }

  // Mount initial Exhibition stage (01 Pictournic) on load
  if (stageEl && navListEl) {
    setActiveProject(0);
  }
})();
