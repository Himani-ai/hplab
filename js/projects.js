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
      duration: 'Collaborative Team Development · ML + HMM/Viterbi',
      domain: 'Research & ML',
      categoryLabel: 'Machine Learning & Route Reconstruction',
      layout: 'geospatial-lab',
      attribution: '04 / 07 · Team Project — Team 2 · Route Reconstruction',
      summary:
        'Machine-learning map-matching and route reconstruction system resolving noisy vehicle GPS traces onto connected road segments across a two-laptop deployment.',
      detailOverview:
        'PathSnap is a collaboratively developed Team 2 project that reconstructs a vehicle’s likely route from noisy GPS observations using road candidate matching, ML classification, and HMM/Viterbi sequential decoding across a two-laptop FastAPI and evaluator UI setup.',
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
        { label: 'COLLABORATION', value: 'Team 2 · Shared Dev' },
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
          html: '<p>The system is structured for cross-machine evaluation across two networked laptops: <strong>Laptop 1</strong> runs the <code>FastAPI</code> + <code>Uvicorn</code> backend hosting the exported ML classifier, HMM/Viterbi decoding bridge, and request logs; <strong>Laptop 2</strong> runs the evaluator-facing web interface (<code>React</code> + <code>Vite</code> + <code>Tailwind CSS</code>, with <code>Streamlit</code> also included in the Python environment) communicating with Laptop 1 over LAN.</p>'
        },
        {
          heading: 'Team Contribution',
          html: '<p>PathSnap was collaboratively developed as a <strong>Team 2</strong> project reconstructing vehicle routes from noisy GPS observations using road candidate matching, ML classification, and HMM/Viterbi decoding. Development and implementation were shared across the team, with no separately defined individual module or exclusive implementation ownership to highlight.</p>'
        }
      ],
      problem:
        'Urban GPS recordings frequently drift away from real streets, breaking downstream route replay unless decoded back onto connected road topology.',
      implementation:
        'Collaboratively developed as a Team 2 project with shared development and implementation across road candidate matching, ML classification, HMM/Viterbi decoding, and evaluation workflows.',
      status:
        'Collaborative Team 2 route reconstruction system and evaluation pipeline published in the shared GitHub repository.',
      liveUrl: null,
      githubUrl: 'https://github.com/Hemaksh-b/PATHSNAP_TEAM2'
    },
    {
      id: 'student-records',
      number: '05',
      shortName: 'Student Records',
      title: 'Student Record System',
      role: 'Team Project — Team 11',
      duration: 'Standalone C/C++ & SQLite · Auth, Security & Audit',
      domain: 'Systems & DBMS',
      categoryLabel: 'Software Engineering & Desktop Application',
      layout: 'records-console',
      attribution: '05 / 07 · Team Project — Team 11 · Software Engineering & SADS',
      summary:
        'Standalone C/C++ desktop application using SQLite for student record management, authentication, role-based access control, and security audit logging.',
      detailOverview:
        'Developed by Team 11, the Student Record System is a standalone C/C++ desktop application backed by SQLite with authentication, role-based access, and student record management. My work focused on authentication, password security, SRS traceability, security controls, and user-attributed audit logging across Sprint 1 and Sprint 2.',
      tech: [
        'C / C++',
        'SQLite',
        'PBKDF2-HMAC-SHA256 (Individual Salts)',
        'Authentication & Failed-Login Controls',
        'Security Controls & Audit Logging',
        'Role-Based Access Control (Team RBAC)',
        'SRS-to-Backlog Traceability',
        'Git Feature-Branch Workflow'
      ],
      metrics: [
        { label: 'PROJECT', value: 'Team 11 · C/C++ & SQLite' },
        { label: 'SPRINT 1', value: 'Auth · PBKDF2 · SRS' },
        { label: 'SPRINT 2', value: 'Security & Audit Logs' }
      ],
      detailSections: [
        {
          heading: 'Project Context & Team Scope',
          html: '<p><strong>Team 11 — Student Record System</strong> is a standalone <code>C/C++</code> desktop application using <code>SQLite</code>, combining user authentication, role-based access control, and student, subject, and grade record management across collaborative team modules.</p>'
        },
        {
          heading: 'Sprint 1 — Authentication & Requirements Traceability',
          html: `
            <ul class="detail-bullet-list">
              <li>Worked on authentication and login functionality, along with subject and grade management.</li>
              <li>Worked with separate authentication and password-hashing modules, using <code>PBKDF2-HMAC-SHA256</code> with individual salts for password protection.</li>
              <li>Used <code>SQLite</code> to store user information, password hashes, roles, and failed-login counters, and worked on restrictions against repeated failed login attempts.</li>
              <li>Reviewed all <strong>25 functional requirements</strong> and <strong>7 non-functional requirements</strong> in the SRS against the GitHub backlog to identify missing requirements and improve traceability.</li>
            </ul>
          `
        },
        {
          heading: 'Sprint 2 — Security Controls & Audit Logging',
          html: `
            <p>My primary responsibility in Sprint 2 was <strong>security controls and audit logging</strong>:</p>
            <ul class="detail-bullet-list">
              <li>Coordinated with <strong>Kojagori</strong>, who handled the main RBAC permission implementation, to integrate security checks and user attribution.</li>
              <li>Worked on recording important application activities and tracking which user performed each action, and contributed to audit retention and secure logout.</li>
              <li>Contributed to accessibility documentation and database-query performance testing.</li>
            </ul>
          `
        },
        {
          heading: 'Development Workflow & Overall Contribution',
          html: `
            <ul class="detail-bullet-list">
              <li><strong>Git Feature-Branch Workflow:</strong> Used a separate Git feature branch with meaningful commits rather than directly modifying the shared <code>main</code> branch, collaborating with teammates to integrate security-related functionality.</li>
              <li><strong>Overall Objective:</strong> Help protect student information, restrict unauthorized access, and maintain accountability for important application operations while preserving clear boundaries with the rest of Team 11’s modules.</li>
            </ul>
          `
        }
      ],
      problem:
        'Desktop student record systems must protect sensitive academic data against unauthorized access while maintaining reliable authentication and user accountability.',
      implementation:
        'Contributed Sprint 1 authentication (PBKDF2-HMAC-SHA256 with individual salts, SQLite user/failed-login storage), subject/grade work, and SRS backlog traceability (25 FRs, 7 NFRs), followed by Sprint 2 security controls, audit logging, secure logout, accessibility docs, and DB query performance testing.',
      status:
        'Sprint 1 and Sprint 2 authentication, security integration with team RBAC, audit logging, and engineering documentation completed within Team 11.',
      liveUrl: null,
      githubUrl: 'https://github.com/Himani-PES2UG24CS194/Software-engineering-'
    },
    {
      id: 'campustrade',
      number: '06',
      shortName: 'CampusTrade',
      title: 'CampusTrade — Campus Marketplace',
      role: 'Two-Person Collaborative Project',
      duration: 'Next.js · React · TypeScript · PostgreSQL · MongoDB',
      domain: 'Systems & DBMS',
      categoryLabel: 'Digital Marketplace & Hybrid DBMS',
      layout: 'commerce-atrium',
      attribution: '06 / 07 · Two-Person Collaborative Project · Campus Marketplace',
      summary:
        'Collaborative two-person campus marketplace exploring student-to-student exchange with Next.js, TypeScript, PostgreSQL relational schemas, and MongoDB flexible metadata.',
      detailOverview:
        'CampusTrade — Campus Marketplace is a collaborative two-person project exploring a digital marketplace for students to buy and sell books, electronics, and everyday essentials within their campus community, built together using Next.js, React, TypeScript, PostgreSQL, and MongoDB.',
      tech: [
        'Next.js',
        'React',
        'TypeScript',
        'PostgreSQL',
        'MongoDB',
        'SQL Migrations & Triggers',
        'JSON Schema Validation'
      ],
      metrics: [
        { label: 'COLLABORATION', value: '2-Person Shared Project' },
        { label: 'RELATIONAL DB', value: 'PostgreSQL' },
        { label: 'DOCUMENT DB', value: 'MongoDB' }
      ],
      detailSections: [
        {
          heading: 'Campus Marketplace Concept & Collaborative Scope',
          html: '<p><strong>CampusTrade</strong> explores how students can discover, list, and exchange pre-owned textbooks, calculators, electronics, and campus essentials within their university community. This was a <strong>collaborative two-person project</strong> developed jointly without separate exclusive individual ownership—we worked together across the marketplace concept, application structure, and dual-database design.</p>'
        },
        {
          heading: 'Hybrid PostgreSQL & MongoDB Database Design',
          html: `
            <ul class="detail-bullet-list">
              <li><strong>PostgreSQL (Authoritative Relational Store):</strong> Owns <code>users</code>, <code>sessions</code>, seller-owned <code>items</code> with exact <code>NUMERIC(12, 2)</code> pricing and availability state, <code>orders</code>, <code>order_items</code> (with a unique <code>item_id</code> constraint and completion trigger preventing double-sales), simulated <code>payment_logs</code>, participant conversations/notifications, and admin audit events.</li>
              <li><strong>MongoDB (Flexible Companion Store):</strong> Stores evolving category-specific listing attributes, rich descriptions, image metadata, and student reviews linked back to PostgreSQL via a unique <code>postgresItemId</code> reference.</li>
              <li><strong>Reconciliation Policy:</strong> Rather than assuming a cross-database ACID transaction, PostgreSQL commits authoritative inventory/order state first and surfaces a <code>syncWarning</code> for retry/reconciliation if a companion MongoDB write fails.</li>
            </ul>
          `
        },
        {
          heading: 'Repository Scope & Implementation Status',
          html: `
            <div class="detail-status-split">
              <div class="status-split-card is-complete">
                <span class="status-split-tag">VERIFIED IN REPOSITORY</span>
                <ul>
                  <li>Next.js App Router storefront, listing views, and API routes paired with PostgreSQL SQL migrations/seeds and MongoDB collection validators/indexes.</li>
                  <li>Automated verification scripts (<code>db:postgres:test</code>, <code>db:mongodb:test</code>, <code>auth:test</code>, <code>marketplace:test</code>) exercising constraints, invalid/duplicate writes, and clearly labeled simulated checkout.</li>
                </ul>
              </div>
              <div class="status-split-card is-future">
                <span class="status-split-tag">LOCAL DEV &amp; PREVIEW BOUNDARIES</span>
                <ul>
                  <li>Built as a local-development project (<code>localhost:3000</code>), not a live deployed commercial platform; selected frontend views also include <code>mock-data.ts</code> sample preview data, browser-only image previews, and simulated payment logs without real payment gateways or external cloud storage.</li>
                </ul>
              </div>
            </div>
          `
        }
      ],
      problem:
        'Student marketplaces need strict relational integrity for inventory state and orders alongside flexible schemas for diverse item categories and reviews.',
      implementation:
        'Collaboratively developed as a two-person project using Next.js, React, TypeScript, PostgreSQL migrations/triggers, and MongoDB companion collections with automated database verification scripts.',
      status:
        'Local-development application, hybrid database schemas, seed workflows, and verification scripts published on GitHub.',
      liveUrl: null,
      githubUrl: 'https://github.com/Progamer24/CampusTrade-DBMS-Project'
    },
    {
      id: 'tio2',
      number: '07',
      shortName: 'TiO₂ Research',
      title: 'Ag/PPy–TiO₂ Nanocomposite Research',
      role: 'Team Research · NCQTAM-2026',
      duration: 'Materials Science · Humidity Sensing & S-Band EMI',
      domain: 'Research & ML',
      categoryLabel: 'Nanomaterials & Experimental Physics Research',
      layout: 'research-chamber',
      attribution: '07 / 07 · Team Research · Presented at NCQTAM-2026',
      summary:
        'Team materials-science research on green-synthesized TiO₂ nanoparticles (2–10 wt%) in a silver-decorated polypyrrole matrix for 13–97% RH humidity sensing and 2–3 GHz S-band EMI shielding.',
      detailOverview:
        'Completed as a three-student team research project under faculty mentorship and presented at NCQTAM-2026 (REVA University), this study investigates green combustion synthesis of titanium dioxide nanoparticles and their incorporation into a silver-decorated polypyrrole (Ag/PPy–TiO₂) nanocomposite.',
      tech: [
        'Ag/PPy–TiO₂ (2–10 wt%)',
        'Tulsi Green Combustion Synthesis',
        'XRD · SEM/EDS · FTIR',
        'Resistive Sensing (13–97% RH)',
        'S-Band EMI (2–3 GHz)',
        'NCQTAM-2026 · REVA University'
      ],
      metrics: [
        { label: 'LOADING RANGE', value: '2–10 wt% TiO₂' },
        { label: 'HUMIDITY RANGE', value: '13–97% RH' },
        { label: 'EMI BAND', value: 'S-Band · 2–3 GHz' }
      ],
      detailSections: [
        {
          heading: '1. Research Overview',
          html: '<p>This team research project developed a silver-decorated polypyrrole–titanium dioxide (<strong>Ag/PPy–TiO₂</strong>) nanocomposite with TiO₂ loading across <strong>2–10 wt%</strong> to investigate multifunctional material behavior across resistive environmental humidity sensing and electromagnetic interference (EMI) shielding.</p>'
        },
        {
          heading: '2. Green Synthesis',
          html: '<p>Titanium dioxide (<strong>TiO₂</strong>) nanoparticles (~18 nm anatase crystallite scale) were prepared via a green combustion synthesis route utilizing <em>Ocimum tenuiflorum</em> (<strong>Tulsi</strong>) leaf extract, then incorporated at <strong>2–10 wt%</strong> into a silver-decorated polypyrrole (<strong>Ag/PPy</strong>) conducting polymer matrix.</p>'
        },
        {
          heading: '3. Material Characterization',
          html: `
            <ul class="detail-bullet-list">
              <li><strong>XRD (X-Ray Diffraction):</strong> Structural and crystalline phase confirmation of the synthesized TiO₂ and composite system.</li>
              <li><strong>SEM / EDS (Scanning Electron Microscopy &amp; Energy-Dispersive X-Ray Spectroscopy):</strong> Surface morphology inspection and elemental composition verification across the Ag/PPy–TiO₂ matrix.</li>
              <li><strong>FTIR (Fourier-Transform Infrared Spectroscopy):</strong> Chemical bonding and functional-group characterization of the polymer–oxide nanocomposite.</li>
            </ul>
          `
        },
        {
          heading: '4. Humidity Sensing',
          html: '<p>The nanocomposite series was evaluated for <strong>resistive humidity sensing</strong> across an investigated relative humidity window of <strong>13–97% RH</strong>, tracking electrical resistance response across low-to-high moisture environments.</p>'
        },
        {
          heading: '5. EMI Shielding',
          html: '<p>Electromagnetic interference shielding behavior of the <strong>Ag/PPy–TiO₂</strong> nanocomposite samples was investigated across the <strong>S-band frequency range (2–3 GHz)</strong>.</p>'
        },
        {
          heading: '6. Research Presentation',
          html: '<p>Completed collaboratively with two peers under faculty mentorship and presented at <strong>NCQTAM-2026</strong>, hosted at <strong>REVA University</strong>.</p>'
        }
      ],
      problem:
        'Developing multifunctional polymer–oxide nanocomposites via greener synthesis routes enables combined investigation of humidity sensitivity and microwave-band EMI attenuation.',
      implementation:
        'Collaborated in a three-member student research team under faculty mentorship on Tulsi-mediated green combustion synthesis of TiO₂, 2–10 wt% Ag/PPy–TiO₂ composite preparation, and XRD, SEM/EDS, and FTIR characterization.',
      status:
        'Investigated across 13–97% RH resistive humidity sensing and 2–3 GHz S-band EMI shielding; presented at NCQTAM-2026, REVA University.',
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
      } else if (project.id === 'tio2') {
        html += `<button type="button" class="btn-exhibit-textlink btn-inline-trigger" id="btn-tio2-deep-dive">Research Deep Dive →</button>`;
      }
      actionsEl.innerHTML = html;

      const detailsBtn = document.getElementById('btn-explore-details');
      if (detailsBtn) {
        detailsBtn.addEventListener('click', () => openProjectModal(project, detailsBtn));
      }
      const deepDiveBtn = document.getElementById('btn-tio2-deep-dive');
      if (deepDiveBtn) {
        deepDiveBtn.addEventListener('click', () => openProjectModal(project, deepDiveBtn));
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
