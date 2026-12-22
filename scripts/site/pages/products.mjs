/* One page per product, and the changelog. Placeholder until the catalogue branch lands. */
import { esc } from '../lib.mjs';
import { PRODUCTS } from '../products.mjs';
const page = (title, main) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — DevFoundy</title>
<!-- df:head css="product" -->
<!-- /df:head -->
</head>
<body>
<!-- df:header -->
<!-- /df:header -->
<main id="main">${main}</main>
<!-- df:footer -->
<!-- /df:footer -->
</body>
</html>
`;
export const pages = () => [
  ...PRODUCTS.map(p => ({ path: `products/${p.slug}.html`, html: page(p.name, `<div class="page"><h1>${esc(p.name)}</h1></div>`) })),
  { path: 'changelog.html', html: page('Changelog', '<div class="page"><h1>Changelog</h1></div>') }
];
