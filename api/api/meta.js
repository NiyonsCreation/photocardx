// লিংক থেকে শিরোনাম + ছবি আনে; ?img= দিলে ছবি প্রক্সি করে (ডাউনলোড যাতে কাজ করে)
module.exports = async (req, res) => {
  const { url, img } = req.query, u = img || url;
  if (!/^https?:\/\//i.test(u || '')) return res.status(400).json({ error: 'bad url' });
  try {
    const r = await fetch(u, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PhotocardX/1.0; +facebookexternalhit/1.1)', 'Accept-Language': 'bn,en' },
      redirect: 'follow', signal: AbortSignal.timeout(9000)
    });
    if (img) {
      const b = Buffer.from(await r.arrayBuffer());
      res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
      res.setHeader('Cache-Control', 's-maxage=86400');
      return res.send(b);
    }
    const h = (await r.text()).slice(0, 300000);
    const m = p => {
      const a = h.match(new RegExp('<meta[^>]+(?:property|name)=["\']' + p + '["\'][^>]*content=["\']([^"\']*)["\']', 'i'))
        || h.match(new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + p + '["\']', 'i'));
      return a && a[1];
    };
    const dec = s => s && s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    let image = m('og:image') || m('twitter:image');
    if (image) image = new URL(dec(image), u).href;
    res.setHeader('Cache-Control', 's-maxage=600');
    res.json({
      title: (dec(m('og:title') || m('twitter:title') || (h.match(/<title[^>]*>([^<]*)/i) || [])[1] || '') || '').trim(),
      image, site: dec(m('og:site_name')) || new URL(u).hostname, desc: dec(m('og:description')) || ''
    });
  } catch (e) { res.status(502).json({ error: 'fetch failed' }); }
};
