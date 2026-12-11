<template>
  <view class="hud-page" :class="themeClass">
    <AppHeader />
    <SectionTag title="分类索引" status="CATEGORIES" :count="`共 ${cates.length} 类`" />

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!cates.length" class="hud-empty">暂无分类</view>
    <!-- 对齐网站 CateCards：网格底 + 左上/右下对角双角标 + 左图标右文字 -->
    <view v-else class="cates">
      <navigator
        v-for="cate in cates"
        :key="cate.id"
        class="cate hud-grid"
        :url="`/pages/articles/articles?cateId=${cate.id}&title=${encodeURIComponent(cate.name)}`"
        hover-class="cate--hover"
      >
        <view class="cate__corner cate__corner--tl" />
        <view class="cate__corner cate__corner--br" />
        <view class="cate__icon"><HudIcon :name="cate.icon || 'directory'" :size="36" /></view>
        <view class="cate__body">
          <text class="cate__name">{{ cate.name }}</text>
          <text class="cate__desc">{{ cate.description }}</text>
          <text class="cate__count hud-mono"><text class="cate__dot" />共 {{ cate.articleCount }} 篇</text>
        </view>
      </navigator>
    </view>
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import HudIcon from '../../components/HudIcon.vue';
import SectionTag from '../../components/SectionTag.vue';
import { section } from '../../utils/request.js';

export default {
  components: { AppHeader, HudIcon, SectionTag },
  data() {
    return { loading: true, cates: [] };
  },
  onLoad() {
    section('cateList')
      .then((data) => {
        this.cates = data.cateList || [];
      })
      .catch((err) => uni.showToast({ title: err.message, icon: 'none' }))
      .finally(() => {
        this.loading = false;
      });
  },
};
</script>

<style scoped lang="scss">
.cates {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16rpx;
}

.cate {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 14rpx;
  min-width: 0;
  padding: 28rpx 16rpx 20rpx;
  border: 1rpx solid var(--hud-line);
  border-radius: 0;
  color: var(--hud-text);
  background-color: var(--hud-panel);
  /* Web .cate-card 网格起点 6px 6px / 14px 格子；全局 .hud-grid 默认 0 0，这里覆盖 */
  background-position: 12rpx 12rpx;
  background-size: 28rpx 28rpx;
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
    width: 14rpx;
    height: 14rpx;
    opacity: 0.9;
    transition: opacity 0.2s ease;

    &--tl {
      top: 6rpx;
      left: 6rpx;
      border-top: 3rpx solid var(--hud-red);
      border-left: 3rpx solid var(--hud-red);
    }

    &--br {
      right: 6rpx;
      bottom: 6rpx;
      border-right: 3rpx solid var(--hud-red);
      border-bottom: 3rpx solid var(--hud-red);
    }
  }

  /* Web .cate-card__icon color: var(--hud-sub) */
  &__icon {
    position: relative;
    z-index: 1;
    flex: none;
    padding-top: 2rpx;
    color: var(--hud-sub);
  }

  /* Web body gap 4px → 8rpx；justify-content flex-end 对齐网站 */
  &__body {
    position: relative;
    z-index: 1;
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 8rpx;
  }

  /* Web title 12px → 24rpx */
  &__name {
    font-size: 24rpx;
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
    font-size: 18rpx;
    line-height: 1.35;
    color: var(--hud-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Web count gap 4px → 8rpx；line-height 1 对齐网站 */
  &__count {
    display: inline-flex;
    align-items: center;
    gap: 8rpx;
    margin-top: 4rpx;
    font-size: 18rpx;
    line-height: 1;
    color: var(--hud-sub);
  }

  /* Web dot 5px → 10rpx */
  &__dot {
    display: block;
    width: 10rpx;
    height: 10rpx;
    background: var(--hud-red);
  }

  /* uni-app 的 navigator 在 H5 下会多包一层 <a class="navigator-wrap">，
     使 .cate 的 flex 只作用在唯一子节点上、图标与文字被闷在里面竖排。
     让包裹层成为真正的 flex 容器；小程序端无此包裹层，由 .cate 自身 flex 生效。 */
  :deep(.navigator-wrap) {
    display: flex;
    width: 100%;
    align-items: flex-start;
    gap: 14rpx;
  }
}
</style>
