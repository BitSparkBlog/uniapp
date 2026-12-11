<template>
  <view class="hud-page hud-page--tabbar articles" :class="themeClass">
    <AppHeader />
    <SectionTag :title="title" status="INDEX" :count="loading ? '统计中…' : `共 ${total} 篇`" />

    <!-- 分类筛选：HUD 硬边索引条，分类数据由 cateList 接口返回 -->
    <view class="cate-filter">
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
import SectionTag from '../../components/SectionTag.vue';
import { section } from '../../utils/request.js';

export default {
  components: { AppHeader, AppTabBar, PostCard, SectionTag },
  data() {
    return {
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
      title: '文章索引',
      categories: [],
      categoriesLoading: true,
      categoriesError: '',
      pageSeq: 0,
    };
  },
  computed: {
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
    this.cateId = options.cateId || '';
    this.tagId = options.tagId || '';
    this.keyword = options.keyword ? decodeURIComponent(options.keyword) : '';
    this.title = options.title
      ? decodeURIComponent(options.title)
      : this.keyword
        ? `搜索：${this.keyword}`
        : '文章索引';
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
    pad(value) {
      return String(value).padStart(2, '0');
    },
    async loadCategories() {
      this.categoriesLoading = true;
      this.categoriesError = '';
      try {
        const data = await section('cateList');
        this.categories = Array.isArray(data.cateList) ? data.cateList : [];
        const current = this.categories.find((item) => item.id === this.cateId);
        if (current && !this.keyword && !this.tagId) this.title = current.name;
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
      if (!this.keyword && !this.tagId) {
        const current = this.categories.find((item) => item.id === tab.id);
        this.title = current ? current.name : '文章索引';
      }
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

/* 分类索引条：固定 px，避免 rpx 在宽视口放大；无圆角、无阴影 */
.cate-filter {
  display: flex;
  height: 34px;
  margin-bottom: 16px;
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
