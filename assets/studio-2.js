// DevFoundy 2.0 — homepage motion and product discovery. No dependencies.
(() => {
  window.__df2 = true;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* Header gains a heavier rule once the page scrolls. */
  const header = document.querySelector('body > header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Scroll reveals. Content is visible by default; this only animates it in. */
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* Hero field: a grid of small rules that turn into orange asterisks near the pointer. */
  const canvas = document.querySelector('.lead-field');
  const hero = canvas?.closest('.studio-lead');
  if (canvas && hero) {
    const ctx = canvas.getContext('2d');
    const gap = 30;
    let width = 0, height = 0, dpr = 1, pointer = null, frame = 0, visible = true;
    const colour = name => getComputedStyle(document.body).getPropertyValue(name).trim();
    let rule = '#cbc7bc', orange = '#fb633e';

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      width = box.width; height = box.height;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      rule = colour('--studio-rule') || rule;
      orange = colour('--studio-orange') || orange;
      draw();
    };

    const star = (x, y, r, angle) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-r * 0.17, -r, r * 0.34, r * 2); }
      ctx.restore();
    };

    function draw() {
      frame = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const radius = 150;
      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const d = pointer ? Math.hypot(x - pointer.x, y - pointer.y) : Infinity;
          if (d < radius) {
            const t = 1 - d / radius;
            ctx.fillStyle = orange;
            ctx.globalAlpha = 0.25 + t * 0.75;
            star(x, y, 2 + t * 5, t * 0.9);
          } else {
            ctx.globalAlpha = 0.9;
            ctx.fillStyle = rule;
            ctx.fillRect(x - 2.5, y - 0.5, 5, 1);
            ctx.fillRect(x - 0.5, y - 2.5, 1, 5);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    const schedule = () => { if (!frame && visible) frame = requestAnimationFrame(draw); };
    const print = hero.querySelector('.desktop-print img');

    if (finePointer.matches && !reduced.matches) {
      hero.addEventListener('pointermove', event => {
        const box = canvas.getBoundingClientRect();
        pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
        schedule();
        if (print) {
          const hb = hero.getBoundingClientRect();
          const nx = (event.clientX - hb.left) / hb.width - 0.5;
          const ny = (event.clientY - hb.top) / hb.height - 0.5;
          print.style.setProperty('--tilt-x', `${(nx * -8).toFixed(1)}px`);
          print.style.setProperty('--tilt-y', `${(ny * -8).toFixed(1)}px`);
        }
      });
      hero.addEventListener('pointerleave', () => {
        pointer = null; schedule();
        print?.style.removeProperty('--tilt-x'); print?.style.removeProperty('--tilt-y');
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);
    }
    new ResizeObserver(resize).observe(canvas);
    new MutationObserver(resize).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  /* Ecosystem: preview the hovered or focused product; filter by release status. */
  const eco = document.querySelector('.ecosystem');
  if (eco) {
    const rows = [...eco.querySelectorAll('.eco-row')];
    const shots = new Map([...eco.querySelectorAll('.eco-shot')].map(s => [s.dataset.shot, s]));
    const captionNum = eco.querySelector('.eco-caption-num');
    const captionName = eco.querySelector('.eco-caption-name');
    const activate = row => {
      if (!row || row.classList.contains('is-active')) return;
      rows.forEach(r => r.classList.toggle('is-active', r === row));
      shots.forEach((shot, key) => {
        const on = key === row.dataset.product;
        if (on) shot.querySelector('img')?.setAttribute('loading', 'eager');
        shot.classList.toggle('is-active', on);
      });
      if (captionNum) captionNum.textContent = row.querySelector('.eco-num')?.textContent || '';
      if (captionName) captionName.textContent = row.querySelector('h3')?.textContent || '';
    };
    rows.forEach(row => {
      row.addEventListener('pointerenter', () => activate(row));
      row.addEventListener('focusin', () => activate(row));
    });
    activate(rows[0]);

    const drawer = eco.querySelector('.eco-drawer');
    if (drawer && typeof drawer.showModal === 'function') {
      const panels = new Map([...drawer.querySelectorAll('[data-drawer-product]')]
        .map(panel => [panel.dataset.drawerProduct, panel]));
      let openPanel;
      let opener;

      rows.forEach(row => {
        const trigger = row.querySelector('.eco-trigger');
        trigger.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const panel = panels.get(row.dataset.product);
          event.preventDefault();
          if (openPanel) openPanel.hidden = true;
          panel.hidden = false;
          openPanel = panel;
          opener = trigger;
          drawer.setAttribute('aria-labelledby', panel.querySelector('h2').id);
          drawer.showModal();
          drawer.scrollTop = 0;
        });
      });

      drawer.addEventListener('click', event => {
        if (event.target === drawer || event.target.closest('a[href^="#"]')) drawer.close();
      });
      drawer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
    }

    const filters = [...eco.querySelectorAll('.eco-filter')];
    filters.forEach(button => button.addEventListener('click', () => {
      const status = button.dataset.filter;
      filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      rows.forEach(row => { row.hidden = status !== 'all' && row.dataset.status !== status; });
      const first = rows.find(row => !row.hidden);
      if (first) { first.classList.remove('is-active'); activate(first); }
    }));

    /* Warm the preview images once the section is close to the viewport. */
    if ('IntersectionObserver' in window) {
      const warm = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        shots.forEach(shot => shot.querySelector('img')?.setAttribute('loading', 'eager'));
        warm.disconnect();
      }, { rootMargin: '400px 0px' });
      warm.observe(eco);
    }
  }

  /* Academy figures count up once, the first time they are seen. */
  const counters = [...document.querySelectorAll('[data-count]')];
  if (counters.length && !reduced.matches && 'IntersectionObserver' in window) {
    const format = n => n.toLocaleString('en-US');
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        const el = entry.target;
        const target = Number(el.dataset.count);
        const node = [...el.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
        if (!node) return;
        const start = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - start) / 1100);
          const eased = 1 - Math.pow(1 - t, 3);
          node.nodeValue = format(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(el => io.observe(el));
  }
})();
