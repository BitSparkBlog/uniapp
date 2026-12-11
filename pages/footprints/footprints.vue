<template>
  <view class="hud-page">
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">足迹地图</text>
      <text class="hud-section__status"><text class="hud-section__dot" />FOOTPRINT</text>
      <text class="hud-section__count hud-mono">{{ list.length }} 站</text>
    </view>

    <view class="home-mark hud-panel" v-if="hasHome">
      <HudIcon name="location-dot" :size="28" />
      <text>家的坐标 · HOME BASE</text>
      <text class="hud-mono hud-red">{{ homeText }}</text>
    </view>

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!list.length" class="hud-empty">暂无足迹</view>
    <view v-for="(item, index) in list" :key="item.id" class="foot hud-panel">
      <view class="foot__no hud-mono">[ {{ pad(index + 1) }} ]</view>
      <view class="foot__body">
        <view class="foot__title">{{ item.title }}</view>
        <view class="foot__addr hud-sub">{{ item.address }} · {{ item.createTime }}</view>
        <view v-if="item.description" class="foot__desc">{{ item.description }}</view>
        <view class="foot__coord hud-mono">
          {{ item.longitude }}, {{ item.latitude }}
        </view>
      </view>
      <image v-if="coverOf(item)" class="foot__cover" :src="coverOf(item)" mode="aspectFill" lazy-load />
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
    return { loading: true, list: [], home: null };
  },
  computed: {
    hasHome() {
      const h = this.home;
      return !!(h && typeof h.homeLongitude === 'number' && typeof h.homeLatitude === 'number');
    },
    homeText() {
      const h = this.home || {};
      return `${h.homeLongitude}, ${h.homeLatitude}`;
    },
  },
  onLoad() {
    Promise.all([section('footprint'), section('profile')])
      .then(([footData, profileData]) => {
        this.list = footData.footprintList || [];
        this.home = profileData.profile || null;
      })
      .catch((err) => uni.showToast({ title: err.message, icon: 'none' }))
      .finally(() => {
        this.loading = false;
      });
  },
  methods: {
    pad(n) {
      return String(n).padStart(2, '0');
    },
    coverOf(item) {
      const first = (item.images && item.images[0]) || item.cover || '';
      return image(first);
    },
  },
};
</script>

<style scoped lang="scss">
.home-mark {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
  padding: 18rpx 22rpx;
  border-left: 6rpx solid #e63946;
  font-size: 24rpx;
}

.foot {
  display: flex;
  gap: 16rpx;
  margin-bottom: 14rpx;
  padding: 22rpx;
  border-left: 6rpx solid #e63946;

  &__no {
    flex: none;
    font-size: 22rpx;
    color: #e63946;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 700;
    color: #26282d;
  }

  &__addr {
    margin-top: 6rpx;
    font-size: 20rpx;
  }

  &__desc {
    margin-top: 8rpx;
    font-size: 23rpx;
    color: #6b7280;
    line-height: 1.5;
  }

  &__coord {
    margin-top: 8rpx;
    font-size: 19rpx;
    color: #6b7280;
  }

  &__cover {
    flex: none;
    width: 150rpx;
    height: 110rpx;
    background: #f4f4f6;
  }
}
</style>
