<template>
  <view class="hud-page">
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">分类索引</text>
      <text class="hud-section__status"><text class="hud-section__dot" />CATEGORIES</text>
      <text class="hud-section__count hud-mono">{{ cates.length }} 类</text>
    </view>

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!cates.length" class="hud-empty">暂无分类</view>
    <navigator
      v-for="cate in cates"
      v-else
      :key="cate.id"
      class="cate hud-frame hud-grid"
      :url="`/pages/articles/articles?cateId=${cate.id}&title=${encodeURIComponent(cate.name)}`"
      hover-class="cate--hover"
    >
      <HudIcon :name="cate.icon || 'directory'" :size="44" />
      <view class="cate__body">
        <view class="cate__name">{{ cate.name }}</view>
        <view class="cate__desc hud-sub">{{ cate.description || '—' }}</view>
      </view>
      <text class="cate__count hud-mono">{{ cate.articleCount }} 篇 →</text>
    </navigator>
  </view>
</template>

<script>
import HudIcon from '../../components/HudIcon.vue';
import { section } from '../../utils/request.js';

export default {
  components: { HudIcon },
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
.cate {
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-bottom: 14rpx;
  padding: 26rpx 22rpx;
  min-height: 130rpx;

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
  }

  &__name {
    font-size: 28rpx;
    font-weight: 700;
    color: var(--hud-white);
  }

  &__desc {
    margin-top: 6rpx;
    font-size: 21rpx;
    color: var(--hud-sub);
  }

  &__count {
    position: relative;
    z-index: 1;
    flex: none;
    font-size: 20rpx;
    color: var(--hud-red);
  }
}
</style>
