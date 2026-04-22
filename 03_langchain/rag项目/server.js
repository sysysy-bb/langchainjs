import express from 'express';
import { KnowledgeBaseService } from './knowledge_base.js'
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import cors from 'cors'; 
import { VectorStore } from './vectorStore.js';
import { OpenAIEmbeddings } from '@langchain/openai';
import { RagService } from './rag.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(express.json({ limit: '10mb' }));
// 允许跨域（可选）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});
// 静态文件服务
app.use(express.static(__dirname));
let ragService;

async function initRagService() {
  try {
    // 1. 创建嵌入模型
    const embeddings = new OpenAIEmbeddings({
      apiKey: process.env.OPENAI_API_KEY,
      configuration: {
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      },
      model: "text-embedding-v4",
      batchSize: 10,
    });

    // 2. 初始化向量库
    const vectorStore = new VectorStore(embeddings);
    await vectorStore.init();

    // 3. 创建 RAG 服务
    ragService = new RagService(vectorStore);
    console.log("✅ RAG 服务初始化完成！");
  } catch (err) {
    console.error("❌ RAG 初始化失败：", err);
  }
}

// 启动时初始化
initRagService();

const kbService = new KnowledgeBaseService();

app.post('/api/upload', async (req,res)=>{
    const {content,filename}=req.body;
    const result = await kbService.uploadByStr(content,filename);
    res.send(result);
})
// 简单的内存会话存储（生产环境应使用数据库）
const sessionStore = new Map();

app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId, history } = req.body;
    if (!message) return res.status(400).send("请输入消息");

    // 使用提供的history或从会话存储获取
    let chatHistory = history || [];

    if (sessionId) {
      // 如果有sessionId，更新或获取会话历史
      if (!sessionStore.has(sessionId)) {
        sessionStore.set(sessionId, []);
      }
      const sessionHistory = sessionStore.get(sessionId);

      // 如果提供了history，更新会话存储
      if (history && history.length > 0) {
        // 合并历史，避免重复
        const lastSessionMsg = sessionHistory.length > 0 ? sessionHistory[sessionHistory.length - 1] : null;
        const firstNewMsg = history[0];

        if (!lastSessionMsg || lastSessionMsg.content !== firstNewMsg.content) {
          sessionStore.set(sessionId, [...history]);
        }
      }

      chatHistory = sessionStore.get(sessionId);
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    const stream = await ragService.askStream(message, chatHistory);
    for await (const chunk of stream) {
        res.write(chunk);
    }
    res.end()
  } catch (err) {
    console.error(err);
    res.status(500).send("服务出错：" + err.message);
  }
});
app.listen(3000,()=>{
    console.log('服务启动成功，访问 http://localhost:3000');
})