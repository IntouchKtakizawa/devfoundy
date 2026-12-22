/* Homepage: the product dial, and dates and post titles in the visitor's language. */
(() => {
  /* The build writes both languages for posts, so a new entry needs no homepage dictionary. */
  const titles = [...document.querySelectorAll('[data-ja]')].map(node => [node, node.textContent]);
  const paint = () => {
    const ja = DF.lang === 'ja';
    titles.forEach(([node, english]) => { node.textContent = ja ? node.dataset.ja : english; });
    document.querySelectorAll('time[data-day]').forEach(node => {
      node.textContent = new Date(`${node.dateTime}T00:00:00Z`).toLocaleDateString(ja ? 'ja-JP' : 'en-GB', { day: 'numeric', month: ja ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' });
    });
  };
  window.addEventListener('devfoundy-language-change', paint);
  if (DF.lang === 'ja') paint();

  const dial = document.querySelector('[data-dial]');
  if (!dial) return;
  const strip = dial.querySelector('.dial-names');
  const tabs = [...strip.querySelectorAll('a')];
  const panels = [...dial.querySelectorAll('.dial-panel')];
  const wheel = dial.querySelector('.dial-wheel');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const count = tabs.length;
  let chosen = 0, turn = 0, request = 0, settle, hover;

  /* Without this script the names are ordinary links to the product pages. */
  strip.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.id = `${panels[i].id}-tab`;
    tab.parentElement.setAttribute('role', 'presentation');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
  });
  const mark = () => tabs.forEach((tab, i) => {
    tab.classList.toggle('is-on', i === chosen);
    tab.setAttribute('aria-selected', String(i === chosen));
    tab.tabIndex = i === chosen ? 0 : -1;
  });
  mark();

  /* Images of the other seven are only fetched when someone reaches for them. */
  const load = i => {
    const image = panels[i].querySelector('img');
    image.loading = 'eager';
    return Promise.race([image.decode().catch(() => {}), new Promise(done => setTimeout(done, 700))]);
  };
  const centre = smooth => strip.scrollTo({ left: tabs[chosen].offsetLeft - (strip.clientWidth - tabs[chosen].offsetWidth) / 2, behavior: smooth && !calm.matches ? 'smooth' : 'instant' });

  async function choose(i) {
    if (i === chosen) return;
    const step = (i - chosen + count * 1.5) % count - count / 2; // the short way round
    turn += step;
    chosen = i;
    dial.style.setProperty('--turn', turn);
    mark();
    centre(true);
    const mine = ++request;
    await load(i);
    if (mine !== request) return;
    const before = panels.find(panel => panel.classList.contains('is-on'));
    clearTimeout(settle);
    dial.classList.remove('is-moving');
    panels.forEach(panel => panel.classList.remove('is-off'));
    if (before === panels[i]) return;
    before.classList.replace('is-on', 'is-off');
    panels[i].classList.add('is-on');
    const down = step > 0;
    dial.style.setProperty('--cut-top', down ? '100%' : '0%');
    dial.style.setProperty('--cut-end', down ? '0%' : '100%');
    dial.style.setProperty('--cut-from', down ? '12%' : '-12%');
    void dial.offsetWidth; // restart the transition if one was running
    dial.classList.add('is-moving');
    settle = setTimeout(() => { dial.classList.remove('is-moving'); before.classList.remove('is-off'); }, 640);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(i);
    });
    tab.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      load(i);
      hover = setTimeout(choose, 160, i);
    });
    tab.addEventListener('pointerleave', () => clearTimeout(hover));
  });
  strip.addEventListener('keydown', event => {
    const next = { ArrowRight: chosen + 1, ArrowDown: chosen + 1, ArrowLeft: chosen - 1, ArrowUp: chosen - 1, Home: 0, End: count - 1, ' ': chosen }[event.key];
    if (next === undefined || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    choose((next + count) % count);
    tabs[chosen].focus({ preventScroll: true });
  });

  /* A spoke can be pressed too: find which one from the angle, allowing for the turn so far. */
  wheel.addEventListener('click', event => {
    const box = wheel.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2, y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) > box.width * .39) return;
    const at = parseFloat(getComputedStyle(dial).getPropertyValue('--at')) / 45;
    choose(((Math.round(Math.atan2(y, x) / (Math.PI / 4) - at + turn) % count) + count) % count);
  });

  centre(false);
  addEventListener('resize', () => centre(false));
})();
