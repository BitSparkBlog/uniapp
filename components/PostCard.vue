<template>
  <navigator class="post-card hud-panel" :url="`/pages/article-detail/article-detail?id=${article.id}`" hover-class="post-card--hover">
    <view v-if="article.isTop === 1" class="post-card__pin">[ PINNED ]</view>
    <view class="post-card__body">
      <view class="post-card__text">
        <text class="post-card__title">{{ article.title }}</text>
        <text class="post-card__abstract">{{ article.seoDescription || article.abstract || article.title }}</text>
      </view>
      <image v-if="cover" class="post-card__cover" :src="cover" mode="aspectFill" lazy-load />
    </view>
    <view class="post-card__meta">
      <text v-if="article.cateList && article.cateList.length" class="post-card__cate">{{ article.cateList[0].name }}</text>
      <text class="hud-mono">{{ shortDate }}</text>
      <text class="hud-mono post-card__stat">
        <HudIcon name="eye" :size="20" />
        {{ article.readCount || 0 }}
      </text>
    </view>
  </navigator>
</template>

<script>
import HudIcon from './HudIcon.vue';
import { image } from '../utils/config.js';

export default {
  name: 'PostCard',
  components: { HudIcon },
  props: {
    article: { type: Object, required: true },
  },
  computed: {
    cover() {
      return image(this.article.cover || '');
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
  display: block;
  margin-bottom: 16rpx;
  padding: 20rpx;
  border-left: 6rpx solid #e63946;
  background: #ffffff;

  &--hover {
    background: #f8f8fa;
  }

  &__pin {
    display: inline-block;
    margin-bottom: 10rpx;
    padding: 2rpx 10rpx;
    border: 1rpx solid #e63946;
    color: #e63946;
    font-family: 'SFMono-Regular', Consolas, monospace;
    font-size: 18rpx;
  }

  &__body {
    display: flex;
    align-items: stretch;
    gap: 16rpx;
  }

  &__text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 700;
    line-height: 1.35;
    color: #26282d;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__abstract {
    font-size: 22rpx;
    line-height: 1.5;
    color: #6b7280;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__cover {
    width: 180rpx;
    height: 130rpx;
    flex: none;
    background: #f4f4f6;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-top: 16rpx;
    padding-top: 14rpx;
    border-top: 1rpx solid #f4f4f6;
    font-size: 20rpx;
    color: #6b7280;
    white-space: nowrap;
  }

  &__cate {
    color: #e63946;
  }

  &__stat {
    display: inline-flex;
    align-items: center;
    gap: 6rpx;
    margin-left: auto;
  }
}
</style>
