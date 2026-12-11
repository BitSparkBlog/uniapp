<template>
  <view class="app-nav-wrap" :class="{ 'app-nav-wrap--h5': isH5 }">
    <!-- 对齐 frontend-vue TheHeader：固定 60px，Hero 页透明，滚动超过 100 转实底 -->
    <view
      class="app-nav"
      :class="solid ? 'app-nav--solid' : 'app-nav--transparent'"
      :style="{ paddingTop: statusBarHeight + 'px', height: totalHeight + 'px' }"
    >
      <view class="app-nav__inner" :style="{ paddingRight: rightInset + 'px' }">
        <navigator class="app-nav__brand" url="/pages/index/index" open-type="switchTab">
          <image v-if="logoSrc" class="app-nav__logo" :src="logoSrc" mode="aspectFit" />
          <text v-else class="app-nav__brand-text hud-mono">[ {{ brandText }} ]</text>
        </navigator>

        <view class="app-nav__tools">
          <view class="app-nav__tool" hover-class="app-nav__tool--active" @tap="openSearch">
            <HudIcon :name="iconName('search')" :size="28" />
          </view>
          <view class="app-nav__tool" hover-class="app-nav__tool--active" @tap="toggleTheme">
            <HudIcon :name="iconName('moon')" :size="28" />
          </view>
          <view class="app-nav__tool" hover-class="app-nav__tool--active" @tap="openMenu">
            <HudIcon :name="iconName('bars')" :size="28" />
          </view>
        </view>
      </view>
    </view>

    <!-- 非 Hero 页需要把固定栏高度让出来；Hero 页让内容顶到状态栏下方 -->
    <view v-if="!overlay" class="app-nav__spacer" :style="{ height: totalHeight + 'px' }" />

    <!-- 移动端导航抽屉：对齐网站 SidebarNav 的右侧抽屉 + 遮罩 -->
    <view v-if="menuOpen" class="nav-mask" @tap="closeMenu" />
    <view v-if="menuOpen" class="nav-drawer hud-frame">
      <view class="nav-drawer__head">
        <view class="nav-drawer__head-banner" />
        <view class="nav-drawer__identity">
          <image v-if="avatarSrc" class="nav-drawer__avatar" :src="avatarSrc" mode="aspectFill" />
          <view v-else class="nav-drawer__avatar nav-drawer__avatar--text">{{ initial }}</view>
          <view class="nav-drawer__brand">
            <text class="nav-drawer__name">{{ webConfig.name || 'BITSPARK' }}</text>
            <text class="nav-drawer__sub">{{ webConfig.role || 'DEVELOPER' }} · {{ webConfig.subtitle || '' }}</text>
          </view>
        </view>
        <view class="nav-drawer__close" aria-label="关闭导航" @tap="closeMenu"><HudIcon name="close" :size="32" /></view>
        <text v-if="webConfig.bio" class="nav-drawer__bio">{{ webConfig.bio }}</text>
      </view>

      <scroll-view class="nav-drawer__scroll" scroll-y>
        <view v-for="group in navGroups" :key="group.en" class="nav-group">
          <view class="nav-group__label">
            <text class="nav-group__mark">//</text>
            <text>{{ group.en }}</text>
            <text class="nav-group__cn">{{ group.title }}</text>
          </view>
          <view
            v-for="item in group.items"
            :key="item.url"
            class="nav-link"
            :class="{ 'nav-link--active': activeUrl === item.url }"
            @tap="go(item.url)"
          >
            <text class="nav-link__num">{{ item.num }}</text>
            <text class="nav-link__text">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 搜索入口：提交后由文章索引页按 keyword 走服务端筛选 -->
    <view v-if="searchOpen" class="nav-search" @tap="closeSearch">
      <view class="nav-search__panel hud-frame" @tap.stop>
        <text class="nav-search__label">// SEARCH_ARCHIVE</text>
        <input
          v-model="keyword"
          class="nav-search__input"
          placeholder="输入关键字检索文章"
          placeholder-style="color:#9aa0aa"
          confirm-type="search"
          @confirm="submitSearch"
        />
        <view class="nav-search__actions">
          <view class="hud-btn hud-btn--sm" @tap="closeSearch">[ 取消 ]</view>
          <view class="hud-btn hud-btn--primary hud-btn--sm" @tap="submitSearch">[ 检索 ]</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import HudIcon from './HudIcon.vue';
import { section } from '../utils/request.js';
import { image } from '../utils/config.js';
import { themeState, toggleTheme as switchTheme } from '../utils/theme.js';

const TAB_PAGES = [
  '/pages/index/index',
  '/pages/articles/articles',
  '/pages/records/records',
  '/pages/about/about',
];

/* 每个页面都会挂载顶栏，webConfig 只请求一次即可 */
let cachedConfig = null;
let configLoaded = false;

export default {
  name: 'AppHeader',
  components: { HudIcon },
  props: {
    /** Hero 页：导航栏浮在背景图之上，不占位；滚动超过 100px 转实底 */
    overlay: { type: Boolean, default: false },
  },
  data() {
    return {
      // H5 用 px 固定顶栏尺寸；小程序继续用 rpx
      isH5: typeof window !== 'undefined' && typeof document !== 'undefined',
      statusBarHeight: 20,
      contentHeight: 60,
      rightInset: 16,
      solid: !this.overlay,
      webConfig: {},
      menuOpen: false,
      searchOpen: false,
      keyword: '',
      navGroups: [
        {
          title: '浏览',
          en: 'BROWSE',
          items: [
            { num: '01', name: '首页', url: '/pages/index/index' },
            { num: '02', name: '文章索引', url: '/pages/articles/articles' },
            { num: '03', name: '分类索引', url: '/pages/categories/categories' },
          ],
        },
        {
          title: '互动',
          en: 'INTERACT',
          items: [
            { num: '04', name: '闪念', url: '/pages/records/records' },
            { num: '05', name: '足迹', url: '/pages/footprints/footprints' },
          ],
        },
        {
          title: '关于',
          en: 'ABOUT',
          items: [{ num: '06', name: '关于', url: '/pages/about/about' }],
        },
      ],
    };
  },
  computed: {
    totalHeight() {
      return this.statusBarHeight + this.contentHeight;
    },
    isDark() {
      return themeState.isDark;
    },
    logoSrc() {
      const config = this.webConfig || {};
      // 与网站一致：深色主题用白字版；透明态压在深色 Hero 上也用白字版
      const source = this.isDark || !this.solid ? config.logoDark || config.logo : config.logo;
      return image(source || '');
    },
    avatarSrc() {
      return image(this.webConfig.avatar || '');
    },
    brandText() {
      return this.webConfig.title || 'BITSPARK';
    },
    initial() {
      return String(this.webConfig.name || 'B').slice(0, 1).toUpperCase();
    },
    activeUrl() {
      const pages = getCurrentPages();
      const route = pages.length ? pages[pages.length - 1].route : '';
      return route ? `/${route}` : '';
    },
  },
  mounted() {
    this.initMetrics();
    this.loadConfig();
  },
  methods: {
    /** 状态栏高度 + 微信胶囊按钮宽度，避免工具按钮被系统胶囊压住 */
    initMetrics() {
      let info = {};
      try {
        info = uni.getSystemInfoSync() || {};
      } catch (err) {
        info = {};
      }
      this.statusBarHeight = info.statusBarHeight || 20;

      if (this.isH5) {
        // H5 没有微信胶囊，保留网站顶栏的 16px 右侧留白即可
        this.rightInset = 16;
        return;
      }

      // 小程序需要给微信胶囊让位，避免工具按钮被盖住
      const windowWidth = info.windowWidth || 375;
      try {
        if (typeof wx !== 'undefined' && wx.getMenuButtonBoundingClientRect) {
          const rect = wx.getMenuButtonBoundingClientRect();
          this.rightInset = Math.max(8, Math.round(windowWidth - rect.left + 8));
        } else {
          this.rightInset = 100;
        }
      } catch (err) {
        this.rightInset = 100;
      }
    },
    loadConfig() {
      if (configLoaded) {
        this.webConfig = cachedConfig || {};
        return;
      }
      section('webConfig')
        .then((data) => {
          cachedConfig = data.webConfig || {};
          configLoaded = true;
          this.webConfig = cachedConfig;
        })
        .catch(() => {});
    },
    /** 页面 onPageScroll 调用，阈值与网站 TheHeader 的 scrollY > 100 一致 */
    handleScroll(scrollTop) {
      if (!this.overlay) return;
      this.solid = scrollTop > 100;
    },
    iconName(base) {
      // 字体图标颜色由 CSS color 控制；这里只决定月亮/太阳的字形
      return base === 'moon' && this.isDark ? 'sun' : base;
    },
    openMenu() {
      this.menuOpen = true;
    },
    closeMenu() {
      this.menuOpen = false;
    },
    openSearch() {
      this.keyword = '';
      this.searchOpen = true;
    },
    closeSearch() {
      this.searchOpen = false;
    },
    submitSearch() {
      const keyword = String(this.keyword || '').trim();
      if (!keyword) {
        uni.showToast({ title: '请输入关键字', icon: 'none' });
        return;
      }
      this.searchOpen = false;
      uni.navigateTo({ url: `/pages/articles/articles?keyword=${encodeURIComponent(keyword)}` });
    },
    toggleTheme() {
      switchTheme();
    },
    go(url) {
      this.closeMenu();
      if (!url) return;
      if (TAB_PAGES.indexOf(url) >= 0) {
        uni.switchTab({ url });
      } else {
        uni.navigateTo({ url });
      }
    },
  },
};
</script>

<style scoped lang="scss">
.app-nav-wrap {
  position: relative;
  z-index: 1000;
}

.app-nav {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  box-sizing: border-box;
  border-bottom: 1rpx solid transparent;
  transition: background-color 0.2s ease, border-color 0.2s ease;

  &--solid {
    border-bottom-color: var(--hud-line);
    background-color: var(--hud-nav-solid);
  }

  &--transparent {
    background-color: transparent;
  }

  &__inner {
    display: flex;
    width: 100%;
    height: 60px;
    align-items: center;
    gap: 16rpx;
    padding-left: 24rpx;
    box-sizing: border-box;
  }

  &__brand {
    display: flex;
    min-width: 0;
    align-items: center;
  }

  &__logo {
    display: block;
    /* 小程序 image 组件 width:auto 无法按高度推导宽度，必须给显式值 */
    width: 240rpx;
    height: 56rpx;
  }

  &__brand-text {
    font-size: 26rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &--transparent &__brand-text {
    color: #ffffff;
  }

  &__tools {
    display: flex;
    flex: none;
    align-items: center;
    gap: 16rpx;
    margin-left: auto;
  }

  &__tool {
    display: flex;
    width: 64rpx;
    height: 64rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 1rpx solid var(--hud-line);
    background: transparent;
    color: var(--hud-white);

    &--active {
      border-color: var(--hud-red);
    }
  }

  &--transparent &__tool {
    border-color: rgba(255, 255, 255, 0.45);
    color: #ffffff;
  }

  &__spacer {
    width: 100%;
  }
}

/* H5 的 rpx 会按 uni-app 根字号换算，在移动预览里被放大；
   顶栏属于固定尺寸控件，H5 直接用网站同款 px，避免按钮溢出/大小不一致。 */
.app-nav-wrap--h5 {
  .app-nav__inner {
    gap: 16px;
    padding-left: 16px;
  }

  .app-nav__logo {
    width: 120px;
    height: 28px;
  }

  .app-nav__tools {
    gap: 8px;
  }

  .app-nav__tool {
    width: 32px;
    height: 32px;
    border-width: 1px;

    .hud-icon {
      font-size: 14px !important;
    }
  }
}

/* ---------------- 右侧导航抽屉 ---------------- */
.nav-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1100;
  background: rgba(0, 0, 0, 0.55);
}

.nav-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1101;
  display: flex;
  width: 86vw;
  max-width: 680rpx;
  flex-direction: column;
  border-top: 0;
  border-right: 0;
  border-bottom: 0;
  background-color: var(--hud-panel);
  color: var(--hud-text);

  &__head {
    position: relative;
    padding: 48rpx 28rpx 28rpx;
    border-bottom: 1rpx solid var(--hud-line);
  }

  &__head-banner {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 10rpx;
    background: repeating-linear-gradient(
      to right,
      var(--hud-red) 0 24rpx,
      transparent 24rpx 36rpx
    );
  }

  &__identity {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 16rpx;
  }

  &__avatar {
    display: flex;
    width: 88rpx;
    height: 88rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 1rpx solid var(--hud-red);
    background: var(--hud-panel-2);
    font-size: 36rpx;
    font-weight: 700;
    color: var(--hud-red);
  }

  &__brand {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    gap: 4rpx;
  }

  &__name {
    font-size: 28rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__sub {
    font-size: 20rpx;
    color: var(--hud-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* 对齐网站 SidebarNav：44px→88rpx 红框方钮、红图标；旧版是 [ X ] 文本 */
  &__close {
    position: absolute;
    top: 36rpx;
    right: 36rpx;
    z-index: 2;
    display: inline-flex;
    width: 88rpx;
    height: 88rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 1rpx solid var(--hud-red);
    background: transparent;
    color: var(--hud-red);
  }

  &__bio {
    display: block;
    margin-top: 20rpx;
    font-size: 22rpx;
    line-height: 1.6;
    color: var(--hud-text);
  }

  &__scroll {
    flex: 1;
    padding-bottom: 40rpx;
  }
}

.nav-group {
  &__label {
    display: flex;
    align-items: center;
    gap: 10rpx;
    padding: 24rpx 28rpx 12rpx;
    font-family: var(--hud-mono-font);
    font-size: 20rpx;
    color: var(--hud-sub);
  }

  &__mark {
    font-weight: 700;
    color: var(--hud-red);
  }

  &__cn {
    margin-left: auto;
    font-family: var(--hud-font);
    color: var(--hud-text);
  }
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin: 0 20rpx;
  padding: 20rpx 16rpx;
  border-left: 4rpx solid transparent;
  border-bottom: 1rpx solid var(--hud-line-2);

  &--active {
    border-left-color: var(--hud-red);
    background: var(--hud-red-soft);

    .nav-link__text {
      color: var(--hud-red);
    }
  }

  &__num {
    flex: none;
    font-family: var(--hud-mono-font);
    font-size: 20rpx;
    color: var(--hud-red);
  }

  &__text {
    font-size: 26rpx;
    color: var(--hud-text);
  }
}

/* ---------------- 搜索浮层 ---------------- */
.nav-search {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 200rpx;
  background: rgba(0, 0, 0, 0.55);

  &__panel {
    width: 86vw;
    max-width: 680rpx;
    padding: 32rpx;
  }

  &__label {
    font-family: var(--hud-mono-font);
    font-size: 20rpx;
    font-weight: 700;
    color: var(--hud-red);
  }

  &__input {
    width: 100%;
    height: 80rpx;
    margin-top: 18rpx;
    padding: 0 20rpx;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
    color: var(--hud-text);
    font-size: 26rpx;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: 12rpx;
    margin-top: 24rpx;
  }
}
</style>
