// uso: node render.js arquivo.html saida.png W H
const { chromium } = require('playwright');
(async () => {
  const [, , inp, out, W, H] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  await p.goto('file://' + require('path').resolve(inp));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: +W, height: +H } });
  await b.close();
})();
