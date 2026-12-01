/* Malabar Code catalog.
   Edit this file to change products, prices and model photos.

   PRODUCTS
   - image: a photo of the garment (flat lay, on a hanger, a mannequin or a model). Files live in assets/products/.
     The try-on AI reads this image, so a clean, uncluttered product photo gives the best result.

   MODELS
   - image: a full-length, front-facing photo of a real person (see assets/models/README.md).
     While `placeholder: true`, the fitting room shows a silhouette and does not call the AI.

   LOOKS (optional)
   - Pre-made photos of a model wearing an outfit. When a look exists the site shows it instantly
     and skips the AI. Key: "<modelId>|<topId>|<bottomId>", or "<modelId>|<dressId>" for a dress.
*/
window.MC = window.MC || {};

MC.CATEGORIES = [
  // panel: which rack it hangs on in the Virtual Wardrobe. slot: which part of the outfit it fills.
  { id: 'shirts',  name: 'Shirts',  slot: 'top',    panel: 'left',  tryon: 'tops' },
  { id: 'jackets', name: 'Jackets', slot: 'top',    panel: 'left',  tryon: 'tops' },
  { id: 'pants',   name: 'Pants',   slot: 'bottom', panel: 'right', tryon: 'bottoms' },
  { id: 'dresses', name: 'Dresses', slot: 'dress',  panel: 'right', tryon: 'one-pieces' }
];

/* price: a number in rupees, or null while it is not set yet (shown as "Price TBA").
   color: the main colour, used for the drawn mannequin and swatches. */
MC.PRODUCTS = [
  { id: 'shirt-sand-band-collar',  cat: 'shirts',  name: 'Sand Band-Collar Shirt',           color: '#e3cda2', price: null, desc: 'Band collar, dark buttons, long sleeves with buttoned cuffs.' },
  { id: 'jacket-stone-zip',        cat: 'jackets', name: 'Stone Zip Jacket',                 color: '#c9c6c1', price: null, desc: 'Point collar, full zip, welt pockets and ribbed hem.' },
  { id: 'jacket-mocha-overshirt',  cat: 'jackets', name: 'Mocha Utility Overshirt',          color: '#4e3e33', price: null, desc: 'Button front with two flap chest pockets.' },
  { id: 'pants-navy-drawstring',   cat: 'pants',   name: 'Navy Pinstripe Drawstring Trousers', color: '#1f2f5c', price: null, desc: 'Wide leg, elastic drawstring waist, pressed creases.' },
  { id: 'pants-navy-pinstripe',    cat: 'pants',   name: 'Navy Pinstripe Tailored Trousers', color: '#1e2340', price: null, desc: 'Wide leg with belt loops and pressed creases.' },
  { id: 'pants-grey-wide',         cat: 'pants',   name: 'Grey Wide-Leg Trousers',           color: '#8a8b8e', price: null, desc: 'Tailored wide leg with belt loops and pressed creases.' },
  { id: 'pants-cocoa-wide',        cat: 'pants',   name: 'Cocoa Wide-Leg Trousers',          color: '#3b2219', price: null, desc: 'Tailored wide leg with slant pockets and pressed creases.' },
  { id: 'pants-charcoal-pleated',  cat: 'pants',   name: 'Charcoal Pinstripe Pleated Trousers', color: '#45474b', price: null, desc: 'High waist, double pleats, straight leg.' },
  { id: 'pants-tweed-pleated',     cat: 'pants',   name: 'Brown Tweed Pleated Trousers',     color: '#6b5544', price: null, desc: 'High waist, double pleats, straight leg.' },
  { id: 'dress-linen-wrap',        cat: 'dresses', name: 'Linen Wrap Dress',                 color: '#e6e0d4', price: null, desc: 'Sleeveless, draped wrap front with a tie waist.' },
  { id: 'dress-black-bolero',      cat: 'dresses', name: 'Black Midi Dress with Bolero',     color: '#1a1a1a', price: null, desc: 'Smocked bodice, midi skirt and a short-sleeve cropped bolero.' },
  { id: 'dress-floral-midi',       cat: 'dresses', name: 'White Floral Midi Dress',          color: '#f3ead8', price: null, desc: 'Puff sleeves, sweetheart neckline, front slit.' }
].map(function (p) { p.image = p.image || 'assets/products/' + p.id + '.jpg'; return p; });

MC.MODELS = [
  { id: 'male',   label: 'Male',   image: 'assets/models/male.jpg', placeholder: false,
    start: { top: 'shirt-sand-band-collar', bottom: 'pants-charcoal-pleated', dress: null } },
  // No female photo yet: a drawn mannequin stands in. Add assets/models/female.jpg and set placeholder: false.
  { id: 'female', label: 'Female', image: 'assets/models/female.jpg', placeholder: true,
    start: { top: 'shirt-sand-band-collar', bottom: 'pants-navy-drawstring', dress: 'dress-floral-midi' } }
];

MC.LOOKS = {
  // 'male|shirt-kasavu-cream|pants-slate-chino': 'assets/looks/male-kasavu-slate.jpg'
};

MC.SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

/* Where the fitting room sends try-on requests. Leave as is when deploying to Vercel. */
MC.TRYON_ENDPOINT = '/api/tryon';

MC.cat = function (id) { return MC.CATEGORIES.filter(function (c) { return c.id === id; })[0]; };
MC.product = function (id) { return MC.PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
MC.inCat = function (id) { return MC.PRODUCTS.filter(function (p) { return p.cat === id; }); };
MC.money = function (n) { return typeof n === 'number' ? '₹' + n.toLocaleString('en-IN') : 'Price TBA'; };
