Local proxy for SCORELINE PRO

Usage:

1. Install dependencies (requires Node.js >= 12):

   npm install

2. Start the proxy:

   npm start

This will run a tiny server on port 3000 with an endpoint:

  /proxy?url={ENCODED_URL}

Example:

  http://127.0.0.1:3000/proxy?url=https%3A%2F%2Fwww.espn.com%2Fespn%2Frss%2Fnews

The site will prefer this local proxy when available. It's intended for local development and testing only.
