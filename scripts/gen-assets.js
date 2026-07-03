// 앱 아이콘/스플래시/파비콘을 헤드리스 Chrome 으로 렌더링해 PNG 로 저장한다.
// 외부 저작권 이미지 없이 코드로 그린 귀여운 로직그리드 엠블럼.
//
// 실행: node scripts/gen-assets.js  (macOS + Google Chrome 필요)

const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ASSETS = path.join(__dirname, '..', 'assets');

// 엠블럼: 흰 라운드 패널 + 2×2 파스텔 셀 + 가운데 퍼즐 조각.
function emblem(scale) {
  const cells = ['#FF8FA3', '#7FB2FF', '#67C99A', '#FFC24B'];
  const marks = ['🌸', '🔷', '✅', '⭐'];
  const gap = 6 * scale;
  const cell = 96 * scale;
  const pad = 30 * scale;
  const cellHtml = cells
    .map(
      (c, i) =>
        `<div style="width:${cell}px;height:${cell}px;border-radius:${22 * scale}px;background:${c};
          display:flex;align-items:center;justify-content:center;font-size:${44 * scale}px;">${marks[i]}</div>`
    )
    .join('');
  return `
    <div style="position:relative;background:#FFFFFF;border-radius:${64 * scale}px;padding:${pad}px;
      box-shadow:0 ${10 * scale}px ${28 * scale}px rgba(150,90,110,0.28);">
      <div style="display:grid;grid-template-columns:repeat(2,${cell}px);gap:${gap}px;">${cellHtml}</div>
      <div style="position:absolute;right:${-18 * scale}px;bottom:${-18 * scale}px;
        font-size:${120 * scale}px;filter:drop-shadow(0 ${4 * scale}px ${6 * scale}px rgba(0,0,0,0.2));">🧩</div>
    </div>`;
}

function page(size, { bg, emblemScale, emblemBox }) {
  const bgCss = bg ? `background:linear-gradient(135deg,#FFB3C1 0%,#FF8FA3 55%,#FF7E97 100%);` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box;}
    html,body{width:${size}px;height:${size}px;}
    .wrap{width:${size}px;height:${size}px;${bgCss}display:flex;align-items:center;justify-content:center;
      font-family:-apple-system,'Apple Color Emoji',sans-serif;}
    .box{width:${emblemBox}px;height:${emblemBox}px;display:flex;align-items:center;justify-content:center;}
  </style></head><body>
    <div class="wrap"><div class="box">${emblem(emblemScale)}</div></div>
  </body></html>`;
}

async function shot(browser, html, size, out, transparent) {
  const p = await browser.newPage();
  await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 150));
  await p.screenshot({ path: out, omitBackground: !!transparent, type: 'png' });
  await p.close();
  console.log('wrote', path.basename(out), `${size}x${size}`);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });

  // 앱 아이콘: 핑크 그라디언트 풀블리드.
  await shot(browser, page(1024, { bg: true, emblemScale: 1.6, emblemBox: 760 }), 1024, path.join(ASSETS, 'icon.png'));

  // 안드로이드 적응형 전경: 투명 배경, 엠블럼을 안전 영역(가운데)만.
  await shot(browser, page(1024, { bg: false, emblemScale: 1.35, emblemBox: 620 }), 1024, path.join(ASSETS, 'android-icon-foreground.png'), true);

  // 스플래시 로고(투명): expo-splash-screen 이 backgroundColor 위에 합성.
  await shot(browser, page(1024, { bg: false, emblemScale: 1.5, emblemBox: 720 }), 1024, path.join(ASSETS, 'splash-icon.png'), true);

  // 파비콘.
  await shot(browser, page(96, { bg: true, emblemScale: 0.14, emblemBox: 78 }), 96, path.join(ASSETS, 'favicon.png'));

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
