<template>
  <!-- 文章详情页底部操作栏：与 AppTabBar 同一套 HUD 语言（1px 顶边 + 细网格底 + px 固定尺寸） -->
  <view class="actionbar">
    <view class="actionbar__item" hover-class="actionbar__item--hover" @tap="onLike">
      <view class="actionbar__icon" :class="{ 'actionbar__icon--on': liked }">
        <HudIcon :name="liked ? 'heart-3-fill' : 'heart-3-line'" :size="18" unit="px" />
      </view>
      <text class="actionbar__label" :class="{ 'actionbar__label--on': liked }">
        {{ likeCount ? `赞 ${likeCount}` : '点赞' }}
      </text>
    </view>

    <!-- 微信转发必须由 button open-type=share 触发，页面 onShareAppMessage 提供标题与路径 -->
    <button class="actionbar__item actionbar__button" open-type="share" hover-class="actionbar__item--hover">
      <view class="actionbar__icon">
        <HudIcon name="share-line" :size="18" unit="px" />
      </view>
      <text class="actionbar__label">分享</text>
    </button>

    <view class="actionbar__item" hover-class="actionbar__item--hover" @tap="onComment">
      <view class="actionbar__icon">
        <HudIcon name="chat-3" :size="18" unit="px" />
      </view>
      <text class="actionbar__label">{{ commentCount ? `评 ${commentCount}` : '评论' }}</text>
    </view>

    <view class="actionbar__item" hover-class="actionbar__item--hover" @tap="onFavorite">
      <view class="actionbar__icon" :class="{ 'actionbar__icon--on': favorited }">
        <HudIcon :name="favorited ? 'star-fill' : 'star-line'" :size="18" unit="px" />
      </view>
      <text class="actionbar__label" :class="{ 'actionbar__label--on': favorited }">
        {{ favorited ? '已藏' : '收藏' }}
      </text>
    </view>
  </view>
</template>

<script>
import HudIcon from './HudIcon.vue';

export default {
  name: 'ArticleActionBar',
  components: { HudIcon },
  props: {
    liked: { type: Boolean, default: false },
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    favorited: { type: Boolean, default: false },
    likeDisabled: { type: Boolean, default: false },
  },
  methods: {
    onLike() {
      this.$emit('like');
    },
    onComment() {
      this.$emit('comment');
    },
    onFavorite() {
      this.$emit('favorite');
    },
  },
};
</script>

<style scoped lang="scss">
/* 与 AppTabBar 逐值对齐：固定 px、1px 硬边、14px 网格底、安全区不压缩内容行 */
.actionbar {
  position: fixed;
  z-index: 90;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  height: calc(var(--hud-tabbar-height) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid var(--hud-line);
  background-color: var(--hud-panel);
  background-image:
    linear-gradient(to right, var(--hud-grid) 1px, transparent 1px),
    linear-gradient(to bottom, var(--hud-grid) 1px, transparent 1px);
  background-size: 14px 14px;

  &__item {
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    line-height: 1;
    color: var(--hud-sub);
    background: transparent;
    font-size: 10px;
    transition: color 180ms ease-out, background-color 180ms ease-out;

    /* button 在小程序端有默认内边距/边框，显式重置为与 view 一致 */
    &.actionbar__button {
      &::after {
        border: 0;
      }
    }
  }

  &__icon {
    display: flex;
    height: 18px;
    align-items: center;
    justify-content: center;
    color: var(--hud-sub);
    transition: color 180ms ease-out;

    &--on {
      color: var(--hud-red);
    }
  }

  &__label {
    font-size: 10px;
    line-height: 1;
    white-space: nowrap;

    &--on {
      font-weight: 700;
      color: var(--hud-red);
    }
  }

  &__item--hover {
    background: var(--hud-panel-2);
    color: var(--hud-white);
  }
}

@media (prefers-reduced-motion: reduce) {
  .actionbar__item,
  .actionbar__icon {
    transition: none;
  }
}
</style>
