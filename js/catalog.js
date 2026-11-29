/* Malabar Code catalog.
   Edit this file to change products, prices and model photos.

   PRODUCTS
   - image: a photo of the garment on its own (flat lay or on a hanger, plain background).
     The try-on AI reads this image, so a clean product photo gives the best result.
     Placeholder SVGs live in assets/products/ until you add real photos.

   MODELS
   - image: a full-length, front-facing photo of a real person (see assets/models/README.md).
     While `placeholder: true`, the fitting room shows a silhouette and does not call the AI.

   LOOKS (optional)
   - Pre-made photos of a model wearing a top + bottom combination. When a look exists
     the site shows it instantly and skips the AI. Key: "<modelId>|<topId>|<bottomId>".
*/
window.MC = window.MC || {};

MC.CATEGORIES = [
  { id: 'tees',    name: 'T-Shirts', group: 'top',    tryon: 'tops',    desc: 'Soft cotton jersey, relaxed fit.' },
  { id: 'shirts',  name: 'Shirts',   group: 'top',    tryon: 'tops',    desc: 'Light weave with a crisp collar.' },
  { id: 'hoodies', name: 'Hoodies',  group: 'top',    tryon: 'tops',    desc: 'Brushed fleece, kangaroo pocket.' },
  { id: 'jackets', name: 'Jackets',  group: 'top',    tryon: 'tops',    desc: 'Zip front, water resistant shell.' },
  { id: 'pants',   name: 'Pants',    group: 'bottom', tryon: 'bottoms', desc: 'Straight cut, stretch cotton.' },
  { id: 'shorts',  name: 'Shorts',   group: 'bottom', tryon: 'bottoms', desc: 'Beach to bus stop, quick dry.' }
];

/* [id, category, name, colour hex, price in ₹] */
MC.PRODUCTS = [
  ['tee-monsoon-indigo',   'tees', 'Monsoon Indigo',  '#2f3e8f', 799],
  ['tee-coconut-white',    'tees', 'Coconut White',   '#eeece2', 699],
  ['tee-laterite-red',     'tees', 'Laterite Red',    '#b8432f', 749],
  ['tee-backwater-green',  'tees', 'Backwater Green', '#2f7a5f', 799],
  ['tee-turmeric',         'tees', 'Turmeric',        '#e0a526', 749],
  ['shirt-kasavu-cream',   'shirts', 'Kasavu Cream',  '#efe3c4', 1499],
  ['shirt-kochi-sky',      'shirts', 'Kochi Sky',     '#7aa8d6', 1399],
  ['shirt-ink-black',      'shirts', 'Ink Black',     '#1f1f2e', 1599],
  ['shirt-pepper-green',   'shirts', 'Pepper Green',  '#4b6b3c', 1449],
  ['hoodie-midnight-ghat', 'hoodies', 'Midnight Ghat', '#25264a', 1999],
  ['hoodie-ash-grey',      'hoodies', 'Ash Grey',      '#9a9cab', 1899],
  ['hoodie-clay',          'hoodies', 'Clay',          '#b5694a', 1999],
  ['hoodie-teal-tide',     'hoodies', 'Teal Tide',     '#1d7f86', 2099],
  ['jacket-rain-runner',   'jackets', 'Rain Runner',   '#e8a22e', 2999],
  ['jacket-harbour-blue',  'jackets', 'Harbour Blue',  '#2a5d9f', 3199],
  ['jacket-night-bomber',  'jackets', 'Night Bomber',  '#1b1b2a', 3399],
  ['jacket-moss-shell',    'jackets', 'Moss Shell',    '#4f6a4a', 2899],
  ['pants-slate-chino',    'pants', 'Slate Chino',     '#4a5568', 1699],
  ['pants-sand-chino',     'pants', 'Sand Chino',      '#c7b08a', 1699],
  ['pants-deep-navy',      'pants', 'Deep Navy',       '#1b2347', 1799],
  ['pants-olive-cargo',    'pants', 'Olive Cargo',     '#5b6140', 1899],
  ['shorts-coral-beach',   'shorts', 'Coral Beach',    '#e8685a', 899],
  ['shorts-palm-green',    'shorts', 'Palm Green',     '#3f8f5f', 899],
  ['shorts-dusk-violet',   'shorts', 'Dusk Violet',    '#6b55c4', 949],
  ['shorts-sea-salt',      'shorts', 'Sea Salt',       '#d9dde6', 849]
].map(function (p) {
  return { id: p[0], cat: p[1], name: p[2], color: p[3], price: p[4], image: 'assets/products/' + p[0] + '.svg' };
});

MC.MODELS = [
  { id: 'male',   label: 'Male',   image: 'assets/models/male.svg',   placeholder: true,
    start: { top: 'shirt-kasavu-cream', bottom: 'pants-slate-chino' } },
  { id: 'female', label: 'Female', image: 'assets/models/female.svg', placeholder: true,
    start: { top: 'tee-coconut-white', bottom: 'pants-sand-chino' } }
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
MC.money = function (n) { return '₹' + n.toLocaleString('en-IN'); };
