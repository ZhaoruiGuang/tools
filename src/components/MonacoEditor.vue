<template>
  <div class="monaco-editor-container">
    <!-- Monaco Editor -->
    <div
      ref="editorContainer"
      class="monaco-editor"
    ></div>

    <!-- 状态栏 -->
    <div class="status-bar">
      <span class="status" :class="statusClass">{{ status }}</span>
    </div>
  </div>
</template>

<script>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import * as monaco from 'monaco-editor'
import { jsonTools } from '../utils/jsonTools.js'

export default {
  name: 'MonacoEditor',
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      default: ''
    },
    statusClass: {
      type: String,
      default: ''
    }
  },
  emits: ['update:modelValue', 'validate'],
  setup(props, { emit }) {
    const editorContainer = ref(null)
    let editor = null

    // 验证内容
    const validateContent = (content) => {
      if (!content.trim()) {
        emit('validate', { valid: null, error: null })
        return
      }

      try {
        JSON.parse(content)
        emit('validate', { valid: true, error: null })
      } catch (e) {
        try {
          const converted = jsonTools.jsObjectToJson(content)
          JSON.parse(converted)
          emit('validate', { valid: true, error: null })
        } catch (jsError) {
          emit('validate', { valid: false, error: e.message })
        }
      }
    }

    // 初始化Monaco Editor
    const initEditor = () => {
      if (!editorContainer.value) return

      // 配置Monaco Editor
      editor = monaco.editor.create(editorContainer.value, {
        value: props.modelValue,
        language: 'json',
        theme: 'vs-light',
        fontSize: 14,
        lineHeight: 21,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: 'on',
        folding: true,
        foldingStrategy: 'indentation',
        showFoldingControls: 'always',
        tabSize: 2,
        insertSpaces: true,
        detectIndentation: false,
        trimAutoWhitespace: true,
        formatOnPaste: true,
        formatOnType: true,
        renderWhitespace: 'boundary',
        renderLineHighlight: 'line',
        scrollbar: {
          vertical: 'visible',
          horizontal: 'visible',
          useShadows: false,
          verticalHasArrows: false,
          horizontalHasArrows: false
        },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        overviewRulerBorder: false,
        // 启用代码折叠
        unfoldOnClickAfterEndOfLine: true,
        // JSON特有配置
        quickSuggestions: {
          other: true,
          comments: false,
          strings: true
        },
        parameterHints: {
          enabled: true
        },
        suggestOnTriggerCharacters: true,
        acceptSuggestionOnEnter: 'on',
        tabCompletion: 'on'
      })

      // 监听内容变化
      editor.onDidChangeModelContent(() => {
        const value = editor.getValue()
        emit('update:modelValue', value)
        validateContent(value)
      })

      // 配置JSON语言特性
      monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
        validate: true,
        allowComments: false,
        schemas: [],
        enableSchemaRequest: false
      })

      monaco.languages.json.jsonDefaults.setModeConfiguration({
        documentFormattingEdits: true,
        documentRangeFormattingEdits: true,
        completionItems: true,
        hovers: true,
        documentSymbols: true,
        tokens: true,
        colors: true,
        foldingRanges: true,
        diagnostics: true
      })

      // 设置编辑器选项
      const model = editor.getModel()
      if (model) {
        // 启用自动折叠
        monaco.languages.registerFoldingRangeProvider('json', {
          provideFoldingRanges: function(model, context, token) {
            const lines = model.getLinesContent()
            const foldingRanges = []

            let startLineNumber = -1
            let stack = []

            for (let lineNumber = 1; lineNumber <= lines.length; lineNumber++) {
              const line = lines[lineNumber - 1].trim()

              if (line.includes('{') || line.includes('[')) {
                if (startLineNumber === -1) {
                  startLineNumber = lineNumber
                }
                stack.push(lineNumber)
              }

              if (line.includes('}') || line.includes(']')) {
                if (stack.length > 0) {
                  stack.pop()
                  if (stack.length === 0 && startLineNumber !== -1) {
                    if (lineNumber - startLineNumber > 1) { // 至少要有2行才显示折叠
                      foldingRanges.push({
                        start: startLineNumber,
                        end: lineNumber,
                        kind: monaco.languages.FoldingRangeKind.Region
                      })
                    }
                    startLineNumber = -1
                  }
                }
              }
            }

            return foldingRanges
          }
        })
      }
    }

    // 格式化内容
    const formatContent = () => {
      if (!editor) return false

      try {
        let obj
        const content = editor.getValue()

        try {
          obj = JSON.parse(content)
        } catch (e) {
          const converted = jsonTools.jsObjectToJson(content)
          obj = JSON.parse(converted)
        }

        const formatted = JSON.stringify(obj, null, 2)
        editor.setValue(formatted)
        editor.getAction('editor.action.formatDocument').run()
        return true
      } catch (e) {
        return false
      }
    }

    // 压缩内容
    const compressContent = () => {
      if (!editor) return false

      try {
        let obj
        const content = editor.getValue()

        try {
          obj = JSON.parse(content)
        } catch (e) {
          const converted = jsonTools.jsObjectToJson(content)
          obj = JSON.parse(converted)
        }

        const compressed = JSON.stringify(obj)
        editor.setValue(compressed)
        return true
      } catch (e) {
        return false
      }
    }

    // 监听props变化
    watch(() => props.modelValue, (newValue) => {
      if (editor && newValue !== editor.getValue()) {
        editor.setValue(newValue)
      }
    })

    // 组件挂载
    onMounted(() => {
      initEditor()
      validateContent(props.modelValue)
    })

    // 组件卸载
    onUnmounted(() => {
      if (editor) {
        editor.dispose()
      }
    })

    return {
      editorContainer,
      formatContent,
      compressContent
    }
  }
}
</script>

<style lang="scss" scoped>
.monaco-editor-container {
  display: flex;
  flex-direction: column;
  height: 600px;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
  background: white;
}

.status-bar {
  min-height: 26px;
  padding: 4px 15px;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
  font-size: 12px;

  .status {
    font-weight: 500;

    &.status-success {
      color: #27ae60;
    }

    &.status-error {
      color: #e74c3c;
    }
  }
}

.monaco-editor {
  flex: 1;
  min-height: 0;
}

// Monaco Editor 会自动处理样式，所以这里不需要太多样式
</style>
