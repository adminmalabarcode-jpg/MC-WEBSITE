// Virtual try-on proxy (Vercel serverless function).
// Keeps the FASHN API key on the server; the browser never sees it.
//
//   POST /api/tryon   { modelImage, garmentImage, category }  ->  { id }
//   GET  /api/tryon?id=<id>                                     ->  { status, output, error }
//
// modelImage / garmentImage: public https URLs or data URIs (the site sends JPEG data URIs).
// category: "tops" | "bottoms" | "one-pieces" | "auto"
//
// Set FASHN_API_KEY in Vercel → Project → Settings → Environment Variables.
// Optional: FASHN_MODE = performance | balanced | quality (default balanced).

const API = 'https://api.fashn.ai/v1';
const CATEGORIES = ['tops', 'bottoms', 'one-pieces', 'auto'];

function isImage(v) {
  return typeof v === 'string' && v.length < 6_000_000 &&
    (/^data:image\/(jpeg|png|webp);base64,/.test(v) || /^https:\/\//.test(v));
}

export default async function handler(req, res) {
  const key = process.env.FASHN_API_KEY;
  if (!key) {
    return res.status(503).json({ error: 'Try-on is not configured: set FASHN_API_KEY on the server.' });
  }
  const auth = { Authorization: 'Bearer ' + key };

  try {
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { modelImage, garmentImage } = body;
      const category = CATEGORIES.includes(body.category) ? body.category : 'auto';
      if (!isImage(modelImage) || !isImage(garmentImage)) {
        return res.status(400).json({ error: 'modelImage and garmentImage must be https URLs or image data URIs.' });
      }
      const r = await fetch(API + '/run', {
        method: 'POST',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_name: 'tryon-v1.6',
          inputs: {
            model_image: modelImage,
            garment_image: garmentImage,
            category,
            mode: process.env.FASHN_MODE || 'balanced'
          }
        })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.error || !data.id) {
        return res.status(502).json({ error: errText(data.error) || 'Try-on service refused the request (' + r.status + ').' });
      }
      return res.status(200).json({ id: data.id });
    }

    if (req.method === 'GET') {
      const id = String(req.query.id || '');
      if (!/^[A-Za-z0-9-]{8,80}$/.test(id)) return res.status(400).json({ error: 'Missing or invalid id.' });
      const r = await fetch(API + '/status/' + id, { headers: auth });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return res.status(502).json({ error: 'Could not read try-on status (' + r.status + ').' });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ status: data.status, output: data.output || [], error: errText(data.error) });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (e) {
    return res.status(500).json({ error: 'Try-on failed: ' + (e && e.message ? e.message : 'unknown error') });
  }
}

function errText(e) {
  if (!e) return null;
  if (typeof e === 'string') return e;
  return e.message || e.name || JSON.stringify(e);
}

export const config = { api: { bodyParser: { sizeLimit: '8mb' } } };
