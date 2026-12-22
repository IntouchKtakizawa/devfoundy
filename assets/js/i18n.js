/*
 * English and Japanese. English is the page itself; Japanese comes from
 * assets/i18n/common.json plus assets/i18n/<page>.json, keyed by the exact
 * English text of each text node or attribute.
 *
 *   DF.t('English text')      the text in the current language
 *   DF.translate(element)     call after adding English elements to the page
 *   'devfoundy-language-change' fires on window after every switch
 *
 * Put data-no-i18n on anything that must never change.
 */
(() => {
  const root = document.documentElement;
  const DF = window.DF;
  const texts = new Map(), attrs = new Map();
  const names = ['aria-label', 'placeholder', 'alt', 'title', 'content', 'data-label'];
  const metas = 'meta[name="description"],meta[property="og:title"],meta[property="og:description"]';
  const clean = value => value.trim().replace(/\s+/g, ' ');
  const title = document.title;
  let dictionary = {};

  DF.lang = 'en';
  DF.t = english => (DF.lang === 'ja' && dictionary[clean(english)]) || english;

  function collect(scope) {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: node => !node.nodeValue.trim() || node.parentElement.closest('script,style,svg,pre,code,[data-no-i18n]')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    while (walker.nextNode()) if (!texts.has(walker.currentNode)) texts.set(walker.currentNode, walker.currentNode.nodeValue);
    const elements = [...scope.querySelectorAll('[aria-label],[placeholder],[alt],[title],[data-label]')];
    if (scope === document.body) elements.push(...document.querySelectorAll(metas));
    else if (scope.matches?.('[aria-label],[placeholder],[alt],[title],[data-label]')) elements.push(scope);
    for (const element of elements) {
      if (attrs.has(element) || element.closest('[data-no-i18n]')) continue;
      attrs.set(element, names.filter(n => element.hasAttribute(n) && (n !== 'content' || element.tagName === 'META')).map(n => [n, element.getAttribute(n)]));
    }
  }

  function paint() {
    texts.forEach((english, node) => {
      if (!node.isConnected) return texts.delete(node);
      const next = DF.lang === 'ja' ? dictionary[clean(english)] : null;
      const value = next ? english.replace(english.trim(), () => next) : english;
      if (node.nodeValue !== value) node.nodeValue = value;
    });
    attrs.forEach((list, element) => {
      if (!element.isConnected) return attrs.delete(element);
      list.forEach(([name, english]) => element.setAttribute(name, DF.t(english)));
    });
    document.title = DF.t(title);
  }

  DF.translate = element => { collect(element); if (DF.lang === 'ja') paint(); };

  DF.setLanguage = async language => {
    const loaded = language === 'ja' ? await DF.load() : null;
    /* Nothing arrived, for example offline: stay in English, keep the saved choice and let the next press try again. */
    const failed = loaded && !Object.keys(loaded).length;
    if (loaded && !failed) dictionary = loaded;
    DF.lang = language === 'ja' && !failed ? 'ja' : 'en';
    root.lang = root.dataset.language = DF.lang;
    paint();
    root.classList.remove('ja-wait');
    document.querySelectorAll('[data-lang-toggle]').forEach(button => {
      const ja = DF.lang === 'ja';
      button.hidden = false;
      button.lang = ja ? 'en' : 'ja';
      button.textContent = ja ? 'EN' : '日本語';
      button.setAttribute('aria-label', ja ? 'EN: switch to English' : '日本語に切り替える');
      button.removeAttribute('title');
    });
    if (!failed) try { localStorage.setItem('devfoundy-language', DF.lang); } catch {}
    window.dispatchEvent(new Event('devfoundy-language-change'));
  };

  collect(document.body);
  document.querySelectorAll('[data-lang-toggle]').forEach(button => button.addEventListener('click', async () => {
    const next = DF.lang === 'ja' ? 'en' : 'ja';
    await DF.setLanguage(next);
    if (DF.lang === 'ja' && !matchMedia('(prefers-reduced-motion: reduce)').matches) import(DF.root + 'assets/js/sakura.js').then(m => m.fall()).catch(() => {});
  }));
  DF.setLanguage(root.dataset.language === 'ja' ? 'ja' : 'en');
})();
