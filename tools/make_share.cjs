// Draws public/img/share.png, the picture shown when the site's link is sent in a chat. Needs Playwright.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const pub = path.join(__dirname, "../public"), b64 = f => fs.readFileSync(path.join(pub, f)).toString("base64");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<style>@font-face{font-family:M;src:url(data:font/woff2;base64,${b64("fonts/metamorphous-latin-400-normal.woff2")})}
    @font-face{font-family:A;src:url(data:font/woff2;base64,${b64("fonts/alegreya-latin-700-normal.woff2")})}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#15172b;color:#fff}
    img{image-rendering:pixelated;position:absolute}.s{width:1200px;bottom:32px;left:0}
    .t{position:absolute;left:0;right:0;height:32px;background:url(data:image/png;base64,${b64("img/tile.png")});image-rendering:pixelated}
    h1{font:400 118px/1 M;margin:0;position:absolute;top:66px;left:0;right:0;text-align:center;text-shadow:0 5px 0 #15172b}
    p{font:700 34px/1 A;margin:0;position:absolute;top:200px;left:0;right:0;text-align:center;color:#fed83d;text-shadow:0 2px 0 #15172b,0 0 12px #15172b}</style>
    <img class="s" src="data:image/png;base64,${b64("img/skyline.png")}"><div class="t" style="top:0"></div><div class="t" style="bottom:0"></div>
    <h1>Imperial Anatol</h1><p>The official seat of the Empire</p>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(pub, "img/share.png") }); await b.close();
})();
