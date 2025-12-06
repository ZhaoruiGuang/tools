<template>
  <div class="Bejson">
    <MonacoEditor
      v-model="input"
      :status="inputStatus"
      :status-class="inputStatusClass"
      ref="jsonEditorRef"
    />

    <!-- 功能按钮组 -->
    <div class="function-buttons">
      <button @click="formatJSON" class="success-btn">格式化</button>
      <button @click="compressJSON">压缩</button>
      <button @click="escapeJSON">转义</button>
      <button @click="unescapeJSON">去除转义</button>
      <button @click="unicodeToChinese">Unicode转中文</button>
      <button @click="chineseToUnicode">中文转Unicode</button>
      <button @click="copyContent" class="success-btn">复制内容</button>
      <button @click="saveToFile" class="secondary-btn">保存为文件</button>
      <button @click="clearContent" class="secondary-btn">清空内容</button>
    </div>
  </div>
</template>
  
<script setup>
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import MonacoEditor from '../components/MonacoEditor.vue'
  
  // 主要数据
  const input = ref('')
  const inputStatus = ref('')
  const jsonEditorRef = ref(null)
  let statusTimer = null // 状态消息定时器

  // 计算属性：输入状态样式
  const inputStatusClass = computed(() => {
    console.log('状态文本:', inputStatus.value)
    if (inputStatus.value.includes('✓')) {
      console.log('应用成功样式')
      return 'status-success'
    } else if (inputStatus.value.includes('✗')) {
      console.log('应用错误样式')
      return 'status-error'
    }
    return ''
  })
  
  // 处理JSON验证
  const handleValidate = (result) => {
    console.log('收到验证结果:', result)
    if (result.valid === null) {
      inputStatus.value = ''
      return
    }

    if (result.valid) {
      inputStatus.value = '✓ 有效的JSON'
    } else {
      inputStatus.value = '✗ JSON格式错误'
    }
  }
  
  
  // 格式化JSON
  const formatJSON = () => {
    if (!input.value.trim()) {
      showMessage('请输入JSON数据', 'error')
      return
    }

    // 调用MonacoEditor的格式化方法
    const success = jsonEditorRef.value?.formatContent()
    if (success) {
      showMessage('JSON格式化成功', 'success')
    } else {
      showMessage('JSON格式错误，无法格式化', 'error')
    }
  }
  
  // 压缩JSON
  const compressJSON = () => {
    if (!input.value.trim()) {
      showMessage('请输入JSON数据', 'error')
      return
    }

    // 调用MonacoEditor的压缩方法
    const success = jsonEditorRef.value?.compressContent()
    if (success) {
      showMessage('JSON压缩成功', 'success')
    } else {
      showMessage('JSON格式错误，无法压缩', 'error')
    }
  }
  
  // 转义JSON
  const escapeJSON = () => {
    if (!input.value) {
      showMessage('请输入需要转义的文本', 'error')
      return
    }
    
    input.value = input.value
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t')
    showMessage('转义成功', 'success')
  }
  
  // 去除转义
  const unescapeJSON = () => {
    if (!input.value) {
      showMessage('请输入需要去除转义的文本', 'error')
      return
    }
    
    try {
      input.value = input.value
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, '\r')
        .replace(/\\t/g, '\t')
        .replace(/\\\\/g, '\\')
      showMessage('去除转义成功', 'success')
    } catch (e) {
      showMessage('处理失败: ' + e.message, 'error')
    }
  }

  // Unicode转中文
  const unicodeToChinese = () => {
    if (!input.value) {
      showMessage('请输入需要转换的文本', 'error')
      return
    }
    
    try {
      const converted = input.value.replace(/\\u[\dA-F]{4}/gi, (match) => {
        return String.fromCharCode(parseInt(match.replace(/\\u/g, ''), 16))
      })
      input.value = converted
      showMessage('Unicode转中文成功', 'success')
    } catch (e) {
      showMessage('转换失败: ' + e.message, 'error')
    }
  }

  // 中文转Unicode
  const chineseToUnicode = () => {
    if (!input.value) {
      showMessage('请输入需要转换的文本', 'error')
      return
    }
    
    const converted = input.value.replace(/[\u4E00-\u9FA5]/g, (match) => {
      return '\\u' + match.charCodeAt(0).toString(16).toUpperCase()
    })
    input.value = converted
    showMessage('中文转Unicode成功', 'success')
  }

  // 切换模式
  const switchMode = (mode) => {
    if (mode === 'view') {
      // 切换到查看模式时，使用当前编辑的内容
      formattedJson.value = input.value
    }
    viewMode.value = mode
  }

  // 清空内容
  const clearContent = () => {
    input.value = ''
    inputStatus.value = ''
    formattedJson.value = ''
    viewMode.value = 'edit'
  }
  
  // 加载示例
  const loadExample = () => {
    const example = {
      "name": "张三",
      "age": 25,
      "city": "北京",
      "skills": ["JavaScript", "Python", "Java"],
      "education": {
        "university": "清华大学",
        "major": "计算机科学",
        "degree": "硕士"
      },
      "unicode_example": "\u4f60\u597d\u4e16\u754c"
    }
    input.value = JSON.stringify(example, null, 2)
  }

  // 复制内容
  const copyContent = () => {
    if (!input.value) {
      showMessage('没有可复制的内容', 'error')
      return
    }
    
    navigator.clipboard.writeText(input.value).then(() => {
      showMessage('已复制到剪贴板', 'success')
    }).catch(() => {
      showMessage('复制失败', 'error')
    })
  }

  // 保存为文件
  const saveToFile = () => {
    if (!input.value) {
      showMessage('没有可保存的内容', 'error')
      return
    }
    
    const blob = new Blob([input.value], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'data.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showMessage('文件已保存', 'success')
  }
  
  
  // 显示消息
  const showMessage = (message, type) => {
    // 清除之前的定时器
    if (statusTimer) {
      clearTimeout(statusTimer)
      statusTimer = null
    }

    if (type === 'success') {
      inputStatus.value = '✓ ' + message
    } else if (type === 'error') {
      inputStatus.value = '✗ ' + message
    } else {
      inputStatus.value = message
    }

    // 设置新的定时器
    statusTimer = setTimeout(() => {
      inputStatus.value = ''
      statusTimer = null
    }, 3000)
  }

  // 页面加载时加载示例
  onMounted(() => {
    // loadExample()
  })

  // 组件卸载时清除定时器
  onUnmounted(() => {
    if (statusTimer) {
      clearTimeout(statusTimer)
      statusTimer = null
    }
  })

</script>
  
<style lang="scss" scoped>
  .Bejson {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    padding: 20px;
  }
  
  .button-group {
    display: flex;
    gap: 10px;
    margin-top: 20px;
    flex-wrap: wrap;
  }
  
  .function-buttons {
    display: flex;
    gap: 10px;
    margin-top: 20px;
    flex-wrap: wrap;
  }
  
  button {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
    background-color: #3498db;
    color: white;
    
    &:hover {
      background-color: #2980b9;
      transform: translateY(-1px);
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    
    &:active {
      transform: translateY(0);
    }
  }
  
  .secondary-btn {
    background-color: #95a5a6;
    
    &:hover {
      background-color: #7f8c8d;
    }
  }
  
  .success-btn {
    background-color: #27ae60;
    
    &:hover {
      background-color: #229954;
    }
  }
  
  .info-btn {
    background-color: #3498db;
    
    &:hover {
      background-color: #2980b9;
    }
  }
  
  .warning-btn {
    background-color: #f39c12;
    
    &:hover {
      background-color: #e67e22;
    }
  }
  
</style>
  