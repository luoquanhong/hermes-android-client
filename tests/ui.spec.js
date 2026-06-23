const { test, expect } = require('@playwright/test');

test.use({
  baseURL: 'http://localhost:8642',
  viewport: { width: 375, height: 812 },
});

// ========== 1. 顶部导航栏 .topbar ==========

test('顶部栏容器顶部坐标在视口内', async ({ page }) => {
  await page.goto('/');
  const topbar = page.locator('#view-sessions .topbar');
  await expect(topbar).toBeVisible();
  const box = await topbar.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
});

test('顶部栏容器完全在视口上半部内', async ({ page }) => {
  await page.goto('/');
  const topbar = page.locator('#view-sessions .topbar');
  const box = await topbar.boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(312);
});

test('标题“会话”文本可见', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('#view-sessions .topbar h1');
  await expect(h1).toBeVisible();
  await expect(h1).toHaveText('会话');
});

test('标题字号在16px到24px之间', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('#view-sessions .topbar h1');
  const fontSize = await h1.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(16);
  expect(fontSize).toBeLessThanOrEqual(24);
});

test('标题“会话”不被遮挡', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('#view-sessions .topbar h1');
  await expect(h1).toBeVisible();
  const box = await h1.boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const isOccluded = await page.evaluate(([x, y]) => {
    const el = document.elementFromPoint(x, y);
    if (!el) return false;
    const h1 = document.querySelector('#view-sessions .topbar h1');
    if (!h1) return false;
    return el === h1 || h1.contains(el) || el.contains(h1);
  }, [cx, cy]);
  expect(isOccluded).toBe(true);
});

test('标题“会话”可点击且无元素拦截', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('#view-sessions .topbar h1');
  await expect(h1).toBeVisible();
  await h1.click({ trial: true });
});

test('右侧图标可见且尺寸不小于28px', async ({ page }) => {
  await page.goto('/');
  const icons = page.locator('#view-sessions .topbar .ic');
  const count = await icons.count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    const icon = icons.nth(i);
    await expect(icon).toBeVisible();
    const box = await icon.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(28);
    expect(box.height).toBeGreaterThanOrEqual(28);
  }
});

// ========== 2. 底部导航栏 .bottombar ==========

test('底栏容器完全在视口内且不被截断', async ({ page }) => {
  await page.goto('/');
  const bottombar = page.locator('.bottombar');
  await expect(bottombar).toBeVisible();
  const box = await bottombar.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(812);
});

test('四个tab全部可见', async ({ page }) => {
  await page.goto('/');
  const tabs = page.locator('.bottombar .tab');
  await expect(tabs).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await expect(tabs.nth(i)).toBeVisible();
  }
});

test('每个tab文字可见且字号不小于10px', async ({ page }) => {
  await page.goto('/');
  const tabSpans = page.locator('.bottombar .tab span');
  const count = await tabSpans.count();
  expect(count).toBe(4);
  for (let i = 0; i < count; i++) {
    const span = tabSpans.nth(i);
    await expect(span).toBeVisible();
    const text = await span.innerText();
    expect(text.trim().length).toBeGreaterThan(0);
    const fontSize = await span.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    expect(fontSize).toBeGreaterThanOrEqual(10);
  }
});

test('当前选中的tab是“会话”', async ({ page }) => {
  await page.goto('/');
  const activeTab = page.locator('.bottombar .tab.tab-act');
  await expect(activeTab).toHaveCount(1);
  const span = activeTab.locator('span');
  await expect(span).toHaveText('会话');
});

test('点击“设置”tab可切换到设置视图', async ({ page }) => {
  await page.goto('/');
  const settingsTab = page.locator('.bottombar .tab[data-view="settings"]');
  await settingsTab.click();
  await expect(page.locator('#view-settings')).toHaveClass(/active/);
});

test('点击“工具”tab可切换到工具视图', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bottombar .tab[data-view="tools"]').click();
  await expect(page.locator('#view-tools')).toHaveClass(/active/);
});

test('点击“任务”tab可切换到任务视图', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bottombar .tab[data-view="tasks"]').click();
  await expect(page.locator('#view-tasks')).toHaveClass(/active/);
});

test('点击“会话”tab可切回会话列表', async ({ page }) => {
  await page.goto('/');
  // 先切到别的视图
  await page.locator('.bottombar .tab[data-view="settings"]').click();
  await expect(page.locator('#view-settings')).toHaveClass(/active/);
  // 再切回会话
  await page.locator('.bottombar .tab[data-view="sessions"]').click();
  await expect(page.locator('#view-sessions')).toHaveClass(/active/);
});

// ========== 3. 悬浮新建按钮 .fab ==========

test('FAB按钮可见且触控尺寸不小于44px', async ({ page }) => {
  await page.goto('/');
  const fab = page.locator('.fab');
  await expect(fab).toBeVisible();
  const box = await fab.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test('FAB不遮挡底部任何一个tab', async ({ page }) => {
  await page.goto('/');
  const fab = page.locator('.fab');
  const fabBox = await fab.boundingBox();
  const tabs = page.locator('.bottombar .tab');
  const count = await tabs.count();
  for (let i = 0; i < count; i++) {
    const tb = await tabs.nth(i).boundingBox();
    const overlap = !(fabBox.x + fabBox.width <= tb.x ||
                      tb.x + tb.width <= fabBox.x ||
                      fabBox.y + fabBox.height <= tb.y ||
                      tb.y + tb.height <= fabBox.y);
    expect(overlap).toBeFalsy();
  }
});

test('点击FAB触发新建会话并打开对话视图', async ({ page }) => {
  await page.goto('/');
  const fab = page.locator('.fab');
  await fab.click();
  await expect(page.locator('#view-chat')).toHaveClass(/active/);
});

// ========== 4. 会话列表渲染 ==========

test('会话列表渲染至少5个会话卡片', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card', { state: 'attached' });
  const count = await page.locator('.session-card').count();
  expect(count).toBeGreaterThanOrEqual(5);
});

test('分组标题“今天”或“智能路由”或“安卓客户端”可见', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  const groupTexts = page.getByText(/今天|智能路由|安卓客户端/);
  await expect(groupTexts.first()).toBeVisible();
});

test('所有会话卡片核心元素齐全', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  const cards = page.locator('.session-card');
  const count = await cards.count();
  expect(count).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const title = card.locator('.sess-top .sess-title');
    await expect(title).toBeVisible();
    expect(await title.innerText()).not.toBe('');
    const time = card.locator('.sess-time');
    await expect(time).toBeVisible();
    expect(await time.innerText()).not.toBe('');
    const preview = card.locator('.sess-preview');
    await expect(preview).toBeVisible();
    expect(await preview.innerText()).not.toBe('');
    const tag = card.locator('.sess-tag').first();
    await expect(tag).toBeVisible();
    expect(await tag.innerText()).not.toBe('');
  }
});

test('点击第一个会话卡片进入对话视图', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  const firstCard = page.locator('.session-card').first();
  await firstCard.click();
  await expect(page.locator('#view-chat')).toHaveClass(/active/);
});

// ========== 5. 主题系统 ==========

test('默认主题为sky或localStorage持久化值', async ({ page }) => {
  await page.goto('/');
  const stored = await page.evaluate(() => localStorage.getItem('hermes-theme'));
  const theme = await page.locator('html').getAttribute('data-theme');
  if (stored) {
    expect(theme).toBe(stored);
  } else {
    expect(theme).toBe('sky');
  }
});

test('切换到mint主题后属性及持久化生效', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bottombar .tab[data-view="settings"]').click();
  await page.waitForSelector('.theme-card');
  const mintCard = page.locator('.theme-card[data-theme-id="mint"]');
  await mintCard.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'mint');
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());
  expect(primary.toLowerCase()).toBe('#10b981');
  const stored = await page.evaluate(() => localStorage.getItem('hermes-theme'));
  expect(stored).toBe('mint');
});

test('切换到amber主题后属性及持久化生效', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bottombar .tab[data-view="settings"]').click();
  await page.waitForSelector('.theme-card');
  const amberCard = page.locator('.theme-card[data-theme-id="amber"]');
  await amberCard.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'amber');
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());
  expect(primary.toLowerCase()).toBe('#d97706');
  const stored = await page.evaluate(() => localStorage.getItem('hermes-theme'));
  expect(stored).toBe('amber');
});

test('切换回sky主题后持久化更新', async ({ page }) => {
  await page.goto('/');
  await page.locator('.bottombar .tab[data-view="settings"]').click();
  await page.waitForSelector('.theme-card');
  const mintCard = page.locator('.theme-card[data-theme-id="mint"]');
  await mintCard.click();
  const skyCard = page.locator('.theme-card[data-theme-id="sky"]');
  await skyCard.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sky');
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());
  expect(primary.toLowerCase()).toBe('#3b82f6');
  const stored = await page.evaluate(() => localStorage.getItem('hermes-theme'));
  expect(stored).toBe('sky');
});

// ========== 6. 搜索与筛选 ==========

test('搜索框可见可输入', async ({ page }) => {
  await page.goto('/');
  const searchInput = page.locator('#sess-search');
  await expect(searchInput).toBeVisible();
  await searchInput.fill('nginx');
  const value = await searchInput.inputValue();
  expect(value).toBe('nginx');
});

test('搜索过滤导致会话卡片数量减少', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  const initialCount = await page.locator('.session-card').count();
  const searchInput = page.locator('#sess-search');
  await searchInput.fill('nginx');
  await page.waitForTimeout(500);
  const filteredCount = await page.locator('.session-card').count();
  expect(filteredCount).toBeLessThan(initialCount);
});

test('点击“今天”标签后筛选状态变更', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  const initialCount = await page.locator('.session-card').count();
  const todayTag = page.locator('#sess-tags .tag[data-filter="today"]');
  await todayTag.click();
  await expect(todayTag).toHaveClass(/tag-act/);
  const allTag = page.locator('#sess-tags .tag[data-filter="all"]');
  await expect(allTag).not.toHaveClass(/tag-act/);
  await page.waitForTimeout(500);
  const updatedCount = await page.locator('.session-card').count();
  expect(updatedCount).toBeLessThan(initialCount);
});

// ========== 7. 对话视图 ==========

test('对话视图中AI消息包含Markdown渲染的结构化元素', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  await page.locator('.session-card').first().click();
  await expect(page.locator('.ai-bubble')).toBeVisible({ timeout: 5000 });
  const mdTable = page.locator('.ai-bubble .md-table');
  await expect(mdTable.first()).toBeVisible({ timeout: 5000 });
});

test('对话视图包含工具卡片(.tool-card)', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  await page.locator('.session-card').first().click();
  await expect(page.locator('.tool-card').first()).toBeVisible({ timeout: 5000 });
  const toolCard = page.locator('.tool-card').first();
  const icon = toolCard.locator('.ti-term, .tool-icon').first();
  await expect(icon).toBeVisible();
  const iconText = await icon.innerText();
  expect(iconText.trim().length).toBeGreaterThan(0);
  const name = toolCard.locator('.ti-name .n');
  await expect(name).toBeVisible();
  const nameText = await name.innerText();
  expect(nameText.trim().length).toBeGreaterThan(0);
  const badge = toolCard.locator('.badge, .b-ok, .b-run');
  await expect(badge).toBeVisible();
  const badgeText = await badge.innerText();
  expect(badgeText.trim().length).toBeGreaterThan(0);
});

test('对话视图包含Terminal输出块(.term-out)', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  await page.locator('.session-card').first().click();
  await expect(page.locator('.term-out').first()).toBeVisible({ timeout: 5000 });
  const termOut = page.locator('.term-out').first();
  await expect(termOut).toBeVisible();
  const bgColor = await termOut.evaluate(el => getComputedStyle(el).backgroundColor);
  const match = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  expect(match).not.toBeNull();
  const r = parseInt(match[1], 10);
  const g = parseInt(match[2], 10);
  const b = parseInt(match[3], 10);
  const brightness = (r + g + b) / 3;
  expect(brightness).toBeLessThan(128);
  const fontFamily = await termOut.evaluate(el => getComputedStyle(el).fontFamily);
  expect(fontFamily.toLowerCase()).toMatch(/monospace|consolas|courier/);
});

test('点击返回按钮从对话视图回到会话列表', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('.session-card');
  await page.locator('.session-card').first().click();
  await page.waitForSelector('#view-chat.active');
  const backButton = page.locator('.chat-topbar .back');
  await backButton.click();
  await expect(page.locator('#view-sessions')).toHaveClass(/active/);
  await expect(page.locator('#view-chat')).not.toHaveClass(/active/);
});
