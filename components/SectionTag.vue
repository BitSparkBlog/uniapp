<template>
  <!-- 网站 .section-tag：带 1px 硬边的状态标签，红方块 + 标题 + 状态词；篇数在标签外右侧 -->
  <view class="sec" :class="{ 'sec--h5': isH5 }">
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
  data() {
    // H5 的 rpx 按 uni-app 根字号换算会被放大，固定尺寸用网站同款 px
    return { isH5: typeof window !== 'undefined' && typeof document !== 'undefined' };
  },
};
</script>

<style scoped lang="scss">
/* 尺寸逐项对齐网站 hud.scss .section-tag（Web 1px = 2rpx）：
   gap12/padding10/square10/title16/status11/margin-left12/dot7/count12 */
.sec {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  margin: 16rpx 0 20rpx;
}

.sec__tag {
  display: inline-flex;
  align-items: center;
  gap: 24rpx;
  padding: 20rpx;
  border: 1rpx solid var(--hud-line);
  background: var(--hud-panel);
}

.sec__square {
  width: 20rpx;
  height: 20rpx;
  flex: none;
  background: var(--hud-red);
}

.sec__title {
  font-size: 32rpx;
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1;
  color: var(--hud-white);
  white-space: nowrap;
}

.sec__status {
  display: inline-flex;
  align-items: center;
  gap: 14rpx;
  margin-left: 24rpx;
  font-family: var(--hud-mono-font);
  font-size: 22rpx;
  font-weight: 600;
  letter-spacing: 0.2em;
  line-height: 1;
  color: var(--hud-sub);
  white-space: nowrap;
}

/* 网站 HeroTicker/section-tag 的状态点用固定绿，属设计系统既有语义色 */
.sec__dot {
  width: 14rpx;
  height: 14rpx;
  flex: none;
  border-radius: 50%;
  background: #2ec26b;
}

.sec__count {
  flex: none;
  font-family: var(--hud-mono-font);
  font-size: 24rpx;
  color: var(--hud-sub);
  white-space: nowrap;
}

/* H5 下 rpx 按根字号放大，直接用网站 hud.scss 同款 px，避免 sec__tag 偏大 */
.sec--h5 {
  .sec__tag {
    gap: 12px;
    padding: 10px;
    border-width: 1px;
  }

  .sec__square {
    width: 10px;
    height: 10px;
  }

  .sec__title {
    font-size: 16px;
  }

  .sec__status {
    gap: 7px;
    margin-left: 12px;
    font-size: 11px;
  }

  .sec__dot {
    width: 7px;
    height: 7px;
  }

  .sec__count {
    font-size: 12px;
  }
}
</style>
