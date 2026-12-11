<template>
  <view class="hud-page hud-page--tabbar" :class="themeClass">
    <AppHeader />
    <SectionTag title="闪念" status="MOMENTS" :count="`共 ${records.length} 条`" />

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!records.length" class="hud-empty">暂无闪念</view>
    <view v-for="(item, index) in records" :key="item.id" class="record hud-frame">
      <view class="record__head hud-mono">
        <text class="record__no">[ {{ pad(index + 1) }} ]</text>
        <text class="hud-red">// {{ (item.mood || 'NOTE').toUpperCase() }}</text>
      </view>
      <view class="record__meta hud-mono">
        <image class="record__avatar" :src="avatar" mode="aspectFill" />
        <text class="record__author">{{ siteName }}</text>
        <text class="record__slash">/</text>
        <text class="hud-sub">{{ item.createTime }}</text>
        <text v-if="item.location" class="record__location">
          <HudIcon name="location-dot" :size="20" /> {{ item.location }}
        </text>
      </view>
      <view class="record__content">{{ item.content }}</view>
      <view v-if="item.images && item.images.length" class="record__images">
        <image
          v-for="(img, imgIndex) in item.images"
          :key="imgIndex"
          class="record__image"
          :src="imageUrl(img)"
          mode="aspectFill"
          lazy-load
          @tap="preview(item.images, imgIndex)"
        />
      </view>
      <view class="record__actions hud-mono">
        <text>♥ {{ item.likeCount || 0 }}</text>
        <text>▤ {{ item.commentCount || 0 }}</text>
        <text class="record__hint">// ENTRY_{{ pad(index + 1) }}</text>
      </view>
    </view>

    <SiteFooter />
    <AppTabBar active="records" />
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import AppTabBar from '../../components/AppTabBar.vue';
import HudIcon from '../../components/HudIcon.vue';
import SectionTag from '../../components/SectionTag.vue';
import { section } from '../../utils/request.js';
import { image, asset } from '../../utils/config.js';

export default {
  components: { AppHeader, AppTabBar, HudIcon, SectionTag },
  data() {
    return { loading: true, records: [], siteName: 'Sam', profile: {} };
  },
  computed: {
    avatar() {
      return image(this.profile.avatar || '') || asset('default_avatar.png');
    },
  },
  onLoad() {
    this.load();
  },
  onPullDownRefresh() {
    this.load().finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    imageUrl: image,
    pad(n) {
      return String(n).padStart(2, '0');
    },
    async load() {
      this.loading = true;
      try {
        const [recordData, webConfig] = await Promise.all([
          section('recordList'),
          section('webConfig').catch(() => ({})),
        ]);
        this.records = recordData.recordList || [];
        const config = webConfig.webConfig || {};
        if (config.name) this.siteName = config.name;
        if (config.avatar) this.profile = { avatar: config.avatar };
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
  position: relative;
  margin-bottom: 16rpx;
  padding: 24rpx 22rpx 20rpx;

  &__head {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 18rpx;
    font-size: 20rpx;
  }

  &__no {
    color: var(--hud-white);
    font-weight: 700;
  }

  &__meta {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-top: 14rpx;
    padding-bottom: 14rpx;
    border-bottom: 1rpx solid var(--hud-line);
    font-size: 20rpx;
  }

  &__avatar {
    width: 40rpx;
    height: 40rpx;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
  }

  &__author {
    color: var(--hud-white);
    font-weight: 700;
  }

  &__slash {
    color: var(--hud-sub);
  }

  &__location {
    display: inline-flex;
    align-items: center;
    gap: 6rpx;
    margin-left: auto;
    color: var(--hud-red);
  }

  &__content {
    position: relative;
    z-index: 1;
    margin: 20rpx 0;
    font-size: 28rpx;
    line-height: 1.7;
    color: var(--hud-text);
    white-space: pre-wrap;
  }

  &__images {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8rpx;
  }

  &__image {
    width: 100%;
    height: 190rpx;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
  }

  &__actions {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 24rpx;
    margin-top: 18rpx;
    padding-top: 14rpx;
    border-top: 1rpx solid var(--hud-line);
    font-size: 20rpx;
    color: var(--hud-sub);
  }

  &__hint {
    margin-left: auto;
    font-size: 18rpx;
    color: var(--hud-sub);
  }
}
</style>
