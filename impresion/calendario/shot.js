const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const dsf = +(process.argv[2] || 1), solo = process.argv[3] ? process.argv[3].split(',').map(Number) : null, out = process.argv[4] || 'p';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1080, height: 840 }, deviceScaleFactor: dsf })).newPage();
  await p.goto('file:///tmp/cal/cal.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const pgs = await p.$$('.pg');
  for (let i = 0; i < pgs.length; i++) { if (solo && !solo.includes(i + 1)) continue;
    await pgs[i].screenshot({ path: `/tmp/cal/${out}${String(i + 1).padStart(2, '0')}.${dsf > 2 ? 'png' : 'jpg'}`, ...(dsf > 2 ? {} : { type: 'jpeg', quality: 88 }) }); }
  await b.close();
})();
