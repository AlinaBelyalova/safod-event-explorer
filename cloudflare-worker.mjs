const encoder = new TextEncoder();
const cookieName = '__Host-safod_session';
const lifetime = 365 * 24 * 60 * 60;
const cookieScope = 'Path=/; Secure; HttpOnly; SameSite=Lax';

function respond(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...headers,
    },
  });
}

function redirect(location, cookie) {
  return respond(null, 303, {
    Location: location,
    ...(cookie ? { 'Set-Cookie': cookie } : {}),
  });
}

function login(failed = false) {
  return respond(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SAFOD Event Explorer sign in</title><style>
body{font:17px system-ui;background:#f5f7f9;color:#182b3a;margin:0;padding:24px}
main{max-width:390px;margin:12vh auto;padding:28px;background:white;border:1px solid #d9e1e9;border-radius:12px}
h1{font-size:25px;margin-top:0}label,input,button{display:block}input,button{box-sizing:border-box;width:100%;padding:11px;font:inherit;border-radius:6px}input{border:1px solid #748698;margin:8px 0 12px}button{background:#204d69;border:0;color:white;font-weight:600}p[role=alert]{color:#a01f29}
</style><main><h1>SAFOD Event Explorer</h1>
${failed ? '<p role="alert">Incorrect password.</p>' : ''}
<form method="post" action="/_access/login"><label for="password">Site password</label>
<input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256">
<button>Sign in</button></form></main></html>`, failed ? 401 : 200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    // A same-origin form POST must keep its Origin for the check in handleLogin.
    'Referrer-Policy': 'same-origin',
    'X-Robots-Tag': 'noindex, nofollow',
  });
}

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

async function keyFor(password) {
  const material = await crypto.subtle.digest('SHA-256', encoder.encode('SAFOD session key v1\0' + password));
  return crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function validSession(request, password) {
  const token = (request.headers.get('Cookie') || '').split(';')
    .map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  const match = token?.match(/^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  const signature = Uint8Array.from(match[3].match(/../g), pair => parseInt(pair, 16));
  return crypto.subtle.verify('HMAC', await keyFor(password), signature, encoder.encode(`${match[1]}.${match[2]}`));
}

async function handleLogin(request, url, password, env) {
  if (request.method === 'GET' || request.method === 'HEAD') return login();
  if (request.method !== 'POST') return respond('Method not allowed', 405, { Allow: 'GET, HEAD, POST' });
  if (request.headers.get('Origin') !== url.origin) return respond('Forbidden', 403);
  if (!(request.headers.get('Content-Type') || '').startsWith('application/x-www-form-urlencoded')) {
    return respond('Unsupported form', 415);
  }
  if (env.LOGIN_RATE_LIMIT) {
    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!(await env.LOGIN_RATE_LIMIT.limit({ key })).success) return respond('Try again in a minute.', 429);
  }
  if (Number(request.headers.get('Content-Length')) > 4096) return respond('Form too large', 413);
  const body = await request.text();
  if (body.length > 4096) return respond('Form too large', 413);
  const submitted = new URLSearchParams(body).get('password');
  if (!submitted || submitted.length > 256) return login(true);
  const expectedKey = await keyFor(password);
  const proof = await crypto.subtle.sign('HMAC', await keyFor(submitted), encoder.encode('password check'));
  if (!await crypto.subtle.verify('HMAC', expectedKey, proof, encoder.encode('password check'))) return login(true);
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
  const payload = `${expires}.${nonce}`;
  const signature = hex(new Uint8Array(await crypto.subtle.sign('HMAC', expectedKey, encoder.encode(payload))));
  return redirect('/', `${cookieName}=${payload}.${signature}; Max-Age=${lifetime}; ${cookieScope}`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const password = env.EXPLORER_PASSWORD;
    if (typeof password !== 'string' || password.length < 20 || password.length > 256) {
      return respond(typeof password !== 'string'
        ? 'Site password is missing.' : 'Site password must contain 20–256 characters.', 503);
    }
    if (url.pathname === '/_access/login') return handleLogin(request, url, password, env);
    if (!await validSession(request, password)) return redirect('/_access/login');
    if (url.pathname === '/_access/logout') {
      if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin) return respond('Forbidden', 403);
      return redirect('/_access/login', `${cookieName}=; Max-Age=0; ${cookieScope}`);
    }
    if (!env.ASSETS) return respond('Explorer files are unavailable.', 503);
    const asset = await env.ASSETS.fetch(request);
    const original = new Response(asset.body, asset);
    original.headers.set('Cache-Control', 'private, no-store');
    return original;
  },
};
