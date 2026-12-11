import { reactive } from 'vue';
import { section } from './request.js';

const STORAGE_KEY = 'miniapp_theme_preference';

/** 全局主题状态：各页根节点通过 themeClass 接收，AppHeader 直接订阅 */
const state = reactive({
  isDark: false,
  ready: false,
});

let initialized = false;
let hasLocalPreference = false;

function readPreference() {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY);
    if (raw === '' || raw === null || typeof raw === 'undefined') return undefined;
    if (typeof raw === 'boolean') return raw;
    if (typeof raw === 'object' && typeof raw.isDark === 'boolean') return raw.isDark;
    const parsed = JSON.parse(String(raw));
    if (typeof parsed === 'boolean') return parsed;
    if (parsed && typeof parsed.isDark === 'boolean') return parsed.isDark;
  } catch (err) {
    return undefined;
  }
  return undefined;
}

/**
 * 与网站 config.applyServerDefaults 一致：
 * 本地显式切换过就尊重本地，否则取服务端「显示设置」的 dark 默认值。
 */
export function initTheme() {
  if (initialized) return;
  initialized = true;

  const preferred = readPreference();
  if (typeof preferred === 'boolean') {
    state.isDark = preferred;
    hasLocalPreference = true;
  }

  section('theme')
    .then((data) => {
      const settings = data.theme || {};
      if (!hasLocalPreference && typeof settings.dark === 'boolean') {
        state.isDark = settings.dark;
      }
      state.ready = true;
    })
    .catch(() => {
      state.ready = true;
    });
}

/** 主题切换：即时生效并记住选择，避免下次启动被服务端默认值覆盖 */
export function toggleTheme() {
  hasLocalPreference = true;
  state.isDark = !state.isDark;
  try {
    uni.setStorageSync(STORAGE_KEY, { isDark: state.isDark });
  } catch (err) {
    // 存储不可用时仍保留本次会话内的切换结果
  }
  uni.showToast({ title: state.isDark ? '已切换深色' : '已切换浅色', icon: 'none' });
}

export const themeState = state;
export default state;
