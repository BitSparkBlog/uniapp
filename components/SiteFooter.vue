<template>
  <view class="site-footer-wrap">
    <!-- 网站 TheFooter 的小动物：页脚未出现时趴在底部固定栏上沿，出现后停靠页脚顶边 -->
    <view
      class="footer-animals"
      :class="{ 'footer-animals--docked': footerVisible, 'footer-animals--raised': !footerVisible && hasBottomBar }"
      aria-hidden="true"
    >
      <image class="footer-animals__art" :src="animalsSrc" mode="widthFix" @error="onAnimalsError" />
    </view>

    <view class="site-footer">
      <view class="site-footer__inner">
        <view class="footer-brand">
          <image class="footer-brand__logo" :src="brandLogoSrc" mode="aspectFit" />
          <text class="footer-brand__code hud-mono">// SYSTEM ONLINE · {{ year }}</text>
          <text class="footer-brand__desc">{{ webConfig.footer || '' }}</text>
        </view>

        <view class="footer-col">
          <view class="footer-col__title">
            <text class="footer-col__no hud-mono">01</text>
            <text>逛逛</text>
            <text class="footer-col__en hud-mono">EXPLORE</text>
          </view>
          <view class="footer-col__links">
            <navigator
              v-for="(item, index) in links"
              :key="item.name"
              class="footer-link"
              :url="item.url"
              :open-type="item.tab ? 'switchTab' : 'navigateTo'"
              hover-class="footer-link--hover"
            >
              <text class="footer-link__no hud-mono">{{ pad(index + 1) }}</text>
              <text>{{ item.name }}</text>
            </navigator>
          </view>
        </view>

        <view class="footer-col">
          <view class="footer-col__title">
            <text class="footer-col__no hud-mono">02</text>
            <text>关注我</text>
            <text class="footer-col__en hud-mono">FOLLOW</text>
          </view>
          <view class="social-list">
            <view v-for="item in social" :key="item.name" class="social-link" @tap="copyLink(item.url)">
              <HudIcon :name="socialIcon(item.icon)" :size="16" unit="px" />
            </view>
          </view>
        </view>

        <view class="site-footer__bottom">
          <view class="beian-list">
            <view v-for="item in beian" :key="item.type" class="beian-link" @tap="copyLink(item.url)">
              <image class="beian-link__icon" :src="beianIcon(item.type)" mode="aspectFit" @error="onBeianError(item.type)" />
              <text>{{ item.label }}</text>
            </view>
          </view>
          <text class="copyright">
            <text class="copyright__tag hud-mono">// COPYRIGHT</text> © {{ year }}
            {{ webConfig.title || 'BitSpark' }} · Powered by BitSpark
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import HudIcon from './HudIcon.vue';
import { section } from '../utils/request.js';
import { asset, image, SITE_ORIGIN } from '../utils/config.js';
import { themeState } from '../utils/theme.js';

/** 后端 miniapp 目录未同步时，退回网站已部署的 dist 图片，避免页脚装饰空白 */
const DIST_FALLBACKS = {
  animals: `${SITE_ORIGIN}/dist/assets/animals-DWpMJ2hy.png`,
  police: `${SITE_ORIGIN}/dist/assets/gongan-1_QVWmWl.png`,
  beian: `${SITE_ORIGIN}/dist/assets/beian-B4EdljQb.png`,
};

/** 带固定底栏的页面：AppTabBar 四页 + 详情页操作栏，小动物悬浮时需抬高躲避底栏 */
const BAR_ROUTES = [
  'pages/index/index',
  'pages/articles/articles',
  'pages/records/records',
  'pages/about/about',
  'pages/article-detail/article-detail',
];

/** 网站页脚快速导航映射到小程序已有页面，避免留死链 */
const LINKS = [
  { name: '标签墙', url: '/pages/articles/articles', tab: true },
  { name: '数据统计', url: '/pages/about/about', tab: true },
  { name: '相册', url: '/pages/footprints/footprints', tab: false },
  { name: '留言墙', url: '/pages/records/records', tab: true },
  { name: '友情链接', url: '/pages/index/index', tab: true },
  { name: '关于我', url: '/pages/about/about', tab: true },
];

export default {
  name: 'SiteFooter',
  components: { HudIcon },
  data() {
    return {
      webConfig: {},
      links: LINKS,
      year: new Date().getFullYear(),
      animalsFailed: false,
      beianFailed: false,
      policeFailed: false,
      footerVisible: false,
    };
  },
  computed: {
    hasBottomBar() {
      const pages = getCurrentPages();
      const route = pages.length ? pages[pages.length - 1].route : '';
      return BAR_ROUTES.indexOf(route) >= 0;
    },
    animalsSrc() {
      return this.animalsFailed ? DIST_FALLBACKS.animals : asset('animals.png');
    },
    isDark() {
      return themeState.isDark;
    },
    brandLogoSrc() {
      const config = this.webConfig || {};
      const configured = image(this.isDark ? config.logoDark || '' : config.logo || '');
      return configured || asset(this.isDark ? 'logo-white.png' : 'logo-black.png');
    },
    social() {
      return Array.isArray(this.webConfig.social) ? this.webConfig.social.filter((item) => item.url) : [];
    },
    beian() {
      return Array.isArray(this.webConfig.beian) ? this.webConfig.beian : [];
    },
  },
  mounted() {
    section('webConfig')
      .then((data) => {
        this.webConfig = data.webConfig || {};
      })
      .catch(() => {});

    /* 页脚未进入视口时小动物固定悬浮在底部导航上；
       页脚出现后切到页脚顶边，复刻网站 sticky 的停靠效果。 */
    this.$nextTick(() => {
      try {
        this._footerObserver = uni.createIntersectionObserver(this);
        this._footerObserver.relativeToViewport().observe('.site-footer', (res) => {
          const visible = (res.intersectionRatio || 0) > 0 || res.isIntersecting === true;
          this.footerVisible = visible;
        });
      } catch (err) {
        this.footerVisible = false;
      }
    });
  },
  beforeDestroy() {
    if (this._footerObserver) {
      this._footerObserver.disconnect();
      this._footerObserver = null;
    }
  },
  methods: {
    pad(n) {
      return String(n).padStart(2, '0');
    },
    socialIcon(name) {
      const map = {
        github: 'github',
        gitee: 'gitee',
        qq: 'qq',
        weixin: 'wechat',
        weibo: 'weibo',
        zhihu: 'zhihu',
        csdn: 'csdn',
        juejin: 'juejin',
      };
      return map[name] || 'link';
    },
    beianIcon(type) {
      if (type === 'police') {
        return this.policeFailed ? DIST_FALLBACKS.police : asset('gongan.png');
      }
      return this.beianFailed ? DIST_FALLBACKS.beian : asset('beian.png');
    },
    onAnimalsError() {
      this.animalsFailed = true;
    },
    onBeianError(type) {
      if (type === 'police') {
        this.policeFailed = true;
      } else {
        this.beianFailed = true;
      }
    },
    /** 小程序无法直接打开任意外链，复制地址并明确反馈 */
    copyLink(url) {
      if (!url) return;
      uni.setClipboardData({
        data: url,
        success() {
          uni.showToast({ title: '链接已复制', icon: 'none' });
        },
      });
    },
  },
};
</script>

<style scoped lang="scss">
/* 页脚容器作为停靠态的定位基准 */
.site-footer-wrap {
  position: relative;
}

/* 页脚小动物：页脚未出现时固定悬浮在底部固定栏（tabBar / 详情页操作栏）上沿；
   页脚进入视口后切到页脚顶边，复刻网站 sticky 的停靠效果。 */
.footer-animals {
  position: fixed;
  right: 0;
  bottom: calc(env(safe-area-inset-bottom) - 16px);
  left: 0;
  z-index: 89;
  display: flex;
  justify-content: center;
  pointer-events: none;

  &--raised {
    bottom: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom) - 16px);
  }

  &--docked {
    position: absolute;
    bottom: 100%;
    z-index: 2;
    transform: translateY(16px);
  }

  /* 淡出到页面背景，避免悬浮态出现底色断层 */
  &::after {
    content: '';
    position: absolute;
    bottom: 16px;
    left: 0;
    width: 100%;
    height: 60%;
    background: linear-gradient(to top, var(--hud-bg), transparent);
  }

  &__art {
    position: relative;
    z-index: 1;
    display: block;
    width: 100%;
    max-width: 660px;
    height: auto;
  }
}

.site-footer {
  margin-top: 56rpx;
  border-top: 1rpx solid var(--hud-line);
  background: var(--hud-panel);
  color: var(--hud-text);

  &__inner {
    padding: 56rpx 20rpx 20rpx;
  }

  &__bottom {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    align-items: center;
    margin-top: 40rpx;
    padding-top: 20rpx;
    border-top: 1rpx solid var(--hud-line);
  }
}

.footer-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;

  &__logo {
    display: block;
    width: 344rpx;
    height: 80rpx;
  }

  &__code {
    font-size: 20rpx;
    letter-spacing: 0.18em;
    color: var(--hud-red);
  }

  &__desc {
    font-size: 24rpx;
    line-height: 1.7;
    color: var(--hud-sub);
    text-align: center;
  }
}

.footer-col {
  margin-top: 40rpx;

  &__title {
    display: flex;
    align-items: center;
    gap: 16rpx;
    font-size: 26rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__no {
    font-size: 22rpx;
    color: var(--hud-red);
  }

  &__en {
    font-size: 18rpx;
    font-weight: 400;
    letter-spacing: 0.18em;
    color: var(--hud-sub);
  }

  &__links {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20rpx 40rpx;
    margin-top: 24rpx;
  }
}

.footer-link {
  display: flex;
  align-items: center;
  gap: 10rpx;
  min-width: 0;
  font-size: 24rpx;
  color: var(--hud-sub);

  &__no {
    font-size: 20rpx;
    opacity: 0.6;
  }

  &--hover {
    color: var(--hud-red);
  }

  /* H5 预览下 navigator 会多包一层 a，保证两层都是 flex 横排 */
  :deep(.navigator-wrap) {
    display: flex;
    align-items: center;
    gap: 10rpx;
  }
}

.social-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 24rpx;
  justify-content: space-evenly;
}

.social-link {
  display: inline-flex;
  width: 88rpx;
  height: 88rpx;
  align-items: center;
  justify-content: center;
  border: 1rpx solid var(--hud-line);
  color: var(--hud-sub);
}

.beian-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12rpx;
}

.beian-link {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 12rpx;
  border: 1rpx solid var(--hud-line);
  font-size: 20rpx;
  color: var(--hud-sub);

  &__icon {
    display: block;
    width: 28rpx;
    height: 28rpx;
  }
}

.copyright {
  font-size: 20rpx;
  line-height: 1.5;
  color: var(--hud-sub);
  text-align: center;

  &__tag {
    margin-right: 12rpx;
    color: var(--hud-red);
  }
}
</style>
