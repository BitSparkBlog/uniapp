<template>
  <!--
    网站 CardCard 移动端：长条文字卡（1px 硬边），左侧标题/摘要/元信息，
    右侧 84px 缩略图；标题单行截断，置顶 TOP 方角徽标；无角标、无网格底。
  -->
  <navigator
    class="post-card"
    :class="{ 'post-card--with-cover': cover }"
    :url="`/pages/article-detail/article-detail?id=${article.id}`"
    hover-class="post-card--hover"
  >
    <view class="post-card__body">
      <view class="post-card__title">
        <text v-if="article.isTop === 1" class="post-card__pin">TOP</text>{{ article.title }}
      </view>
      <view class="post-card__desc">{{ article.abstract || article.seoDescription || '' }}</view>
      <view class="post-card__meta">
        <text class="post-card__cate">{{ category }}</text>
        <text class="post-card__stat hud-mono"><text class="post-card__ico">◷</text> {{ shortDate }}</text>
        <text class="post-card__stat hud-mono"><text class="post-card__ico">◉</text> {{ article.readCount || 0 }}</text>
      </view>
    </view>
    <image v-if="cover" class="post-card__thumb" :src="cover" mode="aspectFill" lazy-load />
  </navigator>
</template>

<script>
import { image } from '../utils/config.js';

export default {
  name: 'PostCard',
  props: {
    article: { type: Object, required: true },
  },
  computed: {
    cover() {
      return image(this.article.cover || '');
    },
    category() {
      const list = this.article.cateList;
      return list && list.length ? list[0].name : '未分类';
    },
    shortDate() {
      const value = this.article.createTime || '';
      return value ? String(value).slice(0, 10) : '';
    },
  },
};
</script>

<style scoped lang="scss">
.post-card {
  display: flex;
  min-height: 236rpx;
  padding: 32rpx;
  border: 1rpx solid var(--hud-line);
  background: var(--hud-panel);
  /* 兜底：任何子项撑开都不露出卡片外 */
  overflow: hidden;

  &--with-cover {
    gap: 10px;
  }

  &--hover {
    border-color: var(--hud-red);
    background: var(--hud-panel-2);

    .post-card__title {
      color: var(--hud-red);
    }
  }

  &__body {
    display: flex;
    /* 小程序 flex:1 按 auto basis 处理，长文字会撑破容器；显式 basis 0 + width 0 强制收缩 */
    flex: 1 1 0;
    width: 0;
    flex-direction: column;
    gap: 16rpx;
    min-width: 0;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 700;
    line-height: 1.35;
    color: var(--hud-white);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  /* 置顶徽标：Web 9px→18rpx、margin-right8px→16rpx、padding1px 5px→2rpx 10rpx */
  &__pin {
    display: inline-block;
    margin-right: 16rpx;
    padding: 2rpx 10rpx;
    border: 1rpx solid var(--hud-red);
    font-family: var(--hud-mono-font);
    font-size: 18rpx;
    font-weight: 700;
    line-height: 1.4;
    vertical-align: 2rpx;
    color: var(--hud-red);
  }

  &__desc {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    font-size: 24rpx;
    line-height: 1.5;
    color: var(--hud-sub);
  }

  /* Web gap:10px 14px → row 20rpx / column 28rpx；stat gap 5px → 10rpx */
  &__meta {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 20rpx 28rpx;
    min-width: 0;
    margin-top: auto;
    font-size: 22rpx;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
  }

  &__cate {
    flex: none;
    color: var(--hud-red);
  }

  &__stat {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 10rpx;
    color: var(--hud-sub);
  }

  &__ico {
    font-size: 20rpx;
    line-height: 1;
  }

  &__thumb {
    flex: none;
    width: 168rpx;
    height: 136rpx;
    border: 1rpx solid var(--hud-line-2);
    background: var(--hud-panel-2);
  }

  /* uni-app 的 navigator 在 H5 下多包一层 <a class="navigator-wrap">（实测宽 0），
     使 .post-card 的 flex 只作用在唯一子节点上，body 的 width:0 把内容压成零宽 → 空卡。
     让包裹层成为真正的 flex 容器并撑满宽度；小程序端无此包裹层，.post-card 自身 flex 生效。 */
  :deep(.navigator-wrap) {
    display: flex;
    width: 100%;
  }
}
</style>
