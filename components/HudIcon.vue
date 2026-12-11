<template>
  <!-- 图标 SVG 全部放在后端 public/miniapp/icons，小程序端远程引用，不占用包体积 -->
  <image class="hud-icon" :src="src" mode="aspectFit" :style="{ width: size + 'rpx', height: size + 'rpx' }" />
</template>

<script>
import { icon } from '../utils/config.js';

export default {
  name: 'HudIcon',
  props: {
    name: { type: String, required: true },
    group: { type: String, default: 'other' },
    size: { type: [Number, String], default: 28 },
  },
  computed: {
    src() {
      return icon(this.normalize(this.name), this.group);
    },
  },
  methods: {
    /** 后端分类 icon 存的是 Remix 类名（ri-xxx-line），归一到后端 SVG 文件名 */
    normalize(name) {
      const map = {
        'ri-import-line': 'directory',
        'ri-ai': 'technology',
        'ri-php-line': 'technology',
        'ri-reactjs-line': 'technology',
        'ri-medal-line': 'active',
        'ri-shield-flash-line': 'custom',
      };
      const value = String(name || '').trim();
      if (map[value]) return map[value];
      // 去掉 ri- 前缀、-line/-fill 后缀后再试一次
      const bare = value.replace(/^ri-/, '').replace(/-(line|fill)$/, '');
      if (map[`ri-${bare}`]) return map[`ri-${bare}`];
      return bare || 'directory';
    },
  },
};
</script>

<style scoped>
.hud-icon {
  display: block;
  flex: none;
}
</style>
