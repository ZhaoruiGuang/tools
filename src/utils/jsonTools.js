// JSON格式化工具
export const jsonTools = {
  // JSON美化
  formatJson(jsonString) {
    try {
      const obj = JSON.parse(jsonString)
      return JSON.stringify(obj, null, 2)
    } catch (error) {
      throw new Error('无效的JSON格式')
    }
  },

  // JSON压缩
  compressJson(jsonString) {
    try {
      const obj = JSON.parse(jsonString)
      return JSON.stringify(obj)
    } catch (error) {
      throw new Error('无效的JSON格式')
    }
  },

  // 验证JSON（支持JavaScript对象字面量）
  validateJson(jsonString) {
    try {
      JSON.parse(jsonString)
      return { valid: true, error: null }
    } catch (e) {
      try {
        // 尝试作为JavaScript对象字面量解析
        const converted = this.jsObjectToJson(jsonString)
        JSON.parse(converted)
        return { valid: true, error: null }
      } catch (jsError) {
        return { valid: false, error: e.message }
      }
    }
  },

  // JavaScript对象字面量转换为JSON格式
  jsObjectToJson(jsString) {
    return jsString.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":')
  }
}

// 转义工具
export const escapeTools = {
  // 转义
  escape(text) {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/'/g, "\\'")
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t')
      .replace(/\f/g, '\\f')
      .replace(/\b/g, '\\b')
  },

  // 去转义
  unescape(text) {
    return text
      .replace(/\\\\/g, '\\')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\f/g, '\f')
      .replace(/\\b/g, '\b')
  }
}

// Unicode工具
export const unicodeTools = {
  // 中文转Unicode
  chineseToUnicode(text) {
    return text.replace(/[\u4e00-\u9fa5]/g, (char) => {
      return '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')
    })
  },

  // Unicode转中文
  unicodeToChinese(text) {
    return text.replace(/\\u[\dA-Fa-f]{4}/g, (match) => {
      return String.fromCharCode(parseInt(match.slice(2), 16))
    })
  }
}

// Base64工具
export const base64Tools = {
  // 编码
  encode(text) {
    try {
      return btoa(unescape(encodeURIComponent(text)))
    } catch (error) {
      throw new Error('Base64编码失败')
    }
  },

  // 解码
  decode(text) {
    try {
      return decodeURIComponent(escape(atob(text)))
    } catch (error) {
      throw new Error('Base64解码失败')
    }
  }
}

// URL编码工具
export const urlTools = {
  // 编码
  encode(text) {
    return encodeURIComponent(text)
  },

  // 解码
  decode(text) {
    return decodeURIComponent(text)
  }
}

// 时间戳工具
export const timestampTools = {
  // 时间戳转日期
  timestampToDate(timestamp) {
    const date = new Date(parseInt(timestamp))
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  },

  // 日期转时间戳
  dateToTimestamp(dateString) {
    const date = new Date(dateString)
    return date.getTime().toString()
  }
}
