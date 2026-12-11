<template>
  <!--
    网站 Swiper 移动端：160px 高、14px 网格底、图片 + 实色暗罩；
    文字信息层隐藏，仅右下角横排两个方形翻页按钮。无配置时不渲染。
  -->
  <view
    v-if="list.length"
    class="swiper hud-grid"
    :class="{ 'swiper--h5': isH5 }"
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
      <view class="swiper__arrow" aria-label="上一张" @tap="prev"><HudIcon name="angle-left" :size="28" /></view>
      <view class="swiper__arrow" aria-label="下一张" @tap="next"><HudIcon name="angle-right" :size="28" /></view>
    </view>
  </view>
</template>

<script>
import { image } from '../utils/config.js';
import HudIcon from './HudIcon.vue';

export default {
  name: 'SwiperBanner',
  components: { HudIcon },
  props: {
    raw: { type: Array, default: () => [] },
  },
  data() {
    return {
      // H5 的 rpx 按根字号换算会偏大，固定间距用网站同款 px
      isH5: typeof window !== 'undefined' && typeof document !== 'undefined',
      active: 0,
      timer: null,
      touchX: 0,
    };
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
  /* Web 移动端 .container-page 上内边距 10px → 20rpx；避免轮播贴住 HeroTicker */
  margin-top: 20rpx;
  height: 320rpx;
  overflow: hidden;
  border: 1rpx solid var(--hud-line);
  background-color: var(--hud-panel);
  /* Web Swiper 网格 16px → 32rpx（区别于分类卡的 14px → 28rpx） */
  background-size: 32rpx 32rpx;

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
    background: rgba(0, 0, 0, 0.3);
  }

  /* Web 移动端：nav right/bottom 12px→24rpx、gap 6px→12rpx */
  &__nav {
    position: absolute;
    z-index: 2;
    right: 24rpx;
    bottom: 24rpx;
    display: flex;
    gap: 12rpx;
  }

  /* Web 移动端箭头 30×28px → 60×56rpx */
  &__arrow {
    display: flex;
    width: 60rpx;
    height: 56rpx;
    align-items: center;
    justify-content: center;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel);
    color: var(--hud-text);
    font-size: 36rpx;
    line-height: 1;
  }
}

/* H5 按网站实际 px 渲染，避免 uni-app 根字号换算把 20rpx 放大 */
.swiper--h5 {
  margin-top: 10px;
}
</style>
