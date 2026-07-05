const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.get('/proxy', async (req, res) => {
  const target = req.query.url;
  if (!target) return res.status(400).send('Missing url parameter');

  try {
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
    res.set('Content-Type', contentType);
    res.send(text);
  } catch (error) {
    console.error('Proxy fetch failed', error && error.message);
    res.status(502).send('Upstream fetch failed');
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server listening on http://127.0.0.1:${PORT}`);
});
