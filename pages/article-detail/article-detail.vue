<template>
  <view class="hud-page detail">
    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!article" class="hud-empty">文章不存在或已删除</view>
    <block v-else>
      <view class="hud-section">
        <view class="hud-section__square" />
        <text class="hud-section__title">文章详情</text>
        <text class="hud-section__status"><text class="hud-section__dot" />ARTICLE</text>
      </view>

      <view class="detail__head hud-frame">
        <view class="detail__cate hud-mono" v-if="article.cateList && article.cateList.length">
          [ {{ article.cateList.map((c) => c.name).join(' / ') }} ]
        </view>
        <view class="detail__title">{{ article.title }}</view>
        <view class="detail__meta hud-mono">
          <text>{{ article.author || 'Sam' }}</text>
          <text>{{ article.createTime }}</text>
          <text>{{ article.readCount || 0 }} READ</text>
        </view>
      </view>

      <image v-if="cover" class="detail__cover" :src="cover" mode="widthFix" />

      <!-- 正文：Markdown 转 rich-text，样式内联避免 rich-text 不支持 class -->
      <view class="detail__body hud-panel">
        <rich-text :nodes="contentHtml" />
      </view>

      <!-- 标签 -->
      <view v-if="article.tagList && article.tagList.length" class="detail__tags">
        <text v-for="tag in article.tagList" :key="tag.id" class="hud-tag"># {{ tag.name }}</text>
      </view>

      <!-- 相邻文章 -->
      <view class="detail__neighbors" v-if="prev || next">
        <navigator v-if="prev" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${prev.id}`">[ 上一篇 ]</navigator>
        <navigator v-if="next" class="hud-btn" :url="`/pages/article-detail/article-detail?id=${next.id}`">[ 下一篇 ]</navigator>
      </view>
    </block>
  </view>
</template>

<script>
import { section } from '../../utils/request.js';
import { image } from '../../utils/config.js';
import { markdownToHtml } from '../../utils/markdown.js';

export default {
  data() {
    return {
      loading: true,
      id: '',
      article: null,
      prev: null,
      next: null,
    };
  },
  computed: {
    cover() {
      return image((this.article && this.article.cover) || '');
    },
    contentHtml() {
      return markdownToHtml((this.article && this.article.content) || '');
    },
  },
  onLoad(options) {
    this.id = options.id || '';
    this.load();
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const data = await section('articleDetail', { id: this.id });
        this.article = data.articleDetail || null;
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
  &__head {
    position: relative;
    padding: 30rpx 26rpx 24rpx;

    /* 标题区在角标面板内，给内容让出层级 */
    > * {
      position: relative;
      z-index: 1;
    }
  }

  &__cate {
    font-size: 20rpx;
    color: var(--hud-red);
    font-weight: 700;
  }

  &__title {
    margin: 16rpx 0;
    font-size: 40rpx;
    font-weight: 800;
    line-height: 1.35;
    color: var(--hud-white);
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 18rpx;
    padding-top: 14rpx;
    border-top: 1rpx dashed var(--hud-line);
    font-size: 19rpx;
    color: var(--hud-sub);
  }

  &__cover {
    width: 100%;
    margin: 16rpx 0;
    display: block;
    border: 1rpx solid var(--hud-line);
    background: #232931;
  }

  &__body {
    padding: 24rpx;
    font-size: 27rpx;
    color: var(--hud-text);
    word-break: break-all;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-top: 20rpx;
  }

  &__neighbors {
    display: flex;
    justify-content: space-between;
    gap: 16rpx;
    margin-top: 28rpx;
  }
}
</style>
