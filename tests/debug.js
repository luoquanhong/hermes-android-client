const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();

  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  await page.goto('http://localhost:8642/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const state = await page.evaluate(() => {
    const phone = document.getElementById('phone');
    const topbar = document.querySelector('.topbar');
    const h1 = document.querySelector('.topbar h1');
    const sess = document.querySelectorAll('.sess');
    const phoneRect = phone ? phone.getBoundingClientRect() : null;
    const topbarRect = topbar ? topbar.getBoundingClientRect() : null;
    return {
      url: location.href,
      title: document.title,
      phoneW: phoneRect ? Math.round(phoneRect.width) : null,
      phoneH: phoneRect ? Math.round(phoneRect.height) : null,
      phoneDisplay: phone ? getComputedStyle(phone).display : null,
      bodyDisplay: getComputedStyle(document.body).display,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      innerW: window.innerWidth,
      innerH: window.innerHeight,
      sessCount: sess.length,
      topbarY: topbarRect ? Math.round(topbarRect.y) : null,
      topbarH: topbarRect ? Math.round(topbarRect.height) : null,
      h1Text: h1 ? h1.textContent : null,
      h1FontSize: h1 ? getComputedStyle(h1).fontSize : null,
      viewSessionsClass: document.getElementById('view-sessions')?.className,
    };
  });

  console.log('=== 页面状态 ===');
  console.log(JSON.stringify(state, null, 2));
  console.log('=== JS 错误 ===');
  console.log(errors.length ? errors.join('\n') : '无错误');

  await browser.close();
})();
