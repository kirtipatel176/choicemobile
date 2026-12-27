#!/usr/bin/env node
/**
 * Choice Mobile CSS Optimizer & Purger
 * 1. Generates src/styles/fonts.css (Latin WOFF2 @font-face rules with font-display: swap)
 * 2. Purges unused rules & unused @keyframes from base.css, layout.css, and components.css
 *    for index.html into src/styles/index-core.min.css
 * 3. Emits minified *.min.css counterparts for all first-party stylesheets
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STYLES = path.join(ROOT, 'src', 'styles');

function extractHtmlTokens(html) {
  const classes = new Set();
  const ids = new Set();

  for (const m of html.matchAll(/class\s*=\s*["']([^"']+)["']/gi)) {
    for (const c of m[1].trim().split(/\s+/)) {
      if (c) classes.add(c);
    }
  }
  for (const m of html.matchAll(/id\s*=\s*["']([^"']+)["']/gi)) {
    if (m[1]) ids.add(m[1]);
  }
  for (const dyn of [
    'is-visible', 'is-open', 'is-active', 'is-copied', 'is-selected', 'is-playing',
    'cm-promo-dialog', 'cm-nav-drawer', 'cm-find-dialog', 'cm-detail-dialog',
    'cm-cart-drawer', 'cm-toast',
  ]) {
    classes.add(dyn);
  }
  return { classes, ids };
}

function parseTopLevelBlocks(css) {
  const blocks = [];
  let i = 0;
  const n = css.length;

  while (i < n) {
    while (i < n && /\s/.test(css[i])) i++;
    if (i >= n) break;

    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? n : end + 2;
      continue;
    }

    const headerStart = i;
    let inStr = null;
    while (i < n) {
      const ch = css[i];
      if (inStr) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === inStr) inStr = null;
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") { inStr = ch; i++; continue; }
      if (ch === '/' && css[i + 1] === '*') {
        const end = css.indexOf('*/', i + 2);
        i = end === -1 ? n : end + 2;
        continue;
      }
      if (ch === '{' || ch === ';') break;
      i++;
    }
    if (i >= n) break;

    if (css[i] === ';') {
      blocks.push({ type: 'at-rule', text: css.slice(headerStart, i + 1).trim() });
      i++;
      continue;
    }

    const header = css.slice(headerStart, i).trim();
    let depth = 1;
    const bodyStart = i + 1;
    i++;
    inStr = null;
    while (i < n && depth > 0) {
      const ch = css[i];
      if (inStr) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === inStr) inStr = null;
        i++;
        continue;
      }
      if (ch === '"' || ch === "'") { inStr = ch; i++; continue; }
      if (ch === '/' && css[i + 1] === '*') {
        const end = css.indexOf('*/', i + 2);
        i = end === -1 ? n : end + 2;
        continue;
      }
      if (ch === '{') depth++;
      else if (ch === '}') depth--;
      i++;
    }
    const body = css.slice(bodyStart, i - 1);
    blocks.push({ type: 'block', header, body, raw: css.slice(headerStart, i) });
  }
  return blocks;
}

function splitSelectors(selectorText) {
  const out = [];
  let cur = '';
  let paren = 0;
  let bracket = 0;
  let inStr = null;
  for (let i = 0; i < selectorText.length; i++) {
    const ch = selectorText[i];
    if (inStr) {
      cur += ch;
      if (ch === '\\' && i + 1 < selectorText.length) { cur += selectorText[++i]; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") { inStr = ch; cur += ch; continue; }
    if (ch === '(') paren++;
    else if (ch === ')') paren = Math.max(0, paren - 1);
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket = Math.max(0, bracket - 1);
    if (ch === ',' && paren === 0 && bracket === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function selectorMatchesHtml(sel, tokens) {
  const cleaned = sel
    .replace(/"[^"]*"|'[^']*'/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/::?[a-zA-Z0-9_-]+(\([^)]*\))?/g, (m) => (m.startsWith(':not(') ? '' : m));

  const classMatches = [...cleaned.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]);
  const idMatches = [...cleaned.matchAll(/#([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map((m) => m[1]);

  if (classMatches.length === 0 && idMatches.length === 0) return true;
  for (const c of classMatches) if (!tokens.classes.has(c)) return false;
  for (const id of idMatches) if (!tokens.ids.has(id)) return false;
  return true;
}

function isLatinCoreFontFace(raw) {
  const famM = raw.match(/font-family\s*:\s*["']?([^;"']+)["']?/i);
  const fam = famM ? famM[1].trim() : '';
  if (fam === 'Google Symbols' || fam === 'Material Icons Extended') return true;
  if (!['Google Sans', 'Google Sans Flex', 'Google Sans Display', 'Roboto'].includes(fam)) return false;
  const weightM = raw.match(/font-weight\s*:\s*([^;]+)/i);
  if (weightM) {
    const w = weightM[1].trim();
    if (!/^(400|500|600|700|100 900|400 700)$/.test(w)) return false;
  }
  const styleM = raw.match(/font-style\s*:\s*([^;]+)/i);
  if (styleM && styleM[1].trim() === 'italic') return false;
  const urM = raw.match(/unicode-range\s*:\s*([^;]+)/i);
  if (urM && !urM[1].includes('U+0000-00FF')) return false;
  return true;
}

function purgeCss(css, tokens, opts = { keepFonts: true }, keyframesStore = []) {
  const blocks = parseTopLevelBlocks(css);
  const out = [];
  for (const b of blocks) {
    if (b.type === 'at-rule') {
      if (!b.text.startsWith('@charset')) out.push(b.text);
      continue;
    }
    const h = b.header;
    if (h.startsWith('@font-face')) {
      if (opts.keepFonts && isLatinCoreFontFace(b.raw)) {
        out.push(b.raw.replace(/font-display\s*:\s*[^;}\s]+/gi, 'font-display:swap'));
      }
      continue;
    }
    if (h.startsWith('@keyframes') || h.startsWith('@-webkit-keyframes')) {
      const kfName = h.replace(/^@(?:-webkit-)?keyframes\s+/, '').trim();
      keyframesStore.push({ name: kfName, raw: b.raw });
      continue;
    }
    if (h.startsWith('@media') || h.startsWith('@supports')) {
      const inner = purgeCss(b.body, tokens, opts, keyframesStore);
      if (inner.trim()) out.push(`${h}{${inner}}`);
      continue;
    }
    if (h.startsWith('@')) {
      out.push(b.raw);
      continue;
    }
    const sels = splitSelectors(h).filter((s) => selectorMatchesHtml(s, tokens));
    if (sels.length > 0 && b.body.trim()) {
      out.push(`${sels.join(',')}{${b.body.trim()}}`);
    }
  }
  return out.join('');
}

function minifySimpleCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{;,}])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function main() {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tokens = extractHtmlTokens(indexHtml);

  const baseCss = fs.readFileSync(path.join(STYLES, 'base.css'), 'utf8');
  const layoutCss = fs.readFileSync(path.join(STYLES, 'layout.css'), 'utf8');
  const componentsCss = fs.readFileSync(path.join(STYLES, 'components.css'), 'utf8');

  // 1. Minimal Latin fonts.css
  const fontBlocks = parseTopLevelBlocks(baseCss)
    .filter((b) => b.type === 'block' && b.header.startsWith('@font-face') && isLatinCoreFontFace(b.raw))
    .map((b) => b.raw.replace(/font-display\s*:\s*[^;}\s]+/gi, 'font-display:swap'));
  const fontsCss = minifySimpleCss(fontBlocks.join('\n'));
  fs.writeFileSync(path.join(STYLES, 'fonts.css'), fontsCss);

  // 2. Purge base + layout + components for index.html
  const keyframesStore = [];
  const purgedBase = purgeCss(baseCss, tokens, { keepFonts: true }, keyframesStore);
  const purgedLayout = purgeCss(layoutCss, tokens, { keepFonts: false }, keyframesStore);
  const purgedComponents = purgeCss(componentsCss, tokens, { keepFonts: false }, keyframesStore);

  const rulesWithoutKf = purgedBase + purgedLayout + purgedComponents;
  const usedKeyframes = keyframesStore
    .filter((kf) => rulesWithoutKf.includes(kf.name))
    .map((kf) => kf.raw)
    .join('');

  const finalCore = minifySimpleCss(rulesWithoutKf + usedKeyframes);
  fs.writeFileSync(path.join(STYLES, 'index-core.min.css'), finalCore);

  // 3. Minify first-party stylesheets
  const firstParty = [
    'choicemobile.css',
    'store.css',
    'catalog.css',
    'offers.css',
    'checkout.css',
    'appliances.css',
    'earbuds.css',
    'compare.css',
    'admin-offers.css',
    'popup-page.css',
  ];
  const minStats = {};
  for (const fname of firstParty) {
    const raw = fs.readFileSync(path.join(STYLES, fname), 'utf8');
    const min = minifySimpleCss(raw);
    const outName = fname.replace(/\.css$/, '.min.css');
    fs.writeFileSync(path.join(STYLES, outName), min);
    minStats[outName] = `${(raw.length / 1024).toFixed(1)}KB -> ${(min.length / 1024).toFixed(1)}KB`;
  }

  console.log({
    originalGoogleCssKB: Number(((baseCss.length + layoutCss.length + componentsCss.length) / 1024).toFixed(1)),
    fontsCssKB: Number((fontsCss.length / 1024).toFixed(1)),
    indexCoreMinKB: Number((finalCore.length / 1024).toFixed(1)),
    firstPartyMinified: minStats,
  });
}

main();
