import { reactive } from 'vue';

/**
 * 小程序字体图标（仅 uni-app 端使用，Web 端仍走原有 SVG 组件）。
 * 字体文件放在后端 public/miniapp/font/，不进小程序包。
 */
const FONT_FAMILY = 'bitspark-remix';
const FONT_BASE = 'https://www.sundongliang.cn/miniapp/font';
const SOURCES = [`${FONT_BASE}/remixicon.woff2`, `${FONT_BASE}/remixicon.ttf`];

export const fontState = reactive({
  loaded: false,
  failed: false,
});

/** Remix Icon 4.6.0 码点：只登记项目实际用到的图标 */
const GLYPHS = {
  search: '\uf0d1', // ri-search-line
  menu: '\uef3e', // ri-menu-line（顶栏汉堡）
  moon: '\uef75', // ri-moon-line
  sun: '\uf1bf', // ri-sun-line
  location: '\uef14', // ri-map-pin-line
  folder: '\ued6a', // ri-folder-line
  react: '\uf058', // ri-reactjs-line
  php: '\uf591', // ri-php-line
  ai: '\uf092', // ri-robot-line（Remix 无 ri-ai，用机器人代 AI）
  medal: '\uef28', // ri-medal-line
  shield: '\uf105', // ri-shield-flash-line
  import: '\uf447', // ri-import-line
  'arrow-left-s': '\uea64', // ri-arrow-left-s-line（轮播上一张 / 网站 angle-left）
  'arrow-right-s': '\uea6e', // ri-arrow-right-s-line（轮播下一张 / 网站 angle-right）
  close: '\ueb99', // ri-close-line（抽屉关闭 / 网站 xmark）
  'home-5': '\uee1f', // ri-home-5-line（底部导航 · 首页）
  'file-list-3': '\uecef', // ri-file-list-3-line（底部导航 · 文章）
  'chat-3': '\ueb51', // ri-chat-3-line（底部导航 · 闪念）
  information: '\uee59', // ri-information-line（底部导航 · 关于）
  // 文章底部操作栏：码点从 Remix Icon 4.6.0 配套 CSS 查证
  'heart-3-line': '\uee0b', // ri-heart-3-line
  'heart-3-fill': '\uee08', // ri-heart-3-fill（已点赞）
  'share-line': '\uf0fe', // ri-share-line
  'star-line': '\uf18b', // ri-star-line
  'star-fill': '\uf186', // ri-star-fill（已收藏）
  // 页脚社交：码点均从 Remix Icon 4.6.0 配套 CSS 查证
  github: '\uedca', // ri-github-fill
  qq: '\uf03a', // ri-qq-fill
  wechat: '\uf2b5', // ri-wechat-fill
  weibo: '\uf2b9', // ri-weibo-fill
  zhihu: '\uf2d8', // ri-zhihu-fill
  article: '\uea7d', // ri-article-fill（网站 csdn 映射）
  'book-2': '\uead2', // ri-book-2-fill（网站 juejin 映射）
  link: '\ueeb2', // ri-link（gitee 等无品牌字形时兜底）
};

/** 兼容后端分类里存的 Remix 类名，以及旧 SVG 文件名 */
const ALIASES = {
  'ri-import-line': 'import',
  'ri-ai': 'ai',
  'ri-php-line': 'php',
  'ri-reactjs-line': 'react',
  'ri-medal-line': 'medal',
  'ri-shield-flash-line': 'shield',
  'ri-arrow-left-s-line': 'arrow-left-s',
  'ri-arrow-right-s-line': 'arrow-right-s',
  'angle-left': 'arrow-left-s',
  'angle-right': 'arrow-right-s',
  'ri-close-line': 'close',
  xmark: 'close',
  close: 'close',
  bars: 'menu',
  'location-dot': 'location',
  location: 'location',
  directory: 'folder',
  folder: 'folder',
  technology: 'ai',
  active: 'medal',
  custom: 'shield',
  search: 'search',
  moon: 'moon',
  sun: 'sun',
  'ri-home-5-line': 'home-5',
  'ri-file-list-3-line': 'file-list-3',
  'ri-chat-3-line': 'chat-3',
  'ri-information-line': 'information',
  'ri-heart-3-line': 'heart-3-line',
  'ri-heart-3-fill': 'heart-3-fill',
  'ri-share-line': 'share-line',
  'ri-star-line': 'star-line',
  'ri-star-fill': 'star-fill',
  home: 'home-5',
  article: 'file-list-3',
  record: 'chat-3',
  about: 'information',
  'ri-github-fill': 'github',
  'ri-gitee-fill': 'link',
  gitee: 'link',
  'ri-qq-fill': 'qq',
  'ri-wechat-fill': 'wechat',
  weixin: 'wechat',
  'ri-weibo-fill': 'weibo',
  'ri-zhihu-fill': 'zhihu',
  'ri-article-fill': 'article',
  csdn: 'article',
  'ri-book-2-fill': 'book-2',
  juejin: 'book-2',
  'ri-link': 'link',
};

let started = false;

/** 与主题初始化一起在 App.vue onLaunch 调用；woff2 失败时回落 ttf */
export function loadIconFont() {
  if (started) return;
  started = true;

  // H5 用原生 @font-face；小程序用 uni.loadFontFace，两端共用同一套码点表
  // #ifdef H5
  const style = document.createElement('style');
  style.type = 'text/css';
  style.textContent = `@font-face{font-family:'${FONT_FAMILY}';src:url('${SOURCES[0]}') format('woff2'),url('${SOURCES[1]}') format('truetype');font-display:swap;}`;
  document.head.appendChild(style);
  fontState.loaded = true;
  // #endif

  // #ifndef H5
  trySource(0);
  // #endif
}

function trySource(index) {
  const api = typeof uni !== 'undefined' ? uni : null;
  if (!api || typeof api.loadFontFace !== 'function') {
    fontState.failed = true;
    return;
  }
  api.loadFontFace({
    family: FONT_FAMILY,
    source: `url("${SOURCES[index]}")`,
    global: true,
    success() {
      fontState.loaded = true;
      fontState.failed = false;
    },
    fail() {
      if (index + 1 < SOURCES.length) trySource(index + 1);
      else fontState.failed = true;
    },
  });
}

/** 返回图标字形；字体未就绪时返回一个 HUD 风格占位点，避免显示私用区乱码 */
export function glyph(name) {
  const raw = String(name || '').trim();
  const bare = raw.replace(/^ri-/, '').replace(/-(line|fill)$/, '');
  const key = ALIASES[raw] || ALIASES[bare] || raw;
  const char = GLYPHS[key] || GLYPHS.folder;
  return fontState.loaded || fontState.failed ? char : '·';
}

export { FONT_FAMILY };
