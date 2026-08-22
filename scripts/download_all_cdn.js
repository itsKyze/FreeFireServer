'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');

const CDN_BASE = 'https://dl.cdn.freefiremobile.com/live/ABHotUpdates/';
const LOCAL_ROOT = path.resolve(__dirname, '../cdn/live/ABHotUpdates');

// Concurrent download limit
const CONCURRENCY = 8;

// List of all optional resource packages in Free Fire
const OPTIONAL_PACKAGES = [
  'optionallocres',
  'optionalclothres',
  'optionalfullscreencgres',
  'optionalludores',
  'optionalmap1res',
  'optionalmap2res',
  'optionalmap4res',
  'optionalmapres',
  'optionalpetres',
  'optionalrushb',
  'optionalrushingpetsres',
  'optionalvoiceres',
  'optionalwerewolves',
];

// Helper to make an HTTPS request
function httpFetch(url, isHead = false) {
  return new Promise((resolve) => {
    const parsed = new URL(url);
    const req = https.request({
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: isHead ? 'HEAD' : 'GET',
      timeout: 10000,
    }, (res) => {
      if (isHead || res.statusCode !== 200) {
        res.resume();
        return resolve({ status: res.statusCode, body: null });
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: 200, body: Buffer.concat(chunks) }));
    });
    req.on('error', () => resolve({ status: 0, body: null }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, body: null }); });
    req.end();
  });
}

// Helper to download a file directly to disk
function downloadFile(url, destPath) {
  return new Promise((resolve) => {
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      return resolve({ status: 200, skipped: true });
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const parsed = new URL(url);

    const req = https.get({
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      timeout: 15000,
    }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return resolve({ status: res.statusCode, failed: true });
      }
      const file = fs.createWriteStream(destPath);
      res.pipe(file);
      file.on('finish', () => file.close(() => resolve({ status: 200, success: true })));
      file.on('error', () => {
        fs.unlink(destPath, () => {});
        resolve({ status: 0, failed: true });
      });
    });

    req.on('error', () => {
      fs.unlink(destPath, () => {});
      resolve({ status: 0, failed: true });
    });
    req.on('timeout', () => {
      req.destroy();
      fs.unlink(destPath, () => {});
      resolve({ status: 0, failed: true });
    });
  });
}

// Queue for concurrency
async function runWithPool(items, limit, workerFn) {
  let index = 0;
  const workers = Array(Math.min(limit, items.length)).fill(0).map(async () => {
    while (index < items.length) {
      const current = items[index++];
      await workerFn(current);
    }
  });
  await Promise.all(workers);
}

// Download all assets defined in a fileinfo text
async function downloadBundleAssets(baseRelPath, fileinfoText) {
  const lines = fileinfoText.toString('utf8').split(/\r?\n/).filter(l => l.trim());
  const tasks = [];

  for (const line of lines) {
    const parts = line.split(',');
    const filename = parts[0]?.trim();
    if (!filename) continue;
    tasks.push(filename);
  }

  console.log(`  📦 Found ${tasks.length} files in ${baseRelPath} ... Downloading`);

  let completed = 0;
  await runWithPool(tasks, CONCURRENCY, async (filename) => {
    const fileUrl = `${CDN_BASE}${baseRelPath}/${filename}`;
    const dest = path.join(LOCAL_ROOT, baseRelPath, filename);
    const res = await downloadFile(fileUrl, dest);
    completed++;
    if (completed % 10 === 0 || completed === tasks.length) {
      process.stdout.write(`\r  ⏳ Download progress: ${completed}/${tasks.length} (${Math.round((completed/tasks.length)*100)}%)`);
    }
  });
  console.log('\n  ✅ Bundle complete.');
}

// Scan and download main game versions (e.g. 1.50.0 to 1.99.9)
async function scanAndDownloadGameVersions(majorMin = 50, majorMax = 95) {
  console.log('\n========================================');
  console.log('🔍 Scanning for Game Versions (Main Versions)');
  console.log('========================================');

  for (let major = majorMin; major <= majorMax; major++) {
    for (let patch = 0; patch <= 9; patch++) {
      const ver = `1.${major}.${patch}`;
      const relPath = `android/${ver}`;
      const fileinfoUrl = `${CDN_BASE}${relPath}/fileinfo`;

      const check = await httpFetch(fileinfoUrl);
      if (check.status === 200 && check.body && check.body.length > 0) {
        console.log(`\n🎉 Found version: [ ${ver} ]!`);
        // Save fileinfo locally
        const infoDest = path.join(LOCAL_ROOT, relPath, 'fileinfo');
        fs.mkdirSync(path.dirname(infoDest), { recursive: true });
        fs.writeFileSync(infoDest, check.body);

        // Also fetch fileinfo_latest if exists
        const latestCheck = await httpFetch(`${CDN_BASE}${relPath}/fileinfo_latest`);
        if (latestCheck.status === 200 && latestCheck.body) {
          fs.writeFileSync(path.join(LOCAL_ROOT, relPath, 'fileinfo_latest'), latestCheck.body);
        }

        // Download all files for this version
        await downloadBundleAssets(relPath, check.body);
      }
    }
  }
}

// Scan and download optional resource packages
async function scanAndDownloadOptionalPackages(maxVersionNumber = 350) {
  console.log('\n========================================');
  console.log('🔍 Scanning for Optional Resource Packages');
  console.log('========================================');

  for (const pkg of OPTIONAL_PACKAGES) {
    console.log(`\n🔎 Checking package: ${pkg}...`);
    for (let v = 1; v <= maxVersionNumber; v++) {
      const relPath = `android/optional/${pkg}/${v}`;
      const fileinfoUrl = `${CDN_BASE}${relPath}/fileinfo`;

      const check = await httpFetch(fileinfoUrl);
      if (check.status === 200 && check.body && check.body.length > 0) {
        console.log(`  ✨ Available: ${pkg} (version ${v})`);
        const infoDest = path.join(LOCAL_ROOT, relPath, 'fileinfo');
        fs.mkdirSync(path.dirname(infoDest), { recursive: true });
        fs.writeFileSync(infoDest, check.body);

        await downloadBundleAssets(relPath, check.body);
      }
    }
  }
}

async function main() {
  console.log('==============================================');
  console.log('🌐 Free Fire Comprehensive CDN Downloader Tool');
  console.log(`📡 CDN Source: ${CDN_BASE}`);
  console.log(`📂 Local Target Path: ${LOCAL_ROOT}`);
  console.log('==============================================');

  // 1. Scan game versions (customizable range)
  // Scans in the range of 1.60.0 to 1.80.9 (most popular versions for private servers)
  await scanAndDownloadGameVersions(60, 80);

  // 2. Scan optional packages
  await scanAndDownloadOptionalPackages(300);

  console.log('\n==============================================');
  console.log('🎊 Scan and download of all versions completed successfully!');
  console.log('==============================================');
}

main().catch(console.error);
