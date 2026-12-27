#!/usr/bin/env node
/**
 * Choice Mobile Production Static Server
 * Supports Brotli & Gzip compression, ETag / 304 revalidation,
 * tiered Cache-Control headers, and defensive security headers.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml', '.txt']);

function cacheHeaderFor(urlPath) {
  if (urlPath.endsWith('admin-offers.html') || urlPath.endsWith('checkout.html')) {
    return 'private, no-store, max-age=0';
  }
  if (urlPath.startsWith('/src/assets/images/') || urlPath.startsWith('/src/assets/videos/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (urlPath.startsWith('/src/styles/') || urlPath.startsWith('/src/scripts/') || urlPath.startsWith('/src/assets/')) {
    return 'public, max-age=3600, stale-while-revalidate=86400';
  }
  return 'public, max-age=0, must-revalidate';
}

export function createProdServer() {
  return http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let urlPath = decodeURIComponent(rawUrl);
    if (urlPath === '/') urlPath = '/index.html';

    // Block access to backups, scratch, and hidden dotfiles
    if (
      urlPath.startsWith('/backups') ||
      urlPath.startsWith('/scratch') ||
      urlPath.includes('/.') ||
      urlPath.includes('..')
    ) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('Forbidden');
    }

    const filePath = path.resolve(ROOT, '.' + urlPath);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }

    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;

    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cacheHeaderFor(urlPath),
      ETag: etag,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
      Vary: 'Accept-Encoding',
    };

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      return res.end();
    }

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE.has(ext) && stat.size > 1024) {
      const raw = fs.readFileSync(filePath);
      if (acceptEnc.includes('br')) {
        const br = zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
        headers['Content-Encoding'] = 'br';
        headers['Content-Length'] = br.length;
        res.writeHead(200, headers);
        return res.end(br);
      }
      if (acceptEnc.includes('gzip')) {
        const gz = zlib.gzipSync(raw, { level: 6 });
        headers['Content-Encoding'] = 'gzip';
        headers['Content-Length'] = gz.length;
        res.writeHead(200, headers);
        return res.end(gz);
      }
    }

    headers['Content-Length'] = stat.size;
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = createProdServer();
  server.listen(PORT, HOST, () => {
    console.log(`Choice Mobile production server listening on http://${HOST}:${PORT}`);
  });
}
