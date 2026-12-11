<template>
  <view class="hud-page detail" :class="themeClass">
    <AppHeader ref="header" overlay back />
    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!article" class="hud-empty">文章不存在或已删除</view>
    <block v-else>
      <!-- 封面 Hero：对齐网站 #article-hero，封面图 + 更深暗罩 + 居中白字方括号标题 -->
      <view class="hero">
        <image class="hero__bg" :src="heroImage" mode="aspectFill" />
        <view class="hero__scrim" />
        <view class="hero__inner">
          <text class="hero__eyebrow hud-mono">// ARTICLE_FILE · NO.{{ pad(article.id) }}</text>
          <view class="hero__title">
            <text class="hero__bracket">[</text>
            <text class="hero__title-text">{{ article.title }}</text>
            <text class="hero__bracket">]</text>
          </view>
        </view>
      </view>
      <!-- Hero 底部读数条：分类 / 阅读 / 评论 / 时间（on-media 前景） -->
      <view class="hero-meta hud-mono">
        <text v-if="category" class="hero-meta__cate">{{ category }}</text>
        <text class="hero-meta__item">◉ {{ article.readCount || 0 }}</text>
        <text class="hero-meta__item">▤ {{ article.commentCount || 0 }}</text>
        <text class="hero-meta__item">◷ {{ article.createTime }}</text>
      </view>

      <!-- 引言：对齐网站 ArticleSummary -->
      <view v-if="article.abstract" class="summary hud-panel">
        <text class="summary__mark hud-mono">// ABSTRACT</text>
        <text class="summary__text">{{ article.abstract }}</text>
      </view>

      <!-- 正文：Markdown 转 rich-text，样式内联避免 rich-text 不支持 class -->
      <view class="detail__body hud-panel">
        <rich-text :nodes="contentHtml" />
      </view>

      <!-- 标签 -->
      <view v-if="article.tagList && article.tagList.length" class="detail__tags">
        <text v-for="tag in article.tagList" :key="tag.id" class="hud-tag"># {{ tag.name }}</text>
      </view>

      <!-- 相邻文章：对齐网站 ArticleUpAndDown（内联方角按钮） -->
      <view class="detail__neighbors" v-if="prev || next">
        <navigator v-if="prev" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${prev.id}`">[ ← 上一篇 ]</navigator>
        <navigator v-if="next" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${next.id}`">[ 下一篇 → ]</navigator>
      </view>
    </block>

    <SiteFooter />
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import { section } from '../../utils/request.js';
import { image, asset } from '../../utils/config.js';
import { markdownToHtml } from '../../utils/markdown.js';
import { themeState } from '../../utils/theme.js';

export default {
  components: { AppHeader },
  data() {
    return {
      loading: true,
      id: '',
      article: null,
      webConfig: {},
      prev: null,
      next: null,
    };
  },
  computed: {
    isDark() {
      return themeState.isDark;
    },
    cover() {
      return image((this.article && this.article.cover) || '');
    },
    // 与网站 ArticleView 同源：文章封面优先 → 后台按主题 Hero → 内置兜底图
    heroImage() {
      if (this.cover) return this.cover;
      const cfg = this.webConfig || {};
      const configured = image(this.isDark ? cfg.homeBgDark || '' : cfg.homeBgLight || '');
      const fallback = image(this.isDark ? cfg.homeBgLight || '' : cfg.homeBgDark || '');
      return configured || fallback || asset(this.isDark ? 'hero_black.jpg' : 'hero_white.jpg');
    },
    category() {
      const list = (this.article && this.article.cateList) || [];
      return list.length ? list.map((c) => c.name).join(' / ') : '';
    },
    contentHtml() {
      // 正文里的相对图片路径要补站点域名；主题变化时重算内联 --hud-* 色值
      return markdownToHtml((this.article && this.article.content) || '', image, this.isDark);
    },
  },
  onLoad(options) {
    this.id = options.id || '';
    this.load();
  },
  onPageScroll(e) {
    if (this.$refs.header) this.$refs.header.handleScroll(e.scrollTop);
  },
  methods: {
    pad(value) {
      const text = String(value || '');
      return text.slice(0, 8).toUpperCase().padEnd(4, '0');
    },
    async load() {
      this.loading = true;
      try {
        const [data, webConfigData] = await Promise.all([
          section('articleDetail', { id: this.id }),
          section('webConfig').catch(() => ({})),
        ]);
        this.article = data.articleDetail || null;
        this.webConfig = webConfigData.webConfig || {};
        this.prev = data.articlePrev || null;
        this.next = data.articleNext || null;
        if (this.article) {
          uni.setNavigationBarTitle({ title: this.article.title });
        }
      } catch (err) {
        uni.showToast({ title: err.message || '加载失败', icon: 'none' });
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
.detail {
  padding: 0;
  padding-bottom: 140rpx;
}

.hero {
  position: relative;
  width: 100%;
  /* 网站 Slide 移动端固定 300px = 600rpx */
  height: 600rpx;
  overflow: hidden;
  background: #232931;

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

  &__scrim {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1;
    /* 网站浅色模式文章 Hero 暗罩为 52% */
    background: rgba(0, 0, 0, 0.52);
  }

  &__inner {
    position: absolute;
    z-index: 2;
    top: 58%;
    left: 50%;
    width: 88%;
    transform: translate(-50%, -50%);
    color: var(--hud-on-media);
    text-align: center;
  }

  /* Web 11px→22rpx、margin-bottom 1rem→32rpx、letter-spacing 0.18em */
  &__eyebrow {
    display: block;
    margin-bottom: 32rpx;
    font-size: 22rpx;
    letter-spacing: 0.18em;
    color: var(--hud-on-media-sub);
  }

  /* Web 标题 1.25rem=20px→40rpx、line-height 1.45 */
  &__title {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 10rpx;
    font-size: 40rpx;
    font-weight: 700;
    line-height: 1.45;
    text-shadow: var(--hud-on-media-shadow);
  }

  &__title-text {
    flex: 0 1 auto;
    min-width: 0;
  }

  &__bracket {
    flex: none;
    font-family: var(--hud-mono-font);
    font-weight: 400;
    color: var(--hud-on-media-red);
  }
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20rpx;
  padding: 18rpx 24rpx;
  border-top: 1rpx solid var(--hud-line);
  border-bottom: 1rpx solid var(--hud-line);
  background: var(--hud-panel);
  /* Web 0.75rem=12px→24rpx */
  font-size: 24rpx;
  color: var(--hud-sub);

  &__cate {
    color: var(--hud-red);
    font-weight: 700;
  }

  &__item {
    white-space: nowrap;
  }
}

/* Web ArticleSummary：padding 1.25rem 1.5rem = 20px 24px → 40rpx 48rpx */
.summary {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin: 20rpx 20rpx 0;
  padding: 40rpx 48rpx;

  &__mark {
    font-size: 20rpx;
    font-weight: 700;
    letter-spacing: 0.2em;
    color: var(--hud-red);
  }

  /* Web 15px→30rpx、line-height 1.75 */
  &__text {
    font-size: 30rpx;
    line-height: 1.75;
    color: var(--hud-text);
  }
}

.detail {
  /* Web .md-body：15.5px / 1.9，固定 px 避免宽视口 rpx 放大 */
  &__body {
    margin: 10px;
    padding: 12px;
    font-family: var(--hud-font);
    font-size: 15.5px;
    line-height: 1.9;
    color: var(--hud-text);
    word-break: break-word;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin: 0 20rpx;
  }

  &__neighbors {
    display: flex;
    justify-content: space-between;
    gap: 16rpx;
    margin: 28rpx 20rpx 0;
  }
}
</style>
