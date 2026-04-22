# CLAUDE.md

本文档为 Claude Code (claude.ai/code) 提供在此代码库中工作的指导。

## 项目概述

这是一个基于 LangChain.js 构建的 RAG (检索增强生成) 应用，提供文档上传和智能问答功能。项目使用 Express.js 作为后端服务器，ChromaDB 作为向量数据库，前端使用纯 HTML + JavaScript 配合 Tailwind CSS。

## 技术栈

### 后端
- **运行时**: Node.js (ES Modules)
- **Web框架**: Express.js 5.2.1
- **AI框架**: LangChain.js 生态
  - `@langchain/core`: 核心功能
  - `@langchain/openai`: OpenAI 兼容接口
  - `@langchain/community`: 社区扩展（ChromaDB 集成）
  - `@langchain/textsplitters`: 文本分割器
- **向量数据库**: ChromaDB (通过 Docker 运行)
- **中间件**: CORS 跨域支持

### 前端
- **UI框架**: 纯 HTML + JavaScript
- **CSS框架**: Tailwind CSS (CDN 引入)
- **图标库**: Font Awesome 6.4.0
- **PDF处理**: PDF.js (浏览器端解析)

### AI 服务
- **提供商**: 阿里云 DashScope (OpenAI 兼容模式)
- **嵌入模型**: `text-embedding-v4`
- **聊天模型**: `qwen3-max`
- **API配置**: 通过 `OPENAI_API_KEY` 环境变量配置

### 开发工具
- **包管理**: npm (依赖在父目录 `03_langchain/package.json`)
- **数据库**: Docker (运行 ChromaDB)
- **模块系统**: ES Modules (`"type": "module"`)

## 项目目录结构

```
03_langchain/rag项目/
├── chroma/                    # ChromaDB 数据存储目录
├── index.html                # 文档上传页面 (支持 PDF/TXT/CSV/MD/JSON)
├── knowledge_base.js         # 知识库服务：文档处理、去重、向量化
├── md5.txt                   # MD5 哈希记录文件，防止重复上传
├── messages.html             # 聊天问答界面
├── rag.js                    # RAG 核心服务：检索、提示词、生成
├── server.js                 # Express 服务器入口文件
├── vectorStore.js            # 向量存储封装：ChromaDB 操作
└── CLAUDE.md                 # 本项目文档
```

## 入口文件与启动配置

### 主入口文件
- **`server.js`**: Express 服务器，初始化 RAG 服务，提供 API 接口

### 启动前准备
1. **环境变量**: 设置 `OPENAI_API_KEY` (阿里云 DashScope API 密钥)
   ```bash
   export OPENAI_API_KEY="sk-xxx"
   # 或在项目根目录创建 .env 文件
   ```

2. **启动 ChromaDB** (向量数据库):
   ```bash
   docker run -p 8000:8000 chromadb/chroma
   ```
   服务运行在 `http://127.0.0.1:8000`

3. **安装依赖** (在父目录):
   ```bash
   cd ../ && npm install
   ```

### 启动命令
```bash
# 在 rag项目 目录中
node server.js
```
服务器启动在 `http://localhost:3000`，提供:
- `http://localhost:3000` - 文档上传界面
- `http://localhost:3000/messages.html` - 聊天问答界面

## 路由与 API 设计

### 后端路由 (`server.js`)
- `POST /api/upload` - 上传文档到知识库
  - 请求体: `{ content: string, filename: string }`
  - 功能: 文本处理、去重、向量化存储
  - 返回: 上传状态字符串

- `POST /api/chat` - 智能问答
  - 请求体: `{ message: string }`
  - 功能: 向量检索 + LLM 生成，流式响应
  - 返回: text/plain 流式数据

### 前端路由
- 静态文件服务: Express 直接提供 HTML 文件
- 无前端路由，通过不同 HTML 文件访问不同功能

## 状态管理

### 后端状态
- **RAG 服务状态**: `server.js` 中的 `ragService` 全局变量
- **向量存储状态**: `VectorStore` 类管理 ChromaDB 连接
- **知识库状态**: `KnowledgeBaseService` 管理文档处理流水线

### 前端状态
- **聊天历史**: `messages.html` 中的 `chatHistory` 数组（当前未持久化）
- **上传状态**: `index.html` 中的 `currentContent` 和 `currentFilename` 变量
- **无全局状态管理库**，使用原生 JavaScript 变量

## 请求封装

### 前端请求
- **无统一封装**，直接使用 `fetch` API
- **上传请求** (`index.html` 第122行):
  ```javascript
  fetch("http://localhost:3000/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename, content })
  })
  ```

- **聊天请求** (`messages.html` 第94行):
  ```javascript
  fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: text })
  })
  ```
  支持流式响应处理。

### 后端请求
- **AI API 调用**: 通过 LangChain 的 `ChatOpenAI` 和 `OpenAIEmbeddings` 封装
- **ChromaDB 通信**: 通过 `@langchain/community/vectorstores/chroma` 封装

## 核心架构

### 数据处理流水线
1. **文档上传流程** (`knowledge_base.js`):
   ```
   文件上传 → MD5 计算 → 重复检查 → 文本分割 → 向量嵌入 → ChromaDB 存储
   ```

2. **问答处理流程** (`rag.js`):
   ```
   用户提问 → 向量检索 (k=3) → 上下文格式化 → 提示词填充 → LLM 生成 → 流式返回
   ```

### 关键类与职责
- **`KnowledgeBaseService`**: 文档处理、去重、向量化
  - MD5 去重机制 (`md5.txt`)
  - 文本分割: 500字符块，50字符重叠
  - ChromaDB 文档添加

- **`VectorStore`**: ChromaDB 向量存储封装
  - 连接管理
  - 检索器配置 (k=3 最近邻)

- **`RagService`**: RAG 核心逻辑
  - LangChain 流水线构建
  - 提示词模板: "以我提供的已知参考资料为主，简洁和专业的回答用户问题。参考资料:{context}。"
  - 流式响应生成

### 配置要点
- **AI 端点**: 统一使用阿里云 DashScope
  ```javascript
  baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
  ```
- **ChromaDB**: 固定配置
  ```javascript
  collectionName: "rag",
  url: "http://127.0.0.1:8000"
  ```
- **文本分割**: 针对中文优化
  ```javascript
  separators: ["\n\n", "\n", "。", "！", " ", "？"]
  ```

## 开发与调试

### 常用命令
```bash
# 启动开发环境
docker run -p 8000:8000 chromadb/chroma  # 启动向量数据库
node server.js                          # 启动应用服务器

# 访问界面
open http://localhost:3000              # 文档上传
open http://localhost:3000/messages.html # 聊天界面

# 安装/更新依赖 (在父目录)
cd ../ && npm install
```

### 测试流程
1. **文档上传测试**: 通过 `index.html` 上传文件，检查控制台日志
2. **向量检索测试**: 调用 `vectorStore.testSearch(query)` 方法
3. **问答功能测试**: 通过 `messages.html` 提问，观察流式响应

### 调试要点
- **服务器日志**: 显示 RAG 初始化状态和 API 调用错误
- **ChromaDB 日志**: 通过 `docker logs <container_id>` 查看
- **浏览器控制台**: 前端错误和网络请求监控
- **环境变量**: 确保 `OPENAI_API_KEY` 正确设置

## 扩展与修改

### 添加新功能
1. **新 API 端点**: 在 `server.js` 中添加路由处理器
2. **修改 RAG 流水线**: 编辑 `rag.js` 中的 `getChain()` 方法
3. **调整检索参数**: 修改 `vectorStore.js` 中的 `getRetriever()` 配置
4. **更改提示词**: 更新 `rag.js` 中的 `promptTem` 模板

### 性能优化
- **检索参数**: 调整 `k` 值 (当前为 3)
- **文本分割**: 修改 `chunkSize` 和 `chunkOverlap` (当前 500/50)
- **批处理大小**: 调整 `batchSize` (当前 10)

### 部署注意事项
- **环境变量**: 生产环境需安全管理 `OPENAI_API_KEY`
- **ChromaDB**: 考虑持久化存储配置
- **CORS**: 生产环境应限制允许的源
- **静态文件**: 考虑 CDN 或反向代理优化


# 工作规范 (SOP)

## 语言要求
- 所有回复必须使用中文

## 接到新需求时
1. 先分析需求，列出具体实现方案
2. 说明每个步骤的技术选型和理由
3. 确认方案后再开始写代码

## 每次编写代码后，必须说明
- **写了什么**：描述新增/修改的文件和函数
- **为什么这样写**：技术原因和设计思路
- **目的是什么**：这段代码解决了什么问题

## 修复 Bug 时，必须说明
- **原代码错误原因**：为什么会出现这个 bug
- **修改方案**：具体改了哪里，怎么改的
- **验证方法**：如何确认 bug 已被修复