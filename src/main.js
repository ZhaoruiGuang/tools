import { createApp } from 'vue'
import { createPinia } from 'pinia'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'

// 配置Monaco Editor环境
window.MonacoEnvironment = {
  getWorkerUrl: function (moduleId, label) {
    if (label === 'json') {
      return '/monaco-editor/esm/vs/language/json/json.worker.js'
    }
    if (label === 'css' || label === 'scss' || label === 'less') {
      return '/monaco-editor/esm/vs/language/css/css.worker.js'
    }
    if (label === 'html' || label === 'handlebars' || label === 'razor') {
      return '/monaco-editor/esm/vs/language/html/html.worker.js'
    }
    if (label === 'typescript' || label === 'javascript') {
      return '/monaco-editor/esm/vs/language/typescript/ts.worker.js'
    }
    return '/monaco-editor/esm/vs/editor/editor.worker.js'
  }
}

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
// ElementPlus 组件已按需导入

app.mount('#app')
