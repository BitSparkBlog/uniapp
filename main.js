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
export function createApp() {
	const app = createSSRApp(App)
	// 所有页面根节点统一用 themeClass 切换 HUD 深色 token
	app.mixin({
		computed: {
			themeClass() {
				return themeState.isDark ? 'theme-dark' : ''
			}
		}
	})
	return {
		app
	}
}
// #endif
