<template>
  <div class="home">
    <!-- 头部 -->
    <header>
      <h1>在线工具大全 - 集成网络上所有好用的工具<span>是我们的目标</span></h1>
    </header>
    
    <div class="container">
      <!-- Tab 导航 -->
      <div class="tab-navigation">
        <button 
          v-for="tab in tabList"
          :key="tab.key"
          @click="activeTab = tab.key"
          :class="{ active: activeTab === tab.key }"
          class="tab-btn"
        >
          {{ tab.name }}
        </button>
      </div>
      
      <!-- Tab 内容 -->
      <div class="tab-content">
        <div v-if="currentTab" class="main-content">
          <component :is="currentTab.component" />
        </div>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, markRaw } from 'vue'
import Bejson from '../components/Bejson.vue'
import FileCompare from '../components/FileCompare.vue'
import TimestampConverter from '../components/TimestampConverter.vue'
import Footer from '../components/Footer.vue'

const activeTab = ref('json')
const currentTab = computed(() => tabList.value.find(tab => tab.key === activeTab.value))
const tabList = ref([
  {
    name: 'JSON 格式化',
    key: 'json',
    component: markRaw(Bejson)
  },
  {
    name: '文本对比',
    key: 'compare',
    component: markRaw(FileCompare)
  },
  {
    name: '时间转换',
    key: 'timestamp',
    component: markRaw(TimestampConverter)
  }
])

</script>

<style lang="scss" scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.home {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #f5f5f5;
  color: #333;
  min-height: 100vh;
}

header {
  background-color: #2c3e50;
  color: white;
  height: 60px;
  padding: 0 60px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  
  h1 {
    font-size: 22px;
    font-weight: 500;
    display: flex;
    align-items: baseline;
    span {
      display: inline-block;
      font-size: 8px;
      color: #999;
      margin-left: 2px;
    }
  }
}

.container {
  max-width: 1400px;
  min-height: calc(100vh - 60px - 100px);
  margin: 0 auto;
  padding: 20px;
}

.tab-navigation {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 2px solid #e9ecef;
}

.tab-btn {
  padding: 12px 24px;
  border: none;
  background: transparent;
  color: #666;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s;
  border-bottom: 2px solid transparent;
}

.tab-btn:hover {
  color: #2c3e50;
  background: #f8f9fa;
}

.tab-btn.active {
  color: #3498db;
  border-bottom-color: #3498db;
  background: white;
}

.tab-content {
  min-height: 500px;
}

</style>
