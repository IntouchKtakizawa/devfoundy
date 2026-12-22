/* A few seconds of petals when someone switches the site to Japanese. */
const petal = 'M12 21c-4-3-6-6.5-6-10 0-3 2-6 4.5-8L12 5l1.5-2C16 5 18 8 18 11c0 3.5-2 7-6 10Z';
let layer;
export function fall() {
  layer?.remove();
  layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;z-index:160;pointer-events:none;overflow:hidden';
  document.body.append(layer);
  const jobs = [];
  for (let i = 0; i < 24; i += 1) {
    const size = 12 + Math.random() * 12, drift = (Math.random() - .5) * 180;
    const el = document.createElement('span');
    el.style.cssText = `position:absolute;top:0;left:${(i + Math.random() * .8) * 100 / 24}%;width:${size}px;height:${size}px;color:${['#f7b7ca', '#f4a8c1', '#f9c9d5'][i % 3]};opacity:0`;
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${petal}"/></svg>`;
    layer.append(el);
    jobs.push(el.animate([
      { opacity: 0, transform: 'translate3d(0,-50px,0) rotate(0)' },
      { opacity: .95, offset: .08 }, { opacity: .95, offset: .85 },
      { opacity: 0, transform: `translate3d(${drift}px,calc(100vh + 60px),0) rotate(${280 + Math.random() * 440}deg)` }
    ], { duration: 3400 + Math.random() * 1600, delay: Math.random() * 900 }).finished);
  }
  const mine = layer;
  Promise.allSettled(jobs).then(() => mine.remove());
}
