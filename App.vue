<script>
import { initTheme } from './utils/theme.js';
import { loadIconFont } from './utils/iconfont.js';

export default {
  onLaunch() {
    // H5 与小程序共用同一套主题默认值和字体图标
    initTheme();
    loadIconFont();
  },
  onShow() {},
  onHide() {},
};
</script>

<style lang="scss">
/* ============================================================
 * HUD 设计系统 — 小程序端（与 frontend-vue/src/styles/hud.scss 同源）
 * 浅色主题：唯一强调色 --hud-red；1px 硬边、四角角标、细网格底、
 * 等宽终端标签；无圆角、无阴影、无装饰性渐变。颜色只走 token。
 * ============================================================ */
page {
  /* 色彩 token（与网站 :root 浅色模式逐值对齐） */
  --hud-bg: #e8e8e8;
  --hud-panel: #ffffff;
  --hud-panel-2: #f8f8fa;
  /* Hero 底部滚动条：浅色模式与网站 --hud-ticker-* 逐值对齐 */
  --hud-ticker-bg: #f8f8fa;
  --hud-ticker-line: #dcdce1;
  --hud-ticker-text: #6b7280;
  --hud-text: #26282d;
  --hud-white: #1a1d24;
  --hud-sub: #6b7280;
  --hud-red: #e63946;
  --hud-red-soft: rgb(230 57 70 / 10%);
  --hud-on-media-red: #ff5964;
  --hud-on-media: #ffffff;
  --hud-on-media-sub: #d8dbe2;
  /* 图片上白字投影：与网站浅色模式 --hud-on-media-shadow 对齐 */
  --hud-on-media-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
  --hud-typed-color: #1a1d24;
  --hud-line: #dcdce1;
  --hud-line-2: #ececf0;
  --hud-grid: #f0f1f5;
  --hud-dot: #d8d8d8;
  /* 顶栏实底色：与网站 .header--solid 的 panel 80% 语义对齐 */
  --hud-nav-solid: rgba(255, 255, 255, 0.92);
  --hud-mono-font: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  --hud-font: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  /* 自定义底部导航固定高度：组件与页面留白共用，避免安全区下内容被遮住 */
  --hud-tabbar-height: 56px;

  background-color: var(--hud-bg);
  /* 点阵底纹：与网站 body 一致（22px 网格 / 1px 圆点）。
     这里必须用 px：rpx 会随视口缩放，1rpx 圆点在 375 宽下只有 0.5px，肉眼几乎不可见。 */
  background-image: radial-gradient(circle, var(--hud-dot) 1px, transparent 1px);
  background-size: 22px 22px;
  color: var(--hud-text);
  font-family: var(--hud-font);
  font-size: 28rpx;
  line-height: 1.6;
  letter-spacing: 0.02em;
}

/* 深色模式：与 frontend-vue/src/styles/hud.scss .dark 逐值对齐。
 * 挂在页面根节点 .theme-dark 上，顶栏作为其后代自动继承同一组 token。 */
.theme-dark {
  --hud-bg: #0c0c0e;
  --hud-panel: #131417;
  --hud-panel-2: #1e222b;
  --hud-ticker-bg: #1a1c1f;
  --hud-ticker-line: #26282d;
  --hud-ticker-text: #b8bcc4;
  --hud-text: #e8e8e8;
  --hud-white: #ffffff;
  --hud-sub: #888a90;
  --hud-line: #26282d;
  --hud-line-2: #2a2f3a;
  --hud-grid: rgba(28, 31, 38, 0.33);
  --hud-dot: #1a1a1c;
  --hud-red-soft: rgba(230, 57, 70, 0.14);
  --hud-on-media-shadow: 0 2px 5px rgba(0, 0, 0, 0.75);
  --hud-typed-color: #ffffff;
  --hud-nav-solid: rgba(19, 20, 23, 0.92);
}

view,
text,
image,
scroll-view,
navigator {
  box-sizing: border-box;
}

/* 硬边：全局取消圆角，头像例外 */
view,
image,
input,
textarea,
button {
  border-radius: 0;
}

/* ---------- 形状语言：面板 / 角标 / 网格 ---------- */

/* 1px 全硬边面板 */
.hud-panel {
  background: var(--hud-panel);
  border: 1rpx solid var(--hud-line);
}

/* 带四角红色 L 角标的面板：网站 .hud-frame / .cate-card 的标志语言。
 * 用伪元素画角标，避免为每张卡塞 4 个 view。 */
.hud-frame {
  position: relative;
  background: var(--hud-panel);
  border: 1rpx solid var(--hud-line);

  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 16rpx;
    height: 16rpx;
    pointer-events: none;
  }

  &::before {
    top: -1rpx;
    left: -1rpx;
    border-top: 3rpx solid var(--hud-red);
    border-left: 3rpx solid var(--hud-red);
  }

  &::after {
    right: -1rpx;
    bottom: -1rpx;
    border-right: 3rpx solid var(--hud-red);
    border-bottom: 3rpx solid var(--hud-red);
  }
}

/* 14px 细网格底纹（网站 CateCards：双向 linear-gradient） */
.hud-grid {
  background-image:
    linear-gradient(to right, var(--hud-grid) 1rpx, transparent 1rpx),
    linear-gradient(to bottom, var(--hud-grid) 1rpx, transparent 1rpx);
  background-size: 28rpx 28rpx;
}

.hud-page {
  min-height: 100vh;
  /* Web .container-page 移动端 padding 10px → 20rpx */
  padding: 20rpx;
  padding-bottom: 140rpx;
  /* page 节点背景不受页面根节点 class 控制，这里显式铺一层随主题变化的底色 */
  background-color: var(--hud-bg);
  background-image: radial-gradient(circle, var(--hud-dot) 1px, transparent 1px);
  background-size: 22px 22px;
}

/* 挂了自定义底部导航的页面：把导航高度 + 安全区留出来，最后一张卡不被压住 */
.hud-page--tabbar {
  padding-bottom: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom) + 28rpx);
}

/* 板块标题：红方块 + 中文 + 状态点 + 等宽状态词（对应网页 .section-tag） */
.hud-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  padding: 20rpx 0 18rpx;
  border-bottom: 1rpx solid var(--hud-line);
  margin-bottom: 20rpx;
}

.hud-section__square {
  width: 14rpx;
  height: 14rpx;
  background: var(--hud-red);
  flex: none;
}

.hud-section__title {
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.2;
  color: var(--hud-white);
  letter-spacing: 0.06em;
}

.hud-section__status {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  font-family: var(--hud-mono-font);
  font-size: 18rpx;
  color: var(--hud-sub);
  letter-spacing: 0.08em;
}

.hud-section__dot {
  width: 10rpx;
  height: 10rpx;
  background: var(--hud-red);
  animation: hud-blink 1.2s steps(2, end) infinite;
}

.hud-section__count {
  margin-left: auto;
  font-family: var(--hud-mono-font);
  font-size: 20rpx;
  color: var(--hud-sub);
}

@keyframes hud-blink {
  50% {
    opacity: 0.25;
  }
}

/* 按钮 */
.hud-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  min-height: 64rpx;
  padding: 0 22rpx;
  border: 1rpx solid var(--hud-line);
  background: transparent;
  color: var(--hud-text);
  font-size: 24rpx;
  font-family: var(--hud-mono-font);
  letter-spacing: 0.06em;
}

.hud-btn--primary {
  border-color: var(--hud-red);
  background: var(--hud-red);
  color: #ffffff;
}

.hud-btn--sm {
  min-height: 48rpx;
  padding: 0 14rpx;
  font-size: 20rpx;
}

/* 标签 */
.hud-tag {
  display: inline-flex;
  align-items: center;
  padding: 4rpx 12rpx;
  border: 1rpx solid var(--hud-line);
  font-size: 20rpx;
  color: var(--hud-sub);
  background: var(--hud-panel-2);
}

/* 状态色 */
.hud-red {
  color: var(--hud-red);
}

.hud-sub {
  color: var(--hud-sub);
}

.hud-mono {
  font-family: var(--hud-mono-font);
}

/* 空状态：有意的技术占位 */
.hud-empty {
  padding: 80rpx 20rpx;
  text-align: center;
  border: 1rpx dashed var(--hud-line);
  color: var(--hud-sub);
  font-family: var(--hud-mono-font);
  font-size: 22rpx;
}

/* 加载 / 错误条 */
.hud-state {
  padding: 32rpx 0;
  text-align: center;
  color: var(--hud-sub);
  font-family: var(--hud-mono-font);
  font-size: 22rpx;
}

.hud-state--error {
  color: var(--hud-red);
}
</style>
