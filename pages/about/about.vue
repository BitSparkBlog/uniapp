<template>
  <view class="hud-page">
    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">关于作者</text>
      <text class="hud-section__status"><text class="hud-section__dot" />ABOUT</text>
    </view>

    <view class="profile hud-frame">
      <image class="profile__avatar" :src="avatar" mode="aspectFill" />
      <view class="profile__info">
        <view class="profile__name">{{ profile.name || 'Sam' }}</view>
        <view class="profile__role hud-mono">[ {{ profile.role || 'DEVELOPER' }} ]</view>
        <view class="profile__location hud-sub">{{ profile.location || '' }}</view>
      </view>
    </view>

    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">简介</text>
    </view>
    <view class="bio hud-panel">{{ profile.bio || site.description || '—' }}</view>

    <view v-if="tags.length" class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">标签</text>
    </view>
    <view v-if="tags.length" class="tags">
      <text v-for="(tag, index) in tags" :key="index" class="hud-tag">{{ tag }}</text>
    </view>

    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">站点信息</text>
    </view>
    <view class="meta hud-panel">
      <view class="meta__row hud-mono"><text>SITE</text><text>{{ site.name || 'BITSPARK' }}</text></view>
      <view class="meta__row hud-mono"><text>SUBTITLE</text><text>{{ site.subtitle || '—' }}</text></view>
      <view class="meta__row hud-mono"><text>EMAIL</text><text>{{ profile.email || '—' }}</text></view>
      <view class="meta__row hud-mono"><text>URL</text><text class="hud-red">{{ origin }}</text></view>
    </view>

    <view class="hud-section">
      <view class="hud-section__square" />
      <text class="hud-section__title">更多</text>
    </view>
    <view class="links">
      <navigator class="link hud-panel" url="/pages/footprints/footprints" hover-class="link--hover">
        <HudIcon name="location-dot" :size="32" />
        <text>足迹地图</text>
        <text class="hud-mono">→</text>
      </navigator>
      <navigator class="link hud-panel" url="/pages/categories/categories" hover-class="link--hover">
        <HudIcon name="directory" :size="32" />
        <text>分类索引</text>
        <text class="hud-mono">→</text>
      </navigator>
    </view>
  </view>
</template>

<script>
import HudIcon from '../../components/HudIcon.vue';
import { section } from '../../utils/request.js';
import { asset, image, SITE_ORIGIN } from '../../utils/config.js';

export default {
  components: { HudIcon },
  data() {
    return { site: {}, profile: {} };
  },
  computed: {
    avatar() {
      return image(this.profile.avatar || '') || asset('default_avatar.png');
    },
    tags() {
      const tags = this.profile.tags || [];
      return Array.isArray(tags) ? tags : String(tags).split(/[、,，]/).filter(Boolean);
    },
    origin() {
      return SITE_ORIGIN.replace(/^https?:\/\//, '');
    },
  },
  onLoad() {
    Promise.all([section('webConfig'), section('profile')])
      .then(([webConfig, profileData]) => {
        this.site = webConfig.webConfig || {};
        this.profile = profileData.profile || {};
      })
      .catch((err) => uni.showToast({ title: err.message, icon: 'none' }));
  },
};
</script>

<style scoped lang="scss">
.profile {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 30rpx 26rpx;

  &__avatar {
    position: relative;
    z-index: 1;
    width: 130rpx;
    height: 130rpx;
    flex: none;
    border: 1rpx solid var(--hud-line);
    background: var(--hud-panel-2);
  }

  &__info {
    position: relative;
    z-index: 1;
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-size: 36rpx;
    font-weight: 800;
    color: var(--hud-white);
  }

  &__role {
    margin-top: 6rpx;
    font-size: 20rpx;
    color: var(--hud-red);
  }

  &__location {
    margin-top: 8rpx;
    font-size: 21rpx;
    color: var(--hud-sub);
  }
}

.bio {
  padding: 24rpx;
  font-size: 26rpx;
  line-height: 1.75;
  color: var(--hud-text);
  white-space: pre-wrap;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.meta {
  padding: 12rpx 24rpx;

  &__row {
    display: flex;
    justify-content: space-between;
    gap: 16rpx;
    padding: 16rpx 0;
    border-bottom: 1rpx solid #f4f4f6;
    font-size: 21rpx;

    text:first-child {
      color: var(--hud-sub);
    }

    text:last-child {
      text-align: right;
      word-break: break-all;
    }
  }
}

.links {
  display: flex;
  flex-direction: column;
  gap: 12rpx;

  .link {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 22rpx;
    font-size: 26rpx;

    text:last-child {
      margin-left: auto;
      color: var(--hud-red);
    }

    &--hover {
      background: #f8f8fa;
    }
  }
}
</style>
