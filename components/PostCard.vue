<template>
  <!-- 文章卡：1px 硬边 + 四角 L 角标（网站 CardCard / hud-frame 语言） -->
  <navigator
    class="post-card hud-frame"
    :url="`/pages/article-detail/article-detail?id=${article.id}`"
    hover-class="post-card--hover"
  >
    <view class="post-card__body">
      <view class="post-card__text">
        <view class="post-card__title">
          <text v-if="article.isTop === 1" class="post-card__pin">TOP</text>{{ article.title }}
        </view>
        <view class="post-card__desc">{{ article.abstract || article.seoDescription || '' }}</view>
      </view>
      <image v-if="cover" class="post-card__thumb" :src="cover" mode="aspectFill" lazy-load />
    </view>
    <view class="post-card__meta">
      <text class="post-card__cate">{{ category }}</text>
      <text class="hud-mono">{{ shortDate }}</text>
      <text class="post-card__stat hud-mono">
        <HudIcon name="eye" :size="18" /> {{ article.readCount || 0 }}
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
  display: block;
  position: relative;
  margin-bottom: 16rpx;
  padding: 22rpx 20rpx 18rpx;
  background: var(--hud-panel);
  border: 1rpx solid var(--hud-line);

  /* 四角 L 角标：自定义组件内补一份，避免小程序样式隔离导致全局伪元素不生效 */
  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 16rpx;
    height: 16rpx;
    pointer-events: none;
  }

  &::before {
    top: -1rpx;
    left: -1rpx;
    border-top: 3rpx solid var(--hud-red);
    border-left: 3rpx solid var(--hud-red);
  }

  &::after {
    right: -1rpx;
    bottom: -1rpx;
    border-right: 3rpx solid var(--hud-red);
    border-bottom: 3rpx solid var(--hud-red);
  }

  &--hover {
    background: var(--hud-panel-2);

    .post-card__title {
      color: var(--hud-red);
    }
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
    gap: 12rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 700;
    line-height: 1.4;
    color: var(--hud-white);
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  /* 置顶徽标：1px 红框方角，对齐网站 .post-card__pin */
  &__pin {
    display: inline-block;
    margin-right: 12rpx;
    padding: 2rpx 8rpx;
    border: 1rpx solid var(--hud-red);
    font-family: var(--hud-mono-font);
    font-size: 18rpx;
    font-weight: 700;
    line-height: 1.4;
    vertical-align: 2rpx;
    color: var(--hud-red);
  }

  &__desc {
    font-size: 22rpx;
    line-height: 1.55;
    color: var(--hud-sub);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__thumb {
    width: 170rpx;
    height: 120rpx;
    flex: none;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 18rpx;
    margin-top: 18rpx;
    padding-top: 14rpx;
    border-top: 1rpx dashed var(--hud-line);
    font-size: 19rpx;
    color: var(--hud-sub);
    white-space: nowrap;
  }

  &__cate {
    flex: none;
    color: var(--hud-red);
    font-weight: 700;
  }

  &__stat {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6rpx;
    margin-left: auto;
  }
}
</style>
