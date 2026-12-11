<template>
  <!--
    网站 Swiper 移动端：160px 高、14px 网格底、图片 + 实色暗罩；
    文字信息层隐藏，仅右下角横排两个方形翻页按钮。无配置时不渲染。
  -->
  <view
    v-if="list.length"
    class="swiper hud-grid"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
  >
    <view class="swiper__track" :style="{ transform: `translateX(-${active * 100}%)` }">
      <view
        v-for="(item, index) in list"
        :key="item.id || index"
        class="swiper__slide"
        :style="{ backgroundImage: item.image ? `url(${item.image})` : 'none' }"
      />
    </view>
    <view class="swiper__scrim" />
    <view class="swiper__nav">
      <view class="swiper__arrow" @tap="prev">‹</view>
      <view class="swiper__arrow" @tap="next">›</view>
    </view>
    <text class="swiper__index hud-mono">BANNER / {{ pad(active + 1) }}</text>
  </view>
</template>

<script>
import { image } from '../utils/config.js';

export default {
  name: 'SwiperBanner',
  props: {
    raw: { type: Array, default: () => [] },
  },
  data() {
    return { active: 0, timer: null, touchX: 0 };
  },
  computed: {
    list() {
      return (this.raw || []).map((item) => ({
        id: item.id,
        // 移动端优先移动端图，未配置回退电脑端图（与网站一致）
        image: image(item.imageMobile || item.image || ''),
      })).filter((item) => item.image);
    },
  },
  watch: {
    list(value) {
      if (this.active >= value.length) this.active = 0;
    },
  },
  mounted() {
    this.start();
  },
  beforeDestroy() {
    this.stop();
  },
  methods: {
    pad(n) {
      return String(n).padStart(2, '0');
    },
    next() {
      if (this.list.length) this.active = (this.active + 1) % this.list.length;
    },
    prev() {
      if (this.list.length) this.active = (this.active - 1 + this.list.length) % this.list.length;
    },
    start() {
      this.stop();
      this.timer = setInterval(() => this.next(), 4000);
    },
    stop() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    },
    onTouchStart(e) {
      this.touchX = (e.changedTouches && e.changedTouches[0].clientX) || 0;
    },
    onTouchEnd(e) {
      const x = (e.changedTouches && e.changedTouches[0].clientX) || 0;
      const delta = x - this.touchX;
      if (Math.abs(delta) > 40) (delta < 0 ? this.next() : this.prev());
    },
  },
};
</script>

<style scoped lang="scss">
.swiper {
  position: relative;
  height: 320rpx;
  overflow: hidden;
  border: 1rpx solid var(--hud-line);
  background-color: var(--hud-panel);

  &__track {
    display: flex;
    height: 100%;
    transition: transform 0.35s ease-out;
  }

  &__slide {
    flex: 0 0 100%;
    height: 100%;
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    background-color: #232931;
  }

  /* 实色暗罩：对齐网站 .swiper__slide::after（--hud-media-scrim） */
  &__scrim {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: rgb(0 0 0 / 30%);
  }

  &__nav {
    position: absolute;
    z-index: 2;
    right: 16rpx;
    bottom: 16rpx;
    display: flex;
    gap: 8rpx;
  }

  &__arrow {
    display: flex;
    width: 56rpx;
    height: 56rpx;
    align-items: center;
    justify-content: center;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel);
    color: var(--hud-text);
    font-size: 36rpx;
    line-height: 1;
  }

  &__index {
    position: absolute;
    z-index: 2;
    left: 16rpx;
    bottom: 22rpx;
    font-size: 20rpx;
    color: var(--hud-on-media-red);
  }
}
</style>
