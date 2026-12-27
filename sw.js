// Control this project only. Never store a profile, message, API response or video.
const root = new URL(self.registration.scope);
const pages = new Set([root.pathname, root.pathname + 'index.html']);
const offline = `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b0b0f"><title>InstaKillo · Offline</title>
<style>body{margin:0;min-height:100dvh;background:#0b0b0f;color:white;display:grid;place-items:center;font:16px/1.5 system-ui;text-align:center}main{max-width:320px;padding:24px}b{color:#ff5782}p{color:#c4c2ce}a{display:inline-block;margin-top:10px;color:white;text-decoration:none;background:linear-gradient(115deg,#e64331,#d41971);border-radius:14px;padding:12px 26px;font-weight:bold}</style>
</head><body><main><b>InstaKillo</b><h1>You’re offline</h1><p>Reconnect to load your reels, stories and messages.</p><a href="./">Try again</a></main></body></html>`;
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  const url = new URL(req.url);
  if (url.origin !== root.origin || !pages.has(url.pathname)) return;
  event.respondWith(fetch(req).catch(() => new Response(offline, {
    headers: {'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store'}
  })));
});
