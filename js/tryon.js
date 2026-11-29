/* Try-on client: dresses a real model photo in a top and a bottom (or a dress) using the server's /api/tryon.
   Bottoms go on first, then the top over them, so tops sit naturally over trousers.
   Results are cached per browser session so going back to a look is instant. */
(function () {
  var CACHE_KEY = 'mc.tryon.v1';
  var cache = {};
  try { cache = JSON.parse(sessionStorage.getItem(CACHE_KEY)) || {}; } catch (e) { /* ignore */ }
  function remember(k, v) { cache[k] = v; try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) { /* quota */ } }

  var state = { available: null, reason: '' }; // null = not tried yet

  /* Load any same-origin image (photo or SVG) and return a JPEG data URI, at most 1024px on the long side. */
  function toJpeg(src, max) {
    max = max || 1024;
    if (/^https:\/\//.test(src) && src.indexOf(location.origin) !== 0) return Promise.resolve(src); // already public (e.g. a previous result)
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || 768, h = img.naturalHeight || 1024, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = function () { reject(new Error('Could not load image ' + src)); };
      img.src = src;
    });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function run(modelImage, garmentImage, category, onTick) {
    return fetch(MC.TRYON_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelImage: modelImage, garmentImage: garmentImage, category: category })
    }).then(function (r) {
      var isJson = (r.headers.get('content-type') || '').indexOf('application/json') > -1;
      if (!isJson || [404, 405, 501, 503].indexOf(r.status) > -1) {
        // No try-on server here (plain static hosting, or FASHN_API_KEY not set).
        return (isJson ? r.json() : Promise.resolve({})).catch(function () { return {}; }).then(function (d) {
          state.available = false;
          state.reason = d.error || 'The try-on server is not running here.';
          var e = new Error(state.reason); e.offline = true; throw e;
        });
      }
      return r.json().then(function (d) { if (!r.ok || !d.id) throw new Error(d.error || 'Try-on failed'); state.available = true; return d.id; });
    }).then(function (id) {
      var started = Date.now();
      function poll() {
        return wait(2000).then(function () { return fetch(MC.TRYON_ENDPOINT + '?id=' + encodeURIComponent(id)); })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (onTick) onTick(Math.round((Date.now() - started) / 1000));
            if (d.status === 'completed' && d.output && d.output[0]) return d.output[0];
            if (d.status === 'failed' || d.status === 'canceled' || d.error) throw new Error(d.error || 'Try-on failed');
            if (Date.now() - started > 120000) throw new Error('Try-on took too long. Please try again.');
            return poll();
          });
      }
      return poll();
    });
  }

  function lookKey(outfit) { return outfit.dress ? outfit.dress : outfit.top + '|' + outfit.bottom; }
  function cacheKey(model, outfit) { return model.id + '|' + (model.imageKey || '') + '|' + lookKey(outfit); }
  function cachedLook(model, outfit) {
    if (!model.imageKey && MC.LOOKS[model.id + '|' + lookKey(outfit)]) return MC.LOOKS[model.id + '|' + lookKey(outfit)];
    return cache[cacheKey(model, outfit)];
  }

  /* model: {id, image}, outfit: {top, bottom, dress} product ids. A dress replaces top + bottom.
     Returns the final image URL. */
  function dress(model, outfit, onTick) {
    var key = cacheKey(model, outfit), hit = cachedLook(model, outfit);
    if (hit) return Promise.resolve(hit);
    if (state.available === false) return Promise.reject(Object.assign(new Error(state.reason), { offline: true }));

    if (outfit.dress) {
      var d = MC.product(outfit.dress);
      return Promise.all([toJpeg(model.image), toJpeg(d.image)])
        .then(function (imgs) { return run(imgs[0], imgs[1], MC.cat(d.cat).tryon, onTick); })
        .then(function (url) { remember(key, url); return url; });
    }
    var bottom = MC.product(outfit.bottom), top = MC.product(outfit.top);
    var midKey = model.id + '|' + (model.imageKey || '') + '|-|' + outfit.bottom;
    var step1 = cache[midKey] ? Promise.resolve(cache[midKey]) :
      Promise.all([toJpeg(model.image), toJpeg(bottom.image)])
        .then(function (imgs) { return run(imgs[0], imgs[1], MC.cat(bottom.cat).tryon, onTick); })
        .then(function (url) { remember(midKey, url); return url; });
    return step1
      .then(function (withBottom) { return toJpeg(top.image).then(function (g) { return run(withBottom, g, MC.cat(top.cat).tryon, onTick); }); })
      .then(function (url) { remember(key, url); return url; });
  }

  MC.tryon = { dress: dress, toJpeg: toJpeg, state: state, cached: cachedLook };
})();
