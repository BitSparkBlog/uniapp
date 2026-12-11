<template>
  <view class="hud-page hud-page--tabbar home" :class="themeClass">
    <AppHeader ref="header" overlay />
    <!--
      Hero：严格对齐网站 Slide 移动端（max-width:767px）——
      满宽背景图 + 20% 暗罩 + 星空点 + 底部渐隐；Typed 在移动端隐藏，
      因此这里不放居中大字，避免观感偏离。
    -->
    <view class="hero">
      <image class="hero__bg" :src="heroImage" mode="aspectFill" />
      <view class="hero__overlay" />
      <view class="hero__fade" />
    </view>
    <HeroTicker />

    <view class="home__content">
      <!-- 轮播：网站全端展示，移动端隐藏文字层仅留图 + 翻页控件 -->
      <SwiperBanner :raw="swiper" />

      <!-- 分类入口：手机 2 列，网格底 + 左上/右下对角双角标
           网站首页 CateCards 上方无 SectionTag，这里也不放标签，间距由 .cates margin-top 承担 -->
      <view class="cates">
        <navigator
          v-for="cate in cates"
          :key="cate.id"
          class="cate hud-grid"
          :url="`/pages/articles/articles?cateId=${cate.id}&title=${encodeURIComponent(cate.name)}`"
          hover-class="cate--hover"
        >
          <view class="cate__corner cate__corner--tl" />
          <view class="cate__corner cate__corner--br" />
          <view class="cate__icon"><HudIcon :name="cate.icon || 'directory'" :size="18" unit="px" /></view>
          <view class="cate__body">
            <text class="cate__name">{{ cate.name }}</text>
            <text class="cate__desc">{{ cate.description }}</text>
            <view class="cate__count"><view class="cate__dot" />共 {{ cate.articleCount }} 篇</view>
          </view>
        </navigator>
      </view>

      <!-- 最新文章：红方块 + 中文 + 绿点 LATEST，篇数在标签外 -->
      <SectionTag title="最新文章" status="LATEST" more-url="/pages/articles/articles" more-text="[ MORE → ]" />
      <view v-if="loading" class="hud-state">// 加载中…</view>
      <view v-else-if="error" class="hud-state hud-state--error">// {{ error }}</view>
      <view v-else-if="!articles.length" class="hud-empty">暂无文章</view>
      <!-- Web HomeView 文章列表 gap-3.5 = 14px → 28rpx -->
      <view v-else class="post-list">
        <PostCard v-for="item in articles" :key="item.id" :article="item" />
      </view>

      <!-- ===== 收尾版块：读数 → 标签 → 留言 → 友链 → 赞助（对齐网站首页） ===== -->
      <SectionTag v-if="hasStats" title="站点读数" status="TELEMETRY" />
      <view v-if="hasStats" class="readout hud-panel">
        <view v-for="item in readouts" :key="item.label" class="readout__row">
          <text class="readout__label hud-mono">{{ item.label }}</text>
          <view class="readout__track"><view class="readout__bar" :style="{ width: item.pct + '%' }" /></view>
          <text class="readout__value hud-mono">{{ item.display }}</text>
        </view>
      </view>

      <SectionTag v-if="tags.length" title="标签索引" status="TAGS" />
      <view v-if="tags.length" class="tags hud-panel">
        <navigator
          v-for="tag in tags"
          :key="tag.id"
          class="tag"
          :url="`/pages/articles/articles?tagId=${tag.id}&title=${encodeURIComponent(tag.name)}`"
        >
          <text class="tag__name">{{ tag.name }}</text>
          <text class="tag__count hud-mono">{{ tag.articleCount }}</text>
        </navigator>
      </view>

      <SectionTag v-if="wall.length" title="留言速览" status="GUESTBOOK" />
      <view v-if="wall.length" class="wall">
        <view v-for="msg in wall" :key="msg.id" class="wall__card hud-panel">
          <view class="wall__head">
            <text class="wall__name">{{ msg.nickname || msg.name || '匿名' }}</text>
            <text class="wall__addr">{{ (msg.city || msg.location || '') }}</text>
          </view>
          <text class="wall__text">{{ msg.content }}</text>
          <text class="wall__time hud-mono">{{ (msg.createTime || '').slice(0, 16) }}</text>
        </view>
      </view>

      <SectionTag v-if="friends.length" title="友链索引" status="LINKS" />
      <view v-if="friends.length" class="friends">
        <navigator
          v-for="(friend, i) in friends"
          :key="friend.id"
          class="friend hud-panel hud-frame"
          :url="friend.url || ''"
        >
          <text class="friend__idx hud-mono">{{ pad(i + 1) }}</text>
          <view class="friend__body">
            <text class="friend__name">{{ friend.name }}</text>
            <text class="friend__desc">{{ friend.description || '' }}</text>
            <text class="friend__host hud-mono">{{ hostOf(friend.url || '') }}</text>
          </view>
          <text class="friend__arrow">↗</text>
        </navigator>
      </view>

      <navigator class="cta hud-panel" url="/pages/about/about">
        <text class="cta__tag hud-mono">// ABOUT</text>
        <text class="cta__text">了解更多关于本站与作者</text>
        <text class="cta__arrow">↗</text>
      </navigator>
    </view>

    <SiteFooter />
    <AppTabBar active="index" />
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import AppTabBar from '../../components/AppTabBar.vue';
import HudIcon from '../../components/HudIcon.vue';
import PostCard from '../../components/PostCard.vue';
import SectionTag from '../../components/SectionTag.vue';
import HeroTicker from '../../components/HeroTicker.vue';
import SwiperBanner from '../../components/SwiperBanner.vue';
import { section } from '../../utils/request.js';
import { asset, image } from '../../utils/config.js';
import { themeState } from '../../utils/theme.js';

export default {
  components: { AppHeader, AppTabBar, HudIcon, PostCard, SectionTag, HeroTicker, SwiperBanner },
  data() {
    return {
      loading: true,
      error: '',
      webConfig: {},
      statis: {},
      cates: [],
      articles: [],
      swiper: [],
      tags: [],
      wall: [],
      friends: [],
    };
  },
  computed: {
    isDark() {
      return themeState.isDark;
    },
    // 与网站 HomeView.heroImage 同源：按当前主题取后台配置，缺图再用另一主题兜底，
    // 最后才用远程内置图；image() 负责把 /image/... 相对路径补全域名。
    heroImage() {
      const cfg = this.webConfig || {};
      const configured = image(this.isDark ? cfg.homeBgDark || '' : cfg.homeBgLight || '');
      const fallback = image(this.isDark ? cfg.homeBgLight || '' : cfg.homeBgDark || '');
      return configured || fallback || asset(this.isDark ? 'hero_black.jpg' : 'hero_white.jpg');
    },
    // 异量纲读数用对数压缩：数量级差异大时小指标也可见（与网站日志轴同源）
    readouts() {
      const s = this.statis || {};
      const raw = [
        { label: 'ARTICLES', value: s.articleCount ?? 0 },
        { label: 'COMMENTS', value: s.commentCount ?? 0 },
        { label: 'TAGS', value: s.tagCount ?? 0 },
        { label: 'FRIENDS', value: s.friendCount ?? 0 },
        { label: 'WORDS', value: s.totalWords ?? 0, display: `${((s.totalWords ?? 0) / 10000).toFixed(1)}w` },
        { label: 'RUN DAYS', value: s.runDays ?? 0 },
      ].filter((item) => item.value > 0);
      const logs = raw.map((item) => Math.log10(item.value + 1));
      const max = Math.max(...logs, 1);
      return raw.map((item, i) => ({
        label: item.label,
        display: item.display ?? String(item.value),
        pct: Math.max(6, Math.round((logs[i] / max) * 100)),
      }));
    },
    hasStats() {
      const s = this.statis || {};
      return (s.articleCount ?? 0) > 0 || (s.commentCount ?? 0) > 0 || (s.tagCount ?? 0) > 0 || (s.friendCount ?? 0) > 0;
    },
  },
  onLoad() {
    this.load();
  },
  onPageScroll(e) {
    if (this.$refs.header) this.$refs.header.handleScroll(e.scrollTop);
  },
  onPullDownRefresh() {
    this.load().finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    pad(n) {
      return String(n).padStart(2, '0');
    },
    hostOf(url) {
      return String(url || '').replace(/^https?:\/\//, '').split('/')[0];
    },
    async load() {
      this.loading = true;
      this.error = '';
      try {
        const [webConfig, statis, cateList, articleData, swiperData, tagData, wallData, friendData] = await Promise.all([
          section('webConfig'),
          section('statis'),
          section('cateList'),
          section('articleList', { page: 1, pageSize: 8, home: 1 }),
          section('swiper').catch(() => ({})),
          section('tagList').catch(() => ({})),
          section('wall').catch(() => ({})),
          section('friend').catch(() => ({})),
        ]);
        this.webConfig = webConfig.webConfig || {};
        this.statis = statis.statis || {};
        this.cates = (cateList.cateList || []).filter((c) => c.showOnHome !== false).slice(0, 6);
        this.articles = articleData.articleList || [];
        this.swiper = swiperData.swiper || [];
        this.tags = (tagData.tagList || []).filter((t) => (t.articleCount ?? 0) > 0).sort((a, b) => b.articleCount - a.articleCount).slice(0, 12);
        this.wall = (wallData.wallList || []).slice(0, 3);
        this.friends = (friendData.friendList || []).slice(0, 6);
      } catch (err) {
        this.error = err.message || '数据加载失败';
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
/* Hero 必须满宽：网站 .slide 不在 TheContainer 内，不能被页面左右留白吃掉 */
.home {
  padding-top: 0;
  padding-right: 0;
  padding-left: 0;
  /* 与全局 .hud-page--tabbar 一致：导航高度 + 安全区 + 收尾留白 */
  padding-bottom: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom) + 28rpx);
}

.home__content {
  /* Web .container-page 移动端左右各 10px → 20rpx */
  padding: 0 20rpx;
  /* Web body 点阵底：22px 网格 / 1px 圆点，颜色走 --hud-dot（深浅各一套）。
     首页内容区显式承一层，避免长页面滚动时 page 根节点底纹被 WebView 吞掉。 */
  background-image: radial-gradient(circle, var(--hud-dot) 1px, transparent 1px);
  background-size: 22px 22px;
}

/* 文章列表卡间距：对齐网站 grid gap-3.5（14px → 28rpx） */
.post-list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

/* ---------------- Hero：对齐网站 Slide 移动端 300px = 600rpx ---------------- */
.hero {
  position: relative;
  width: 100%;
  height: 600rpx;
  overflow: hidden;
  background: #232931;

  /* 用 image 组件而不是 WXSS background-image：远程图走 downloadFile 域名校验，
     且小程序端对 CSS url() 的编译差异会导致背景图被吞掉 */
  &__bg {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  &__overlay {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    background: rgba(0, 0, 0, 0.2);
  }

  /* 点阵星空：网站 Starry 粒子的低成本近似，纯 CSS 不占包体积 */
  &__overlay::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background-image: radial-gradient(circle, rgba(255, 255, 255, 0.7) 1rpx, transparent 1rpx);
    background-size: 60rpx 60rpx;
    opacity: 0.35;
  }

  /* 网站 .slide--ticker 的渐隐目标是滚动条背景，不是页面面板色 */
  &__fade {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2;
    height: 20%;
    pointer-events: none;
    background-image: linear-gradient(to top, var(--hud-ticker-bg), transparent);
  }
}

/* ---------------- 分类卡：网格底 + 对角双角标 + 左图标右文字 ----------------
   固定尺寸控件用 px 而非 rpx：网站移动版是固定 px，rpx 会随屏宽放大导致对不上。
   数值直接取网站 CateCards.vue 的 px 值。 */
.cates {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  /* 网站轮播容器 mb-5=20px 充当分类卡上间距；去掉原"分类导航"标签后由此承担 */
  margin-top: 20px;
  /* Web .cate-cards margin-bottom 18px */
  margin-bottom: 18px;
}

.cate {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-width: 0;
  padding: 14px 8px 10px;
  border: 1px solid var(--hud-line);
  border-radius: 0;
  color: var(--hud-text);
  background-color: var(--hud-panel);
  /* Web .cate-card 网格起点 6px 6px / 14px 格子；全局 .hud-grid 默认 0 0，这里覆盖 */
  background-position: 6px 6px;
  background-size: 14px 14px;
  overflow: hidden;

  &--hover {
    border-color: var(--hud-red);

    .cate__name,
    .cate__icon {
      color: var(--hud-red);
    }

    .cate__corner {
      opacity: 1;
    }
  }

  &__corner {
    position: absolute;
    z-index: 1;
    width: 7px;
    height: 7px;
    opacity: 0.9;
    transition: opacity 0.2s ease;

    &--tl {
      top: 3px;
      left: 3px;
      border-top: 1.5px solid var(--hud-red);
      border-left: 1.5px solid var(--hud-red);
    }

    &--br {
      right: 3px;
      bottom: 3px;
      border-right: 1.5px solid var(--hud-red);
      border-bottom: 1.5px solid var(--hud-red);
    }
  }

  /* Web .cate-card__icon color: var(--hud-sub) */
  &__icon {
    position: relative;
    z-index: 1;
    flex: none;
    padding-top: 1px;
    color: var(--hud-sub);
  }

  /* Web body gap 4px；justify-content flex-end 对齐网站 */
  &__body {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 4px;
  }

  /* Web title 12px */
  &__name {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.3;
    color: var(--hud-white);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  &__desc {
    font-size: 9px;
    line-height: 1.35;
    color: var(--hud-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Web count gap 4px / margin-top 2px / 9px / line-height 1（不用等宽字体） */
  &__count {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 2px;
    font-size: 9px;
    line-height: 1;
    color: var(--hud-sub);
    font-variant-numeric: tabular-nums;
  }

  /* Web dot 5px */
  &__dot {
    display: block;
    width: 5px;
    height: 5px;
    background: var(--hud-red);
  }

  /* uni-app 的 navigator 在 H5 下会多包一层 <a class="navigator-wrap">，
     使 .cate 的 flex 只作用在唯一子节点上、图标与文字被闷在里面竖排。
     让包裹层成为真正的 flex 容器；小程序端无此包裹层，由 .cate 自身 flex 生效。 */
  :deep(.navigator-wrap) {
    display: flex;
    width: 100%;
    align-items: flex-start;
    gap: 7px;
  }
}

/* ---------------- 收尾版块 ---------------- */
.readout {
  padding: 12rpx 24rpx;

  &__row {
    display: flex;
    align-items: center;
    gap: 18rpx;
    padding: 16rpx 0;
    border-bottom: 1rpx solid var(--hud-line);

    &:last-child {
      border-bottom: none;
    }
  }

  &__label {
    flex: none;
    width: 160rpx;
    font-size: 20rpx;
    color: var(--hud-sub);
  }

  &__track {
    flex: 1;
    height: 14rpx;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
  }

  &__bar {
    height: 100%;
    background: var(--hud-red);
  }

  &__value {
    flex: none;
    width: 90rpx;
    text-align: right;
    font-size: 22rpx;
    font-weight: 700;
    color: var(--hud-text);
  }
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 2rpx;

  .tag {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 160rpx;
    flex: 1 1 auto;
    padding: 18rpx 16rpx;
    border-right: 1rpx solid var(--hud-line);
    border-bottom: 1rpx solid var(--hud-line);

    &__name {
      flex: 1;
      min-width: 0;
      font-size: 24rpx;
      font-weight: 700;
      color: var(--hud-white);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__count {
      flex: none;
      font-size: 20rpx;
      color: var(--hud-sub);
    }
  }
}

.wall {
  display: flex;
  flex-direction: column;
  gap: 14rpx;

  &__card {
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    padding: 24rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__name {
    font-size: 24rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__addr {
    margin-left: auto;
    font-size: 20rpx;
    color: var(--hud-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__text {
    font-size: 26rpx;
    line-height: 1.6;
    color: var(--hud-text);
  }

  &__time {
    font-size: 20rpx;
    color: var(--hud-sub);
  }
}

.friends {
  display: flex;
  flex-direction: column;
  gap: 10rpx;

  .friend {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 16rpx;
    padding: 24rpx;

    /* 与分类卡同理：H5 下 navigator 会多包一层 navigator-wrap，
       不把它设成 flex 容器时文字会撑破卡片；小程序端无此层，无副作用。 */
    :deep(.navigator-wrap) {
      display: flex;
      width: 100%;
      min-width: 0;
      align-items: center;
      gap: 16rpx;
    }

    &__idx {
      position: relative;
      z-index: 1;
      flex: none;
      font-size: 20rpx;
      color: var(--hud-red);
    }

    &__body {
      position: relative;
      z-index: 1;
      flex: 1 1 0;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 4rpx;
    }

    /* <text> 在小程序里是行内元素，必须转块级并限定宽度，
       overflow/ellipsis 才会真正裁掉超长描述。 */
    &__name,
    &__desc,
    &__host {
      display: block;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &__name {
      font-size: 26rpx;
      font-weight: 700;
      color: var(--hud-white);
    }

    &__desc,
    &__host {
      font-size: 20rpx;
      color: var(--hud-sub);
    }

    &__host {
      font-family: var(--hud-mono-font);
    }

    &__arrow {
      position: relative;
      z-index: 1;
      flex: none;
      color: var(--hud-sub);
    }
  }
}

.cta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 4rpx;
  padding: 28rpx;

  &__tag {
    flex: none;
    font-size: 22rpx;
    font-weight: 700;
    color: var(--hud-red);
  }

  &__text {
    flex: 1;
    font-size: 26rpx;
    color: var(--hud-text);
  }

  &__arrow {
    flex: none;
    color: var(--hud-sub);
  }
}
</style>
