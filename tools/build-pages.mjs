#!/usr/bin/env node
/* Build the GitHub Pages folder: the web game plus a live-update zip and manifest. */
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
const out = resolve(root, process.argv[2] || 'dist');
const liveDir = join(out, 'live');
const zipPath = join(liveDir, 'www.zip');
const manifestPath = join(liveDir, 'manifest.json');
const PUBLIC_BASE = 'https://cowboyjoe33.github.io/Lumina/';

function listFiles(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) listFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { dosTime, dosDate };
}

function zipFiles(files) {
  const { dosTime, dosDate } = dosDateTime();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const name = file.name.replace(/\\/g, '/');
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = file.data;
    const compressed = deflateRawSync(raw);
    const useStore = compressed.length >= raw.length;
    const payload = useStore ? raw : compressed;
    const method = useStore ? 0 : 8;
    const crc = crc32(raw);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    const localFull = Buffer.concat([local, nameBuf, payload]);
    locals.push(localFull);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(dosTime, 12);
    central.writeUInt16LE(dosDate, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, nameBuf]));
    offset += localFull.length;
  }
  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, centralDir, end]);
}

async function lookupStoreVersion() {
  try {
    const res = await fetch('https://itunes.apple.com/lookup?bundleId=com.loadlink.lumina', {
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return '';
    const data = await res.json();
    const version = data && data.results && data.results[0] && data.results[0].version;
    return version ? String(version) : '';
  } catch (e) {
    return '';
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(liveDir, { recursive: true });
cpSync(www, out, { recursive: true });

const versionInfo = JSON.parse(readFileSync(join(www, 'live-version.json'), 'utf8'));
const files = listFiles(www)
  .map((full) => ({
    name: relative(www, full).replace(/\\/g, '/'),
    data: readFileSync(full)
  }))
  .filter((file) => file.name !== '.nojekyll')
  .sort((a, b) => a.name.localeCompare(b.name));

const zip = zipFiles(files);
writeFileSync(zipPath, zip);
const sha256 = createHash('sha256').update(zip).digest('hex');
const lookedUpStoreVersion = await lookupStoreVersion();
const storeVersion = lookedUpStoreVersion || String(versionInfo.storeVersion || '1.1.0');
const manifest = {
  schema: 1,
  webVersion: String(versionInfo.webVersion || '1.1.0'),
  minNativeVersion: String(versionInfo.minNativeVersion || '1.1.0'),
  url: PUBLIC_BASE + 'live/www.zip',
  sha256,
  storeVersion,
  appStoreUrl: 'https://apps.apple.com/us/app/id6848709779',
  bundleId: 'com.loadlink.lumina',
  appleId: '6848709779'
};
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
writeFileSync(join(out, '.nojekyll'), '');
console.log('Wrote', relative(root, out), 'webVersion', manifest.webVersion, 'sha256', sha256);
