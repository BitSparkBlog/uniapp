<template>
  <view class="hud-page">
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">闪念</text>
      <text class="hud-section__status"><text class="hud-section__dot" />MOMENTS</text>
      <text class="hud-section__count hud-mono">{{ records.length }} 条</text>
    </view>

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!records.length" class="hud-empty">暂无闪念</view>
    <view v-for="item in records" :key="item.id" class="record hud-panel">
      <view class="record__head hud-mono">
        <text class="hud-red">// {{ item.mood || 'NOTE' }}</text>
        <text>{{ item.createTime }}</text>
      </view>
      <view class="record__content">{{ item.content }}</view>
      <view v-if="item.images && item.images.length" class="record__images">
        <image
          v-for="(img, index) in item.images"
          :key="index"
          class="record__image"
          :src="imageUrl(img)"
          mode="aspectFill"
          lazy-load
          @tap="preview(item.images, index)"
        />
      </view>
      <view class="record__foot hud-mono">
        <text v-if="item.location" class="record__location">
          <HudIcon name="location-dot" :size="20" /> {{ item.location }}
        </text>
        <text class="hud-sub">{{ item.likeCount || 0 }} LIKE · {{ item.commentCount || 0 }} COMMENT</text>
      </view>
    </view>
  </view>
</template>

<script>
import HudIcon from '../../components/HudIcon.vue';
import { section } from '../../utils/request.js';
import { image } from '../../utils/config.js';

export default {
  components: { HudIcon },
  data() {
    return { loading: true, records: [] };
  },
  onLoad() {
    this.load();
  },
  onPullDownRefresh() {
    this.load().finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    imageUrl: image,
    async load() {
      this.loading = true;
      try {
        const data = await section('recordList');
        this.records = data.recordList || [];
      } catch (err) {
        uni.showToast({ title: err.message, icon: 'none' });
      } finally {
        this.loading = false;
      }
    },
    preview(list, index) {
      uni.previewImage({
        current: index,
        urls: list.map((url) => image(url)),
      });
    },
  },
};
</script>

<style scoped lang="scss">
.record {
  margin-bottom: 16rpx;
  padding: 22rpx;
  border-left: 6rpx solid #e63946;

  &__head {
    display: flex;
    justify-content: space-between;
    gap: 12rpx;
    font-size: 19rpx;
    color: #6b7280;
  }

  &__content {
    margin: 14rpx 0;
    font-size: 28rpx;
    line-height: 1.7;
    color: #26282d;
    white-space: pre-wrap;
  }

  &__images {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8rpx;
  }

  &__image {
    width: 100%;
    height: 190rpx;
    background: #f4f4f6;
  }

  &__foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12rpx;
    margin-top: 16rpx;
    font-size: 19rpx;
  }

  &__location {
    display: inline-flex;
    align-items: center;
    gap: 6rpx;
    color: #e63946;
  }
}
</style>
