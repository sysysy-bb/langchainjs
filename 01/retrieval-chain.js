import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { CheerioWebBaseLoader } from "@langchain/core/document_loaders/web/cheerio";
import * as dotenv from "dotenv";
// 👇 用旧版兼容写法，直接从 langchain/chains 导入
import { loadStuffDocumentsChain } from "langchain/chains/loaders/combine_documents/stuff";

dotenv.config();

// 1. DeepSeek 模型配置（修正写法）
const model = new ChatOpenAI({

  baseURL: "https://api.deepseek.com/v1",
  model: "deepseek-chat",
  temperature: 0.7,
  timeout: 30000,
});

// 2. 提示词模板
const prompt = ChatPromptTemplate.fromTemplate(`
请根据以下上下文回答问题：

上下文：
{context}

问题：{input}

请基于上下文提供准确的回答。如果上下文不包含相关信息，请诚实地说不知道。
`);

// 3. 用旧版方式创建链（兼容你的版本）
const chain = await loadStuffDocumentsChain({
  llm: model,
  prompt,
});

// 4. 加载公开网页（先测试 example.com，飞书文档有登录限制）
const loader = new CheerioWebBaseLoader("https://example.com");
const docs = await loader.load();
console.log("✅ 加载到的文档：", docs);

// 5. 调用链
const res = await chain.invoke({ input: "介绍一下这个网站", context: docs });
console.log("✅ 模型回复：", res);