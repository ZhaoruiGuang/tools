<template>
  <footer class="bejspnFooter">
    <div class="quickLink">
      <a href="https://www.baidu.com" target="_blank">百度</a>
      <a href="https://www.jd.com" target="_blank">京东</a>
      <a href="https://www.taobao.com" target="_blank">淘宝</a>
      <a href="https://www.xiaohongshu.com" target="_blank">小红书</a>
    </div>
    <div class="beian">
      <img class="gonganIcon" src="https://www.aireadall.com/common/gonganIcon.png" alt="公安">
      <a href="https://beian.miit.gov.cn" target="_blank">{{ beianNumber }}</a>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const beianNumber = ref('') // 设置默认值

onMounted(() => {
  // 检查是否在浏览器环境中
  if (typeof window !== 'undefined' && window.location) {
    const host = window.location.host
    if (host.includes('bejspn.com')) {
      beianNumber.value = '京ICP备2024061697号-5'
    } else {
      beianNumber.value = '京ICP备2024061697号-6'
    }
  }
})
</script>

<style scoped>
.bejspnFooter {
  height: 100px;
  background-color: #2c3e50;
  padding: 20px 0;
  text-align: center;
  color: #c0c0c0;
}

.bejspnFooter a {
  text-decoration: none;
  font-size: 14px;
  color: #c0c0c0;
  text-decoration: none;
  padding: 0 6px;
}

.bejspnFooter a:hover {
  color: #fff;
}

.quickLink {
  margin-bottom: 15px;
}


.beian {
  display: flex;
  align-items: center;
  justify-content: center;
}

.gonganIcon {
  width: 16px;
  height: 16px;
}

</style>