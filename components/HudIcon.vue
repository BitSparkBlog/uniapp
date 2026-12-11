<template>
  <!-- H5 与小程序统一走字体图标；字形由 utils/iconfont.js 的码点表决定，颜色走 CSS color -->
  <text class="hud-icon" :style="{ fontSize: size + unit, color: color || undefined }">{{ glyphChar }}</text>
</template>

<script>
import { glyph } from '../utils/iconfont.js';

export default {
  name: 'HudIcon',
  props: {
    name: { type: String, required: true },
    /** 保留字段：兼容旧调用，字体图标不再需要分组 */
    group: { type: String, default: 'other' },
    size: { type: [Number, String], default: 28 },
    /** 尺寸单位：默认 rpx 保持原行为；固定尺寸控件可传 px 避免宽屏被放大 */
    unit: { type: String, default: 'rpx' },
    color: { type: String, default: '' },
  },
  computed: {
    glyphChar() {
      return glyph(this.name);
    },
  },
};
</script>

<style scoped>
.hud-icon {
  display: block;
  flex: none;
  font-family: 'bitspark-remix' !important;
  font-style: normal;
  font-weight: 400;
  line-height: 1;
  text-align: center;
  -webkit-font-smoothing: antialiased;
}
</style>
