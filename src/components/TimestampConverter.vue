<template>
  <div class="timestamp-converter">
    <div class="converter-container">
      <!-- 输入区域 -->
      <div class="input-section">
        <h3>输入</h3>
        <div class="input-controls">
          <select v-model="inputType" class="custom-select type-select">
            <option value="time">时间格式</option>
            <option value="timestamp">时间戳格式</option>
          </select>
          <input
            v-model="inputValue"
            placeholder="请输入时间或时间戳..."
            class="input-field"
            :class="{ 'error': inputError }"
          >
        </div>
        <div v-if="inputError" class="error-message">{{ inputError }}</div>
      </div>

      <!-- 输出区域 -->
      <div class="output-section">
        <h3>输出</h3>
        <div class="output-controls">
          <select v-model="outputType" class="custom-select type-select">
            <option value="timestamp">时间戳格式</option>
            <option value="time">时间格式</option>
          </select>
          <select v-if="outputType === 'time'" v-model="selectedTimeFormat" class="custom-select format-select">
            <option value="YYYY-MM-DD HH:mm:ss">YYYY-MM-DD HH:mm:ss</option>
            <option value="YYYY/MM/DD HH:mm:ss">YYYY/MM/DD HH:mm:ss</option>
            <option value="DD-MM-YYYY HH:mm:ss">DD-MM-YYYY HH:mm:ss</option>
            <option value="MM/DD/YYYY HH:mm:ss">MM/DD/YYYY HH:mm:ss</option>
          </select>
          <div class="output-field">{{ outputValue }}</div>
        </div>
      </div>

      <!-- 编程语言示例 -->
      <div class="code-section">
        <h3>编程语言示例代码</h3>
        <select v-model="selectedLanguage" class="custom-select language-select">
          <option v-for="lang in languages" :key="lang.value" :value="lang.value">
            {{ lang.label }}
          </option>
        </select>

        <div class="code-examples">
          <div class="code-block">
            <h4>时间转时间戳</h4>
            <pre class="code-content">{{ getCode(selectedLanguage, 'toTimestamp') }}</pre>
            <button @click="copyCode(getCode(selectedLanguage, 'toTimestamp'))" class="copy-btn">复制代码</button>
          </div>
          <div class="code-block">
            <h4>时间戳转时间</h4>
            <pre class="code-content">{{ getCode(selectedLanguage, 'toTime') }}</pre>
            <button @click="copyCode(getCode(selectedLanguage, 'toTime'))" class="copy-btn">复制代码</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 输入类型：time 或 timestamp
const inputType = ref('time')
const outputType = ref('timestamp')
const inputValue = ref('')
const selectedLanguage = ref('javascript')
const selectedTimeFormat = ref('YYYY-MM-DD HH:mm:ss')
const inputError = ref('')

// 计算输出值
const outputValue = computed(() => {
  if (!inputValue.value.trim()) return ''

  try {
    let date
    if (inputType.value === 'time') {
      // 时间转时间戳
      date = new Date(inputValue.value)
      if (isNaN(date.getTime())) {
        inputError.value = '无效的时间格式'
        return ''
      }
    } else {
      // 时间戳转时间
      const timestamp = parseInt(inputValue.value)
      if (isNaN(timestamp)) {
        inputError.value = '无效的时间戳格式'
        return ''
      }
      date = new Date(timestamp)
    }
    inputError.value = ''
    if (outputType.value === 'timestamp') {
      return date.getTime().toString()
    } else {
      return formatDate(date, selectedTimeFormat.value)
    }
  } catch (error) {
    inputError.value = '转换失败，请检查输入'
    return ''
  }
})

// 监听输入类型变化，自动调整输出类型并清空输入框
watch(inputType, () => {
  outputType.value = inputType.value === 'time' ? 'timestamp' : 'time'
  inputValue.value = ''
  inputError.value = ''
})

// 编程语言列表
const languages = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' }
]

// 示例代码
const codeExamples = {
  javascript: {
    toTimestamp: `// JavaScript 时间转时间戳
const timeToTimestamp = (timeString) => {
  const date = new Date(timeString);
  return date.getTime(); // 返回毫秒时间戳
};

// 示例
const timestamp = timeToTimestamp('2023-12-06 12:00:00');
console.log(timestamp);`,
    toTime: `// JavaScript 时间戳转时间
const timestampToTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString(); // 返回本地时间字符串
};

// 示例
const time = timestampToTime(1701840000000);
console.log(time);`
  },
  python: {
    toTimestamp: `# Python 时间转时间戳
import time
import datetime

def time_to_timestamp(time_string):
    dt = datetime.datetime.strptime(time_string, '%Y-%m-%d %H:%M:%S')
    return int(time.mktime(dt.timetuple())) * 1000  # 毫秒

# 示例
timestamp = time_to_timestamp('2023-12-06 12:00:00')
print(timestamp)`,
    toTime: `# Python 时间戳转时间
import datetime

def timestamp_to_time(timestamp):
    dt = datetime.datetime.fromtimestamp(timestamp / 1000)
    return dt.strftime('%Y-%m-%d %H:%M:%S')

# 示例
time_str = timestamp_to_time(1701840000000)
print(time_str)`
  },
  java: {
    toTimestamp: `// Java 时间转时间戳
import java.text.SimpleDateFormat;
import java.util.Date;

public class TimeConverter {
    public static long timeToTimestamp(String timeString) throws Exception {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        Date date = sdf.parse(timeString);
        return date.getTime(); // 返回毫秒时间戳
    }

    public static void main(String[] args) {
        try {
            long timestamp = timeToTimestamp("2023-12-06 12:00:00");
            System.out.println(timestamp);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}`,
    toTime: `// Java 时间戳转时间
import java.text.SimpleDateFormat;
import java.util.Date;

public class TimeConverter {
    public static String timestampToTime(long timestamp) {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        Date date = new Date(timestamp);
        return sdf.format(date);
    }

    public static void main(String[] args) {
        String time = timestampToTime(1701840000000L);
        System.out.println(time);
    }
}`
  },
  csharp: {
    toTimestamp: `// C# 时间转时间戳
using System;

class TimeConverter {
    static long TimeToTimestamp(string timeString) {
        DateTime dt = DateTime.Parse(timeString);
        return new DateTimeOffset(dt).ToUnixTimeMilliseconds();
    }

    static void Main() {
        long timestamp = TimeToTimestamp("2023-12-06 12:00:00");
        Console.WriteLine(timestamp);
    }
}`,
    toTime: `// C# 时间戳转时间
using System;

class TimeConverter {
    static string TimestampToTime(long timestamp) {
        DateTime dt = DateTimeOffset.FromUnixTimeMilliseconds(timestamp).DateTime;
        return dt.ToString("yyyy-MM-dd HH:mm:ss");
    }

    static void Main() {
        string time = TimestampToTime(1701840000000);
        Console.WriteLine(time);
    }
}`
  },
  php: {
    toTimestamp: `<?php
// PHP 时间转时间戳
function timeToTimestamp($timeString) {
    $dt = DateTime::createFromFormat('Y-m-d H:i:s', $timeString);
    return $dt->getTimestamp() * 1000; // 毫秒
}

// 示例
$timestamp = timeToTimestamp('2023-12-06 12:00:00');
echo $timestamp;
?>`,
    toTime: `<?php
// PHP 时间戳转时间
function timestampToTime($timestamp) {
    $dt = new DateTime();
    $dt->setTimestamp($timestamp / 1000);
    return $dt->format('Y-m-d H:i:s');
}

// 示例
$time = timestampToTime(1701840000000);
echo $time;
?>`
  },
  go: {
    toTimestamp: `// Go 时间转时间戳
package main

import (
    "fmt"
    "time"
)

func timeToTimestamp(timeString string) int64 {
    layout := "2006-01-02 15:04:05"
    t, _ := time.Parse(layout, timeString)
    return t.UnixMilli()
}

func main() {
    timestamp := timeToTimestamp("2023-12-06 12:00:00")
    fmt.Println(timestamp)
}`,
    toTime: `// Go 时间戳转时间
package main

import (
    "fmt"
    "time"
)

func timestampToTime(timestamp int64) string {
    t := time.UnixMilli(timestamp)
    return t.Format("2006-01-02 15:04:05")
}

func main() {
    timeStr := timestampToTime(1701840000000)
    fmt.Println(timeStr)
}`
  },
  rust: {
    toTimestamp: `// Rust 时间转时间戳
use chrono::{DateTime, Utc, NaiveDateTime};

fn time_to_timestamp(time_string: &str) -> i64 {
    let dt = NaiveDateTime::parse_from_str(time_string, "%Y-%m-%d %H:%M:%S").unwrap();
    dt.and_utc().timestamp_millis()
}

fn main() {
    let timestamp = time_to_timestamp("2023-12-06 12:00:00");
    println!("{}", timestamp);
}`,
    toTime: `// Rust 时间戳转时间
use chrono::{DateTime, Utc};

fn timestamp_to_time(timestamp: i64) -> String {
    let dt = DateTime::from_timestamp_millis(timestamp).unwrap();
    dt.format("%Y-%m-%d %H:%M:%S").to_string()
}

fn main() {
    let time_str = timestamp_to_time(1701840000000);
    println!("{}", time_str);
}`
  }
}

// 格式化日期
const formatDate = (date, format) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return format
    .replace(/YYYY/g, year)
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds)
}

// 获取代码
const getCode = (language, type) => {
  return codeExamples[language][type]
}

// 复制代码
const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code)
    alert('代码已复制到剪贴板！')
  } catch (err) {
    console.error('复制失败:', err)
    // 备用方法
    const textArea = document.createElement('textarea')
    textArea.value = code
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    alert('代码已复制到剪贴板！')
  }
}
</script>

<style scoped>
.converter-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  overflow: hidden;
}

.input-section, .output-section {
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
}

.input-section h3, .output-section h3, .code-section h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 18px;
}

.input-controls, .output-controls {
  display: flex;
  gap: 15px;
  align-items: center;
}

.custom-select {
  padding: 8px 40px 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  font-size: 14px;
}
.language-select {
  margin-bottom: 16px;
}

.format-select {
  margin-left: 10px;
}

.input-field {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: monospace;
}

.input-field.error {
  border-color: #dc3545;
}

.error-message {
  color: #dc3545;
  font-size: 12px;
  margin-top: 5px;
}

.output-field {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #f8f9fa;
  font-family: monospace;
  min-height: 40px;
}

.code-section {
  padding: 20px;
}


.code-examples {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.code-block {
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.code-block h4 {
  margin: 0;
  padding: 10px 15px;
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
  font-size: 14px;
  color: #2c3e50;
}

.code-content {
  padding: 15px;
  background: #f8f9fa;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 200px;
  overflow-y: auto;
}

.copy-btn {
  width: 100%;
  padding: 10px;
  background: #3498db;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.copy-btn:hover {
  background: #2980b9;
}

@media (max-width: 768px) {
  .code-examples {
    grid-template-columns: 1fr;
  }

  .input-controls, .output-controls {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
