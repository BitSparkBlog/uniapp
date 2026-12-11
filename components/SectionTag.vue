<template>
  <!-- 网站 .section-tag：带 1px 硬边的状态标签，红方块 + 标题 + 状态词；篇数在标签外右侧 -->
  <view class="sec">
    <view class="sec__tag">
      <view class="sec__square" />
      <text class="sec__title">{{ title }}</text>
      <text v-if="status" class="sec__status"><text class="sec__dot" />{{ status }}</text>
    </view>
    <navigator v-if="moreUrl" class="sec__count" :url="moreUrl">{{ moreText || '[ MORE → ]' }}</navigator>
    <text v-else-if="count" class="sec__count">{{ count }}</text>
  </view>
</template>

<script>
export default {
  name: 'SectionTag',
  props: {
    title: { type: String, required: true },
    status: { type: String, default: '' },
    count: { type: String, default: '' },
    moreUrl: { type: String, default: '' },
    moreText: { type: String, default: '' },
  },
};
</script>

<style scoped lang="scss">
.sec {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin: 20rpx 0 18rpx;
}

.sec__tag {
  display: inline-flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 18rpx;
  border: 1rpx solid var(--hud-line);
  background: var(--hud-panel);
}

.sec__square {
  width: 14rpx;
  height: 14rpx;
  flex: none;
  background: var(--hud-red);
}

.sec__title {
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1;
  color: var(--hud-white);
  white-space: nowrap;
}

.sec__status {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  margin-left: 8rpx;
  font-family: var(--hud-mono-font);
  font-size: 18rpx;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: var(--hud-sub);
  white-space: nowrap;
}

/* 网站 HeroTicker/section-tag 的状态点用固定绿，属设计系统既有语义色 */
.sec__dot {
  width: 12rpx;
  height: 12rpx;
  flex: none;
  border-radius: 50%;
  background: #2ec26b;
}

.sec__count {
  flex: none;
  font-family: var(--hud-mono-font);
  font-size: 22rpx;
  color: var(--hud-sub);
  white-space: nowrap;
}
</style>
