/* Lists on contact.html that come from the product list and the shared social links. */
import { esc, out } from '../lib.mjs';
import { PRODUCTS } from '../products.mjs';
import { SOCIAL } from '../shell.mjs';

export const contactProducts = () => PRODUCTS.map(p => `<option value="${p.slug}">${esc(p.name)}</option>`).join('\n');

/* One plain line on what is there. A new entry in SOCIAL needs one too, so a missing line stops the build. */
const ABOUT = {
  YouTube: 'The DevFoundy channel, for videos.',
  Instagram: 'The DevFoundy account, for pictures and short posts.',
  GitHub: 'The code behind DevFoundy’s open projects.',
  Discord: 'My own profile, for a direct message. It isn’t a server.'
};

export const contactSocial = () => SOCIAL.map(({ name, href }) => {
  if (!ABOUT[name]) throw new Error(`regions/contact.mjs: say what is on ${name}`);
  return `<li><a href="${href}" target="_blank" rel="noopener noreferrer"><strong>${name} ${out}</strong><span>${ABOUT[name]}</span></a></li>`;
}).join('\n');
