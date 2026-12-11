<script>
export default {
  onLaunch() {
    // 小程序端只读取公开数据，不做登录态
  },
  onShow() {},
  onHide() {},
};
</script>

<style lang="scss">
/* HUD 全局：点阵底纹 + 硬边 + 苹方字体栈 */
page {
  background-color: #e8e8e8;
  background-image: radial-gradient(circle, #d8d8d8 1rpx, transparent 1rpx);
  background-size: 44rpx 44rpx;
  color: #26282d;
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-size: 28rpx;
  line-height: 1.6;
  letter-spacing: 0.03em;
}

view,
text,
image,
scroll-view,
navigator {
  box-sizing: border-box;
}

/* 硬边：全局取消圆角，头像/状态点例外 */
view,
image,
input,
textarea,
button {
  border-radius: 0;
}

.hud-page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 140rpx;
}

/* 板块标题：方块 + 标题 + 状态点，对应网页 .section-tag */
.hud-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  padding: 20rpx 0 18rpx;
  border-bottom: 1rpx solid #dcdce1;
  margin-bottom: 20rpx;
}

.hud-section__square {
  width: 14rpx;
  height: 14rpx;
  background: #e63946;
  flex: none;
}

.hud-section__title {
  font-size: 30rpx;
  font-weight: 700;
  line-height: 1.2;
  color: #26282d;
  letter-spacing: 0.08em;
}

.hud-section__status {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 18rpx;
  color: #6b7280;
  letter-spacing: 0.08em;
}

.hud-section__dot {
  width: 10rpx;
  height: 10rpx;
  background: #e63946;
  animation: hud-blink 1.2s steps(2, end) infinite;
}

.hud-section__count {
  margin-left: auto;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 20rpx;
  color: #6b7280;
}

@keyframes hud-blink {
  50% {
    opacity: 0.25;
  }
}

/* 面板：白底硬边 */
.hud-panel {
  background: #ffffff;
  border: 1rpx solid #dcdce1;
}

/* 按钮 */
.hud-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  min-height: 64rpx;
  padding: 0 22rpx;
  border: 1rpx solid #dcdce1;
  background: transparent;
  color: #26282d;
  font-size: 24rpx;
  font-family: 'SFMono-Regular', Consolas, monospace;
  letter-spacing: 0.06em;
}

.hud-btn--primary {
  border-color: #e63946;
  background: #e63946;
  color: #ffffff;
}

.hud-btn--sm {
  min-height: 48rpx;
  padding: 0 14rpx;
  font-size: 20rpx;
}

/* 标签 */
.hud-tag {
  display: inline-flex;
  align-items: center;
  padding: 4rpx 12rpx;
  border: 1rpx solid #dcdce1;
  font-size: 20rpx;
  color: #6b7280;
  background: #f8f8fa;
}

/* 状态色 */
.hud-red {
  color: #e63946;
}

.hud-sub {
  color: #6b7280;
}

.hud-mono {
  font-family: 'SFMono-Regular', Consolas, monospace;
}

/* 空状态 */
.hud-empty {
  padding: 80rpx 20rpx;
  text-align: center;
  border: 1rpx dashed #dcdce1;
  color: #6b7280;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 22rpx;
}

/* 加载 / 错误条 */
.hud-state {
  padding: 32rpx 0;
  text-align: center;
  color: #6b7280;
  font-family: 'SFMono-Regular', Consolas, monospace;
  font-size: 22rpx;
}

.hud-state--error {
  color: #e63946;
}
</style>
