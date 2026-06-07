/* ═══════════════════════════════════════
   NCC SRPTC · main.js
   ═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Nav scroll behaviour ── */
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  /* ── Mobile nav toggle ── */
  const toggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  toggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  // Close on link click
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ── Active nav link on scroll ── */
  const sections = document.querySelectorAll('section[id], div[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => observer.observe(s));

  /* ── Reveal animations ── */
  const revealEls = document.querySelectorAll('.reveal, .reveal-l, .reveal-r');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObs.observe(el));

  /* ── Stat counter animation ── */
  function animateCount(el) {
    const raw = el.textContent.replace(/\D/g, '');
    const target = parseInt(raw, 10);
    if (isNaN(target)) return;
    const sup = el.querySelector('sup');
    const supText = sup ? sup.textContent : '';
    let current = 0;
    const duration = 1500;
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      current = Math.round(ease * target);
      el.textContent = current;
      if (supText && sup) {
        const newSup = document.createElement('sup');
        newSup.textContent = supText;
        el.appendChild(newSup);
      }
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const statsObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.stat-num').forEach(animateCount);
        statsObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  const statsStrip = document.querySelector('.stats-strip');
  if (statsStrip) statsObs.observe(statsStrip);

  /* ── Gallery filter ── */
  const filterBtns = document.querySelectorAll('.gf-btn');
  const galleryItems = document.querySelectorAll('.gal-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      galleryItems.forEach(item => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.style.display = show ? 'block' : 'none';
        if (show) {
          item.style.animation = 'none';
          item.offsetHeight; // reflow
          item.style.animation = 'fadeIn 0.4s ease';
        }
      });
    });
  });

  /* ── Lightbox ── */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');

  let currentIndex = 0;
  const visibleItems = () => [...galleryItems].filter(i => i.style.display !== 'none');

  function openLightbox(index) {
    const items = visibleItems();
    if (!items[index]) return;
    currentIndex = index;
    const img = items[index].querySelector('img');
    const cap = items[index].querySelector('.gal-title');
    if (img && lbImg) { lbImg.src = img.src; lbImg.alt = img.alt; }
    if (lbCaption) lbCaption.textContent = cap?.textContent || '';
    lightbox?.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.addEventListener('keydown', e => { if (e.key === 'Enter') openLightbox(i); });
  });

  lbClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  lbPrev?.addEventListener('click', () => openLightbox((currentIndex - 1 + visibleItems().length) % visibleItems().length));
  lbNext?.addEventListener('click', () => openLightbox((currentIndex + 1) % visibleItems().length));
  document.addEventListener('keydown', e => {
    if (!lightbox?.hasAttribute('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lbPrev?.click();
      if (e.key === 'ArrowRight') lbNext?.click();
    }
  });

  function closeLightbox() {
    lightbox?.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  /* ── Image error fallback — show placeholder ── */
  document.querySelectorAll('.gal-item img').forEach(img => {
    img.addEventListener('error', () => {
      const item = img.closest('.gal-item');
      if (!item) return;
      const cap = item.querySelector('.gal-title')?.textContent || 'Photo';
      const ph = document.createElement('div');
      ph.className = 'gal-placeholder';
      ph.innerHTML = `<span class="ph-icon">🪖</span><span class="ph-text">${cap}</span>`;
      img.style.display = 'none';
      item.insertBefore(ph, img);
    });
  });

  // Also handle other images
  document.querySelectorAll('.about-img-main, .about-img-pair img, .catc-img-main, .catc-img-sm, .day-card-img, .service-card-img, .op-photo').forEach(img => {
    img.addEventListener('error', () => { img.style.display = 'none'; });
  });

});

// Fade-in keyframe via JS injection (simpler than adding to CSS)
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
  .nav-links a.active { color: var(--gold); }
`;
document.head.appendChild(style);
