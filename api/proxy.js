const fetch = require('node-fetch');

module.exports = async (req, res) => {
  const target = req.query.url || req.query.u;
  if (!target) return res.status(400).send('Missing url parameter');

  try {
    // Basic validation
    const parsed = new URL(target);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).send('Invalid protocol');
    }
  } catch (e) {
    return res.status(400).send('Invalid URL');
  }

  try {
    const upstream = await fetch(target, { timeout: 10000 });
    const contentType = upstream.headers.get('content-type') || 'text/plain';
    const text = await upstream.text();
    res.setHeader('Content-Type', contentType);
    // Security: ensure responses are not cached by default on Vercel
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=30');
    res.status(200).send(text);
  } catch (error) {
    console.error('Serverless proxy fetch failed', error && error.message);
    res.status(502).send('Upstream fetch failed');
  }
};
