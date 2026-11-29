# Malabar Code website

Clothing shop with a **Virtual Wardrobe**: a fitting room that shows each outfit on a real person.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Virtual Wardrobe (fitting room) | `wardrobe.html` |
| Shop | `shop.html` |
| About | `about.html` |

Plain HTML, CSS and JavaScript, with no build step. The only server code is `api/tryon.js`, which keeps the try-on API key secret.

## How the try-on works

1. Pick the male or female model, or tap **Use my photo** to upload a full-length photo.
2. Pick a top and a bottom from the racks.
3. The browser sends the model photo and the garment photos to `/api/tryon`.
4. `/api/tryon` calls the [FASHN](https://fashn.ai) try-on model (`tryon-v1.6`). It puts the bottom on first, then the top.
5. The finished picture replaces the model in the arch. Each look is cached for the browser session, so going back to it is instant.

Until real model photos are added, the site shows a drawn mannequin in the chosen colours, so the page still works.

## Set up

### 1. Add your photos

- **Models:** put full-length, front-facing photos at `assets/models/male.jpg` and `assets/models/female.jpg`. See `assets/models/README.md` for photo tips. Then in `js/catalog.js`, change each model's `image` to the new file and set `placeholder: false`.
- **Products:** replace the placeholder SVGs in `assets/products/` with real product photos (flat lay or on a hanger, plain background, JPG or PNG). Then update `image` for each product in `js/catalog.js`.
- **Products and prices:** edit `MC.PRODUCTS` in `js/catalog.js`.
- **Optional, pre-made looks:** if you shoot a model wearing a real outfit, add it to `MC.LOOKS` in `js/catalog.js`. That look then shows instantly without calling the AI.

### 2. Deploy on Vercel (free tier is fine)

1. Go to [vercel.com](https://vercel.com), sign in with GitHub and **import** this repository. No framework or build command is needed.
2. Create an API key at [app.fashn.ai](https://app.fashn.ai) → API.
3. In Vercel go to **Project → Settings → Environment Variables** and add `FASHN_API_KEY` with your key. Optionally add `FASHN_MODE` set to `performance`, `balanced` or `quality`.
4. Redeploy. The fitting room now dresses the models.

Every try-on uses FASHN credits, so check their current pricing. Each look makes two calls, one for the bottom and one for the top.

### Run locally

```bash
npm i -g vercel
vercel dev            # serves the site and /api/tryon at http://localhost:3000
```

Put `FASHN_API_KEY=...` in a `.env` file to use try-on locally. `.env` is already in `.gitignore`, so it won't be committed. You can also open the HTML files without a server: everything works except the AI try-on.

### Regenerate placeholder product images

```bash
node scripts/make-placeholders.mjs
```

## Not built yet

- Checkout and payments
- Sign-in
- A product database or admin. Products currently live in `js/catalog.js`.
- Privacy policy text for uploaded photos (see the placeholders on `about.html`)
