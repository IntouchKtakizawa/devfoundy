/* Journal posts: current section, reading progress fallback, heading links and sharing. */
(() => {
  const body = document.querySelector('.post .article-body');
  if (!body) return;
  const headings = [...body.querySelectorAll('h2[id],h3[id],h4[id]')];

  /* Heading links. The text of the heading itself is left alone. */
  for (const heading of headings) {
    const link = document.createElement('a');
    link.className = 'anchor';
    link.href = `#${heading.id}`;
    link.setAttribute('aria-label', 'Link to this section');
    heading.append(link);
    DF.translate(heading);
  }

  /* The last heading to pass the top third is the current section. */
  const toc = document.querySelector('[data-toc]');
  const links = new Map([...toc?.querySelectorAll('a') || []].map(link => [link.hash.slice(1), link]));
  const sections = headings.filter(heading => links.has(heading.id));
  const progress = document.querySelector('[data-progress]');
  const native = CSS.supports('animation-timeline: view()') && CSS.supports('timeline-scope: --x');
  let current;

  function follow() {
    const passed = sections.filter(heading => heading.getBoundingClientRect().top < innerHeight / 3);
    const next = links.get(passed.at(-1)?.id);
    if (next !== current) {
      current?.removeAttribute('aria-current');
      next?.setAttribute('aria-current', 'true');
      current = next;
      if (next && toc.scrollHeight > toc.clientHeight) toc.scrollTop = next.offsetTop - toc.clientHeight / 2;
    }
    if (!native) {
      const { top, height } = body.getBoundingClientRect();
      progress.style.setProperty('--read', Math.min(1, Math.max(0, -top / Math.max(1, height - innerHeight))).toFixed(4));
    }
  }
  let waiting = false;
  const queue = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; follow(); });
  };
  if (sections.length || !native) {
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    follow();
  }

  /* Going to a section from the folded contents closes it. */
  const fold = document.querySelector('.toc-fold');
  fold?.addEventListener('click', event => { if (event.target.closest('a')) fold.open = false; });

  /* Sharing. The canonical address is shared, without any tracking or language state. */
  const url = document.querySelector('link[rel="canonical"]').href;
  const share = document.querySelector('[data-share]');
  const copy = document.querySelector('[data-copy]');
  const label = copy.querySelector('span').firstChild;
  const status = document.querySelector('[data-copied]');
  let reset;
  function say(message) {
    label.nodeValue = status.textContent = DF.t(message);
    clearTimeout(reset);
    reset = setTimeout(() => { label.nodeValue = DF.t('Copy link'); status.textContent = ''; }, 2500);
  }
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      say('Link copied');
    } catch {
      say('Could not copy the link');
    }
  };
  copy.addEventListener('click', copyLink);
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener('click', async () => {
      try {
        await navigator.share({ title: document.querySelector('h1').textContent, url });
      } catch (error) {
        /* Closing the share sheet is not a failure. */
        if (error.name !== 'AbortError') copyLink();
      }
    });
  }
})();
