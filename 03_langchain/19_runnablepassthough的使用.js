import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence, RunnablePassthrough } from "@langchain/core/runnables";

// 1. 初始化模型
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen-max",
});

// 2. 初始化向量存储
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "text-embedding-v4", // 百炼官方向量模型
});

const vectorStore = new MemoryVectorStore(embeddings);

// 3. 创建提示模板
const prompt = ChatPromptTemplate.fromMessages([
  ["system", "你是一个问答助手，请根据以下上下文回答问题。如果上下文不包含相关信息，请说不知道。\n\n上下文：{context}"],
  ["human", "{question}"]
]);

// 4. 检索器函数
async function retriever(query) {
  const results = await vectorStore.similaritySearch(query, 3);
  return results.map(doc => doc.pageContent).join("\n---\n");
}

// 5. 格式化答案函数
function formatAnswer(answer) {
  return `🤖 AI回答：\n${answer}`;
}

async function main() {
  try {
    // 6. 准备文档数据
    const docs = [
      "LangChain 是一个用于开发 LLM 应用的框架。",
      "向量存储用于高效检索语义相似的文档。",
      "RunnablePassthrough 可以在链中传递输入数据。",
      "JavaScript 中的 LangChain 语法和 Python 类似。"
    ].map(text => new Document({ pageContent: text }));
    
    await vectorStore.addDocuments(docs);
    console.log("✅ 已加载文档到向量存储");
    
    // 7. 构建 RAG 链
    const ragChain = RunnableSequence.from([
      {
        // 第一个 RunnablePassthrough：传递原始问题
        question: new RunnablePassthrough(),
        // 第二个步骤：检索上下文
        context: (input) => retriever(input.question || input)
      },
      prompt,  // 格式化提示
      model,   // 调用 LLM
      new StringOutputParser(),  // 解析输出
      formatAnswer  // 格式化答案
    ]);
    
    // 8. 测试
    const question = "什么是 LangChain？";
    console.log(`\n❓ 问题：${question}`);
    
    const response = await ragChain.invoke({ question });
    console.log(response);
    
    // 9. 另一个测试
    const question2 = "RunnablePassthrough 有什么作用？";
    console.log(`\n❓ 问题：${question2}`);
    
    const response2 = await ragChain.invoke({ question: question2 });
    console.log(response2);
    
  } catch (error) {
    console.error("❌ 错误:", error.message);
  }
}

main();