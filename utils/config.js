/**
 * 小程序运行配置
 *
 * 图片与图标全部放在后端 public/miniapp 下，由小程序远程引用，
 * 不打包进小程序代码，避免主包体积超标。
 */
const SITE_ORIGIN = 'https://www.sundongliang.cn';

export const API_BASE = `${SITE_ORIGIN}/api`;
export const ASSET_BASE = `${SITE_ORIGIN}/miniapp`;

/** 远程图片：logo / hero / 头像等静态资源 */
export function asset(name) {
  return `${ASSET_BASE}/images/${name}`;
}

/** 远程图标：other / skill / socializing 三组 SVG */
export function icon(name, group = 'other') {
  return `${ASSET_BASE}/icons/${group}/${name}.svg`;
}

/** 接口图片路径：后端 /image/... 原图带水印动态入口 */
export function image(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_ORIGIN}${path.startsWith('/') ? path : '/' + path}`;
}

export { SITE_ORIGIN };
