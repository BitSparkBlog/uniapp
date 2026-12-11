<template>
  <view class="hud-page home">
    <!-- HERO：居中大字 + 打字机主视觉 + 四角角标，图片放后端远程引用 -->
    <view class="hero">
      <image class="hero__bg" :src="heroImage" mode="aspectFill" />
      <view class="hero__scrim" />
      <view class="hero__corner hero__corner--tl" />
      <view class="hero__corner hero__corner--br" />
      <view class="hero__content">
        <view class="hero__eyebrow hud-mono">// {{ site.subtitle || 'PERSONAL BLOG' }}</view>
        <view class="hero__title">{{ site.name || 'BITSPARK' }}</view>
        <view class="hero__typed hud-mono">
          <text class="hero__cursor">_</text>{{ typed }}
        </view>
        <view class="hero__desc">{{ site.description || profile.bio || '' }}</view>
      </view>
      <view class="hero__bar hud-mono">
        <text class="hero__bar-live"><text class="hero__dot" /> SYSTEM ONLINE</text>
        <text class="hero__bar-role">[ {{ profile.role || 'DEVELOPER' }} ]</text>
        <text class="hero__bar-loc">{{ profile.location || '' }}</text>
      </view>
    </view>

    <!-- 站点读数：横向柱状终端读数 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">站点读数</text>
      <text class="hud-section__status"><text class="hud-section__dot" />TELEMETRY</text>
    </view>
    <view v-if="hasStats" class="readout hud-panel">
      <view v-for="item in readouts" :key="item.label" class="readout__row">
        <text class="readout__label hud-mono">{{ item.label }}</text>
        <view class="readout__track">
          <view class="readout__bar" :style="{ width: item.pct + '%' }" />
        </view>
        <text class="readout__value hud-mono">{{ item.display }}</text>
      </view>
    </view>
    <view v-else class="hud-empty">站点读数尚未生成</view>

    <!-- 分类索引：网格底纹 + 四角角标 -->
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">分类索引</text>
      <text class="hud-section__status"><text class="hud-section__dot" />INDEX</text>
      <navigator class="hud-section__count" url="/pages/categories/categories">[ ALL → ]</navigator>
    </view>
    <view class="cates">
      <navigator
        v-for="cate in cates"
        :key="cate.id"
        class="cate hud-frame hud-grid"
        :url="`/pages/articles/articles?cateId=${cate.id}&title=${encodeURIComponent(cate.name)}`"
        hover-class="cate--hover"
      >
        <HudIcon :name="cate.icon || 'directory'" :size="40" />
        <view class="cate__body">
          <text class="cate__name">{{ cate.name }}</text>
          <text class="cate__desc">{{ cate.description || '—' }}</text>
        </view>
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
        <text class="hud-mono link__arrow">→</text>
      </navigator>
      <navigator class="link hud-panel" url="/pages/footprints/footprints" hover-class="link--hover">
        <HudIcon name="location-dot" :size="34" />
        <text>足迹地图</text>
        <text class="hud-mono link__arrow">→</text>
      </navigator>
      <navigator class="link hud-panel" url="/pages/about/about" hover-class="link--hover">
        <HudIcon name="custom" :size="34" />
        <text>关于作者</text>
        <text class="hud-mono link__arrow">→</text>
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
      return (
        (s.articleCount ?? 0) > 0 ||
        (s.commentCount ?? 0) > 0 ||
        (s.tagCount ?? 0) > 0 ||
        (s.friendCount ?? 0) > 0
      );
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
  height: 520rpx;
  overflow: hidden;
  border: 1rpx solid var(--hud-white);
  background: #232931;

  &__bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  /* 功能性压暗层（保证图上文字可读），非装饰性渐变 */
  &__scrim {
    position: absolute;
    inset: 0;
    background: rgb(0 0 0 / 52%);
  }

  /* 四角红色 L 角标：网站 hud-frame 的标志语言 */
  &__corner {
    position: absolute;
    z-index: 3;
    width: 28rpx;
    height: 28rpx;

    &--tl {
      top: 10rpx;
      left: 10rpx;
      border-top: 3rpx solid var(--hud-on-media-red);
      border-left: 3rpx solid var(--hud-on-media-red);
    }

    &--br {
      right: 10rpx;
      bottom: 10rpx;
      border-right: 3rpx solid var(--hud-on-media-red);
      border-bottom: 3rpx solid var(--hud-on-media-red);
    }
  }

  &__content {
    position: relative;
    z-index: 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 40rpx 60rpx;
    text-align: center;
    color: #ffffff;
  }

  &__eyebrow {
    font-size: 20rpx;
    letter-spacing: 0.18em;
    color: #d8dbe2;
  }

  &__title {
    margin: 18rpx 0 8rpx;
    font-size: 72rpx;
    font-weight: 800;
    letter-spacing: 0.14em;
    line-height: 1.1;
    color: #ffffff;
    text-shadow: 0 2rpx 10rpx rgb(0 0 0 / 70%);
  }

  &__typed {
    max-width: 100%;
    font-size: 30rpx;
    line-height: 1.5;
    letter-spacing: 0.06em;
    color: var(--hud-on-media-red);
    text-shadow: 0 2rpx 6rpx rgb(0 0 0 / 80%);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__cursor {
    margin-right: 4rpx;
    animation: hud-caret 1s steps(2, end) infinite;
  }

  &__desc {
    max-width: 92%;
    margin-top: 16rpx;
    font-size: 22rpx;
    line-height: 1.6;
    color: #e8e8e8;
  }

  &__bar {
    position: absolute;
    z-index: 3;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: 14rpx 24rpx;
    border-top: 1rpx solid rgb(255 255 255 / 18%);
    background: rgb(0 0 0 / 55%);
    font-size: 18rpx;
    color: #d8dbe2;
    letter-spacing: 0.08em;
  }

  &__bar-live {
    display: inline-flex;
    align-items: center;
    gap: 8rpx;
    color: var(--hud-on-media-red);
  }

  &__bar-role {
    color: var(--hud-on-media-red);
  }

  &__bar-loc {
    margin-left: auto;
  }

  &__dot {
    width: 10rpx;
    height: 10rpx;
    background: var(--hud-on-media-red);
    animation: hud-blink 1.2s steps(2, end) infinite;
  }
}

@keyframes hud-caret {
  50% {
    opacity: 0;
  }
}

/* 站点读数：横向柱状终端读数 */
.readout {
  padding: 8rpx 24rpx;

  &__row {
    display: flex;
    align-items: center;
    gap: 18rpx;
    padding: 16rpx 0;
    border-bottom: 1rpx solid var(--hud-line-2);

    &:last-child {
      border-bottom: none;
    }
  }

  &__label {
    flex: none;
    width: 150rpx;
    font-size: 19rpx;
    letter-spacing: 0.06em;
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
    transition: width 0.4s ease-out;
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

.cates {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;

  .cate {
    display: flex;
    align-items: center;
    gap: 12rpx;
    min-height: 130rpx;
    padding: 20rpx 16rpx;

    &--hover {
      border-color: var(--hud-red);

      .cate__name {
        color: var(--hud-red);
      }
    }

    &__body {
      position: relative;
      z-index: 1;
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6rpx;
    }

    &__name {
      font-size: 26rpx;
      font-weight: 700;
      color: var(--hud-white);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    &__desc {
      font-size: 18rpx;
      color: var(--hud-sub);
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    &__count {
      position: relative;
      z-index: 1;
      flex: none;
      align-self: flex-end;
      font-size: 18rpx;
      color: var(--hud-red);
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
    padding: 24rpx 22rpx;
    font-size: 26rpx;
    color: var(--hud-text);

    &__arrow {
      margin-left: auto;
      color: var(--hud-red);
    }

    &--hover {
      border-color: var(--hud-red);
    }
  }
}
</style>
