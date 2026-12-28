/* Maison Véra — site behaviour. Animations use Motion (motion.dev). */
(function () {
  // 1. 10-Theme System
  const themes = [
    { id: 'warm-earth', name: 'Warm Earth', p: '#994525', a: '#526350' },
    { id: 'luxury', name: 'Luxury', p: '#6B1D2F', a: '#B38E4C' },
    { id: 'modern-corporate', name: 'Corporate', p: '#1B365D', a: '#C85A17' },
    { id: 'nature', name: 'Nature', p: '#234B35', a: '#A85766' },
    { id: 'minimal', name: 'Minimal', p: '#141414', a: '#6E675F' },
    { id: 'ocean', name: 'Ocean', p: '#0D5C63', a: '#C7523A' },
    { id: 'creative', name: 'Creative', p: '#5A2D82', a: '#A67500' },
    { id: 'soft-luxury', name: 'Soft Luxury', p: '#5C4033', a: '#A36368' },
    { id: 'fresh', name: 'Fresh', p: '#1B6B56', a: '#2B2D2F' },
    { id: 'elegant', name: 'Elegant', p: '#4D5933', a: '#8C7751' }
  ];

  const themeListEl = document.getElementById('theme-list');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themePopover = document.getElementById('theme-popover');
  const activeThemeLabel = document.getElementById('active-theme-label');

  function applyTheme(id) {
    const found = themes.find(t => t.id === id) || themes[0];
    document.documentElement.setAttribute('data-theme', found.id);
    if (activeThemeLabel) activeThemeLabel.textContent = found.name;
    try { localStorage.setItem('maison_vera_theme', found.id); } catch (e) {}
    document.querySelectorAll('.theme-option-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.themeId === found.id ? 'true' : 'false');
      btn.style.borderColor = btn.dataset.themeId === found.id ? 'var(--t-primary)' : 'var(--t-border)';
    });
  }

  themes.forEach(t => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.themeId = t.id;
    btn.className = 'theme-option-btn flex items-center gap-2 rounded-md border p-2 text-left text-body-sm transition-colors hover:opacity-85';
    btn.innerHTML = `<span class="flex shrink-0"><span class="w-3.5 h-3.5 rounded-full" style="background:${t.p}"></span><span class="w-3.5 h-3.5 rounded-full -ml-1 border border-white" style="background:${t.a}"></span></span><span class="truncate">${t.name}</span>`;
    btn.addEventListener('click', () => {
      applyTheme(t.id);
      themePopover.hidden = true;
      themeToggleBtn.setAttribute('aria-expanded', 'false');
    });
    themeListEl.appendChild(btn);
  });

  try {
    const saved = localStorage.getItem('maison_vera_theme');
    if (saved) applyTheme(saved);
    else applyTheme('warm-earth');
  } catch (e) { applyTheme('warm-earth'); }

  themeToggleBtn.addEventListener('click', () => {
    const next = !themePopover.hidden;
    themePopover.hidden = next;
    themeToggleBtn.setAttribute('aria-expanded', String(!next));
  });
  document.getElementById('close-theme-popover').addEventListener('click', () => {
    themePopover.hidden = true;
    themeToggleBtn.setAttribute('aria-expanded', 'false');
  });

  document.addEventListener('click', (e) => {
    if (!themePopover.hidden && !themePopover.parentElement.contains(e.target)) {
      themePopover.hidden = true;
      themeToggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // 2. Scroll Progress & Sticky Glass Navbar
  const progressBar = document.getElementById('scroll-progress');
  const navbarShell = document.getElementById('navbar-shell');
  const navbarBrand = document.getElementById('navbar-brand');
  const navLinks = document.querySelectorAll('.nav-link');

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;

    if (scrollTop > 48) {
      navbarShell.classList.add('t-glass', 't-border', 'border', 't-shadow');
      navbarBrand.classList.remove('text-on-primary');
      navLinks.forEach(l => {
        l.classList.remove('text-on-primary/90', 'hover:text-on-primary');
      });
    } else {
      navbarShell.classList.remove('t-glass', 't-border', 'border', 't-shadow');
      navbarBrand.classList.add('text-on-primary');
      navLinks.forEach(l => {
        l.classList.add('text-on-primary/90', 'hover:text-on-primary');
      });
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Overlays (menu, bag, story, lightbox): scroll lock, Escape, backdrop, focus
  const M = window.Motion;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = Boolean(M) && !reduced;
  let openOverlay = null;
  let lastFocus = null;
  function showOverlay(el, panel, from) {
    lastFocus = document.activeElement;
    el.hidden = false;
    openOverlay = el;
    document.body.style.overflow = 'hidden';
    el.querySelector('button')?.focus();
    if (animated) {
      M.animate(el, { opacity: [0, 1] }, { duration: 0.25 });
      if (panel) M.animate(panel, from, { type: 'spring', stiffness: 260, damping: 28 });
    }
  }
  function hideOverlay() {
    if (!openOverlay) return;
    openOverlay.hidden = true;
    openOverlay = null;
    document.body.style.overflow = '';
    lastFocus?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    hideOverlay();
    themePopover.hidden = true;
    themeToggleBtn.setAttribute('aria-expanded', 'false');
  });

  const mobileOverlay = document.getElementById('mobile-menu-overlay');
  document.getElementById('mobile-menu-open').addEventListener('click', () => {
    showOverlay(mobileOverlay);
    if (animated) M.animate(mobileOverlay.querySelectorAll('nav a'), { opacity: [0, 1], x: [-24, 0] }, { delay: M.stagger(0.05) });
  });
  document.getElementById('mobile-menu-close').addEventListener('click', hideOverlay);
  document.querySelectorAll('.mobile-nav-link').forEach(link => link.addEventListener('click', hideOverlay));

  // 5. Collections Horizontal Scroll
  const track = document.getElementById('collections-track');
  document.getElementById('col-prev').addEventListener('click', () => track.scrollBy({ left: -520, behavior: 'smooth' }));
  document.getElementById('col-next').addEventListener('click', () => track.scrollBy({ left: 520, behavior: 'smooth' }));

  // 6. Trending Category Filter
  document.querySelectorAll('.trending-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      document.querySelectorAll('.trending-filter-btn').forEach(b => {
        const active = b === btn;
        b.setAttribute('aria-pressed', String(active));
        b.classList.toggle('t-primary-btn', active);
        b.classList.toggle('t-surface', !active);
        b.classList.toggle('t-border', !active);
        b.classList.toggle('border', !active);
      });
      document.querySelectorAll('.trending-card').forEach(card => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
      if (animated) M.animate([...document.querySelectorAll('.trending-card')].filter(c => !c.hidden), { opacity: [0, 1], y: [24, 0] }, { delay: M.stagger(0.07), type: 'spring', stiffness: 200, damping: 22 });
    });
  });

  // 7. Editorial Story Modal
  const stories = {
    kyoto: { cat: 'Couture & Drape · 7 min read', title: 'The Architecture of Bias-Cut Silk: Inside Our Paris Salon', body: 'In our Rue de l’Université atelier, head patternmakers drape liquid mulberry satin directly on the form at a 45-degree bias. Rather than relying on rigid boning, each seam follows natural movement, creating evening dresses that feel weightless from dusk until midnight.' },
    puglia: { cat: 'Skincare Lab · 5 min read', title: 'Cold-Pressed Camellia & Barrier Repair', body: 'Harvested in late autumn and cold-pressed below 28°C, our white camellia seed oil retains delicate fatty acids and polyphenols. Paired with triple-weight hyaluronic acid, it restores the skin’s lipid barrier overnight without heaviness.' },
    normandy: { cat: 'Leathercraft · 4 min read', title: 'Saddle Stitch & Patina: Florence Tannery Notes', body: 'Using vegetable tannins drawn from chestnut and mimosa bark, our Florentine artisans hand-finish every calfskin tote with waxed linen thread—ensuring the leather deepens into a warm amber patina over years of daily wear.' },
    engadin: { cat: 'Evening Rituals · 6 min read', title: 'The Five-Minute Facial Gua Sha & Oil Ritual', body: 'Warm three drops of botanical elixir between the palms, then glide a chilled rose quartz stone upward along the jawline and cheekbones to release tension and awaken morning radiance.' }
  };
  const storyModal = document.getElementById('story-modal');
  document.querySelectorAll('.read-story-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = stories[btn.dataset.story];
      if (!s) return;
      document.getElementById('story-modal-cat').textContent = s.cat;
      document.getElementById('story-modal-title').textContent = s.title;
      document.getElementById('story-modal-body').textContent = s.body;
      showOverlay(storyModal, storyModal.firstElementChild, { scale: [0.92, 1], y: [30, 0] });
    });
  });
  document.getElementById('story-close').addEventListener('click', hideOverlay);
  storyModal.addEventListener('click', (e) => { if (e.target === storyModal) hideOverlay(); });

  // 8. Lightbox
  const lightbox = document.getElementById('lightbox-modal');
  document.querySelectorAll('.lightbox-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('lightbox-img').src = btn.dataset.lightbox;
      document.getElementById('lightbox-img').alt = btn.dataset.caption;
      document.getElementById('lightbox-caption').textContent = btn.dataset.caption;
      showOverlay(lightbox, document.getElementById('lightbox-img'), { scale: [0.9, 1] });
    });
  });
  document.getElementById('lightbox-close').addEventListener('click', hideOverlay);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) hideOverlay(); });

  // 9. Cinematic Video Play/Pause
  const cinemaVisual = document.getElementById('cinema-visual');
  const playToggle = document.getElementById('video-play-toggle');
  let isPlaying = true;
  playToggle.addEventListener('click', () => {
    isPlaying = !isPlaying;
    cinemaVisual.classList.toggle('video-paused', !isPlaying);
    document.getElementById('video-play-icon').textContent = isPlaying ? 'pause' : 'play_arrow';
    document.getElementById('video-play-label').textContent = isPlaying ? 'Pause Film' : 'Play Film';
  });

  // 10. Experiences Interactive Selector
  const experiencesData = [
    { img: 'assets/img/atelier.jpg', meta: 'By Appointment · Rue de l’Université', title: 'Paris Private Dress Salon', desc: 'One-on-one tailoring and silk gown fittings with our head seamstresses in our sunlit Parisian salon.' },
    { img: 'assets/img/ritual.jpg', meta: '60 Minutes · Private Suite', title: 'Bespoke Facial & Gua Sha Suite', desc: 'Lymphatic sculpting, cold-pressed camellia infusions, and personalized barrier-repair regimens.' },
    { img: 'assets/img/slip.jpg', meta: 'Seasonal Preview · Paris & Milan', title: 'Solstice Silk Capsule Preview', desc: 'Private viewing of our upcoming bias-cut evening dresses and cashmere coats before public release.' },
    { img: 'assets/img/serum.jpg', meta: 'Small Group · 8 Guests Max', title: 'Botanical Formulation Workshop', desc: 'Blend your own custom botanical facial oil alongside our Milanese apothecary chemists.' }
  ];
  document.querySelectorAll('.exp-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const item = experiencesData[Number(tab.dataset.exp)];
      document.querySelectorAll('.exp-tab').forEach(t => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.classList.toggle('t-surface', active);
        t.classList.toggle('t-border', active);
        t.classList.toggle('t-shadow', active);
        t.classList.toggle('border-transparent', !active);
      });
      const preview = document.getElementById('exp-preview-img');
      preview.src = item.img;
      preview.alt = item.title;
      if (animated) M.animate(preview, { opacity: [0, 1], scale: [1.08, 1] }, { duration: 0.6 });
      document.getElementById('exp-preview-meta').textContent = item.meta;
      document.getElementById('exp-preview-title').textContent = item.title;
      document.getElementById('exp-preview-desc').textContent = item.desc;
    });
  });

  // 11. Shopping bag
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem('maison_vera_bag')) || []; } catch (e) {}
  const bagDrawer = document.getElementById('bag-drawer');
  const bagPanel = bagDrawer.querySelector('.bag-panel');
  const bagStatus = document.getElementById('bag-status');
  function renderBag() {
    const count = bag.reduce((n, i) => n + i.qty, 0);
    const total = bag.reduce((n, i) => n + i.qty * i.price, 0);
    const badge = document.getElementById('bag-count');
    badge.hidden = count === 0;
    badge.textContent = count;
    bagStatus.textContent = `Curated Bag: ${count} item${count === 1 ? '' : 's'}`;
    document.getElementById('bag-total').textContent = `€${total}`;
    const list = document.getElementById('bag-items');
    list.replaceChildren(...bag.map((item) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-4 rounded-md border t-border p-4';
      const info = document.createElement('div');
      info.textContent = `${item.name} × ${item.qty} — €${item.qty * item.price}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 't-primary-text hover:underline';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => { bag = bag.filter(i => i !== item); renderBag(); });
      li.append(info, remove);
      return li;
    }));
    if (!bag.length) {
      const li = document.createElement('li');
      li.className = 't-muted';
      li.textContent = 'Your bag is empty.';
      list.append(li);
    }
    try { localStorage.setItem('maison_vera_bag', JSON.stringify(bag)); } catch (e) {}
  }
  document.querySelectorAll('.add-bag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = bag.find(i => i.name === btn.dataset.product);
      if (found) found.qty += 1;
      else bag.push({ name: btn.dataset.product, price: Number(btn.dataset.price), qty: 1 });
      renderBag();
      btn.textContent = 'Added ✓';
      setTimeout(() => { btn.textContent = 'Add to Bag'; }, 1200);
      if (animated) M.animate('#bag-open', { scale: [1, 1.3, 1] }, { duration: 0.45 });
    });
  });
  document.getElementById('bag-open').addEventListener('click', () => showOverlay(bagDrawer, bagPanel, { x: ['100%', '0%'] }));
  bagDrawer.querySelectorAll('[data-bag-close]').forEach(el => el.addEventListener('click', hideOverlay));
  document.getElementById('bag-request').addEventListener('click', () => {
    if (bag.length) document.getElementById('contact-message').value = 'I would like to order: ' + bag.map(i => `${i.qty} × ${i.name}`).join(', ');
    hideOverlay();
  });
  renderBag();

  // 12. Testimonials Carousel
  const testimonials = [
    { quote: '“The bias-cut silk dress drapes like liquid light, and the botanical serum transformed my evening skincare ritual.”', name: 'Elena Vance', role: 'Fashion Editor · Zurich', avatar: 'assets/img/avatar-elena.svg' },
    { quote: '“Rarely does a fashion house balance couture tailoring with such clean, restorative skincare formulations.”', name: 'Marcus Lindqvist', role: 'Creative Director · Stockholm', avatar: 'assets/img/avatar-marcus.svg' }
  ];
  let testIdx = 0;
  function renderTestimonial() {
    if (animated) M.animate('#testimonial-quote', { opacity: [0, 1], y: [16, 0] }, { duration: 0.5 });
    const t = testimonials[testIdx];
    document.getElementById('testimonial-quote').textContent = t.quote;
    document.getElementById('testimonial-name').textContent = t.name;
    document.getElementById('testimonial-role').textContent = t.role;
    document.getElementById('testimonial-avatar').src = t.avatar;
    document.getElementById('testimonial-avatar').alt = t.name;
  }
  document.getElementById('test-prev').addEventListener('click', () => {
    testIdx = (testIdx - 1 + testimonials.length) % testimonials.length;
    renderTestimonial();
  });
  document.getElementById('test-next').addEventListener('click', () => {
    testIdx = (testIdx + 1) % testimonials.length;
    renderTestimonial();
  });

  // 13. Forms. Set data-endpoint on a form (Formspree, your API, …) to really send it.
  function wireForm(id, feedbackId, validate, success) {
    const form = document.getElementById(id);
    const fb = document.getElementById(feedbackId);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = validate();
      if (error) { fb.textContent = error; return; }
      const message = success();
      if (form.dataset.endpoint) {
        const body = new FormData();
        form.querySelectorAll('input, select, textarea').forEach(f => body.append(f.id.replace(/^\w+-/, ''), f.value));
        try {
          const res = await fetch(form.dataset.endpoint, { method: 'POST', body, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(res.status);
        } catch (err) { fb.textContent = 'Something went wrong. Please try again.'; return; }
      }
      fb.textContent = message;
      form.reset();
    });
  }
  const val = (id) => document.getElementById(id).value.trim();
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  wireForm('newsletter-form', 'newsletter-feedback',
    () => isEmail(val('newsletter-email')) ? '' : 'Please enter a valid email address.',
    () => 'Thank you. Your fortnightly dispatch subscription is confirmed.');
  wireForm('contact-form', 'contact-feedback',
    () => val('contact-name') && isEmail(val('contact-email')) && val('contact-message') ? '' : 'Please complete your name, valid email, and message.',
    () => `Thank you, ${val('contact-name')}. Our Paris concierge will respond within 24 hours.`);

  // 14. Shop the Look
  document.querySelectorAll('[data-spot]').forEach(spot => {
    spot.addEventListener('click', () => {
      document.querySelectorAll('[data-spot], [data-spot-row]').forEach(el => el.classList.remove('is-active'));
      spot.classList.add('is-active');
      const row = document.querySelector(`[data-spot-row="${spot.dataset.spot}"]`);
      row.classList.add('is-active');
      row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    });
  });

  if (!animated) return;
  initMotion();

  function initMotion() {
    const spring = { type: 'spring', stiffness: 180, damping: 22 };

    // Headlines: words rise out of a mask
    document.querySelectorAll('[data-split]').forEach(el => {
      const words = el.textContent.trim().split(/\s+/);
      el.setAttribute('aria-label', words.join(' '));
      el.replaceChildren();
      const inners = words.map((w, i) => {
        const outer = document.createElement('span');
        const inner = document.createElement('span');
        outer.className = 'word';
        outer.setAttribute('aria-hidden', 'true');
        inner.textContent = w;
        inner.style.transform = 'translateY(110%)';
        outer.append(inner);
        el.append(outer, i < words.length - 1 ? ' ' : '');
        return inner;
      });
      const stop = M.inView(el, () => {
        M.animate(inners, { y: ['110%', '0%'] }, { ...spring, delay: M.stagger(0.06) });
        stop();
      });
    });

    // Cards and blocks: enter one after another
    const targets = document.querySelectorAll('[data-card]:not(#home *), .reveal-on-scroll, .faq');
    targets.forEach(el => { el.style.opacity = 0; });
    let queue = [];
    const io = new IntersectionObserver((entries) => {
      entries.filter(e => e.isIntersecting).forEach(e => { queue.push(e.target); io.unobserve(e.target); });
      if (!queue.length) return;
      M.animate(queue, { opacity: [0, 1], y: [48, 0] }, { ...spring, delay: M.stagger(0.09) });
      queue = [];
    }, { threshold: 0.12 });
    targets.forEach(el => io.observe(el));

    // Scroll-linked: hero parallax, timeline line
    M.scroll(M.animate('#hero-bg-img', { y: ['0%', '14%'] }, { ease: 'linear' }), { target: document.getElementById('home'), offset: ['start start', 'end start'] });
    M.scroll(M.animate('#ritual-line', { scaleX: [0, 1] }, { ease: 'linear' }), { target: document.getElementById('ritual'), offset: ['start end', 'center center'] });

    // Stats count up
    document.querySelectorAll('[data-count]').forEach(el => {
      const stop = M.inView(el, () => {
        M.animate(0, Number(el.dataset.count), { duration: 1.6, ease: 'easeOut', onUpdate: v => { el.textContent = Math.round(v) + el.dataset.suffix; } });
        stop();
      });
    });

    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    // Cards: spring lift and tilt toward the cursor
    document.querySelectorAll('[data-card]').forEach(card => {
      const max = card.dataset.card === 'flat' ? 0 : 6;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        M.animate(card, { rotateX: (0.5 - py) * max, rotateY: (px - 0.5) * max, y: -8, transformPerspective: 1000 }, spring);
      });
      card.addEventListener('pointerleave', () => M.animate(card, { rotateX: 0, rotateY: 0, y: 0 }, spring));
    });

    // Buttons lean toward the cursor
    document.querySelectorAll('.btn-fx').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        M.animate(btn, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.3 }, spring);
      });
      btn.addEventListener('pointerleave', () => M.animate(btn, { x: 0, y: 0 }, spring));
    });
  }
})();
