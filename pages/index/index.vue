<template>
  <view class="hud-page home">
    <!-- HERO：图片放后端，远程引用 -->
    <view class="hero">
      <image class="hero__bg" :src="heroImage" mode="aspectFill" />
      <view class="hero__scrim" />
      <view class="hero__content">
        <view class="hero__eyebrow hud-mono">// {{ site.subtitle || 'PERSONAL BLOG' }}</view>
        <view class="hero__title">{{ site.name || 'BITSPARK' }}</view>
        <view class="hero__desc">{{ site.description || profile.bio || '' }}</view>
        <view class="hero__meta hud-mono">
          <text>[ {{ profile.role || 'DEVELOPER' }} ]</text>
          <text>{{ profile.location || '' }}</text>
        </view>
      </view>
      <view class="hero__ticker hud-mono">
        <text class="hero__dot" />
        <text>{{ typed }}</text>
      </view>
    </view>

    <!-- 站点读数 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">站点读数</text>
      <text class="hud-section__status"><text class="hud-section__dot" />SYSTEM ONLINE</text>
    </view>
    <view class="stats">
      <view v-for="item in statItems" :key="item.label" class="stats__item hud-panel">
        <text class="stats__value hud-mono">{{ item.value }}</text>
        <text class="stats__label hud-mono">{{ item.label }}</text>
      </view>
    </view>

    <!-- 分类导航 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">分类索引</text>
      <navigator class="hud-section__count" url="/pages/categories/categories">[ ALL → ]</navigator>
    </view>
    <view class="cates">
      <navigator
        v-for="cate in cates"
        :key="cate.id"
        class="cate hud-panel"
        :url="`/pages/articles/articles?cateId=${cate.id}`"
        hover-class="cate--hover"
      >
        <HudIcon :name="cate.icon || 'directory'" :size="36" />
        <text class="cate__name">{{ cate.name }}</text>
        <text class="cate__count hud-mono">{{ cate.articleCount }} 篇</text>
      </navigator>
    </view>

    <!-- 最新文章 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">最新文章</text>
      <text class="hud-section__status"><text class="hud-section__dot" />LATEST</text>
      <navigator class="hud-section__count" url="/pages/articles/articles">[ MORE → ]</navigator>
    </view>
    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="error" class="hud-state hud-state--error">// {{ error }}</view>
    <view v-else-if="!articles.length" class="hud-empty">暂无文章</view>
    <PostCard v-for="item in articles" v-else :key="item.id" :article="item" />

    <!-- 快捷入口 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">探索更多</text>
    </view>
    <view class="links">
      <navigator class="link hud-panel" url="/pages/records/records" hover-class="link--hover">
        <HudIcon name="record" :size="34" />
        <text>闪念</text>
        <text class="hud-mono">→</text>
      </navigator>
      <navigator class="link hud-panel" url="/pages/footprints/footprints" hover-class="link--hover">
        <HudIcon name="location-dot" :size="34" />
        <text>足迹地图</text>
        <text class="hud-mono">→</text>
      </navigator>
      <navigator class="link hud-panel" url="/pages/about/about" hover-class="link--hover">
        <HudIcon name="custom" :size="34" />
        <text>关于作者</text>
        <text class="hud-mono">→</text>
      </navigator>
    </view>
  </view>
</template>

<script>
import HudIcon from '../../components/HudIcon.vue';
import PostCard from '../../components/PostCard.vue';
import { section } from '../../utils/request.js';
import { asset } from '../../utils/config.js';

export default {
  components: { HudIcon, PostCard },
  data() {
    return {
      loading: true,
      error: '',
      site: {},
      profile: {},
      statis: {},
      typed: 'LOADING SYSTEM...',
      typedWords: [],
      cates: [],
      articles: [],
    };
  },
  computed: {
    heroImage() {
      return asset('hero_black.jpg');
    },
    statItems() {
      const s = this.statis || {};
      return [
        { label: 'ARTICLES', value: s.articleCount ?? 0 },
        { label: 'CATEGORIES', value: s.cateCount ?? 0 },
        { label: 'TAGS', value: s.tagCount ?? 0 },
        { label: 'RUN DAYS', value: s.runDays ?? 0 },
      ];
    },
  },
  onLoad() {
    this.load();
  },
  onPullDownRefresh() {
    this.load().finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    async load() {
      this.loading = true;
      this.error = '';
      try {
        const [webConfig, profile, statis, typedWords, cateList, articleData] = await Promise.all([
          section('webConfig'),
          section('profile'),
          section('statis'),
          section('typedWords'),
          section('cateList'),
          section('articleList', { page: 1, pageSize: 8, home: 1 }),
        ]);
        this.site = webConfig.webConfig || {};
        this.profile = profile.profile || {};
        this.statis = statis.statis || {};
        this.typedWords = typedWords.typedWords || [];
        this.cates = (cateList.cateList || []).filter((c) => c.showOnHome).slice(0, 8);
        this.articles = articleData.articleList || [];
        this.startTyping();
      } catch (err) {
        this.error = err.message || '数据加载失败';
      } finally {
        this.loading = false;
      }
    },
    startTyping() {
      const words = this.typedWords.length ? this.typedWords : ['HELLO WORLD', 'WELCOME TO BITSPARK'];
      let index = 0;
      clearInterval(this._typingTimer);
      this.typed = words[0];
      this._typingTimer = setInterval(() => {
        index = (index + 1) % words.length;
        this.typed = words[index];
      }, 2800);
    },
  },
  onUnload() {
    clearInterval(this._typingTimer);
  },
};
</script>

<style scoped lang="scss">
.hero {
  position: relative;
  height: 440rpx;
  overflow: hidden;
  border: 1rpx solid #26282d;
  background: #26282d;

  &__bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  &__scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.78));
  }

  &__content {
    position: relative;
    z-index: 2;
    padding: 60rpx 32rpx 0;
    color: #ffffff;
  }

  &__eyebrow {
    font-size: 20rpx;
    letter-spacing: 0.16em;
    color: #d8dbe2;
  }

  &__title {
    margin: 16rpx 0 12rpx;
    font-size: 56rpx;
    font-weight: 800;
    letter-spacing: 0.12em;
    line-height: 1.1;
  }

  &__desc {
    max-width: 90%;
    font-size: 24rpx;
    line-height: 1.5;
    color: #e8e8e8;
  }

  &__meta {
    display: flex;
    gap: 20rpx;
    margin-top: 20rpx;
    font-size: 20rpx;
    color: #ff5964;
  }

  &__ticker {
    position: absolute;
    z-index: 2;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 14rpx 32rpx;
    background: rgba(0, 0, 0, 0.55);
    font-size: 20rpx;
    color: #ffffff;
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    background: #e63946;
  }
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;

  &__item {
    display: flex;
    flex-direction: column;
    gap: 6rpx;
    padding: 22rpx;
    border-left: 4rpx solid #e63946;
  }

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: #e63946;
    line-height: 1;
  }

  &__label {
    font-size: 18rpx;
    color: #6b7280;
    letter-spacing: 0.1em;
  }
}

.cates {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;

  .cate {
    display: flex;
    align-items: center;
    gap: 12rpx;
    padding: 20rpx;
    border-bottom: 2rpx solid transparent;

    &--hover {
      border-bottom-color: #e63946;
      background: #f8f8fa;
    }

    &__name {
      flex: 1;
      font-size: 26rpx;
      color: #26282d;
    }

    &__count {
      font-size: 18rpx;
      color: #6b7280;
    }
  }
}

.links {
  display: flex;
  flex-direction: column;
  gap: 12rpx;

  .link {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 22rpx;
    font-size: 26rpx;

    text:last-child {
      margin-left: auto;
      color: #e63946;
    }

    &--hover {
      background: #f8f8fa;
    }
  }
}
</style>
