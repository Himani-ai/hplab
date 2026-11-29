/**
 * Projects Manager & Interactive Lab Showcase
 * Custom SVG vector visualizations for each project, 1-2 line concise text,
 * cyan/purple/green border accents, and interactive modal dialogs.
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

  // ASON Status Constant: single source of truth for ASON status across the site
  const STATUS_ASON = "[TODO: Provisional application filed | Patent filed | In preparation]";
  const isAsonPatentFiled = STATUS_ASON.toLowerCase().includes("patent filed") || STATUS_ASON.toLowerCase().includes("provisional");
  const GITHUB_PROFILE_URL = "https://github.com/Himani-ai";

  // Custom SVG Visualizations for each project
  const projectVisuals = {
    'tio2': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="tio2-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#00c8ff" stop-opacity="0"/>
          </radialGradient>
          <filter id="glow-blur-tio2" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <circle cx="250" cy="170" r="135" fill="url(#tio2-glow)" />
        <!-- Hexagonal Lattice Honeycomb -->
        <g stroke="rgba(0, 200, 255, 0.22)" stroke-width="1.2">
          <polygon points="250,110 295,135 295,185 250,210 205,185 205,135" fill="rgba(0, 200, 255, 0.05)" />
          <polygon points="250,50 295,75 295,125 250,150 205,125 205,75" stroke-dasharray="4 3" opacity="0.6" />
          <polygon points="340,110 385,135 385,185 340,210 295,185 295,135" fill="rgba(0, 200, 255, 0.03)" />
          <polygon points="160,110 205,135 205,185 160,210 115,185 115,135" fill="rgba(0, 200, 255, 0.03)" />
          <polygon points="250,170 295,195 295,245 250,270 205,245 205,195" stroke-dasharray="4 3" opacity="0.6" />
          <polygon points="340,170 385,195 385,245 340,270 295,245 295,195" opacity="0.5" />
          <polygon points="160,170 205,195 205,245 160,270 115,245 115,195" opacity="0.5" />
        </g>
        <!-- Tulsi Organic Chelation Rings -->
        <circle cx="250" cy="170" r="85" stroke="rgba(16, 185, 129, 0.4)" stroke-width="1" stroke-dasharray="6 5" fill="none" class="pulse-ring" />
        <circle cx="250" cy="170" r="115" stroke="rgba(0, 200, 255, 0.25)" stroke-width="1" stroke-dasharray="4 4" fill="none" />
        <!-- Bond Lines -->
        <g stroke="#38bdf8" stroke-width="1.8">
          <line x1="250" y1="110" x2="250" y2="170" />
          <line x1="250" y1="170" x2="295" y2="185" />
          <line x1="250" y1="170" x2="205" y2="185" />
          <line x1="295" y1="135" x2="250" y2="170" />
          <line x1="205" y1="135" x2="250" y2="170" />
        </g>
        <!-- Lattice Atoms -->
        <circle cx="250" cy="170" r="9" fill="#ffffff" filter="url(#glow-blur-tio2)" />
        <circle cx="250" cy="170" r="5" fill="#00c8ff" />
        <circle cx="250" cy="110" r="6" fill="#ffffff" />
        <circle cx="295" cy="135" r="5" fill="#38bdf8" />
        <circle cx="295" cy="185" r="5" fill="#38bdf8" />
        <circle cx="250" cy="210" r="6" fill="#ffffff" />
        <circle cx="205" cy="185" r="5" fill="#38bdf8" />
        <circle cx="205" cy="135" r="5" fill="#38bdf8" />
        <!-- Silver Surface Decoration Dots -->
        <circle cx="230" cy="130" r="3.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-tio2)" />
        <circle cx="275" cy="145" r="3" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-tio2)" />
        <circle cx="240" cy="195" r="3.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-tio2)" />
        <circle cx="280" cy="205" r="3" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-tio2)" />
        <circle cx="215" cy="165" r="3.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-tio2)" />
        <!-- Watermark -->
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.65)" letter-spacing="1.5">ANATASE TiO₂ LATTICE · [101] PLANE · Ag/PPy MATRIX</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(255, 255, 255, 0.4)" text-anchor="end" letter-spacing="1">18nm CRYSTALLITE</text>
      </svg>
    `,
    'ason': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ason-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.35"/>
            <stop offset="70%" stop-color="#00c8ff" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#0a0a0f" stop-opacity="0"/>
          </radialGradient>
          <filter id="glow-blur-ason" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <!-- Background Ambient Glow -->
        <circle cx="250" cy="155" r="130" fill="url(#ason-glow)" />

        <!-- Outer Radar & Topology Range Rings (Vertically Centered at 155) -->
        <circle cx="250" cy="155" r="115" stroke="rgba(0, 200, 255, 0.12)" stroke-width="1" stroke-dasharray="3 3" />
        <circle cx="250" cy="155" r="95" stroke="rgba(0, 200, 255, 0.2)" stroke-width="0.8" />
        <circle cx="250" cy="155" r="48" stroke="rgba(0, 200, 255, 0.3)" stroke-width="1" stroke-dasharray="4 4" class="pulse-ring" />

        <!-- Outer Mesh Perimeter Connections (5 Satellites) -->
        <g stroke="rgba(0, 200, 255, 0.3)" stroke-width="1.2">
          <line x1="250" y1="60" x2="340" y2="126" />
          <line x1="340" y1="126" x2="306" y2="232" />
          <line x1="306" y1="232" x2="194" y2="232" />
          <line x1="194" y1="232" x2="160" y2="126" />
          <line x1="160" y1="126" x2="250" y2="60" />
        </g>

        <!-- Redundant Self-Healing Cross Links -->
        <line x1="160" y1="126" x2="340" y2="126" stroke="#00c8ff" stroke-width="1.6" stroke-dasharray="6 4" class="traveling-beam" />
        <line x1="194" y1="232" x2="340" y2="126" stroke="rgba(0, 200, 255, 0.2)" stroke-dasharray="4 4" />
        <line x1="306" y1="232" x2="160" y2="126" stroke="rgba(0, 200, 255, 0.2)" stroke-dasharray="4 4" />

        <!-- Primary Spokes from Core Controller (250, 155) -->
        <g stroke="#38bdf8" stroke-width="1.8">
          <line x1="250" y1="155" x2="250" y2="60" />
          <line x1="250" y1="155" x2="340" y2="126" />
          <line x1="250" y1="155" x2="306" y2="232" />
          <line x1="250" y1="155" x2="194" y2="232" />
          <line x1="250" y1="155" x2="160" y2="126" />
        </g>

        <!-- Dynamic Shimmering Packet Indicators -->
        <circle cx="250" cy="108" r="2.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-ason)" />
        <circle cx="295" cy="140" r="2.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-ason)" />
        <circle cx="278" cy="193" r="2.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-ason)" />
        <circle cx="222" cy="193" r="2.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-ason)" />
        <circle cx="205" cy="140" r="2.5" fill="#f8fafc" class="shimmer-dot" filter="url(#glow-blur-ason)" />

        <!-- 5 Satellite Nodes (Balanced Cyan Geometry) -->
        <!-- Node 1: Top (250, 60) -->
        <circle cx="250" cy="60" r="8" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.6" />
        <circle cx="250" cy="60" r="4.5" fill="#ffffff" />
        <text x="250" y="44" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" text-anchor="middle" letter-spacing="1">NODE-01</text>

        <!-- Node 2: Top-Right (340, 126) -->
        <circle cx="340" cy="126" r="8" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.6" />
        <circle cx="340" cy="126" r="4.5" fill="#ffffff" />
        <text x="355" y="130" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" letter-spacing="1">NODE-02</text>

        <!-- Node 3: Bottom-Right (306, 232) -->
        <circle cx="306" cy="232" r="8" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.6" />
        <circle cx="306" cy="232" r="4.5" fill="#ffffff" />
        <text x="320" y="244" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" letter-spacing="1">NODE-03</text>

        <!-- Node 4: Bottom-Left (194, 232) -->
        <circle cx="194" cy="232" r="8" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.6" />
        <circle cx="194" cy="232" r="4.5" fill="#ffffff" />
        <text x="180" y="244" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" text-anchor="end" letter-spacing="1">NODE-04</text>

        <!-- Node 5: Top-Left (160, 126) -->
        <circle cx="160" cy="126" r="8" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.6" />
        <circle cx="160" cy="126" r="4.5" fill="#ffffff" />
        <text x="145" y="130" font-family="'JetBrains Mono', monospace" font-size="8" fill="#38bdf8" text-anchor="end" letter-spacing="1">NODE-05</text>

        <!-- Central Controller Core (250, 155) -->
        <circle cx="250" cy="155" r="16" fill="#00c8ff" filter="url(#glow-blur-ason)" opacity="0.5" />
        <circle cx="250" cy="155" r="9" fill="#ffffff" />
        <circle cx="250" cy="155" r="5" fill="#00c8ff" />
        <text x="250" y="180" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#ffffff" font-weight="600" text-anchor="middle" letter-spacing="1">CORE CONTROLLER</text>

        <!-- Technical Label Below -->
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.65)" letter-spacing="1.5">FAULT DETECTION · SELF-DIAGNOSIS · AUTONOMOUS RECOVERY</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(255, 255, 255, 0.4)" text-anchor="end" letter-spacing="1">DISTRIBUTED MESH</text>
      </svg>
    `,
    'aria': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="aria-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.32"/>
            <stop offset="70%" stop-color="#00c8ff" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#0a0a0f" stop-opacity="0"/>
          </radialGradient>
          <filter id="glow-blur-aria" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <!-- Background Ambient Glow -->
        <circle cx="250" cy="155" r="135" fill="url(#aria-glow)"/>

        <!-- Concentric Radiating Sensor Waves (Centered at 250, 155) -->
        <circle cx="250" cy="155" r="26" stroke="#00c8ff" stroke-width="1.8" opacity="0.9" class="pulse-ring" />
        <circle cx="250" cy="155" r="52" stroke="#38bdf8" stroke-width="1.5" opacity="0.75" />
        <circle cx="250" cy="155" r="80" stroke="rgba(0, 200, 255, 0.5)" stroke-width="1.2" stroke-dasharray="5 4" />
        <circle cx="250" cy="155" r="108" stroke="rgba(0, 200, 255, 0.35)" stroke-width="1.1" stroke-dasharray="6 5" />
        <circle cx="250" cy="155" r="132" stroke="rgba(0, 200, 255, 0.18)" stroke-width="0.9" stroke-dasharray="3 4" />

        <!-- Sensor Grid Crosshairs & Radar Rays -->
        <line x1="100" y1="155" x2="400" y2="155" stroke="rgba(0, 200, 255, 0.2)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="250" y1="25" x2="250" y2="285" stroke="rgba(0, 200, 255, 0.2)" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="165" y1="70" x2="335" y2="240" stroke="rgba(0, 200, 255, 0.12)" stroke-width="0.8" stroke-dasharray="4 4"/>
        <line x1="165" y1="240" x2="335" y2="70" stroke="rgba(0, 200, 255, 0.12)" stroke-width="0.8" stroke-dasharray="4 4"/>

        <!-- Shimmering Wave Resonance Dots -->
        <circle cx="250" cy="103" r="2.5" fill="#ffffff" class="shimmer-dot" filter="url(#glow-blur-aria)"/>
        <circle cx="302" cy="155" r="2.5" fill="#ffffff" class="shimmer-dot" filter="url(#glow-blur-aria)"/>
        <circle cx="250" cy="207" r="2.5" fill="#ffffff" class="shimmer-dot" filter="url(#glow-blur-aria)"/>
        <circle cx="198" cy="155" r="2.5" fill="#ffffff" class="shimmer-dot" filter="url(#glow-blur-aria)"/>

        <!-- 6 Radial Ambient Nodes (Symmetric, Cyan Theme) -->
        <!-- Node 1: (250, 47) -->
        <circle cx="250" cy="47" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="250" cy="47" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="250" y="30" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" text-anchor="middle" letter-spacing="1">NODE-01</text>

        <!-- Node 2: (330, 85) -->
        <circle cx="330" cy="85" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="330" cy="85" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="348" y="88" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" letter-spacing="1">NODE-02</text>

        <!-- Node 3: (330, 225) -->
        <circle cx="330" cy="225" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="330" cy="225" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="348" y="228" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" letter-spacing="1">NODE-03</text>

        <!-- Node 4: (250, 263) -->
        <circle cx="250" cy="263" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="250" cy="263" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="250" y="284" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" text-anchor="middle" letter-spacing="1">NODE-04</text>

        <!-- Node 5: (170, 225) -->
        <circle cx="170" cy="225" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="170" cy="225" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="152" y="228" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" text-anchor="end" letter-spacing="1">NODE-05</text>

        <!-- Node 6: (170, 85) -->
        <circle cx="170" cy="85" r="12" fill="#071322" stroke="#00c8ff" stroke-width="1.2"/>
        <circle cx="170" cy="85" r="3" fill="#ffffff" filter="url(#glow-blur-aria)"/>
        <text x="152" y="88" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#38bdf8" text-anchor="end" letter-spacing="1">NODE-06</text>

        <!-- Central Ambient Intelligence Core (250, 155) -->
        <circle cx="250" cy="155" r="16" fill="#00c8ff" filter="url(#glow-blur-aria)" opacity="0.45" />
        <circle cx="250" cy="155" r="8" fill="#ffffff" />
        <circle cx="250" cy="155" r="4.5" fill="#00c8ff" />
        <text x="250" y="178" font-family="'JetBrains Mono', monospace" font-size="7.5" fill="#ffffff" font-weight="600" text-anchor="middle" letter-spacing="1">CORE FABRIC</text>

        <!-- Technical Label Below -->
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.65)" letter-spacing="1.5">AMBIENT INTELLIGENCE · EDGE INFERENCE · PROTOTYPE</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(255, 255, 255, 0.4)" text-anchor="end" letter-spacing="1">CAPSTONE RESEARCH</text>
      </svg>
    `,
    'ai-chatbot': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="chat-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#0a0a0f" stop-opacity="0"/>
          </radialGradient>
          <filter id="chat-blur">
            <feGaussianBlur stdDeviation="3" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx="250" cy="170" r="130" fill="url(#chat-glow)"/>
        <!-- Directed Flow Lines -->
        <path d="M120 120 L200 120 L250 170" stroke="rgba(0, 200, 255, 0.45)" stroke-width="1.5" stroke-dasharray="5 3"/>
        <path d="M250 170 L300 120 L380 120" stroke="rgba(168, 85, 247, 0.45)" stroke-width="1.5"/>
        <path d="M250 170 L250 240" stroke="#10b981" stroke-width="1.8" stroke-dasharray="4 3"/>
        <!-- Left: Lesson Prompt Bubble -->
        <rect x="50" y="95" width="130" height="50" rx="10" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(0, 200, 255, 0.4)" stroke-width="1.2"/>
        <circle cx="70" cy="120" r="10" fill="rgba(0, 200, 255, 0.15)"/>
        <text x="70" y="124" font-family="'Inter', sans-serif" font-size="11" fill="#00c8ff" text-anchor="middle">💬</text>
        <text x="90" y="116" font-family="'JetBrains Mono', monospace" font-size="8.5" fill="#f8fafc" font-weight="600">CLASS SESSION</text>
        <text x="90" y="130" font-family="'Inter', sans-serif" font-size="7.5" fill="#94a3b8">Lesson Complete</text>
        <!-- Center: AI Assessment / Parser Node -->
        <rect x="195" y="145" width="110" height="52" rx="12" fill="rgba(20, 26, 45, 0.95)" stroke="#00c8ff" stroke-width="1.5" filter="url(#chat-blur)"/>
        <text x="250" y="168" font-family="'JetBrains Mono', monospace" font-size="9" fill="#00c8ff" font-weight="bold" text-anchor="middle">AI EVALUATOR</text>
        <text x="250" y="184" font-family="'Inter', sans-serif" font-size="8" fill="#e2e8f0" text-anchor="middle">Adaptive Quiz Logic</text>
        <!-- Right: Student Socratic Quiz Bubble -->
        <rect x="320" y="95" width="135" height="50" rx="10" fill="rgba(25, 18, 40, 0.85)" stroke="rgba(168, 85, 247, 0.5)" stroke-width="1.2"/>
        <circle cx="340" cy="120" r="10" fill="rgba(168, 85, 247, 0.2)"/>
        <text x="340" y="124" font-family="'Inter', sans-serif" font-size="11" fill="#c084fc" text-anchor="middle">⚡</text>
        <text x="360" y="116" font-family="'JetBrains Mono', monospace" font-size="8.5" fill="#f8fafc" font-weight="600">STUDENT QUIZ</text>
        <text x="360" y="130" font-family="'Inter', sans-serif" font-size="7.5" fill="#cbd5e1">Immediate Probe</text>
        <!-- Bottom: Teacher Insights Node -->
        <rect x="180" y="240" width="140" height="46" rx="10" fill="rgba(10, 26, 20, 0.85)" stroke="rgba(16, 185, 129, 0.5)" stroke-width="1.2"/>
        <circle cx="202" cy="263" r="10" fill="rgba(16, 185, 129, 0.2)"/>
        <text x="202" y="267" font-family="'Inter', sans-serif" font-size="10" fill="#34d399" text-anchor="middle">✓</text>
        <text x="222" y="259" font-family="'JetBrains Mono', monospace" font-size="8.5" fill="#f8fafc" font-weight="600">TEACHER INSIGHTS</text>
        <text x="222" y="273" font-family="'Inter', sans-serif" font-size="7.5" fill="#a7f3d0">Concept Clarity Metrics</text>
        <!-- Watermark -->
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.7)" letter-spacing="1.5">CONVERSATION FLOW · IMMEDIATE ASSESSMENT</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(16, 185, 129, 0.8)" text-anchor="end" letter-spacing="1">CBSE CAPSTONE</text>
      </svg>
    `,
    'pictournic': `
      <svg class="project-visual-svg" viewBox="0 0 500 340" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="globe-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00c8ff" stop-opacity="0.25"/>
            <stop offset="80%" stop-color="#a855f7" stop-opacity="0.1"/>
            <stop offset="100%" stop-color="#0a0a0f" stop-opacity="0"/>
          </radialGradient>
          <filter id="globe-blur">
            <feGaussianBlur stdDeviation="3" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx="250" cy="170" r="130" fill="url(#globe-glow)"/>
        <!-- Globe Wireframe Lines -->
        <circle cx="250" cy="170" r="105" stroke="rgba(0, 200, 255, 0.4)" stroke-width="1.5"/>
        <ellipse cx="250" cy="170" rx="105" ry="45" stroke="rgba(0, 200, 255, 0.2)" stroke-width="1" stroke-dasharray="4 3"/>
        <ellipse cx="250" cy="170" rx="45" ry="105" stroke="rgba(0, 200, 255, 0.2)" stroke-width="1" stroke-dasharray="4 3"/>
        <line x1="145" y1="170" x2="355" y2="170" stroke="rgba(0, 200, 255, 0.3)" stroke-width="1"/>
        <line x1="250" y1="65" x2="250" y2="275" stroke="rgba(0, 200, 255, 0.3)" stroke-width="1"/>
        <!-- Flight Route Arc -->
        <path d="M200 180 Q250 85 305 155" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 4" class="flight-arc"/>
        <!-- Waypoints -->
        <circle cx="200" cy="180" r="4.5" fill="#f8fafc" filter="url(#globe-blur)"/>
        <circle cx="200" cy="180" r="9" stroke="#00c8ff" stroke-width="1" stroke-dasharray="2 2"/>
        <circle cx="305" cy="155" r="5" fill="#ec4899" filter="url(#globe-blur)"/>
        <circle cx="305" cy="155" r="10" stroke="#ec4899" stroke-width="1" class="pulse-ring"/>
        <!-- Map Pin -->
        <g transform="translate(297, 130)">
          <path d="M8 0C3.6 0 0 3.6 0 8C0 14 8 20 8 20C8 20 16 14 16 8C16 3.6 12.4 0 8 0ZM8 11C6.3 11 5 9.7 5 8C5 6.3 6.3 5 8 5C9.7 5 11 6.3 11 8Z" fill="#a855f7"/>
        </g>
        <!-- Compass Points -->
        <circle cx="250" cy="170" r="125" stroke="rgba(255, 255, 255, 0.08)" stroke-width="1"/>
        <circle cx="250" cy="45" r="2" fill="#00c8ff"/>
        <circle cx="250" cy="295" r="2" fill="#00c8ff"/>
        <circle cx="125" cy="170" r="2" fill="#00c8ff"/>
        <circle cx="375" cy="170" r="2" fill="#00c8ff"/>
        <!-- Watermark -->
        <text x="25" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(0, 200, 255, 0.8)" letter-spacing="1.5">3D GLOBE & SPATIAL ITINERARY MAP</text>
        <text x="475" y="315" font-family="'JetBrains Mono', monospace" font-size="9" fill="rgba(168, 85, 247, 0.8)" text-anchor="end" letter-spacing="1">PICTOURNIC.COM</text>
      </svg>
    `
  };

  // Concise data records with real depth, metrics, and theme triggers
  const projectsData = {
    'tio2': {
      id: 'tio2',
      number: '01',
      title: 'TiO₂ Nanoparticle Research',
      category: 'Material Science · Green Synthesis',
      theme: 'cyan',
      statusClass: 'badge-live',
      desc: '"Silver-decorated polypyrrole–titanium dioxide (Ag/PPy–TiO₂) nanocomposite for resistive humidity sensing, synthesized using a natural, plant-based approach."',
      credit: 'Team project developed with 2 peers under faculty mentorship.',
      problem: 'Conventional humidity sensors often rely on synthetic industrial precursors and lack sustainable synthesis routes.',
      solution: 'TiO₂ nanoparticles made by a green combustion route using Tulsi (Ocimum tenuiflorum) leaf extract as the reducing agent, then loaded at 2–10 wt% into a silver-decorated polypyrrole matrix.',
      impact: 'XRD, SEM/EDS and FTIR confirmed uniform TiO₂ dispersion in the matrix. Thin films responded across 13–97% RH with a reversible response, and the composites were also tested for AC conductivity and EMI shielding in the S-band (2–3 GHz). Presented at NCQTAM-2026, REVA University.',
      metrics: {
        crystallite: '18nm', // [TODO: verify against XRD]
        humidityRange: '13–97% RH',
        loading: '2–10 wt%',
        alsoTested: 'EMI shielding · S-band 2–3 GHz'
      },
      tech: ['Combustion Synthesis', 'Tulsi Leaf Extract', 'Ag/PPy–TiO₂', 'XRD & SEM/EDS', 'FTIR Analysis', 'Resistive Humidity Sensing', 'EMI Shielding']
    },
    'ason': {
      id: 'ason',
      number: '02',
      title: 'ASON: Adaptive Self-Healing OS Network',
      category: 'Systems · Networking',
      theme: 'purple',
      statusClass: 'badge-patent',
      desc: '"A research-grade system prototype unifying operating system and network awareness into a single autonomous fabric capable of observing and sustaining its own condition."',
      problem: 'Traditional systems require manual intervention when OS or network faults occur — recovery is slow and reactive.',
      solution: '[Details withheld — patent in preparation]',
      impact: (isAsonPatentFiled 
        ? 'Patent filed. Full implementation details intentionally withheld under ongoing patent preparation.' 
        : 'Full implementation details intentionally withheld under ongoing patent preparation [Status: ' + STATUS_ASON + '].'),
      hardwareSpecs: 'Status: ' + STATUS_ASON + ' · Architecture details withheld under patent preparation.',
      tech: ['Autonomous Fabric', 'OS & Network Awareness', 'Self-Healing Topology', 'Fault Recovery', 'System Prototype']
    },
    'aria': {
      id: 'aria',
      number: '03',
      title: 'ARIA',
      category: 'Edge AI · TinyML · Ongoing Capstone',
      theme: 'cosmic',
      statusClass: 'badge-progress',
      desc: '"An ambient intelligence system prototype designed to learn baseline conditions and detect state changes locally on-device."',
      problem: 'Conventional smart sensors read variables in isolation and rely on centralized cloud processing, raising latency, cost, and privacy vulnerabilities.',
      solution: '[Architecture and hardware details withheld — ongoing capstone project under literature review and prospective patent evaluation]',
      impact: 'Ongoing capstone project. Following comprehensive research paper analysis and prospective patent evaluation, full implementation details are intentionally withheld.',
      hardwareSpecs: 'Status: Ongoing capstone project · Prospective patent evaluation active following extensive literature review. Architecture & hardware details withheld.',
      tech: ['Edge AI', 'Ambient Intelligence', 'TinyML', 'System Prototype', 'Capstone Research']
    },
    'pictournic': {
      id: 'pictournic',
      number: '04',
      title: 'Pictournic: Travel & Creative Portal',
      category: 'Web Development · Live · Production',
      theme: 'warm',
      statusClass: 'badge-live',
      desc: '"A real client website — designed and built from scratch for an inspirational travel company, blending storytelling, navigation, and modern web craft."',
      problem: 'Travelers struggle to visualize destination itineraries and navigate fragmented booking and route information.',
      solution: 'Designed and developed a complete travel portal from scratch — featuring an interactive India map, destination globe, recommendation tools, and live inquiry flows.',
      impact: 'Live in production at pictournic.com. Continuously iterating branding, visual polish, and responsive navigation based on real client feedback.',
      liveUrl: 'https://pictournic.com',
      screenshot: 'assets/pictournic-preview.jpg',
      screenshotAlt: 'Pictournic interactive 3D destination globe and travel explorer',
      tech: ['Interactive India Map', '3D Destination Globe', 'Recommendation Engine', 'Live Inquiry Flow', 'HTML5 / CSS3 / JavaScript']
    }
  };

  // DOM Elements
  const tabButtons = document.querySelectorAll('.project-tab-btn');
  const statusBadge = document.getElementById('featured-status-badge');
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
  const btnOpenDetails = document.getElementById('btn-open-project-details');

  const allProjectsModal = document.getElementById('all-projects-modal');
  const btnViewAll = document.getElementById('btn-view-all-projects');
  const modalAllProjectsClose = document.getElementById('modal-all-projects-close');
  const modalAllProjectsBody = document.getElementById('modal-all-projects-body');

  let currentActiveId = 'tio2';

  function updateFeaturedCard(projectId) {
    const data = projectsData[projectId];
    if (!data) return;

    currentActiveId = projectId;

    // Update active tab styling
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.projectId === projectId);
    });

    // Content fade animation
    const container = document.getElementById('featured-project-container');
    if (container) {
      container.style.opacity = '0.75';
      container.style.transform = 'translateY(4px)';
      setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, 140);
    }

    // Dynamic Cosmic Background Animation & Shooting Star Shift
    if (window.setSpaceTheme && data.theme) {
      window.setSpaceTheme(data.theme);
    }
    if (window.triggerShootingStar) {
      window.triggerShootingStar();
    }

    // Dynamic Ambient Glow Shifts based on project selected
    const ambientCyan = document.getElementById('ambient-cyan');
    const ambientPurple = document.getElementById('ambient-purple');
    const ambientWarm = document.getElementById('ambient-warm');

    if (ambientCyan && ambientPurple && ambientWarm) {
      if (projectId === 'tio2') {
        ambientCyan.style.opacity = '0.75';
        ambientCyan.style.transform = 'scale(1.15)';
        ambientPurple.style.opacity = '0.15';
        ambientPurple.style.transform = 'scale(0.9)';
        ambientWarm.style.opacity = '0';
      } else if (projectId === 'ason') {
        ambientCyan.style.opacity = '0.15';
        ambientCyan.style.transform = 'scale(0.9)';
        ambientPurple.style.opacity = '0.85';
        ambientPurple.style.transform = 'scale(1.2)';
        ambientWarm.style.opacity = '0';
      } else if (projectId === 'aria') {
        ambientCyan.style.opacity = '0.6';
        ambientCyan.style.transform = 'scale(1.05)';
        ambientPurple.style.opacity = '0.5';
        ambientPurple.style.transform = 'scale(1.05)';
        ambientWarm.style.opacity = '0.15';
      } else if (projectId === 'pictournic') {
        ambientCyan.style.opacity = '0.25';
        ambientCyan.style.transform = 'scale(0.95)';
        ambientPurple.style.opacity = '0.1';
        ambientPurple.style.transform = 'scale(0.9)';
        ambientWarm.style.opacity = '0.75';
        ambientWarm.style.transform = 'translate(-50%, -50%) scale(1.2)';
      }
    }

    // Update textual contents (max 2 lines each)
    if (titleEl) titleEl.textContent = `${data.number} — ${data.title}`;
    if (categoryEl) categoryEl.textContent = data.category;
    if (descEl) descEl.textContent = data.desc;

    // Credit line under description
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

    if (statusBadge) {
      statusBadge.textContent = data.category;
      statusBadge.className = 'badge-status ' + data.statusClass;
    }

    // Render Metrics Row (TiO2)
    const metricsGrid = document.getElementById('featured-metrics-grid');
    if (metricsGrid) {
      if (data.metrics) {
        metricsGrid.style.display = 'grid';
        metricsGrid.innerHTML = `
          <div class="metric-item">
            <span class="metric-label">Crystallite Size</span>
            <span class="metric-value">${data.metrics.crystallite}</span>
            <!-- [TODO: verify against XRD] -->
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

    // Render Project-Specific Extra Content (Placeholders, Specs)
    const extraContent = document.getElementById('featured-extra-content');
    if (extraContent) {
      extraContent.innerHTML = '';
      if (data.hardwareSpecs) {
        extraContent.innerHTML = `
          <div class="project-placeholder-box">
            <span>⚙️ Specs & Status:</span>
            <code>${data.hardwareSpecs}</code>
          </div>
        `;
      } else if (data.mediaPlaceholder) {
        extraContent.innerHTML = `
          <div class="project-placeholder-box">
            <span>🔗 Media:</span>
            <code>${data.mediaPlaceholder}</code>
          </div>
        `;
      }
    }

    // Render Dynamic Action Buttons (including prominent "View live site" for Pictournic)
    const actionsContainer = document.getElementById('featured-actions-container');
    if (actionsContainer) {
      if (data.liveUrl) {
        actionsContainer.innerHTML = `
          <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
            <span>VIEW LIVE SITE</span>
            <span>↗</span>
          </a>
          <button class="btn-featured-primary" id="btn-open-project-details">
            <span>DEEP DIVE SPEC</span>
            <span>↗</span>
          </button>
          <a href="#act-05" class="btn-featured-secondary" id="btn-featured-secondary">
            <span>INQUIRE / COLLABORATE</span>
            <span>→</span>
          </a>
        `;
      } else {
        actionsContainer.innerHTML = `
          <button class="btn-featured-primary" id="btn-open-project-details">
            <span>DEEP DIVE SPEC</span>
            <span>↗</span>
          </button>
          <a href="#act-05" class="btn-featured-secondary" id="btn-featured-secondary">
            <span>INQUIRE / COLLABORATE</span>
            <span>→</span>
          </a>
        `;
      }
      const newBtn = document.getElementById('btn-open-project-details');
      if (newBtn) {
        newBtn.addEventListener('click', () => openProjectModal(currentActiveId));
      }
    }

    // Render Tech Stack Badges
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

  // Open Detailed Project Modal
  function openProjectModal(projectId, triggerEl) {
    const data = projectsData[projectId];
    if (!data) return;

    modalProjectTitle.textContent = `${data.number} — ${data.title}`;
    modalProjectBadge.textContent = data.category;
    modalProjectBadge.className = 'modal-badge ' + data.statusClass;

    modalProjectBody.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        ${data.screenshot ? `
          <div class="visual-canvas-frame has-screenshot">
            <img src="${data.screenshot}" alt="${data.screenshotAlt || data.title}" class="project-visual-img" width="1024" height="539" loading="lazy" decoding="async">
          </div>
        ` : `
          <div class="visual-canvas-frame" style="max-height: 280px; width: 100%;">
            ${projectVisuals[projectId] || ''}
          </div>
        `}

        <div style="padding-left: 0.25rem;">
          <p style="font-size: 0.95rem; font-style: italic; color: #94a3b8; line-height: 1.5; margin-bottom: 0.35rem;">${data.desc}</p>
          ${data.credit ? `<p class="featured-credit" style="font-size: 0.78rem; color: #64748b; margin-top: 0.35rem; margin-bottom: 0.85rem;">${data.credit}</p>` : ''}
        </div>

        <div class="breakdown-grid" style="gap: 24px;">
          <div class="breakdown-item item-problem">
            <span class="breakdown-label">The Problem</span>
            <p class="breakdown-text">${data.problem}</p>
          </div>

          <div class="breakdown-item item-solution">
            <span class="breakdown-label">Solution</span>
            <p class="breakdown-text">${data.solution}</p>
          </div>

          <div class="breakdown-item item-impact">
            <span class="breakdown-label">Impact</span>
            <p class="breakdown-text">${data.impact}</p>

            ${data.metrics ? `
              <div class="metrics-grid">
                <div class="metric-item">
                  <span class="metric-label">Crystallite Size</span>
                  <span class="metric-value">${data.metrics.crystallite}</span>
                  <!-- [TODO: verify against XRD] -->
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

            ${data.hardwareSpecs ? `
              <div class="project-placeholder-box">
                <span>⚙️ Architecture & Specs:</span>
                <code>${data.hardwareSpecs}</code>
              </div>
            ` : ''}

            ${data.mediaPlaceholder ? `
              <div class="project-placeholder-box">
                <span>🔗 Media:</span>
                <code>${data.mediaPlaceholder}</code>
              </div>
            ` : ''}
          </div>
        </div>

        ${data.liveUrl ? `
          <div>
            <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
              <span>VIEW LIVE SITE</span>
              <span>↗</span>
            </a>
          </div>
        ` : ''}

        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
          ${data.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    `;

    if (window.ModalManager) {
      window.ModalManager.open(projectModal, triggerEl || btnOpenDetails);
    } else {
      projectModal.classList.add('open');
      projectModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Open All Projects Modal
  function openAllProjectsModal(triggerEl) {
    modalAllProjectsBody.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr; gap: 1.75rem;">
        <!-- GitHub Profile Section (Shown first before scrolling to projects) -->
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
              <p class="github-spotlight-sub">Explore public repositories, experiments, and source code before browsing the projects below.</p>
            </div>
          </div>
          <a href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer" class="btn-view-live">
            <span>VISIT GITHUB</span>
            <span>↗</span>
          </a>
        </div>

        ${Object.values(projectsData).map(p => `
          <div class="contact-card" style="flex-direction: column; align-items: flex-start; gap: 1rem; padding: 1.5rem; cursor: pointer; background: rgba(14, 18, 30, 0.85);" data-open-project="${p.id}">
            <div style="display: flex; justify-content: space-between; align-items: baseline; width: 100%; flex-wrap: wrap; gap: 0.5rem;">
              <h4 style="font-family: var(--font-editorial); font-size: 1.5rem; color: #fff;">${p.number} — ${p.title}</h4>
              <span class="badge-status ${p.statusClass}" style="font-size: 0.72rem;">${p.category}</span>
            </div>
            
            <p style="font-size: 0.85rem; font-style: italic; color: #94a3b8; line-height: 1.5;">${p.desc}</p>
            
            <div class="breakdown-grid" style="gap: 16px; width: 100%;">
              <div class="breakdown-item item-problem" style="padding: 0.6rem 1rem;">
                <span class="breakdown-label" style="font-size: 0.7rem;">The Problem</span>
                <p class="breakdown-text" style="font-size: 0.82rem;">${p.problem}</p>
              </div>
              <div class="breakdown-item item-solution" style="padding: 0.6rem 1rem;">
                <span class="breakdown-label" style="font-size: 0.7rem;">Solution</span>
                <p class="breakdown-text" style="font-size: 0.82rem;">${p.solution}</p>
              </div>
              <div class="breakdown-item item-impact" style="padding: 0.6rem 1rem;">
                <span class="breakdown-label" style="font-size: 0.7rem;">Impact</span>
                <p class="breakdown-text" style="font-size: 0.82rem;">${p.impact}</p>
              </div>
            </div>

            ${p.liveUrl ? `
              <div style="margin-top: 0.25rem;">
                <a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-view-live" onclick="event.stopPropagation()">
                  <span>VIEW LIVE SITE</span>
                  <span>↗</span>
                </a>
              </div>
            ` : ''}
            
            <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
              ${p.tech.map(t => `<span class="tech-tag" style="font-size: 0.7rem;">${t}</span>`).join('')}
            </div>
          </div>
        `).join('')}

        <!-- Earlier Work Entry -->
        <div class="earlier-work-entry" style="padding: 1.25rem; background: rgba(255,255,255,0.02); border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--cyan); text-transform: uppercase; margin-bottom: 0.4rem;">Earlier Work · 12th Standard CBSE Capstone</h5>
          <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">AI Student Feedback Chatbot — built a post-class conversational quiz tool to probe concept retention and give teachers immediate feedback on lesson clarity.</p>
        </div>
      </div>
    `;

    // Click handler for modal items
    modalAllProjectsBody.querySelectorAll('[data-open-project]').forEach(card => {
      card.addEventListener('click', () => {
        if (window.ModalManager) {
          window.ModalManager.close(allProjectsModal);
        } else {
          allProjectsModal.classList.remove('open');
        }
        openProjectModal(card.dataset.openProject, card);
      });
    });

    if (window.ModalManager) {
      window.ModalManager.open(allProjectsModal, triggerEl || btnViewAll);
    } else {
      allProjectsModal.classList.add('open');
      allProjectsModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Event Listeners
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.projectId;
      updateFeaturedCard(id);
    });
  });

  if (btnOpenDetails) {
    btnOpenDetails.addEventListener('click', () => {
      openProjectModal(currentActiveId, btnOpenDetails);
    });
  }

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

  // Close modals on backdrop click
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

  // Keyboard accessibility: Escape key closes modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (projectModal && projectModal.classList.contains('open')) {
        projectModal.classList.remove('open');
        projectModal.setAttribute('aria-hidden', 'true');
      }
      if (allProjectsModal && allProjectsModal.classList.contains('open')) {
        allProjectsModal.classList.remove('open');
        allProjectsModal.setAttribute('aria-hidden', 'true');
      }
    }
  });

  // Expose Lab project switcher for clickable Hero proof chips
  window.selectLabProject = updateFeaturedCard;

  // Initial render
  updateFeaturedCard('tio2');
})();
