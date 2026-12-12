import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './cloudflare-worker.mjs';

const origin = 'https://pilot.example';
const password = 'Synthetic Test Secret Only 2026';
const env = { EXPLORER_PASSWORD: password };
const run = (path, request = {}, settings = env) => worker.fetch(new Request(origin + path, request), settings);
const form = (value, requestOrigin = origin) => ({
  method: 'POST', headers: { Origin: requestOrigin, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({password: value}),
});
const session = async () => (await run('/_access/login', form(password))).headers.get('Set-Cookie').split(';')[0];

test('missing or weak password fails closed on all routes', async () => {
  assert.equal((await run('/data/events.json', {}, {})).status, 503);
  assert.equal((await run('/_access/login', {}, { EXPLORER_PASSWORD: 'easy' })).status, 503);
});

test('anonymous users cannot fetch data even when static assets are attached', async () => {
  let reads = 0;
  const assets = { ASSETS: {fetch: async () => { reads++; return new Response('private'); }} };
  for (const path of ['/', '/index.html', '/data/events.json', '/plots/example.webp']) {
    const result = await run(path, {}, {...env, ...assets});
    assert.equal(result.status, 303);
    assert.equal(result.headers.get('Location'), '/_access/login');
  }
  assert.equal(reads, 0);
});

test('wrong or cross-origin password does not open a session', async () => {
  assert.equal((await run('/_access/login', form('wrong'))).status, 401);
  assert.equal((await run('/_access/login', form(password, 'https://elsewhere.example'))).status, 403);
});

test('login form preserves Origin for a same-origin navigation POST', async () => {
  const result = await run('/_access/login');
  assert.equal(result.headers.get('Referrer-Policy'), 'same-origin');
  assert.match(result.headers.get('Content-Security-Policy'), /form-action 'self'/);
  assert.equal((await run('/_access/login', form(password, 'null'))).status, 403);
});

test('correct login creates 1-year secure session and unlocks direct files', async () => {
  const response = await run('/_access/login', form(password));
  assert.equal(response.status, 303);
  const setCookie = response.headers.get('Set-Cookie');
  assert.match(setCookie, /__Host-safod_session=.*Max-Age=31536000; Path=\/; Secure; HttpOnly; SameSite=Lax/);
  const headers = { Cookie: setCookie.split(';')[0] };
  const settings = {...env, ASSETS:{fetch:async request => new URL(request.url).pathname === '/data/events.json'
    ? Response.json({sample:true}) : new Response('private')}};
  assert.deepEqual(await (await run('/data/events.json', {headers}, settings)).json(), {sample:true});
  const asset = await run('/plots/example.webp', {headers}, settings);
  assert.equal(await asset.text(), 'private');
  assert.equal(asset.headers.get('Cache-Control'), 'private, no-store');
  assert.equal((await run('/', {headers})).status, 503);
});

test('forged, expired and rotated sessions are rejected', async () => {
  const cookie = await session();
  const forged = cookie.slice(0, -1) + (cookie.endsWith('a') ? 'b' : 'a');
  const expired = cookie.replace(/=\d{10}\./, '=1000000000.');
  for (const Cookie of [forged, expired]) assert.equal((await run('/', {headers: {Cookie}})).status, 303);
  assert.equal((await run('/', {headers: {Cookie: cookie}}, {EXPLORER_PASSWORD: 'Another Synthetic Secret Only'})).status, 303);
});

test('rate limiter stops login requests before password evaluation', async () => {
  let checked = false;
  const settings = {...env, LOGIN_RATE_LIMIT: { limit: async () => { checked = true; return {success:false}; } }};
  assert.equal((await run('/_access/login', form(password), settings)).status, 429);
  assert.equal(checked, true);
});
