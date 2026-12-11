<template>
  <!-- HUD 硬工业风底部导航：1px 顶边 + 细网格底 + 等宽终端编号 + 选中红指示条/角标 -->
  <view class="tabbar">
    <view
      v-for="item in tabs"
      :key="item.key"
      class="tabbar__item"
      :class="{ 'tabbar__item--active': item.key === active }"
      hover-class="tabbar__item--hover"
      @tap="go(item.url)"
    >
      <text class="tabbar__num hud-mono">{{ item.num }}</text>
      <view class="tabbar__icon">
        <HudIcon :name="item.icon" :size="18" unit="px" />
      </view>
      <text class="tabbar__label">{{ item.name }}</text>
    </view>
  </view>
</template>

<script>
import HudIcon from './HudIcon.vue';

const TABS = [
  { key: 'index', num: '01', name: '首页', icon: 'home-5', url: '/pages/index/index' },
  { key: 'articles', num: '02', name: '文章', icon: 'file-list-3', url: '/pages/articles/articles' },
  { key: 'records', num: '03', name: '闪念', icon: 'chat-3', url: '/pages/records/records' },
  { key: 'about', num: '04', name: '关于', icon: 'information', url: '/pages/about/about' },
];

export default {
  name: 'AppTabBar',
  components: { HudIcon },
  props: {
    /** 当前页标识，对应 TABS[].key，决定红条高亮 */
    active: { type: String, default: '' },
  },
  data() {
    return { tabs: TABS };
  },
  methods: {
    go(url) {
      if (!url) return;
      uni.switchTab({ url });
    },
  },
};
</script>

<style scoped lang="scss">
/* 固定尺寸按 px 锁定：375 设备视觉不变，宽屏不被 rpx 放大（与顶栏工具按钮同策略） */
.tabbar {
  position: fixed;
  z-index: 90;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  /* 安全区不能吃掉 56px 内容行：总高 = 内容行 + 安全区 */
  height: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid var(--hud-line);
  background-color: var(--hud-panel);
  /* 细网格底：与网站 .hud-grid 的 14px 网格逐值对齐 */
  background-image:
    linear-gradient(to right, var(--hud-grid) 1px, transparent 1px),
    linear-gradient(to bottom, var(--hud-grid) 1px, transparent 1px);
  background-size: 14px 14px;

  &__item {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: var(--hud-sub);
    transition: color 180ms ease-out, background-color 180ms ease-out;

    /* 选中：2px 顶部红条 + 右上角红色 L 角标，延续 HUD 四角语言 */
    &--active {
      color: var(--hud-white);

      &::before {
        content: '';
        position: absolute;
        top: -1px;
        right: 0;
        left: 0;
        height: 2px;
        background: var(--hud-red);
      }

      &::after {
        content: '';
        position: absolute;
        top: 5px;
        right: 5px;
        width: 6px;
        height: 6px;
        border-top: 1.5px solid var(--hud-red);
        border-right: 1.5px solid var(--hud-red);
      }

      .tabbar__num,
      .tabbar__icon {
        color: var(--hud-red);
      }

      .tabbar__label {
        font-weight: 700;
      }
    }

    &--hover {
      background: var(--hud-panel-2);
      color: var(--hud-white);
    }
  }

  &__num {
    font-family: var(--hud-mono-font);
    font-size: 9px;
    line-height: 1;
    letter-spacing: 0.08em;
    color: var(--hud-sub);
  }

  &__icon {
    display: flex;
    height: 18px;
    align-items: center;
    justify-content: center;
    color: var(--hud-sub);
  }

  &__label {
    font-size: 10px;
    line-height: 1;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tabbar__item {
    transition: none;
  }
}
</style>
