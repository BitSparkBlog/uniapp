<template>
  <view class="hud-page hud-page--tabbar articles" :class="themeClass">
    <AppHeader />
    <SectionTag :title="title" status="INDEX" :count="`共 ${total} 篇`" />

    <view v-if="loading" class="hud-state">// 加载中…</view>
    <view v-else-if="!articles.length" class="hud-empty">当前分类暂无文章</view>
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
    };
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
    this.loadPage(1);
  },
  onPullDownRefresh() {
    this.loadPage(1).finally(() => uni.stopPullDownRefresh());
  },
  onReachBottom() {
    if (!this.finished && !this.loadingMore) this.loadPage(this.page + 1);
  },
  methods: {
    async loadPage(page) {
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
        const list = data.articleList || [];
        const pagination = data.articlePagination || {};
        this.articles = page === 1 ? list : this.articles.concat(list);
        this.page = pagination.page || page;
        this.total = pagination.total || 0;
        this.totalPages = pagination.totalPages || 0;
        this.finished = this.page >= this.totalPages;
      } catch (err) {
        this.error = err.message || '加载失败';
      } finally {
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

.post-list {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}
</style>
