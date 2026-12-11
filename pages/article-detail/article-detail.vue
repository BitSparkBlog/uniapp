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

      <!-- 评论区锚点：底部操作栏「评论」滚动到这里；列表数据走 commentList 真实接口 -->
      <view id="article-comment" class="comment-zone">
        <view class="comment-zone__head">
          <view class="comment-zone__square" />
          <text class="comment-zone__title">评论</text>
          <text class="comment-zone__en hud-mono">// COMMENTS</text>
          <text class="comment-zone__count hud-mono">{{ comments.length }} 条</text>
        </view>
        <view v-if="comments.length" class="comment-list">
          <view v-for="(item, index) in comments" :key="item.id" class="comment-item">
            <view class="comment-item__avatar-wrap">
              <image v-if="item.avatar" class="comment-item__avatar" :src="image(item.avatar)" mode="aspectFill" />
              <view v-else class="comment-item__avatar comment-item__avatar--text">
                {{ (item.nickname || '?').slice(0, 1).toUpperCase() }}
              </view>
            </view>
            <view class="comment-item__body">
              <view class="comment-item__meta">
                <text class="comment-item__no hud-mono">{{ pad(index + 1) }}</text>
                <text class="comment-item__name">{{ item.nickname }}</text>
                <text class="comment-item__time hud-mono">{{ item.createTime }}</text>
              </view>
              <text class="comment-item__content">{{ item.content }}</text>
            </view>
          </view>
        </view>
        <view v-else class="hud-empty">// 暂无评论</view>
        <view class="comment-zone__note hud-mono">// 发表评论请前往网站端，需访客身份与验证码</view>
      </view>

      <!-- 相邻文章：对齐网站 ArticleUpAndDown（内联方角按钮） -->
      <view class="detail__neighbors" v-if="prev || next">
        <navigator v-if="prev" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${prev.id}`">[ ← 上一篇 ]</navigator>
        <navigator v-if="next" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${next.id}`">[ 下一篇 → ]</navigator>
      </view>
    </block>

    <SiteFooter />
    <ArticleActionBar
      :liked="liked"
      :like-count="likeCount"
      :comment-count="article ? article.commentCount || 0 : 0"
      :favorited="favorited"
      :like-disabled="likePending"
      @like="onLike"
      @comment="scrollToComment"
      @favorite="onFavorite"
    />
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import ArticleActionBar from '../../components/ArticleActionBar.vue';
import { section, articleLikeState, toggleArticleLike } from '../../utils/request.js';
import { image, asset } from '../../utils/config.js';
import { markdownToHtml } from '../../utils/markdown.js';
import { themeState } from '../../utils/theme.js';
import { getVisitorId } from '../../utils/visitor.js';

const FAVORITE_KEY = 'bitspark:favorites';

export default {
  components: { AppHeader, ArticleActionBar },
  data() {
    return {
      loading: true,
      id: '',
      article: null,
      webConfig: {},
      prev: null,
      next: null,
      comments: [],
      liked: false,
      likeCount: 0,
      likePending: false,
      favorited: false,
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
    this.syncFavorite();
    this.load();
  },
  onPageScroll(e) {
    this._scrollTop = e.scrollTop;
    if (this.$refs.header) this.$refs.header.handleScroll(e.scrollTop);
  },
  /** 底部操作栏「分享」按钮 open-type=share 触发的微信转发内容 */
  onShareAppMessage() {
    const title = (this.article && this.article.title) || 'BITSPARK';
    return {
      title,
      path: `/pages/article-detail/article-detail?id=${this.id}`,
      imageUrl: this.cover || undefined,
    };
  },
  methods: {
    pad(value) {
      const text = String(value || '');
      return text.slice(0, 8).toUpperCase().padEnd(4, '0');
    },
    async load() {
      this.loading = true;
      try {
        const [data, webConfigData, commentData] = await Promise.all([
          section('articleDetail', { id: this.id }),
          section('webConfig').catch(() => ({})),
          section('commentList').catch(() => ({})),
        ]);
        this.article = data.articleDetail || null;
        this.webConfig = webConfigData.webConfig || {};
        this.prev = data.articlePrev || null;
        this.next = data.articleNext || null;
        this.likeCount = this.article ? this.article.likeCount || 0 : 0;
        // 评论列表按文章 id 过滤，与网站 ArticleComment 同源规则
        const all = Array.isArray(commentData.commentList) ? commentData.commentList : [];
        this.comments = all.filter((item) => String(item.articleId || '') === this.id);
        if (this.article) {
          uni.setNavigationBarTitle({ title: this.article.title });
          this.loadLikeState();
        }
      } catch (err) {
        uni.showToast({ title: err.message || '加载失败', icon: 'none' });
      } finally {
        this.loading = false;
      }
    },
    /** 读取当前访客对本文的点赞状态；失败不影响正文阅读 */
    async loadLikeState() {
      try {
        const state = await articleLikeState(this.id, getVisitorId());
        this.liked = !!state.liked;
        this.likeCount = state.likeCount || 0;
      } catch (err) {
        // 阅读优先：状态查询失败时保留详情接口返回的计数
      }
    },
    /** 点赞 / 取消点赞，服务端按 visitorId 幂等 */
    async onLike() {
      if (this.likePending || !this.article) return;
      this.likePending = true;
      const action = this.liked ? 'unlike' : 'like';
      try {
        const state = await toggleArticleLike(this.id, getVisitorId(), action);
        this.liked = !!state.liked;
        this.likeCount = state.likeCount || 0;
      } catch (err) {
        uni.showToast({ title: err.message || '操作失败', icon: 'none' });
      } finally {
        this.likePending = false;
      }
    },
    /** 评论：滚动到正文下方的评论区锚点 */
    scrollToComment() {
      if (!this.article) return;
      uni.createSelectorQuery()
        .in(this)
        .select('#article-comment')
        .boundingClientRect((rect) => {
          if (!rect) return;
          uni.pageScrollTo({ scrollTop: rect.top + (this._scrollTop || 0) - 60, duration: 200 });
        })
        .exec();
    },
    /** 收藏：后端暂无收藏接口，状态本地持久化，不伪造服务端计数 */
    syncFavorite() {
      try {
        const raw = uni.getStorageSync(FAVORITE_KEY) || [];
        const list = Array.isArray(raw) ? raw : [];
        this.favorited = list.indexOf(this.id) >= 0;
      } catch (err) {
        this.favorited = false;
      }
    },
    onFavorite() {
      if (!this.article) return;
      try {
        const raw = uni.getStorageSync(FAVORITE_KEY) || [];
        let list = Array.isArray(raw) ? raw : [];
        if (this.favorited) {
          list = list.filter((id) => id !== this.id);
          this.favorited = false;
        } else {
          if (list.indexOf(this.id) < 0) list.push(this.id);
          this.favorited = true;
        }
        uni.setStorageSync(FAVORITE_KEY, list);
        uni.showToast({ title: this.favorited ? '已收藏' : '已取消收藏', icon: 'none' });
      } catch (err) {
        uni.showToast({ title: '收藏失败', icon: 'none' });
      }
    },
  },
};
</script>

<style scoped lang="scss">
.detail {
  padding: 0;
  /* 详情页底部操作栏高度 + 安全区，避免最后一节内容被压住 */
  padding-bottom: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom) + 28rpx);
}

/* 评论区：HUD 终端列表，接 commentList 真实数据 */
.comment-zone {
  margin: 32rpx 20rpx 0;

  &__head {
    display: flex;
    align-items: center;
    gap: 10rpx;
    padding-bottom: 12rpx;
    border-bottom: 1rpx solid var(--hud-line);
  }

  &__square {
    width: 10rpx;
    height: 10rpx;
    flex: none;
    background: var(--hud-red);
  }

  &__title {
    font-size: 28rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__en {
    font-size: 18rpx;
    letter-spacing: 0.14em;
    color: var(--hud-sub);
  }

  &__count {
    margin-left: auto;
    font-size: 20rpx;
    color: var(--hud-sub);
  }

  &__note {
    margin-top: 16rpx;
    font-size: 18rpx;
    line-height: 1.6;
    color: var(--hud-sub);
  }
}

.comment-list {
  display: flex;
  flex-direction: column;
}

.comment-item {
  display: flex;
  gap: 14rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--hud-line-2);

  &__avatar-wrap {
    width: 60rpx;
    height: 60rpx;
    flex: none;
    overflow: hidden;
    border: 1rpx solid var(--hud-red);
    background: var(--hud-panel-2);
  }

  &__avatar {
    display: block;
    width: 100%;
    height: 100%;

    &--text {
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--hud-red);
      color: #fff;
      font-size: 24rpx;
      font-weight: 700;
    }
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 10rpx;
    min-height: 30rpx;
  }

  &__no {
    font-size: 18rpx;
    font-weight: 700;
    color: var(--hud-red);
  }

  &__name {
    font-size: 24rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__time {
    margin-left: auto;
    font-size: 18rpx;
    color: var(--hud-sub);
  }

  &__content {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    line-height: 1.7;
    color: var(--hud-text);
    word-break: break-word;
  }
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
