# Hermes 安卓客户端 — UI 规格 (SPEC)

> 这份 SPEC 是 DeepSeek-v4-Pro 编写 Playwright 测试用例的**唯一依据**。
> GPT-5.5 审核测试时以此为准绳。所有断言必须可被 Playwright 自动化验证。

## 被测对象

- **URL**: `http://localhost:8642/` （Web App，与 APK 内 WebView 共享同一份 `index.html`）
- **框架**: 原生单页 HTML（无 React/Vue），JS 渲染
- **测试工具**: Playwright + Chromium
- **视口**: 模拟手机竖屏 `375 × 812`（iPhone X 尺寸，与 #phone 容器一致）

## 测试边界（重要）

Playwright 测的是 **Web 层（DOM/CSS/渲染/交互）**。以下两类问题：
- ✅ **可测**：元素尺寸、位置、可见性、可点击性、主题切换、渲染正确性、FAB 遮挡
- ❌ **不可测（Android 原生层）**：系统状态栏 overlay、虚拟三键遮挡 — 这层由 `styles.xml` + StatusBar 插件控制，靠改代码 + 真机验证

本 SPEC 只覆盖**可测**部分。Android 原生层另行手动验证。

---

## UI 元素规格

### 1. 顶部导航栏 `.topbar`

| 断言点 | 规格 |
|:---|:---|
| 容器在视口顶部 | `.topbar` 的 `getBoundingClientRect().top >= 0` |
| 容器完全在视口内 | `.topbar.bottom <= 312`（视口高度 812，topbar 应在上 1/3 内，即 ≤ 312px） |
| 标题可见 | `.topbar h1` 文本为"会话"，`visible=true` |
| **标题字号合理** | `font-size` 在 `16px ~ 24px` 之间（当前规格 20px） |
| **标题不被遮挡** | `.topbar h1` 的中心点，`document.elementFromPoint(cx, cy)` 返回的元素**是 h1 本身或其祖先**（不是别的元素盖在上面） |
| 标题可点击 | h1 或其父级 `.topbar` 能接收点击事件，无元素拦截 |
| 右侧图标可见 | `.topbar .ic` 至少 1 个，`visible=true`，`width>=28 && height>=28` |

> **痛点对照**：泉宏反馈"会话字眼充斥屏幕点不到"。根因是 v4 沉浸式状态栏 overlay 把标题区压住。Web 层断言：标题中心点 `elementFromPoint` 必须命中 h1 自身。

### 2. 底部导航栏 `.bottombar`（含 4 个 `.tab`）

| 断言点 | 规格 |
|:---|:---|
| 容器在视口底部但**不被截断** | `.bottombar.top >= 0 && .bottombar.bottom <= 812`（整个底栏在视口内） |
| 底栏不被虚拟键区遮挡（Web 模拟） | `.bottombar.bottom <= viewport_height`（无溢出） |
| 4 个 tab 全部可见 | `.tab` 元素 count == 4，每个 `visible=true` |
| 每个 tab 文字可见 | tab 的 `<span>` 文本非空，font-size >= 10px |
| 当前选中 tab | `.tab.tab-act` 存在且唯一，文本为"会话" |
| tab 可点击切换 | 点击"设置"tab 后，设置视图显示（`#view-settings.active`） |

> **痛点对照**：泉宏反馈"工具栏被虚拟按键占住"。Web 层断言：底栏整体在视口内、不溢出、4 tab 可见可点。

### 3. 悬浮新建按钮 `.fab`

| 断言点 | 规格 |
|:---|:---|
| 可见 | `visible=true`，`width>=44 && height>=44`（触控最小尺寸） |
| **不遮挡底栏 tab** | fab 与每个 `.tab` 的相交面积 = 0（`getBoundingClientRect` 矩形不相交） |
| 可点击 | 点击后触发新建会话（出现对话视图 `#view-chat.active`） |

> **痛点对照**：之前 fab 半遮挡底栏内容。断言 fab 与 tab 矩形零相交。

### 4. 会话列表渲染

| 断言点 | 规格 |
|:---|:---|
| 渲染至少 5 个会话卡片 | `.sess` 元素 count >= 5 |
| 分组标题可见 | 含"今天"/"智能路由"/"安卓客户端"等分组标题，`visible=true` |
| 每个卡片核心元素齐全 | 标题、时间、摘要、底部标签均存在且非空 |
| 卡片可点击 | 点击第一个卡片后进入对话视图 `#view-chat.active` |

### 5. 主题系统

| 断言点 | 规格 |
|:---|:---|
| 默认主题 | 初始 `<html data-theme>` = "sky"（或 localStorage 已存值） |
| 三主题可切换 | 进设置页，点击 mint/amber 主题卡后，`data-theme` 属性变成对应值 |
| 切换实时生效 | 切换后页面背景 CSS 变量 `--primary` 值变化（mint→#10B981, amber→#D97706, sky→#3B82F6） |
| 持久化 | 切换后 `localStorage.getItem('hermes-theme')` == 所选值 |

### 6. 搜索与筛选

| 断言点 | 规格 |
|:---|:---|
| 搜索框可见可输入 | `#sess-search` visible，`fill("nginx")` 后 value=="nginx" |
| 搜索过滤生效 | 输入"nginx"后，`.sess` 数量减少（或为 0 时显示"没有匹配"） |
| 标签筛选可切换 | 点击"今天"标签后，`currentFilter` 变化（通过渲染结果验证） |

### 7. 对话视图（进入后）

| 断言点 | 规格 |
|:---|:---|
| Markdown 渲染 | AI 消息气泡内含 `.md-table`（表格）/代码块/列表等结构化元素 |
| 工具卡片 | `.tool-card` 存在，含图标 + 名称 + 状态徽章 |
| Terminal 输出 | `.term-out` 存在（深色背景等宽字体） |
| 返回按钮 | 点击 `.chat-topbar .back` 后回到会话列表 `#view-sessions.active` |

---

## 测试文件要求

- 输出: `/root/hermes-app/tests/ui.spec.js`
- 框架: Playwright Test (`@playwright/test`)
- 每个 `test()` 聚焦一个断言点，命名清晰：`test('标题"会话"不被遮挡且可点击', ...)`
- 用 `page.locator()` + `expect(locator).toBeVisible()` 等断言
- 用 `getBoundingClientRect()` 做几何断言（遮挡、视口内）
- 视口固定: `test.use({ viewport: { width: 375, height: 812 } })`
- base URL: `http://localhost:8642/`

## 验收标准

GPT-5.5 审核维度：
1. **覆盖度**：SPEC 7 大类的每个断言点是否都有对应测试
2. **断言严谨度**：是否用了强断言（toBeVisible/几何计算），而非 `if/passthrough`
3. **符合规格**：数值/选择器是否与 SPEC 一致
4. **无伪测试**：不能在测试里重写被测逻辑
