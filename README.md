# 个人博客网站 - AI增强版

这是一个集成了AI聊天功能的个人博客网站，支持多种AI API服务。

## 功能特性

- 📝 文章管理和展示
- 🔍 全文搜索功能
- 🤖 AI智能聊天助手
- 🔧 多AI API支持（Gemini、GLM、文心一言、讯飞星火、DeepSeek、Kimi）
- 🛡️ 安全的API密钥管理
- 📱 响应式设计

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的AI API密钥：

```env
# Gemini API配置
GEMINI_API_KEY=your_gemini_api_key_here

# GLM API配置
GLM_API_KEY=your_glm_api_key_here

# 其他API配置...
```

### 3. 启动服务

#### 开发模式（同时启动前端和后端）

```bash
npm run dev
```

#### 分别启动

启动后端API服务：
```bash
npm run server
```

启动前端开发服务器：
```bash
npm run frontend
```

### 4. 访问网站

- 前端网站：http://localhost:5173
- 后端API：http://localhost:3000
- 管理后台：http://localhost:5173/admin.html

## AI配置

### 支持的AI服务

1. **Google Gemini** - 需要API密钥
2. **智谱GLM** - 需要API密钥
3. **百度文心一言** - 需要API密钥和Secret密钥
4. **讯飞星火** - 需要App ID、API密钥和API Secret
5. **DeepSeek** - 需要API密钥
6. **Kimi** - 需要API密钥

### 配置方式

#### 方式1：环境变量（推荐）

在 `.env` 文件中配置API密钥，这是最安全的方式。

#### 方式2：管理后台配置

1. 访问管理后台：http://localhost:5173/admin.html
2. 点击"AI配置"按钮
3. 选择AI服务并输入API密钥
4. 测试连接并保存配置

## 项目结构

```
.
├── index.html              # 主页面
├── admin.html              # 管理后台
├── server.js               # 后端API服务器
├── package.json            # 项目配置
├── .env.example            # 环境变量示例
├── .gitignore              # Git忽略文件
├── scripts/
│   ├── main.js             # 主页面脚本
│   ├── admin.js            # 管理后台脚本
│   ├── ai-config.js        # AI配置管理
│   ├── ai-api.js           # AI API调用
│   └── ai-chat.js          # AI聊天组件
├── styles/
│   ├── style.css           # 主样式
│   ├── admin.css           # 管理后台样式
│   └── ai-chat.css         # AI聊天样式
└── data/
    ├── articles.js         # 文章数据
    └── categories.js       # 分类数据
```

## 安全说明

- API密钥优先从环境变量读取，确保生产环境安全
- 敏感文件已添加到 `.gitignore`，避免意外提交
- 后端设置了安全头，防止XSS和其他攻击
- 支持CORS配置，控制跨域访问

## 开发说明

### 添加新的AI服务

1. 在 `ai-api.js` 中添加新的API调用方法
2. 在 `server.js` 中添加对应的后端处理逻辑
3. 在 `ai-config.js` 中添加配置选项
4. 更新环境变量示例文件

### 自定义样式

- 修改 `styles/` 目录下的CSS文件
- AI聊天组件支持深色模式
- 响应式设计适配移动设备

## 许可证

MIT License