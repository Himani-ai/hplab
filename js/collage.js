/**
 * Collage, Polaroid Interactivity & Lightbox Manager
 * Handles Act 02 vintage memories, Act 04 Human category filtering, and image lightbox.
 */
(function () {
  // Lightbox elements
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('modal-lightbox-close');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');

  // Open Lightbox
  function openLightbox(src, title, desc, triggerEl) {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxTitle.textContent = title || '';
    lightboxDesc.textContent = desc || '';
    if (window.ModalManager) {
      window.ModalManager.open(lightboxModal, triggerEl);
    } else {
      lightboxModal.classList.add('open');
      lightboxModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Close Lightbox
  function closeLightbox() {
    if (!lightboxModal) return;
    if (window.ModalManager) {
      window.ModalManager.close(lightboxModal);
    } else {
      lightboxModal.classList.remove('open');
      lightboxModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  function bindActivate(el, handler) {
    if (!el) return;
    el.addEventListener('click', handler);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  }

  // Act 04: Human Category Filter Pills
  const categoryPills = document.querySelectorAll('.category-pill');
  const mosaicItems = document.querySelectorAll('.mosaic-item');

  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;

      // Update active pill & aria-pressed state
      categoryPills.forEach(p => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-pressed', 'true');

      // Filter mosaic items
      mosaicItems.forEach(item => {
        const itemCat = item.dataset.category;
        if (filter === 'all' || itemCat === filter) {
          item.classList.remove('dimmed');
          if (filter !== 'all') {
            item.classList.add('highlighted');
          } else {
            item.classList.remove('highlighted');
          }
        } else {
          item.classList.add('dimmed');
          item.classList.remove('highlighted');
        }
      });
    });
  });

  // Attach Lightbox triggers to Act 04 Mosaic Items
  document.querySelectorAll('.polaroid-frame').forEach(frame => {
    bindActivate(frame, () => {
      const img = frame.querySelector('.mosaic-img');
      const title = frame.dataset.imgTitle || 'Memory Snapshot';
      const caption = frame.dataset.caption || '';
      if (img) {
        openLightbox(img.src, title, caption, frame);
      }
    });
  });

  // Attach Lightbox triggers to Act 02 Polaroids (if photo exists)
  document.querySelectorAll('.act-origin .polaroid-card').forEach(card => {
    const img = card.querySelector('.polaroid-img');
    const caption = card.querySelector('.polaroid-caption');
    if (img) {
      bindActivate(card, () => {
        openLightbox(
          img.src,
          caption ? caption.textContent.toUpperCase() : 'Origin Memory',
          'A glimpse into early curiosity, tinkering, and lifelong wonders.',
          card
        );
      });
    }
  });

  // Act 02: Interactive Vintage Book Spines
  const bookSpines = document.querySelectorAll('.book-spine');
  const bookInsights = {
    'technology': 'Technology: Dismantled my first transistor radio at 7. Today, building distributed AI and novel material synthesis.',
    'art': 'Art: Watercolor, ink, and visual balance. Designing software is as much about aesthetics and soul as it is about syntax.',
    'music': 'Music: Acoustic guitar fingerpicking and synthesized frequency modulations keep my creative instincts sharp.',
    'travel': 'Travel: From Himalayan trails to Mediterranean coastlines — the world is the greatest university.'
  };

  bookSpines.forEach(book => {
    bindActivate(book, () => {
      const key = book.dataset.book;
      const text = bookInsights[key] || 'Endless curiosity.';
      if (window.showToast) {
        window.showToast(text, 4500);
      }
    });
  });
})();
