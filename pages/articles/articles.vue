<template>
  <view class="hud-page hud-page--tabbar articles" :class="themeClass">
    <AppHeader />

    <!-- 分类筛选：HUD 硬边索引条，全宽 + 滚动吸顶；top 贴固定顶栏下沿 -->
    <view class="cate-filter" :style="{ top: navHeight + 'px' }">
      <view class="cate-filter__head">
        <view class="cate-filter__square" />
        <text class="cate-filter__label hud-mono">CATEGORY</text>
      </view>
      <scroll-view
        v-if="!categoriesLoading && !categoriesError"
        class="cate-filter__scroll"
        scroll-x
        enable-flex
        :show-scrollbar="false"
        :scroll-into-view="activeTabAnchor"
        scroll-with-animation
      >
        <view class="cate-filter__track">
          <view
            v-for="(tab, index) in categoryTabs"
            :id="'cate-tab-' + index"
            :key="tab.id || 'all'"
            class="cate-filter__tab"
            :class="{ 'cate-filter__tab--active': cateId === tab.id }"
            hover-class="cate-filter__tab--hover"
            @tap="selectCategory(tab)"
          >
            <text class="cate-filter__no hud-mono">{{ pad(index + 1) }}</text>
            <text class="cate-filter__name">{{ tab.name }}</text>
            <view class="cate-filter__mark" />
          </view>
        </view>
      </scroll-view>
      <view
        v-else
        class="cate-filter__status hud-mono"
        :class="{ 'cate-filter__status--error': categoriesError }"
        @tap="categoriesError && loadCategories()"
      >
        {{ categoriesLoading ? '// 分类读取中' : '// 分类读取失败 · 重试' }}
      </view>
    </view>

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!articles.length" class="hud-empty">{{ emptyText }}</view>
    <!-- Web 文章列表 gap-3.5 = 14px → 28rpx -->
    <view v-else class="post-list">
      <PostCard v-for="item in articles" :key="item.id" :article="item" />
    </view>

    <view class="hud-state" v-if="loadingMore">// 加载中…</view>
    <view class="hud-state hud-sub" v-else-if="articles.length && finished">// 已加载全部 {{ total }} 篇</view>
    <view class="hud-state hud-state--error" v-else-if="error">// {{ error }}</view>

    <SiteFooter />
    <AppTabBar active="articles" />
  </view>
</template>

<script>
import AppHeader from '../../components/AppHeader.vue';
import AppTabBar from '../../components/AppTabBar.vue';
import PostCard from '../../components/PostCard.vue';
import { section } from '../../utils/request.js';

export default {
  components: { AppHeader, AppTabBar, PostCard },
  data() {
    return {
      statusBarHeight: 20,
      contentHeight: 60,
      loading: true,
      loadingMore: false,
      error: '',
      finished: false,
      articles: [],
      page: 1,
      pageSize: 12,
      total: 0,
      totalPages: 0,
      cateId: '',
      tagId: '',
      keyword: '',
      categories: [],
      categoriesLoading: true,
      categoriesError: '',
      pageSeq: 0,
    };
  },
  computed: {
    /** 与 AppHeader.totalHeight 同算法，吸顶时停在固定顶栏下沿 */
    navHeight() {
      return this.statusBarHeight + this.contentHeight;
    },
    categoryTabs() {
      return [{ id: '', name: '全部' }].concat(
        this.categories.map((item) => ({ id: item.id, name: item.name }))
      );
    },
    activeTabAnchor() {
      const index = this.categoryTabs.findIndex((tab) => tab.id === this.cateId);
      return index >= 0 ? `cate-tab-${index}` : '';
    },
    emptyText() {
      if (this.keyword) return '没有匹配的文章';
      if (this.cateId) return '当前分类暂无文章';
      return '暂无文章';
    },
  },
  onLoad(options) {
    this.initNavMetrics();
    this.cateId = options.cateId || '';
    this.tagId = options.tagId || '';
    this.keyword = options.keyword ? decodeURIComponent(options.keyword) : '';
    this.loadCategories();
    this.loadPage(1);
  },
  onPullDownRefresh() {
    Promise.all([this.loadCategories(), this.loadPage(1)]).finally(() => uni.stopPullDownRefresh());
  },
  onReachBottom() {
    if (!this.loading && !this.finished && !this.loadingMore) this.loadPage(this.page + 1);
  },
  methods: {
    /** 与 AppHeader.initMetrics 相同的胶囊推算，保证吸顶 top 精确贴住顶栏下沿 */
    initNavMetrics() {
      let info = {};
      try {
        info = uni.getSystemInfoSync() || {};
      } catch (err) {
        info = {};
      }
      const statusBarHeight = info.statusBarHeight || 20;
      let rect = null;
      try {
        if (uni && typeof uni.getMenuButtonBoundingClientRect === 'function') {
          rect = uni.getMenuButtonBoundingClientRect();
        }
      } catch (err) {
        rect = null;
      }
      this.statusBarHeight = statusBarHeight;
      if (rect && rect.height > 0 && rect.top > 0) {
        const gap = Math.max(0, Math.round(rect.top - statusBarHeight));
        this.contentHeight = gap * 2 + Math.round(rect.height);
      } else {
        this.contentHeight = 60;
      }
    },
    pad(value) {
      return String(value).padStart(2, '0');
    },
    async loadCategories() {
      this.categoriesLoading = true;
      this.categoriesError = '';
      try {
        const data = await section('cateList');
        this.categories = Array.isArray(data.cateList) ? data.cateList : [];
      } catch (err) {
        this.categories = [];
        this.categoriesError = err.message || '加载失败';
      } finally {
        this.categoriesLoading = false;
      }
    },
    selectCategory(tab) {
      if (tab.id === this.cateId) return;
      this.cateId = tab.id;
      this.articles = [];
      this.page = 1;
      this.total = 0;
      this.totalPages = 0;
      this.finished = false;
      this.loadingMore = false;
      this.error = '';
      uni.pageScrollTo({ scrollTop: 0, duration: 0 });
      this.loadPage(1);
    },
    async loadPage(page) {
      // 切分类会重新发请求；旧请求返回时直接丢弃，避免覆盖新分类列表
      const seq = ++this.pageSeq;
      if (page === 1) this.loading = true;
      else this.loadingMore = true;
      this.error = '';
      try {
        const data = await section('articleList', {
          page,
          pageSize: this.pageSize,
          cateId: this.cateId,
          tagId: this.tagId,
          keyword: this.keyword,
        });
        if (seq !== this.pageSeq) return;
        const list = data.articleList || [];
        const pagination = data.articlePagination || {};
        this.articles = page === 1 ? list : this.articles.concat(list);
        this.page = pagination.page || page;
        this.total = pagination.total || 0;
        this.totalPages = pagination.totalPages || 0;
        this.finished = this.page >= this.totalPages;
      } catch (err) {
        if (seq !== this.pageSeq) return;
        this.error = err.message || '加载失败';
        if (page === 1) this.articles = [];
      } finally {
        if (seq !== this.pageSeq) return;
        this.loading = false;
        this.loadingMore = false;
      }
    },
  },
};
</script>

<style scoped lang="scss">
.articles {
  min-height: 100vh;
}

/* 分类索引条：固定 px，避免 rpx 在宽视口放大；无圆角、无阴影。
   负 margin 抵消 .hud-page 左右 20rpx padding 实现屏幕全宽，
   再用同值 padding 把内容对齐回页面网格；sticky 吸顶停在固定顶栏下沿。 */
.cate-filter {
  position: sticky;
  /* 压在正文之上、固定顶栏（z-index 1000）之下 */
  z-index: 99;
  display: flex;
  height: 34px;
  /* 替代原 SectionTag 的上间距，固定 px 避免宽视口放大 */
  margin-top: 20px;
  margin-right: -20rpx;
  margin-bottom: 16px;
  margin-left: -20rpx;
  padding-right: 20rpx;
  padding-left: 20rpx;
  align-items: stretch;
  overflow: hidden;
  border: 1px solid var(--hud-line);
  background-color: var(--hud-panel);

  &__head {
    display: flex;
    flex: none;
    align-items: center;
    gap: 6px;
    padding: 0 8px;
    border-right: 1px solid var(--hud-line);
    background-color: var(--hud-panel-2);
  }

  &__square {
    width: 6px;
    height: 6px;
    flex: none;
    background: var(--hud-red);
  }

  &__label {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.14em;
    line-height: 1;
    color: var(--hud-sub);
  }

  &__scroll {
    width: 0;
    height: 100%;
    flex: 1;
    min-width: 0;
    white-space: nowrap;
  }

  &__track {
    display: inline-flex;
    min-width: 100%;
    height: 100%;
    align-items: stretch;
  }

  &__tab {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6px;
    padding: 0 10px;
    border-left: 1px solid var(--hud-line);
    font-size: 12px;
    line-height: 1;
    color: var(--hud-text);
    background-color: var(--hud-panel);
    transition: color 180ms ease-out, background-color 180ms ease-out;

    &:first-child {
      border-left: 0;
    }

    &--active {
      font-weight: 700;
      color: var(--hud-white);
      background-color: var(--hud-red-soft);

      .cate-filter__no {
        color: var(--hud-red);
      }

      .cate-filter__mark {
        opacity: 1;
        transform: scaleX(1);
      }
    }

    &--hover {
      background-color: var(--hud-panel-2);
    }
  }

  &__no {
    font-size: 9px;
    font-weight: 700;
    line-height: 1;
    color: var(--hud-sub);
  }

  &__name {
    max-width: 120px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__mark {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 2px;
    background: var(--hud-red);
    opacity: 0;
    transform: scaleX(0.3);
    transition: opacity 180ms ease-out, transform 180ms ease-out;
  }

  &__status {
    display: flex;
    flex: 1;
    align-items: center;
    padding: 0 10px;
    font-size: 9px;
    line-height: 1;
    color: var(--hud-sub);

    &--error {
      color: var(--hud-red);
    }
  }
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

@media (prefers-reduced-motion: reduce) {
  .cate-filter__tab,
  .cate-filter__mark {
    transition: none;
  }
}
</style>
