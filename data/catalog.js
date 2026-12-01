/* Malabar Code catalog: the published product data the shop reads.
   The admin panel (admin/) edits a copy of this and can export a new version of this file.

   SAMPLE DATA: the products, colours and stock below are examples so the pages have something to show.
   Replace them with your real products. Prices are null until you set them ("Price TBA" is shown).

   settings
     freeDeliveryAbove  order total (₹) for free delivery, or null to hide the free-delivery bar
     deliveryFee        ₹ charged below that total, or null
     codFee             extra ₹ for cash on delivery, or null for none
     codEnabled         offer cash on delivery
     exchangeDays       days for a free size exchange, or null to hide the promise
     upiId              your UPI ID (e.g. name@bank); turns on the "Pay with UPI app" button
     whatsapp           your WhatsApp number with country code, digits only (e.g. 919876543210)
   product
     price = what the shopper pays, mrp = the crossed-out price (both ₹ or null)
     colours[].images = photo paths for that colour (assets/products/...); empty = drawn tee
     colours[].stock = pieces per size
*/
window.MC_CATALOG = {
  version: 1,
  settings: {
    storeName: 'Malabar Code',
    freeDeliveryAbove: null,
    deliveryFee: null,
    codFee: null,
    codEnabled: true,
    exchangeDays: null,
    upiId: '',
    whatsapp: '916282559238'
  },
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  moods: ['Weekend', 'Office casual', 'Gym & run', 'Onam special', 'Matching pairs'],
  categories: [
    { id: 'oversized', name: 'Oversized', gender: ['men', 'women'], tint: '#E9E6DF', visible: true },
    { id: 'graphic', name: 'Graphic', gender: ['men', 'women'], tint: '#DDE3DF', visible: true },
    { id: 'plain', name: 'Plain basics', gender: ['men', 'women'], tint: '#E4E4E8', visible: true },
    { id: 'polo', name: 'Polos', gender: ['men'], tint: '#E6E0E6', visible: true },
    { id: 'fitted', name: 'Crop & fitted', gender: ['women'], tint: '#EEE4DC', visible: true }
  ],
  products: [
    {
      id: 'kerala-coast-oversized', name: 'Kerala Coast Oversized Tee', cat: 'oversized', gender: ['men', 'women'],
      price: null, mrp: null, fit: 'Oversized', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Weekend'], tags: ['bestseller', 'new'], status: 'live', added: '2026-12-01',
      colours: [
        { name: 'Black', hex: '#1F1F1F', images: [], stock: { S: 9, M: 2, L: 6, XL: 4, XXL: 0 } },
        { name: 'Off-white', hex: '#F4F1EA', images: [], stock: { S: 8, M: 10, L: 6, XL: 4, XXL: 2 } },
        { name: 'Sand', hex: '#B98C5A', images: [], stock: { S: 5, M: 7, L: 7, XL: 0, XXL: 0 } }
      ]
    },
    {
      id: 'malabar-script-graphic', name: 'Malabar Script Graphic Tee', cat: 'graphic', gender: ['men', 'women'],
      price: null, mrp: null, fit: 'Regular', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Weekend', 'Onam special'], tags: ['bestseller'], status: 'live', added: '2026-11-20',
      colours: [
        { name: 'Off-white', hex: '#F4F1EA', images: [], stock: { S: 0, M: 4, L: 6, XL: 0, XXL: 0 } },
        { name: 'Black', hex: '#1F1F1F', images: [], stock: { S: 3, M: 5, L: 5, XL: 2, XXL: 0 } }
      ]
    },
    {
      id: 'everyday-plain-crew', name: 'Everyday Plain Crew', cat: 'plain', gender: ['men', 'women'],
      price: null, mrp: null, fit: 'Regular', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Office casual', 'Gym & run', 'Matching pairs'], tags: [], status: 'live', added: '2026-11-10',
      colours: [
        { name: 'Bottle green', hex: '#3E5A4C', images: [], stock: { S: 20, M: 18, L: 15, XL: 11, XXL: 0 } },
        { name: 'Navy', hex: '#26324A', images: [], stock: { S: 12, M: 12, L: 10, XL: 8, XXL: 4 } },
        { name: 'White', hex: '#FAFAF7', images: [], stock: { S: 10, M: 14, L: 12, XL: 6, XXL: 3 } }
      ]
    },
    {
      id: 'spice-route-oversized', name: 'Spice Route Oversized Tee', cat: 'oversized', gender: ['men', 'women'],
      price: null, mrp: null, fit: 'Oversized', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Weekend'], tags: ['new'], status: 'live', added: '2026-11-28',
      colours: [
        { name: 'Sand', hex: '#B98C5A', images: [], stock: { S: 7, M: 1, L: 8, XL: 3, XXL: 1 } },
        { name: 'Backwater teal', hex: '#2F6B6B', images: [], stock: { S: 4, M: 6, L: 6, XL: 2, XXL: 0 } }
      ]
    },
    {
      id: 'monsoon-pique-polo', name: 'Monsoon Pique Polo', cat: 'polo', gender: ['men'],
      price: null, mrp: null, fit: 'Regular', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Office casual'], tags: [], status: 'live', added: '2026-11-05',
      colours: [
        { name: 'Navy', hex: '#26324A', images: [], stock: { S: 3, M: 6, L: 6, XL: 4, XXL: 2 } }
      ]
    },
    {
      id: 'backwater-crop', name: 'Backwater Crop Tee', cat: 'fitted', gender: ['women'],
      price: null, mrp: null, fit: 'Fitted', fabric: '', gsm: null, care: '', desc: '',
      modelNote: '', moods: ['Weekend', 'Gym & run'], tags: ['new'], status: 'live', added: '2026-11-25',
      colours: [
        { name: 'Backwater teal', hex: '#2F6B6B', images: [], stock: { S: 6, M: 6, L: 4, XL: 2, XXL: 0 } },
        { name: 'Off-white', hex: '#F4F1EA', images: [], stock: { S: 5, M: 5, L: 3, XL: 0, XXL: 0 } }
      ]
    }
  ],
  /* offers
     type: 'pct' (value = % off), 'flat' (value = ₹ off per item)
     scope: { type: 'all' } | { type: 'category', ids: [...] } | { type: 'product', ids: [...] }
     code: '' = applies automatically; otherwise the shopper types it in the bag
     starts / ends: 'YYYY-MM-DD' or '' ; active: on/off switch */
  offers: [
    { id: 'first-order', title: 'First order coupon', type: 'pct', value: 10, code: 'MC10', scope: { type: 'all' }, minOrder: null, starts: '', ends: '', active: false }
  ]
};
