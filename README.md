# 🕹️ game-check

一个轻量级命令行工具，用于**批量检测多个主域名的 `game.xxx` 子域是否可访问**。  
支持从文件读取域名列表，并自动生成检测结果。

---

## 🚀 特性

- ✅ 一次检测多个主域名  
- ✅ 自动拼接并检查 `game.<domain>` 是否可访问  
- ✅ 输出详细检测状态（HTTP 状态码 / 是否可访问）  
- ✅ 结果自动保存为桌面上的 `result.json`  
- ✅ 简单易用，无需额外依赖  

---

## 📦 安装

你可以通过 **npm** 全局安装，或直接使用 **npx**。

### 🔹 方式一：全局安装
```bash
npm install -g @usename-wang/game-subdomain-checker
