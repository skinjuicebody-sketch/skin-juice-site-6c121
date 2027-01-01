'use strict';
// Build Google Merchant Center's RSS feed from the products linked by the
// direct shop. Etsy-only listings and orphaned/retired pages are excluded.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const origin = 'https://skinsessed.com';
const shop = fs.readFileSync(path.join(root, 'shop.html'), 'utf8');
const pages = new Set();
for (const match of shop.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)) {
  for (const link of match[0].matchAll(/href=["']((?:\.\/)?products\/[^"?#]+\.html)["']/gi))
    pages.add(link[1].replace(/^\.\//, ''));
}
if (!pages.size) throw new Error('No direct-shop product pages found');
const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const tag = (name, value) => '      <g:' + name + '>' + esc(value) + '</g:' + name + '>';
const availability = {InStock:'in_stock',OutOfStock:'out_of_stock',PreOrder:'preorder',BackOrder:'backorder',SoldOut:'out_of_stock',Discontinued:'out_of_stock'};
const records = [];
const ids = new Set();
for (const file of pages) {
  const html = fs.readFileSync(path.join(root,file), 'utf8');
  const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => JSON.parse(m[1]));
  const product = schemas.flatMap(x => x['@graph'] || [x]).find(x => x['@type'] === 'Product');
  if (!product || !product.offers || Array.isArray(product.offers)) throw new Error('Missing singular Product offer: '+file);
  const offer = product.offers;
  const currency = offer.priceCurrency;
  const price = Number(offer.price);
  const link = new URL(offer.url || file,origin+'/');
  const image = Array.isArray(product.image) ? product.image[0] : product.image;
  const stock = availability[String(offer.availability).split('/').pop()];
  const brand = typeof product.brand === 'string' ? product.brand : product.brand?.name;
  const desc = product.description?.replace(/\s*Free U\.S\. shipping\.?\s*$/i,'').trim();
  if (!product.sku || ids.has(product.sku) || !product.name || !desc || !image || !brand || !stock || currency !== 'USD' || !Number.isFinite(price) || price <= 0 || link.origin !== origin) throw new Error('Invalid product data: '+file);
  ids.add(product.sku);
  const attrs = [
    tag('id',product.sku), tag('title',product.name), tag('description',desc),
    tag('link',link.href), tag('image_link',new URL(image,origin+'/').href),
    tag('availability',stock), tag('price',price.toFixed(2)+' USD'),
    tag('condition','new'), tag('brand',brand)
  ];
  const gtin = product.gtin || product.gtin8 || product.gtin12 || product.gtin13 || product.gtin14;
  if (gtin) attrs.push(tag('gtin',gtin));
  if (product.mpn) attrs.push(tag('mpn',product.mpn));
  // The store's original handmade products do not declare manufacturer
  // identifiers; internal SKU values are stable item IDs, not fabricated GTINs.
  if (!gtin && !product.mpn) attrs.push(tag('identifier_exists','no'));
  attrs.push(tag('excluded_destination','Shopping_ads'));
  records.push('    <item>\n'+attrs.join('\n')+'\n    </item>');
}
const feed = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n  <channel>\n    <title>SkinSessed Direct</title>\n    <link>https://skinsessed.com/shop.html</link>\n    <description>SkinSessed and HairSessed products available from our direct U.S. store.</description>\n'+records.join('\n')+'\n  </channel>\n</rss>\n';
fs.writeFileSync(path.join(root,'google-shopping.xml'),feed,'utf8');
console.log('Generated Google Shopping feed with '+records.length+' direct-shop products.');
