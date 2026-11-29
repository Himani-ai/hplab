/**
 * Main Application Script
 * Manages scroll-spy, active navigation, ambient themes, identity modal dialogs,
 * contact form, resume interactions, and toast notifications.
 */
(function () {
  // Toast Notification System
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  let toastTimer = null;

  window.showToast = function (message, duration = 3000) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add('show');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  };

  // Mobile Drawer Navigation
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function openDrawer() {
    mobileDrawer.classList.add('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  // Scroll Container & Intersection Observer for Acts
  const scrollContainer = document.getElementById('scroll-container');
  const sections = document.querySelectorAll('.act-section');
  const navActs = document.querySelectorAll('.nav-act');
  const topNav = document.getElementById('top-nav');

  const glowCyan = document.getElementById('ambient-cyan');
  const glowPurple = document.getElementById('ambient-purple');
  const glowWarm = document.getElementById('ambient-warm');
  const progressBar = document.getElementById('scroll-progress-bar');
  const actWhisper = document.getElementById('act-transition-whisper');

  const actThemes = {
    '1': {
      space: 'cosmic', label: '01 · THE ENTRY', warmGlow: 0, cyanGlow: 0.35, purpleGlow: 0.35,
      cyanShift: 'translate(0, 0) scale(1)', purpleShift: 'translate(0, 0) scale(1)', warmShift: 'translate(0, 0) scale(1)'
    },
    '2': {
      space: 'warm', label: '02 · THE ORIGIN', warmGlow: 0.65, cyanGlow: 0.05, purpleGlow: 0.1,
      cyanShift: 'translate(-4%, 6%) scale(0.95)', purpleShift: 'translate(4%, -5%) scale(0.92)', warmShift: 'translate(-6%, -4%) scale(1.12)'
    },
    '3': {
      space: 'cyan', label: '03 · THE LAB', warmGlow: 0, cyanGlow: 0.55, purpleGlow: 0.15,
      cyanShift: 'translate(-8%, 5%) scale(1.12)', purpleShift: 'translate(5%, -4%) scale(0.95)', warmShift: 'translate(0, 5%) scale(0.9)'
    },
    '4': {
      space: 'purple', label: '04 · THE HUMAN', warmGlow: 0.1, cyanGlow: 0.15, purpleGlow: 0.65,
      cyanShift: 'translate(5%, -4%) scale(0.94)', purpleShift: 'translate(-6%, -6%) scale(1.14)', warmShift: 'translate(4%, 4%) scale(1)'
    },
    '5': {
      space: 'cosmic', label: '05 · THE SIGNAL', warmGlow: 0, cyanGlow: 0.45, purpleGlow: 0.45,
      cyanShift: 'translate(-3%, 8%) scale(1.06)', purpleShift: 'translate(4%, 4%) scale(1.08)', warmShift: 'translate(0, 0) scale(0.92)'
    },
    '6': {
      space: 'dusk', label: '06 · THE EXPLORER', warmGlow: 0.45, cyanGlow: 0.1, purpleGlow: 0.5,
      cyanShift: 'translate(6%, -6%) scale(0.95)', purpleShift: 'translate(-4%, -8%) scale(1.1)', warmShift: 'translate(5%, -5%) scale(1.08)'
    }
  };

  let currentAct = 1;
  let hasInitializedAct = false;
  let whisperTimer = null;

  function showActWhisper(label, spaceTheme) {
    if (!actWhisper || !label) return;
    actWhisper.textContent = label;
    actWhisper.className = `act-transition-whisper whisper-${spaceTheme || 'cosmic'} visible`;

    if (whisperTimer) clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => {
      actWhisper.classList.remove('visible');
    }, 1150);
  }

  function updateActiveAct(actNumber) {
    const nextAct = Number(actNumber) || 1;

    // Update Navbar Number states
    navActs.forEach(nav => {
      nav.classList.toggle('active', nav.dataset.act === String(nextAct));
    });

    // Update Ambient Atmosphere Overlays
    const theme = actThemes[String(nextAct)] || actThemes['1'];
    if (hasInitializedAct && nextAct !== currentAct) {
      const dir = nextAct > currentAct ? 1 : -1;
      if (window.triggerActWarp) {
        window.triggerActWarp(dir, theme.space);
      }
      showActWhisper(theme.label, theme.space);
    } else if (window.setSpaceTheme) {
      window.setSpaceTheme(theme.space);
    }

    if (glowWarm) {
      glowWarm.style.opacity = theme.warmGlow;
      glowWarm.style.transform = theme.warmShift;
    }
    if (glowCyan) {
      glowCyan.style.opacity = theme.cyanGlow;
      glowCyan.style.transform = theme.cyanShift;
    }
    if (glowPurple) {
      glowPurple.style.opacity = theme.purpleGlow;
      glowPurple.style.transform = theme.purpleShift;
    }

    // Toggle Nav Scrolled Class
    if (nextAct > 1) {
      topNav.classList.add('nav-scrolled');
    } else {
      topNav.classList.remove('nav-scrolled');
    }

    currentAct = nextAct;
    hasInitializedAct = true;
  }

  // Top Scroll Progress Bar
  function updateScrollProgress() {
    if (!progressBar) return;
    const useContainer = window.innerWidth > 1024 && scrollContainer && scrollContainer.scrollHeight > scrollContainer.clientHeight;
    const scrollTop = useContainer ? scrollContainer.scrollTop : (window.scrollY || document.documentElement.scrollTop);
    const maxScroll = useContainer
      ? (scrollContainer.scrollHeight - scrollContainer.clientHeight)
      : (document.documentElement.scrollHeight - window.innerHeight);

    const percent = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    progressBar.style.width = `${percent.toFixed(1)}%`;
  }

  if (scrollContainer) {
    scrollContainer.addEventListener('scroll', updateScrollProgress, { passive: true });
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });

  // IntersectionObserver for entrance animations and active section tracking
  const observerOptions = {
    root: window.innerWidth > 1024 ? scrollContainer : null,
    threshold: 0.4
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        const actNum = entry.target.dataset.act;
        if (actNum) {
          updateActiveAct(actNum);
        }
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // Smooth Scroll Link Handling (plus Lab project deep-links & warp transitions)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const projectKey = this.dataset.jumpProject;
      if (projectKey && window.selectLabProject) {
        window.selectLabProject(projectKey);
      }

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const targetAct = Number(targetEl.dataset.act);
        if (targetAct && targetAct !== currentAct && window.triggerActWarp) {
          const theme = actThemes[String(targetAct)] || actThemes['1'];
          window.triggerActWarp(targetAct > currentAct ? 1 : -1, theme.space);
        }
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Act 05: Copy Email to Clipboard
  const btnCopyEmail = document.getElementById('btn-copy-email');
  if (btnCopyEmail) {
    btnCopyEmail.addEventListener('click', async () => {
      const email = 'prabhuhimani35@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        window.showToast('Copied email to clipboard!');
      } catch (err) {
        window.showToast('Email: prabhuhimani35@gmail.com');
      }
    });
  }

  // FormSubmit AJAX endpoint — delivers real emails directly to prabhuhimani35@gmail.com
  // After your first test submission on the live site, click "Activate Form" in the confirmation email from FormSubmit.
  // Tip: You can later replace the email below with the anonymous hash string FormSubmit includes in that email.
  const CONTACT_ENDPOINT = "https://formsubmit.co/ajax/prabhuhimani35@gmail.com";

  // Act 05: Contact Transmission Form
  const contactForm = document.getElementById('signal-contact-form');
  const contactStatus = document.getElementById('contact-form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Silently ignore spam bots that fill the hidden honeypot field
      const honeypot = contactForm.querySelector('input[name="_honey"]');
      if (honeypot && honeypot.value) {
        contactForm.reset();
        return;
      }

      const nameVal = (contactForm.elements['name']?.value || '').trim();
      const emailVal = (contactForm.elements['email']?.value || '').trim();
      const messageVal = (contactForm.elements['message']?.value || '').trim();

      if (!nameVal || !emailVal || !messageVal) {
        if (contactStatus) {
          contactStatus.style.display = '';
          contactStatus.className = 'form-live-status error';
          contactStatus.textContent = 'Please fill in your name, email, and message.';
        }
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;

      btn.innerHTML = '<span>TRANSMITTING...</span> <span class="signal-ping">⏳</span>';
      btn.disabled = true;

      if (contactStatus) {
        contactStatus.className = 'form-live-status';
        contactStatus.style.display = 'block';
        contactStatus.textContent = 'Transmitting message...';
      }

      try {
        const formData = new FormData(contactForm);
        formData.set('name', nameVal);
        formData.set('email', emailVal);
        formData.set('message', messageVal);
        formData.set('_subject', `Portfolio Transmission from ${nameVal}`);
        formData.set('_template', 'table');
        formData.set('_captcha', 'false');

        const response = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        const data = await response.json().catch(() => ({}));
        const isSuccess = response.ok && (data.success === true || data.success === 'true');
        const msgLower = String(data.message || '').toLowerCase();

        if (isSuccess) {
          contactForm.reset();
          if (contactStatus) {
            contactStatus.style.display = '';
            contactStatus.className = 'form-live-status success';
            contactStatus.textContent = 'Transmission received! Your message has been emailed to Himani. ✦';
          }
          window.showToast('Transmission sent! Himani will reply shortly. ✦', 4500);
        } else if (msgLower.includes('activat')) {
          if (contactStatus) {
            contactStatus.style.display = '';
            contactStatus.className = 'form-live-status error';
            contactStatus.textContent = 'One-time setup: FormSubmit sent an activation email to prabhuhimani35@gmail.com. Click "Activate Form" in that email to finish enabling live mail.';
          }
          window.showToast('Check prabhuhimani35@gmail.com to click Activate Form once!', 6000);
        } else {
          throw new Error(data.message || 'Transmission failed.');
        }
      } catch (err) {
        if (contactStatus) {
          contactStatus.style.display = '';
          contactStatus.className = 'form-live-status error';
          contactStatus.textContent = 'Could not send message right now. Please email directly at prabhuhimani35@gmail.com';
        }
        window.showToast('Transmission error. Direct email: prabhuhimani35@gmail.com', 5000);
      } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }
    });
  }

  // Act 05 / Global: Resume Modal & Download
  const resumeModal = document.getElementById('resume-modal');
  const resumeTriggers = [
    document.getElementById('btn-view-resume'),
    document.getElementById('nav-resume-btn'),
    document.getElementById('hero-resume-btn'),
    document.getElementById('drawer-resume-btn')
  ].filter(Boolean);
  const modalResumeClose = document.getElementById('modal-resume-close');
  const btnDownloadResumePdf = document.getElementById('btn-download-resume-pdf');

  resumeTriggers.forEach(triggerEl => {
    triggerEl.addEventListener('click', () => {
      if (triggerEl.id === 'drawer-resume-btn') {
        closeDrawer();
      }
      if (!resumeModal) return;
      if (window.ModalManager) {
        window.ModalManager.open(resumeModal, triggerEl);
      } else {
        resumeModal.classList.add('open');
        resumeModal.setAttribute('aria-hidden', 'false');
      }
    });
  });

  if (modalResumeClose && resumeModal) {
    modalResumeClose.addEventListener('click', () => {
      if (window.ModalManager) {
        window.ModalManager.close(resumeModal);
      } else {
        resumeModal.classList.remove('open');
        resumeModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) {
        if (window.ModalManager) {
          window.ModalManager.close(resumeModal);
        } else {
          resumeModal.classList.remove('open');
          resumeModal.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }

  if (btnDownloadResumePdf) {
    btnDownloadResumePdf.addEventListener('click', () => {
      // Generate clean printable resume window
      window.showToast('Preparing Resume PDF...');
      setTimeout(() => {
        window.print();
      }, 600);
    });
  }

  // Act 06: Identity Matrix Modals
  const identityCards = document.querySelectorAll('.identity-card');
  const identityModal = document.getElementById('identity-modal');
  const modalIdentityTitle = document.getElementById('modal-identity-title');
  const modalIdentityBody = document.getElementById('modal-identity-body');
  const modalIdentityClose = document.getElementById('modal-identity-close');

  const identityProfiles = {
    'engineer': {
      title: 'Engineer',
      tagline: 'Embedded systems, edge AI and frontend',
      icon: '♾️',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          Engineering to me is the disciplined translation of curiosity into high-leverage reality. Whether developing on-device ambient intelligence with TinyML (such as <strong>ARIA</strong>), creating responsive client web platforms, or synthesizing plant-based nanomaterials for resistive sensing, I focus on building systems that solve tangible problems cleanly and reliably.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--cyan); text-transform: uppercase; margin-bottom: 0.5rem;">Core Tenet</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;"><em>"Simplicity is prerequisite for reliability. Solve the fundamental friction before writing code."</em></p>
        </div>
      `
    },
    'artist': {
      title: 'Artist',
      tagline: 'Finding poise in pigments, geometry, and negative space',
      icon: '🎨',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          I believe every great engineer is secretly an artist. Working with watercolors, ink sketching, and digital interface design teaches a patient awareness of weight, balance, and human emotion. When building software interfaces, this aesthetic discipline ensures technology feels natural, inviting, and alive rather than sterile.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: #f472b6; text-transform: uppercase; margin-bottom: 0.5rem;">Favorite Mediums</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;">Botanical watercolors · Architectural ink sketches · Generative shaders</p>
        </div>
      `
    },
    'musician': {
      title: 'Musician',
      tagline: 'Resonance, acoustic harmonics, and structural cadence',
      icon: '🎵',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          Music and software share the same DNA: rhythm, recurring motifs, and elegant harmonic tension. Spending time with an acoustic guitar is my ultimate sanctuary for mental recalibration. The discipline of fingerpicking patterns translates directly into how I reason about asynchronous concurrency and audio DSP algorithms.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: #a855f7; text-transform: uppercase; margin-bottom: 0.5rem;">Current Exploration</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;">Acoustic indie fingerstyle & Web Audio API interactive synthesizers.</p>
        </div>
      `
    },
    'traveler': {
      title: 'Traveler',
      tagline: 'Wandering beyond horizons to find fresh perspective',
      icon: '↗️',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          Traveling strips away assumptions. Hiking alpine passes at sunrise or navigating quiet coastal Mediterranean alleys brings an acute humility: realizing how vast the planet is and how similar human aspirations remain everywhere. It inspired me to create <strong>Pictournic</strong> to capture meaningful spatial travel memories.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--warm-gold); text-transform: uppercase; margin-bottom: 0.5rem;">Travel Philosophy</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;"><em>"Collect moments, not things. Leave room for spontaneous detours."</em></p>
        </div>
      `
    },
    'experimenter': {
      title: 'Experimenter',
      tagline: 'Testing boundaries through rapid physical and digital prototyping',
      icon: '⚛️',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          I thrive at the messy, fertile frontier where theory meets empirical observation. Dismantling consumer electronics, synthesizing nanomaterials in wet labs, or training experimental small-parameter neural networks — the thrill of asking <em>"what happens if we try this?"</em> has driven me since childhood.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: #38bdf8; text-transform: uppercase; margin-bottom: 0.5rem;">Active Labs</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;">Photocatalysis green-routes & Multimodal voice stress analysis models.</p>
        </div>
      `
    },
    'human': {
      title: 'Human',
      tagline: 'Curiosity, empathy, friendships, and living mindfully',
      icon: '🤍',
      content: `
        <p style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.7; margin-bottom: 1.25rem;">
          Beneath all the technical projects, research publications, and lines of code is a person who loves tending to indoor tropical plants, watching schooling neon tetras in a quiet planted aquarium, drinking black coffee, and having midnight conversations about consciousness and the cosmos with close friends.
        </p>
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); padding: 1rem; border-radius: 8px;">
          <h5 style="font-family: var(--font-mono); font-size: 0.75rem; color: #f43f5e; text-transform: uppercase; margin-bottom: 0.5rem;">Daily Rituals</h5>
          <p style="font-size: 0.85rem; color: #fff; line-height: 1.5;">Watering monsteras · Journaling handwritten questions · Deep music listening</p>
        </div>
      `
    }
  };

  identityCards.forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.identity;
      const profile = identityProfiles[id];
      if (!profile || !identityModal) return;

      modalIdentityTitle.innerHTML = `${profile.icon} ${profile.title}`;
      modalIdentityBody.innerHTML = `
        <p style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--cyan); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 1.25rem;">${profile.tagline}</p>
        ${profile.content}
      `;

      if (window.ModalManager) {
        window.ModalManager.open(identityModal, card);
      } else {
        identityModal.classList.add('open');
        identityModal.setAttribute('aria-hidden', 'false');
      }
    });
  });

  if (modalIdentityClose && identityModal) {
    modalIdentityClose.addEventListener('click', () => {
      if (window.ModalManager) {
        window.ModalManager.close(identityModal);
      } else {
        identityModal.classList.remove('open');
        identityModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (identityModal) {
    identityModal.addEventListener('click', (e) => {
      if (e.target === identityModal) {
        if (window.ModalManager) {
          window.ModalManager.close(identityModal);
        } else {
          identityModal.classList.remove('open');
          identityModal.setAttribute('aria-hidden', 'true');
        }
      }
    });
  }

  // Keyboard navigation & global Escape handling
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(modal => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      });
      closeDrawer();
    }
  });

  // Initial trigger
  updateActiveAct(1);
  updateScrollProgress();
})();
