/* SkyFab — site behaviour. Animations use Motion (motion.dev). */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const ar = document.documentElement.lang === 'ar';
  const t = (en, arabic) => (ar ? arabic : en);
  const money = (n) => (ar ? `${n} ر.ق` : `QAR ${n}`);
  const M = window.Motion;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = Boolean(M) && !reduced;
  const spring = { type: 'spring', stiffness: 180, damping: 22 };

  // 1. Language (reload keeps the page logic simple)
  if (ar) {
    $$('[data-ar]').forEach((el) => { el.textContent = el.dataset.ar; });
    $$('[data-ar-placeholder]').forEach((el) => { el.placeholder = el.dataset.arPlaceholder; });
    $$('.price').forEach((el) => { el.textContent = money(el.dataset.qar); });
    $('#lang-toggle').textContent = 'EN';
    document.title = 'سكاي فاب — أسلوب حياة خليجي معاصر';
  }
  $('#lang-toggle').addEventListener('click', () => {
    store.set('skyfab_lang', ar ? 'en' : 'ar');
    const url = new URL(location.href);
    if (!url.searchParams.has('lang')) { location.reload(); return; }
    url.searchParams.delete('lang');
    location.replace(url);
  });

  // 2. Colour palettes
  const themes = { doha: '#8A1538', 'warm-earth': '#994525', luxury: '#6B1D2F', 'modern-corporate': '#1B365D', nature: '#234B35', minimal: '#141414', ocean: '#0D5C63', creative: '#5A2D82', 'soft-luxury': '#5C4033', fresh: '#1B6B56', elegant: '#4D5933' };
  Object.entries(themes).forEach(([id, colour]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.themeId = id;
    b.setAttribute('aria-label', `${id} palette`);
    b.className = 'w-8 h-8 rounded-full border-2 t-border';
    b.style.background = colour;
    b.addEventListener('click', () => { document.documentElement.dataset.theme = id; store.set('skyfab_theme', id); });
    $('#theme-list').append(b);
  });

  // 3. Navbar and progress
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#scroll-progress').style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    ['t-glass', 't-shadow'].forEach((c) => $('#navbar-shell').classList.toggle(c, scrollY > 40));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 4. Menu and bag overlays
  let open = null;
  let lastFocus = null;
  function show(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    open = el;
    document.body.style.overflow = 'hidden';
    $('button', el).focus();
    if (animated) M.animate(el, { opacity: [0, 1] }, { duration: 0.25 });
  }
  function hide() {
    if (!open) return;
    open.hidden = true;
    open = null;
    document.body.style.overflow = '';
    lastFocus?.focus({ preventScroll: true });
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  $$('[data-close], .menu-link').forEach((el) => el.addEventListener('click', hide));
  $('#menu-open').addEventListener('click', () => {
    show($('#menu'));
    if (animated) M.animate($$('.menu-link'), { opacity: [0, 1], y: [24, 0] }, { delay: M.stagger(0.06) });
  });
  $('#bag-open').addEventListener('click', () => {
    show($('#bag-drawer'));
    if (animated) M.animate($('.bag-panel'), { x: [ar ? '-100%' : '100%', '0%'] }, { type: 'spring', stiffness: 260, damping: 30 });
  });

  // 5. Shopping bag
  const products = Object.fromEntries($$('.add-bag-btn').map((b) => [b.dataset.id, { name: t(b.dataset.name, b.dataset.nameAr), price: Number(b.dataset.price) }]));
  let bag = {};
  try { bag = JSON.parse(store.get('skyfab_bag')) || {}; } catch (e) {}
  const entries = () => Object.entries(bag).filter(([id]) => products[id]);
  function renderBag() {
    const count = entries().reduce((n, [, q]) => n + q, 0);
    $('#bag-count').hidden = !count;
    $('#bag-count').textContent = count;
    $('#bag-total').textContent = money(entries().reduce((n, [id, q]) => n + q * products[id].price, 0));
    const rows = entries().map(([id, q]) => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between gap-4 rounded-md border t-border p-4';
      const info = document.createElement('span');
      info.textContent = `${products[id].name} × ${q} — ${money(q * products[id].price)}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 't-primary-text hover:underline';
      remove.textContent = t('Remove', 'حذف');
      remove.addEventListener('click', () => { delete bag[id]; renderBag(); });
      li.append(info, remove);
      return li;
    });
    if (!rows.length) {
      const li = document.createElement('li');
      li.className = 't-muted';
      li.textContent = t('Your bag is empty.', 'حقيبتك فارغة.');
      rows.push(li);
    }
    $('#bag-items').replaceChildren(...rows);
    store.set('skyfab_bag', JSON.stringify(bag));
  }
  $$('.add-bag-btn').forEach((btn) => btn.addEventListener('click', () => {
    bag[btn.dataset.id] = (bag[btn.dataset.id] || 0) + 1;
    renderBag();
    btn.textContent = t('Added ✓', 'تمت ✓');
    setTimeout(() => { btn.textContent = t('Add to Bag', 'أضف للحقيبة'); }, 1200);
    if (animated) M.animate('#bag-open', { scale: [1, 1.25, 1] }, { duration: 0.45 });
  }));
  $('#bag-request').addEventListener('click', () => {
    if (entries().length) $('#contact-message').value = t('I would like to order: ', 'أرغب في طلب: ') + entries().map(([id, q]) => `${q} × ${products[id].name}`).join(', ');
    hide();
  });
  renderBag();

  // 6. Product filter
  $$('[data-filter]').forEach((chip) => chip.addEventListener('click', () => {
    $$('[data-filter]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    $$('.product').forEach((p) => { p.hidden = chip.dataset.filter !== 'all' && p.dataset.category !== chip.dataset.filter; });
    const shown = $$('.product').filter((p) => !p.hidden);
    if (animated) M.animate(shown, { opacity: [0, 1], y: [24, 0] }, { delay: M.stagger(0.06), ...spring });
  }));

  // 7. Lifestyle slider (scrollLeft is negative in right-to-left)
  const slider = $('#slider');
  const step = () => slider.firstElementChild.offsetWidth + 24;
  $('#slide-next').addEventListener('click', () => slider.scrollBy({ left: ar ? -step() : step(), behavior: 'smooth' }));
  $('#slide-prev').addEventListener('click', () => slider.scrollBy({ left: ar ? step() : -step(), behavior: 'smooth' }));
  slider.addEventListener('scroll', () => {
    const max = slider.scrollWidth - slider.clientWidth;
    const ratio = max > 0 ? Math.abs(slider.scrollLeft) / max : 0;
    $('#slide-bar').style.width = `${16.7 + ratio * 83.3}%`;
  }, { passive: true });

  // 8. Seasons
  $$('[data-season]').forEach((tab) => tab.addEventListener('click', () => {
    $$('[data-season]').forEach((x) => x.setAttribute('aria-selected', String(x === tab)));
    const title = t(tab.dataset.title, tab.dataset.titleAr);
    $('#season-title').textContent = title;
    $('#season-desc').textContent = t(tab.dataset.desc, tab.dataset.descAr);
    $('#season-img').src = tab.dataset.img;
    $('#season-img').alt = title;
    if (animated) M.animate('#season-img', { opacity: [0, 1], scale: [1.08, 1] }, { duration: 0.7 });
  }));

  // 9. Forms. Set data-endpoint on a form (Formspree, your API, …) to really send it.
  const val = (id) => $(`#${id}`).value.trim();
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  function wireForm(id, feedback, validate, success) {
    const form = $(`#${id}`);
    const out = $(`#${feedback}`);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = validate();
      if (error) { out.textContent = error; return; }
      if (form.dataset.endpoint) {
        const body = new FormData();
        $$('input, select, textarea', form).forEach((f) => body.append(f.id.replace(/^\w+-/, ''), f.value));
        try {
          const res = await fetch(form.dataset.endpoint, { method: 'POST', body, headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(res.status);
        } catch (err) { out.textContent = t('Something went wrong. Please try again.', 'حدث خطأ. حاول مرة أخرى.'); return; }
      }
      out.textContent = success;
      form.reset();
    });
  }
  wireForm('contact-form', 'contact-feedback',
    () => (val('contact-name') && isEmail(val('contact-email')) && val('contact-message') ? '' : t('Please add your name, a valid email and a message.', 'يرجى إدخال الاسم وبريد صحيح ورسالة.')),
    t('Thank you. We will be in touch soon.', 'شكراً لك. سنتواصل معك قريباً.'));
  wireForm('newsletter-form', 'newsletter-feedback',
    () => (isEmail(val('newsletter-email')) ? '' : t('Please enter a valid email.', 'يرجى إدخال بريد صحيح.')),
    t('Thank you for joining.', 'شكراً لانضمامك.'));

  if (!animated) return;

  // 10. Motion. Headlines: words rise out of a mask
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', words.join(' '));
    el.replaceChildren();
    const inners = words.map((word, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'word';
      outer.setAttribute('aria-hidden', 'true');
      inner.textContent = word;
      inner.style.transform = 'translateY(110%)';
      outer.append(inner);
      el.append(outer, i < words.length - 1 ? ' ' : '');
      return inner;
    });
    const stop = M.inView(el, () => {
      M.animate(inners, { y: ['110%', '0%'] }, { ...spring, delay: M.stagger(0.07) });
      stop();
    });
  });

  // Cards and blocks enter one after another
  const targets = $$('[data-card], .reveal-on-scroll, .faq, .orbit > *');
  targets.forEach((el) => { el.style.opacity = 0; });
  const io = new IntersectionObserver((list) => {
    const seen = list.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!seen.length) return;
    seen.forEach((el) => io.unobserve(el));
    M.animate(seen, { opacity: [0, 1], y: [48, 0] }, { ...spring, delay: M.stagger(0.08) });
  }, { threshold: 0.1 });
  targets.forEach((el) => io.observe(el));

  M.scroll(M.animate('#hero-img', { y: ['0%', '12%'] }, { ease: 'linear' }), { target: $('#home'), offset: ['start start', 'end start'] });

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Cards lift and tilt toward the cursor
  $$('[data-card]').forEach((card) => {
    const tilt = card.dataset.card === 'flat' ? 0 : 6;
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      M.animate(card, { rotateX: (0.5 - y) * tilt, rotateY: (x - 0.5) * tilt, y: -8, transformPerspective: 1000 }, spring);
    });
    card.addEventListener('pointerleave', () => M.animate(card, { rotateX: 0, rotateY: 0, y: 0 }, spring));
  });
})();
