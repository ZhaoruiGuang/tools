<template>
  <div class="file-compare">
    <div class="compare-container">
      <!-- Monaco 差异编辑器 -->
      <div class="input-section">
        <div class="input-area">
          <!-- 左侧输入区域 -->
          <div class="text-input-container">
            <div class="input-header">
              <h3>内容 1</h3>
              <button @click="clearLeft" class="clear-btn">清空</button>
            </div>
            <div class="text-input-wrapper">
              <textarea
                v-model="leftContent"
                placeholder="请输入内容..."
                class="text-input"
                :class="{ 'transparent-text': shouldShowDiff }"
                @input="handleInput"
                ref="leftTextarea"
              ></textarea>
              <!-- 差异显示层 -->
              <div
                class="diff-overlay"
                v-show="shouldShowDiff"
                v-html="isCalculating ? '计算差异中...' : leftDiffHtml"
                ref="leftOverlay"
              ></div>
            </div>
          </div>

          <!-- 右侧输入区域 -->
          <div class="text-input-container">
            <div class="input-header">
              <h3>内容 2</h3>
              <button @click="clearRight" class="clear-btn">清空</button>
            </div>
            <div class="text-input-wrapper">
              <textarea
                v-model="rightContent"
                placeholder="请输入内容..."
                class="text-input"
                :class="{ 'transparent-text': shouldShowDiff }"
                @input="handleInput"
                ref="rightTextarea"
              ></textarea>
              <!-- 差异显示层 -->
              <div
                class="diff-overlay"
                v-show="shouldShowDiff"
                v-html="isCalculating ? '计算差异中...' : rightDiffHtml"
                ref="rightOverlay"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div v-if="leftContent || rightContent" class="action-buttons">
        <button @click="swapContent" class="swap-btn">交换内容</button>
        <button @click="clearAll" class="clear-all-btn">清空所有</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { diffChars } from 'diff'
import debounce from 'lodash/debounce'

// 左右两侧的内容，完全独立
const leftContent = ref('')
const rightContent = ref('')
const leftDiffHtml = ref('')
const rightDiffHtml = ref('')
const isCalculating = ref(false)

// 判断是否应该显示差异
const shouldShowDiff = computed(() => {
  const left = leftContent.value.trim()
  const right = rightContent.value.trim()
  return left.length > 0 && right.length > 0 && left !== right
})

// 处理输入
const handleInput = debounce(() => {
  if (shouldShowDiff.value) {
    computeDiffAsync()
  } else {
    // 无差异时直接重置
    leftDiffHtml.value = leftContent.value.replace(/\n/g, '<br>')
    rightDiffHtml.value = rightContent.value.replace(/\n/g, '<br>')
  }
}, 80)  // 调整为 300ms

// 新增异步 diff 计算函数
const computeDiffAsync = () => {
  isCalculating.value = true
  setTimeout(() => {
    const left = leftContent.value
    const right = rightContent.value

    if (left.length > 200000 || right.length > 200000) {
      leftDiffHtml.value = '内容过长，无法显示差异。请缩短文本。'
      rightDiffHtml.value = '内容过长，无法显示差异。请缩短文本。'
      isCalculating.value = false
      return
    }

    // 按行分割
    const leftLines = left.split('\n')
    const rightLines = right.split('\n')

    const leftResultLines = []
    const rightResultLines = []

    for (let lineIndex = 0; lineIndex < Math.max(leftLines.length, rightLines.length); lineIndex++) {
      const leftLine = leftLines[lineIndex] || ''
      const rightLine = rightLines[lineIndex] || ''

      // 按空格分割，保留空格
      const leftWords = leftLine.split(/(\s+)/).filter(w => w !== '')
      const rightWords = rightLine.split(/(\s+)/).filter(w => w !== '')

      let leftLineResult = ''
      let rightLineResult = ''

      const maxWords = Math.max(leftWords.length, rightWords.length)

      for (let wordIndex = 0; wordIndex < maxWords; wordIndex++) {
        const leftWord = leftWords[wordIndex] || ''
        const rightWord = rightWords[wordIndex] || ''

        if (leftWord === rightWord && leftWord !== '') {
          leftLineResult += leftWord
          rightLineResult += rightWord
        } else {
          // 字符级比较，并添加占位符
          const maxChars = Math.max(leftWord.length, rightWord.length)
          for (let charIndex = 0; charIndex < maxChars; charIndex++) {
            const leftChar = leftWord[charIndex] || ''
            const rightChar = rightWord[charIndex] || ''

            // 左侧
            if (leftChar === rightChar && leftChar !== '') {
              leftLineResult += leftChar
            } else if (leftChar !== '') {
              leftLineResult += `<span style="color: #dc3545; text-decoration: line-through; font-weight: bold;">${leftChar}</span>`
            } else {
              leftLineResult += `<span style="visibility: hidden;"> </span>`  // 占位符
            }

            // 右侧
            if (leftChar === rightChar && rightChar !== '') {
              rightLineResult += rightChar
            } else if (rightChar !== '') {
              rightLineResult += `<span style="color: #0431fa; font-weight: bold;">${rightChar}</span>`
            } else {
              rightLineResult += `<span style="visibility: hidden;"> </span>`  // 占位符
            }
          }
        }
      }

      leftResultLines.push(leftLineResult)
      rightResultLines.push(rightLineResult)
    }

    leftDiffHtml.value = leftResultLines.join('<br>')
    rightDiffHtml.value = rightResultLines.join('<br>')

    isCalculating.value = false
  }, 0)
}

// 使用 watch 监听内容变化，初始触发
watch([leftContent, rightContent], () => {
  handleInput()
}, { deep: true })

// 清除左侧内容
const clearLeft = () => {
  leftContent.value = ''
  leftDiffHtml.value = ''
  rightDiffHtml.value = ''
  isCalculating.value = false
}

// 清除右侧内容
const clearRight = () => {
  rightContent.value = ''
  leftDiffHtml.value = ''
  rightDiffHtml.value = ''
  isCalculating.value = false
}

// 清空所有内容
const clearAll = () => {
  leftContent.value = ''
  rightContent.value = ''
  leftDiffHtml.value = ''
  rightDiffHtml.value = ''
  isCalculating.value = false
}

// 交换内容
const swapContent = () => {
  const temp = leftContent.value
  leftContent.value = rightContent.value
  rightContent.value = temp
  leftDiffHtml.value = ''
  rightDiffHtml.value = ''
  isCalculating.value = false
}

const leftTextarea = ref(null)
const rightTextarea = ref(null)
const leftOverlay = ref(null)
const rightOverlay = ref(null)

onMounted(() => {
  if (leftTextarea.value && leftOverlay.value) {
    leftTextarea.value.addEventListener('scroll', () => {
      leftOverlay.value.scrollTop = leftTextarea.value.scrollTop
      leftOverlay.value.scrollLeft = leftTextarea.value.scrollLeft
    })
  }

  if (rightTextarea.value && rightOverlay.value) {
    rightTextarea.value.addEventListener('scroll', () => {
      rightOverlay.value.scrollTop = rightTextarea.value.scrollTop
      rightOverlay.value.scrollLeft = rightTextarea.value.scrollLeft
    })
  }
})

</script>

<style scoped>
.compare-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  overflow: hidden;
}

.input-section {
  padding: 20px;
}

.input-area {
  display: flex;
  gap: 20px;
}

.text-input-container {
  flex: 1;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.input-header h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 16px;
}

.text-input-wrapper {
  position: relative;
  border: 1px solid #ddd;
  border-radius: 8px;
  min-height: 400px;
  overflow: auto;
}

.text-input {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: none;
  padding: 12px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  outline: none;
  background: transparent;
  color: #333;
  z-index: 2;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  /* 当显示差异时完全透明 */
  transition: opacity 0.2s ease;
}

.text-input:focus {
  outline: none;
}

.text-input.transparent-text {
  color: transparent;
  caret-color: #333; /* 保持光标可见 */
}

.text-input::-webkit-scrollbar {
  width: 8px;
}

.text-input::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.text-input::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.text-input::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.diff-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  pointer-events: none;
  z-index: 1;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  background: transparent;
}

.clear-btn {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.clear-btn:hover {
  background: #c0392b;
}

.action-buttons {
  padding: 20px;
  text-align: center;
  border-top: 1px solid #e9ecef;
}

.action-buttons button {
  margin: 0 10px;
}

.swap-btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.swap-btn:hover {
  background: #2980b9;
}

.clear-all-btn {
  background: #95a5a6;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.clear-all-btn:hover {
  background: #7f8c8d;
}

.diff-added {
  color: #28a745;
  background: #e6ffed;
  font-weight: bold;
}

.diff-removed {
  color: #dc3545;
  background: #ffeef0;
  text-decoration: line-through;
  font-weight: bold;
}

.diff-placeholder {
  background: #f8f9fa;
}
</style>