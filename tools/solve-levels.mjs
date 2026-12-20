// Plays every Glow Match garden with the in-game greedy hint.
// Usage: node tools/solve-levels.mjs [attempts]
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'www');
const attempts = Math.max(1, Number(process.argv[2] || 12));
const fromGarden = Math.max(1, Number(process.argv[3] || 1));
const toGarden = process.argv[4] ? Math.max(fromGarden, Number(process.argv[4])) : 0;
const chrome = process.env.CHROME || '/usr/local/bin/google-chrome';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json'
};

const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || '/').split('?')[0]);
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end('missing');
    return;
  }
  const ext = path.extname(file);
  res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  protocolTimeout: 1800000,
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') console.error('PAGE', msg.text());
});
page.on('pageerror', (err) => console.error('PAGEERROR', err));
await page.goto('http://127.0.0.1:' + port + '/index.html?fast', { waitUntil: 'networkidle0' });
const selftest = await page.evaluate(() => ({
  pass: document.body.dataset.selftest,
  bad: (window.__selfBad || [])
}));
if (selftest.pass !== 'pass') {
  const bad = await page.evaluate(() => {
    const out = [];
    if (document.body.dataset.selftest !== 'pass') out.push(document.body.dataset.selftest);
    return out;
  });
  console.error('Self-test did not pass', bad);
}
const table = await page.evaluate(async (tries, fromGarden, toGarden) => {
  const levels = window.LUMINA_LEVELS;
  const last = toGarden > 0 ? Math.min(levels.length, toGarden) : levels.length;
  const rows = [];
  for (let i = fromGarden - 1; i < last; i++) {
    let wins = 0;
    let loss = null;
    let usedSum = 0;
    let usedMin = null;
    let usedMax = null;
    let leftSum = 0;
    for (let n = 0; n < tries; n++) {
      const result = window.__LUMINA.solve(i);
      const left = Math.max(0, result.moves || 0);
      const used = Math.max(0, levels[i].moves - left);
      usedSum += used;
      leftSum += left;
      if (usedMin == null || used < usedMin) usedMin = used;
      if (usedMax == null || used > usedMax) usedMax = used;
      if (result.win) wins++;
      else if (!loss) loss = result;
    }
    rows.push({
      garden: i + 1,
      name: levels[i].name,
      allowed: levels[i].moves,
      wins,
      tries,
      rate: wins / tries,
      usedAvg: usedSum / tries,
      usedMin,
      usedMax,
      leftAvg: leftSum / tries,
      loss
    });
  }
  return rows;
}, attempts, fromGarden, toGarden);
await browser.close();
server.close();

let failed = 0;
console.log('garden\twins\trate\tused\tleft\tallowed\tname');
for (const row of table) {
  const pct = Math.round(row.rate * 100);
  if (row.wins === 0) failed++;
  const extra = row.loss ? '\t' + JSON.stringify(row.loss) : '';
  const used = row.usedMin === row.usedMax
    ? String(row.usedMin)
    : (row.usedMin + '-' + row.usedMax + ' avg ' + row.usedAvg.toFixed(1));
  console.log(row.garden + '\t' + row.wins + '/' + row.tries + '\t' + pct + '%\t' + used + '\t' + row.leftAvg.toFixed(1) + '\t' + row.allowed + extra + '\t' + row.name);
}
console.log(failed ? ('UNBEATEN ' + failed) : 'ALL BEATABLE');
process.exit(failed ? 1 : 0);
