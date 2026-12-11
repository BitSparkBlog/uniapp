<template>
  <!-- 网站 HeroTicker：34px 高滚动信息条，等宽编号 + 英文标签，向左无缝漂移 -->
  <view class="ticker" aria-hidden="true">
    <view class="ticker__track">
      <view v-for="copy in 2" :key="copy" class="ticker__group">
        <text v-for="item in items" :key="`${copy}-${item.no}`" class="ticker__item">
          <text class="ticker__no">{{ item.no }}</text>
          <text class="ticker__label">{{ item.label }}</text>
        </text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'HeroTicker',
  data() {
    return {
      items: [
        { no: 'SYS-01', label: 'FRONTEND' },
        { no: 'SYS-02', label: 'BACKEND' },
        { no: 'SYS-03', label: 'ALGORITHM' },
        { no: 'SYS-04', label: 'DEVOPS' },
        { no: 'SYS-05', label: 'ARCHIVE' },
      ],
    };
  },
};
</script>

<style scoped lang="scss">
.ticker {
  position: relative;
  z-index: 5;
  width: 100%;
  height: 68rpx;
  overflow: hidden;
  background: var(--hud-ticker-bg);
  border-top: 1rpx solid var(--hud-ticker-line);
  border-bottom: 1rpx solid var(--hud-ticker-line);

  &__track {
    display: flex;
    width: max-content;
    height: 100%;
    align-items: center;
    animation: ticker-scroll 32s linear infinite;
  }

  &__group {
    display: flex;
    flex: none;
    align-items: center;
  }

  /* Web 12px→24rpx、gap10px→20rpx、padding-inline28px→56rpx */
  &__item {
    display: inline-flex;
    align-items: center;
    gap: 20rpx;
    padding: 0 56rpx;
    font-family: var(--hud-mono-font);
    font-size: 24rpx;
    line-height: 68rpx;
    letter-spacing: 0.08em;
    white-space: nowrap;
  }

  &__no {
    color: var(--hud-red);
    font-weight: 700;
  }

  &__label {
    color: var(--hud-ticker-text);
  }
}

@keyframes ticker-scroll {
  to {
    transform: translate3d(-50%, 0, 0);
  }
}
</style>
