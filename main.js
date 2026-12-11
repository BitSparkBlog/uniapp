import App from './App'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
	...App
})
app.$mount()
// #endif

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
import themeState from './utils/theme.js'
import SiteFooter from './components/SiteFooter.vue'
export function createApp() {
	const app = createSSRApp(App)
	app.component('SiteFooter', SiteFooter)
	// 自定义底部导航：tab 页显示时隐藏原生 tabBar，保留 pages.json 配置仅供 switchTab 路由
	const TAB_ROUTES = [
		'pages/index/index',
		'pages/articles/articles',
		'pages/records/records',
		'pages/about/about'
	]
	app.mixin({
		computed: {
			themeClass() {
				return themeState.isDark ? 'theme-dark' : ''
			}
		},
		onShow() {
			const pages = getCurrentPages()
			const route = pages.length ? pages[pages.length - 1].route : ''
			if (TAB_ROUTES.indexOf(route) >= 0) {
				uni.hideTabBar({ animation: false })
			}
		}
	})
	return {
		app
	}
}
// #endif
