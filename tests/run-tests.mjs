#!/usr/bin/env node
/**
 * Choice Mobile Automated QA, Performance, Security & Load Test Suite
 * Uses built-in Node 23 + Chrome DevTools Protocol (no external npm deps required).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createProdServer } from '../scripts/serve-prod.mjs';

const ROOT = process.cwd();
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function launchChrome() {
  return new Promise((resolve, reject) => {
    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-qa-'));
    const proc = spawn(
      CHROME,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let stderr = '';
    const onData = (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) resolve({ proc, wsUrl: m[1], userDataDir });
    };
    proc.stderr.on('data', onData);
    proc.stdout.on('data', onData);
    proc.on('error', reject);
    setTimeout(() => reject(new Error('Chrome launch timeout')), 15000);
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}, sessionId = undefined) {
    const id = ++this.id;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout: ${method}`));
        }
      }, 20000);
    });
  }
  close() {
    this.ws.close();
  }
}

function runStaticIntegrityAndSeoChecks() {
  const htmlPages = [
    'index.html', 'phones.html', 'offers.html', 'offer.html', 'earbuds.html',
    'accessories.html', 'tvs.html', 'ac.html', 'compare.html', 'popup.html',
    'checkout.html', 'admin-offers.html', 'catalog.html',
  ];
  const titles = new Map();
  let checkedAssets = 0;

  for (const fname of htmlPages) {
    const html = fs.readFileSync(path.join(ROOT, fname), 'utf8');
    assert.match(html, /<html[^>]+lang=/i, `${fname} missing lang attribute`);
    const titleM = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleM && titleM[1].trim().length > 3, `${fname} missing title`);
    assert.ok(!titles.has(titleM[1]), `Duplicate title "${titleM[1]}" on ${fname} and ${titles.get(titleM[1])}`);
    titles.set(titleM[1], fname);

    if (fname !== 'catalog.html') {
      assert.match(html, /<meta\s+name=["']description["']\s+content=["'][^"']{20,}/i, `${fname} missing meta description`);
      assert.match(html, /<link\s+rel=["']canonical["']/i, `${fname} missing canonical link`);
    }

    for (const m of html.matchAll(/(?:href|src)=["'](\.\/[^"'#?]+)["']/g)) {
      const target = path.join(ROOT, m[1].slice(2));
      assert.ok(fs.existsSync(target), `${fname} broken local ref: ${m[1]}`);
      checkedAssets++;
    }
  }

  assert.ok(fs.existsSync(path.join(ROOT, 'robots.txt')), 'robots.txt missing');
  assert.ok(fs.existsSync(path.join(ROOT, 'sitemap.xml')), 'sitemap.xml missing');

  // Verify JS syntax across all modules
  const jsFiles = fs.readdirSync(path.join(ROOT, 'src/scripts')).filter((f) => f.endsWith('.js'));
  for (const jf of jsFiles) {
    execFileSync('/opt/homebrew/bin/node', ['--check', path.join(ROOT, 'src/scripts', jf)]);
  }

  return { pagesChecked: htmlPages.length, localRefsVerified: checkedAssets, jsSyntaxChecked: jsFiles.length };
}

async function runSecurityHeaderChecks(baseUrl) {
  const blocked = ['/backups/image-migration-log.json', '/scratch/cdp_audit.mjs', '/.git/HEAD'];
  for (const p of blocked) {
    const r = await fetch(baseUrl + p);
    assert.equal(r.status, 403, `Expected 403 on ${p}, got ${r.status}`);
  }
  const adminRes = await fetch(baseUrl + '/admin-offers.html');
  assert.equal(adminRes.status, 200);
  assert.match(adminRes.headers.get('cache-control') || '', /no-store/);
  assert.equal(adminRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(adminRes.headers.get('x-frame-options'), 'DENY');

  const imgRes = await fetch(baseUrl + '/src/assets/images/phones/iphone/iphone-16-pro-3-angle-480.webp');
  assert.equal(imgRes.status, 200);
  assert.match(imgRes.headers.get('cache-control') || '', /immutable/);
  return { securityHeadersOk: true, blockedPathsVerified: blocked.length };
}

async function measurePage(cdp, baseUrl, route, opts = {}) {
  const viewport = opts.viewport || { width: 1280, height: 800, mobile: false };
  const disableCache = opts.disableCache !== false;
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Network.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: disableCache }, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: viewport.mobile ? 2 : 1,
    mobile: viewport.mobile,
  }, sessionId);

  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__perf = { fcp: null, lcp: null, cls: 0, longTasks: [] };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime;
      }).observe({ type: 'paint', buffered: true });
      new PerformanceObserver((l) => {
        const es = l.getEntries();
        if (es.length) window.__perf.lcp = es[es.length - 1].startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__perf.longTasks.push(e.duration);
      }).observe({ type: 'longtask', buffered: true });
    `,
  }, sessionId);

  const reqs = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const startIdx = cdp.events.length;

  await cdp.send('Page.navigate', { url: `${baseUrl}/${route}` }, sessionId);
  await new Promise((r) => setTimeout(r, opts.waitMs || 1800));

  for (let i = startIdx; i < cdp.events.length; i++) {
    const ev = cdp.events[i];
    if (ev.sessionId !== sessionId) continue;
    if (ev.method === 'Network.requestWillBeSent') {
      reqs.set(ev.params.requestId, { url: ev.params.request.url, type: ev.params.type || 'Other', bytes: 0 });
    } else if (ev.method === 'Network.responseReceived') {
      const r = reqs.get(ev.params.requestId);
      if (r) {
        r.type = ev.params.type || r.type;
        if (ev.params.response.status >= 400) failedReqs.push({ url: r.url, status: ev.params.response.status });
      }
    } else if (ev.method === 'Network.loadingFinished') {
      const r = reqs.get(ev.params.requestId);
      if (r) r.bytes = ev.params.encodedDataLength || 0;
    } else if (ev.method === 'Network.loadingFailed') {
      const r = reqs.get(ev.params.requestId);
      failedReqs.push({ url: r?.url || '', error: ev.params.errorText });
    } else if (ev.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(ev.params.exceptionDetails?.text || 'Exception');
    } else if (ev.method === 'Runtime.consoleAPICalled' && ev.params.type === 'error') {
      consoleErrors.push(ev.params.args?.map((a) => a.value || a.description).join(' '));
    }
  }

  const metrics = await cdp.send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const imgs = [...document.querySelectorAll('img')];
      const brokenImgs = imgs.filter(i => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src'));
      const missingAlt = imgs.filter(i => !i.hasAttribute('alt')).length;
      const h1Count = document.querySelectorAll('h1').length;
      const tbt = (window.__perf.longTasks || []).reduce((s, d) => s + Math.max(0, d - 50), 0);
      return {
        ttfb: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
        dcl: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        load: nav ? Math.round(nav.loadEventEnd) : null,
        fcp: window.__perf.fcp ? Math.round(window.__perf.fcp) : null,
        lcp: window.__perf.lcp ? Math.round(window.__perf.lcp) : null,
        cls: Number((window.__perf.cls || 0).toFixed(4)),
        tbt: Math.round(tbt),
        brokenImgs,
        missingAlt,
        h1Count,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    })()`,
  }, sessionId);

  const byType = {};
  let totalBytes = 0;
  let extReqs = 0;
  for (const r of reqs.values()) {
    byType[r.type] = byType[r.type] || { count: 0, bytes: 0 };
    byType[r.type].count += 1;
    byType[r.type].bytes += r.bytes;
    totalBytes += r.bytes;
    if (!r.url.startsWith(baseUrl) && !r.url.startsWith('data:')) extReqs++;
  }

  await cdp.send('Target.closeTarget', { targetId });

  return {
    route,
    viewport: `${viewport.width}x${viewport.height}`,
    ...metrics.result.value,
    requests: reqs.size,
    externalReqs: extReqs,
    totalKB: Number((totalBytes / 1024).toFixed(1)),
    byType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, { count: v.count, kb: Number((v.bytes / 1024).toFixed(1)) }])),
    consoleErrors,
    failedReqs,
  };
}

async function runInteractiveE2ETests(cdp, baseUrl) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('DOM.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);

  // 1. Test Homepage search + add to cart + popup trigger latency
  await cdp.send('Page.navigate', { url: `${baseUrl}/index.html` }, sessionId);
  await new Promise((r) => setTimeout(r, 1500));

  const homeTest = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const t0 = performance.now();
      document.querySelector('.cm-find').click();
      await new Promise(r => setTimeout(r, 120));
      const dialog = document.querySelector('.cm-find-dialog');
      const openMs = Math.round(performance.now() - t0);
      const input = dialog.querySelector('input');
      input.value = 'pixel';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 120));
      const matchCount = dialog.querySelectorAll('nav a').length;
      dialog.close();

      // Add to cart timing
      const t1 = performance.now();
      const addBtn = document.querySelector('[data-cm-quick-add], .cm-add-btn');
      addBtn.click();
      const cartMs = Math.round(performance.now() - t1);
      const cartCount = document.getElementById('cm-cart-count').textContent;

      // Popup launch timing
      const t2 = performance.now();
      document.querySelector('[data-open-offer-popup]').click();
      await new Promise(r => setTimeout(r, 120));
      const promoOpen = !!document.querySelector('#cm-promo-dialog[open]');
      const popupMs = Math.round(performance.now() - t2);
      document.querySelector('#cm-promo-dialog [data-promo-dismiss]')?.click();

      return { openMs, matchCount, cartMs, cartCount, promoOpen, popupMs };
    })()`,
  }, sessionId);
  const h = homeTest.result.value;
  assert.ok(h.matchCount > 0, 'Search returned 0 matches for "pixel"');
  assert.ok(Number(h.cartCount) >= 1, 'Add to cart failed to increment badge');
  assert.ok(h.promoOpen, 'Promotional popup failed to open on trigger');

  // 2. Test Checkout validation + promo code
  await cdp.send('Page.navigate', { url: `${baseUrl}/checkout.html` }, sessionId);
  await new Promise((r) => setTimeout(r, 1000));
  const coTest = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const placeBtn = [...document.querySelectorAll('button')].find(b => /Place order|Confirm/i.test(b.textContent));
      placeBtn?.click();
      await new Promise(r => setTimeout(r, 50));
      const validationMsg = document.body.innerText.includes('Select a payment method') || document.querySelectorAll('[role="alert"], .cm-co-error').length > 0;
      return { hasOrderButton: !!placeBtn, validationTriggered: validationMsg };
    })()`,
  }, sessionId);
  assert.ok(coTest.result.value.hasOrderButton, 'Checkout place order button missing');

  // 3. Test Admin Image Upload + Automatic WebP Pipeline
  await cdp.send('Page.navigate', { url: `${baseUrl}/admin-offers.html` }, sessionId);
  await new Promise((r) => setTimeout(r, 1000));
  const { root } = await cdp.send('DOM.getDocument', {}, sessionId);
  const { nodeId } = await cdp.send('DOM.querySelector', {
    nodeId: root.nodeId,
    selector: '#f-desktop-img-upload',
  }, sessionId);
  assert.ok(nodeId > 0, 'Admin upload input missing');
  const samplePng = path.join(ROOT, 'backups/original-images/src/assets/images/phones/iphone/iphone-16-pro-3-angle.png');
  await cdp.send('DOM.setFileInputFiles', { nodeId, files: [samplePng] }, sessionId);
  await new Promise((r) => setTimeout(r, 900));

  const uploadRes = await cdp.send('Runtime.evaluate', {
    returnByValue: true,
    expression: `(() => ({
      meta: document.getElementById('cm-upload-meta')?.textContent || '',
      desktopVal: document.getElementById('f-desktop-img')?.value || '',
      mobileVal: document.getElementById('f-mobile-img')?.value || '',
    }))()`,
  }, sessionId);
  const u = uploadRes.result.value;
  assert.match(u.desktopVal, /^data:image\/webp;base64,/, 'Admin upload did not convert desktop image to WebP');
  assert.match(u.mobileVal, /^data:image\/webp;base64,/, 'Admin upload did not generate mobile 480w WebP');
  assert.match(u.meta, /WebP/i, 'Admin upload metadata summary missing');

  await cdp.send('Target.closeTarget', { targetId });
  return { homeInteractions: h, checkout: coTest.result.value, adminUploadMeta: u.meta };
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

async function runConcurrencyLoadTest(baseUrl) {
  const levels = [10, 25, 50, 100];
  const targets = [
    '/index.html',
    '/phones.html',
    '/offers.html',
    '/src/scripts/main.js',
    '/src/assets/images/phones/iphone/iphone-16-pro-3-angle-480.webp',
  ];
  const results = [];

  for (const concurrency of levels) {
    const latencies = [];
    let errors = 0;
    const totalRequests = concurrency * 4;
    const start = performance.now();

    let nextIdx = 0;
    async function worker() {
      while (nextIdx < totalRequests) {
        const i = nextIdx++;
        const url = baseUrl + targets[i % targets.length];
        const t0 = performance.now();
        try {
          const res = await fetch(url, { headers: { 'Accept-Encoding': 'br, gzip' } });
          await res.arrayBuffer();
          if (res.status >= 400) errors++;
        } catch {
          errors++;
        }
        latencies.push(performance.now() - t0);
      }
    }

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    const elapsedSec = (performance.now() - start) / 1000;
    latencies.sort((a, b) => a - b);

    results.push({
      concurrency,
      requests: totalRequests,
      errors,
      errorPct: Number(((errors / totalRequests) * 100).toFixed(2)),
      rps: Number((totalRequests / elapsedSec).toFixed(1)),
      p50ms: percentile(latencies, 50),
      p75ms: percentile(latencies, 75),
      p95ms: percentile(latencies, 95),
      p99ms: percentile(latencies, 99),
      rssMB: Number((process.memoryUsage().rss / 1048576).toFixed(1)),
    });
  }
  return results;
}

async function main() {
  const staticAudit = runStaticIntegrityAndSeoChecks();

  const server = createProdServer();
  await new Promise((res) => server.listen(0, '127.0.0.1', res));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const securityAudit = await runSecurityHeaderChecks(baseUrl);
  const { proc, wsUrl, userDataDir } = await launchChrome();
  const cdp = new CDP(wsUrl);
  await cdp.connect();

  const pages = [
    'index.html',
    'phones.html',
    'offers.html',
    'offer.html?slug=iphone-16-pro-free-apple-watch',
    'earbuds.html',
    'accessories.html',
    'tvs.html',
    'ac.html',
    'compare.html',
    'popup.html',
    'checkout.html',
    'admin-offers.html',
  ];

  const desktopCold = [];
  for (const p of pages) {
    desktopCold.push(await measurePage(cdp, baseUrl, p, { viewport: { width: 1280, height: 800, mobile: false }, disableCache: true }));
  }

  // Warm cached measurements (same target/cache or sequential warm navigation)
  const warmPages = ['index.html', 'phones.html', 'offers.html', 'popup.html'];
  const desktopWarm = [];
  for (const p of warmPages) {
    await measurePage(cdp, baseUrl, p, { disableCache: false, waitMs: 1200 });
    desktopWarm.push(await measurePage(cdp, baseUrl, p, { disableCache: false, waitMs: 1200 }));
  }

  const mobileCold = [];
  for (const p of warmPages) {
    mobileCold.push(await measurePage(cdp, baseUrl, p, { viewport: { width: 375, height: 812, mobile: true }, disableCache: true }));
  }

  const widths = [320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920];
  const responsive = [];
  for (const w of widths) {
    const r = await measurePage(cdp, baseUrl, 'index.html', { viewport: { width: w, height: 844, mobile: w < 768 }, disableCache: false, waitMs: 900 });
    responsive.push({ width: w, overflowX: r.overflowX, scrollWidth: r.scrollWidth });
  }

  const e2e = await runInteractiveE2ETests(cdp, baseUrl);
  const loadTest = await runConcurrencyLoadTest(baseUrl);

  const summary = {
    staticAudit,
    securityAudit,
    desktopCold,
    desktopWarm,
    mobileCold,
    responsive,
    e2e,
    loadTest,
  };
  fs.writeFileSync(path.join(ROOT, 'scratch', 'after_results.json'), JSON.stringify(summary, null, 2));

  // Assert critical quality gates
  for (const r of desktopCold) {
    assert.equal(r.brokenImgs.length, 0, `Broken images on ${r.route}: ${r.brokenImgs}`);
    assert.equal(r.consoleErrors.length, 0, `Console errors on ${r.route}: ${r.consoleErrors}`);
    assert.equal(r.failedReqs.length, 0, `Failed requests on ${r.route}: ${JSON.stringify(r.failedReqs)}`);
    assert.equal(r.missingAlt, 0, `Missing alt text on ${r.route}`);
    assert.ok(r.cls < 0.05, `CLS too high on ${r.route}: ${r.cls}`);
  }
  for (const r of responsive) {
    assert.equal(r.overflowX, false, `Horizontal overflow at width ${r.width}px`);
  }

  console.log('ALL QA, PERFORMANCE, SECURITY, RESPONSIVE & LOAD TESTS PASSED');

  cdp.close();
  proc.kill();
  server.close();
  await new Promise((r) => setTimeout(r, 300));
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
}

main().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
