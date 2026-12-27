#!/usr/bin/env node
/**
 * Choice Mobile Image Optimization & WebP Migration Pipeline
 * Supports --dry-run, --apply, and --rollback.
 * - Preserves backups in backups/original-images/
 * - Converts eligible PNG/JPG/JPEG assets in src/assets/images & src/assets/videos/clients to WebP via cwebp
 * - Generates responsive 320w / 480w / 768w WebP derivatives where source dimensions warrant
 * - Strips metadata (-metadata none), preserves alpha transparency (-alpha_q 92)
 * - Logs every conversion in backups/image-migration-log.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(ROOT, 'backups', 'original-images');
const LOG_PATH = path.join(ROOT, 'backups', 'image-migration-log.json');
const CWEBP = fs.existsSync('/opt/homebrew/bin/cwebp') ? '/opt/homebrew/bin/cwebp' : 'cwebp';

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const ROLLBACK = args.has('--rollback');

const TARGET_DIRS = [
  path.join(ROOT, 'src', 'assets', 'images'),
  path.join(ROOT, 'src', 'assets', 'videos', 'clients'),
];

const RESPONSIVE_WIDTHS = [320, 480, 768];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function getDimensions(filePath) {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', filePath], { encoding: 'utf8' });
  const w = Number(out.match(/pixelWidth:\s*(\d+)/)?.[1] || 0);
  const h = Number(out.match(/pixelHeight:\s*(\d+)/)?.[1] || 0);
  return { width: w, height: h };
}

function qualityForPath(relPath) {
  if (relPath.includes('/banners/')) return '82';
  if (relPath.includes('/categories/')) return '82';
  if (relPath.includes('/clients/')) return '80';
  if (relPath.includes('/phones/')) return '84';
  if (relPath.includes('/accessories/')) return '84';
  return '82';
}

function doRollback() {
  if (!fs.existsSync(LOG_PATH)) {
    console.error('No migration log found at', LOG_PATH);
    process.exit(1);
  }
  const log = JSON.parse(fs.readFileSync(LOG_PATH, 'utf8'));
  for (const entry of log.converted || []) {
    const backupFile = path.join(BACKUP_DIR, entry.sourceRel);
    const origFile = path.join(ROOT, entry.sourceRel);
    if (fs.existsSync(backupFile)) {
      fs.mkdirSync(path.dirname(origFile), { recursive: true });
      fs.copyFileSync(backupFile, origFile);
    }
    if (entry.webpRel && entry.webpRel !== entry.sourceRel) {
      const webpFile = path.join(ROOT, entry.webpRel);
      if (fs.existsSync(webpFile)) fs.unlinkSync(webpFile);
    }
    for (const v of entry.variants || []) {
      const vp = path.join(ROOT, v.rel);
      if (fs.existsSync(vp)) fs.unlinkSync(vp);
    }
  }
  console.log(`Rolled back ${log.converted?.length || 0} images from ${BACKUP_DIR}`);
}

function main() {
  if (ROLLBACK) {
    doRollback();
    return;
  }

  const allFiles = TARGET_DIRS.flatMap((d) => walk(d))
    .filter((p) => /\.(png|jpe?g|webp)$/i.test(p))
    .filter((p) => !/-(320|480|768)\.webp$/i.test(p))
    .sort();

  const report = {
    timestamp: new Date().toISOString(),
    dryRun: DRY_RUN,
    originalTotalBytes: 0,
    optimizedTotalBytes: 0,
    converted: [],
  };

  for (const absPath of allFiles) {
    const rel = path.relative(ROOT, absPath);
    const ext = path.extname(absPath).toLowerCase();
    const sizeBefore = fs.statSync(absPath).size;
    report.originalTotalBytes += sizeBefore;

    const { width, height } = getDimensions(absPath);
    const q = qualityForPath(rel);
    const webpRel = ext === '.webp' ? rel : rel.replace(/\.(png|jpe?g)$/i, '.webp');
    const webpAbs = path.join(ROOT, webpRel);

    if (DRY_RUN) {
      report.converted.push({ sourceRel: rel, webpRel, sizeBefore, width, height, quality: Number(q) });
      continue;
    }

    // Backup original before touching
    const backupAbs = path.join(BACKUP_DIR, rel);
    if (!fs.existsSync(backupAbs)) {
      fs.mkdirSync(path.dirname(backupAbs), { recursive: true });
      fs.copyFileSync(absPath, backupAbs);
    }

    // Encode main WebP (from original backup so re-runs never double-compress)
    const srcForEncode = backupAbs;
    const tmpMain = webpAbs + '.tmp.webp';
    execFileSync(CWEBP, ['-q', q, '-alpha_q', '92', '-m', '6', '-metadata', 'none', srcForEncode, '-o', tmpMain], {
      stdio: 'ignore',
    });

    const newSize = fs.statSync(tmpMain).size;
    // Only replace an existing .webp if we actually saved bytes; always create for png/jpg
    if (ext === '.webp' && newSize >= sizeBefore) {
      fs.unlinkSync(tmpMain);
    } else {
      fs.renameSync(tmpMain, webpAbs);
      if (ext !== '.webp' && fs.existsSync(absPath)) {
        fs.unlinkSync(absPath);
      }
    }

    const finalMainSize = fs.statSync(webpAbs).size;
    report.optimizedTotalBytes += finalMainSize;

    // Generate responsive variants for large product / banner images
    const variants = [];
    const shouldGenerateVariants =
      (rel.includes('/phones/') || rel.includes('/accessories/') || rel.includes('/banners/') || rel.includes('/appliances/')) &&
      width >= 760;

    if (shouldGenerateVariants) {
      for (const targetW of RESPONSIVE_WIDTHS) {
        if (targetW >= width - 40) continue;
        const targetH = Math.round((height * targetW) / width);
        const varRel = webpRel.replace(/\.webp$/i, `-${targetW}.webp`);
        const varAbs = path.join(ROOT, varRel);
        const vq = targetW <= 480 ? '78' : q;
        execFileSync(
          CWEBP,
          ['-q', vq, '-alpha_q', '90', '-m', '6', '-metadata', 'none', '-resize', String(targetW), String(targetH), srcForEncode, '-o', varAbs],
          { stdio: 'ignore' }
        );
        variants.push({ width: targetW, height: targetH, rel: varRel, bytes: fs.statSync(varAbs).size });
      }
    }

    report.converted.push({
      sourceRel: rel,
      webpRel,
      width,
      height,
      quality: Number(q),
      sizeBefore,
      sizeAfter: finalMainSize,
      savingsPct: Number((((sizeBefore - finalMainSize) / sizeBefore) * 100).toFixed(1)),
      variants,
    });
  }

  if (!DRY_RUN) {
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
    fs.writeFileSync(LOG_PATH, JSON.stringify(report, null, 2));
  }

  const savedMB = ((report.originalTotalBytes - report.optimizedTotalBytes) / 1048576).toFixed(2);
  const pct = report.originalTotalBytes
    ? (((report.originalTotalBytes - report.optimizedTotalBytes) / report.originalTotalBytes) * 100).toFixed(1)
    : '0.0';
  console.log(
    JSON.stringify(
      {
        dryRun: DRY_RUN,
        filesProcessed: report.converted.length,
        originalKB: Number((report.originalTotalBytes / 1024).toFixed(1)),
        optimizedMainKB: Number((report.optimizedTotalBytes / 1024).toFixed(1)),
        savedMB: Number(savedMB),
        savingsPct: Number(pct),
      },
      null,
      2
    )
  );
}

main();

