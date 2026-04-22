import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
  RunnablePassthrough,
  RunnableSequence,
} from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatOpenAI } from "@langchain/openai";
import { VectorStore } from "./vectorStore.js";
import cors from 'cors';

// 基础提示模板（无历史）
const basePromptTem = ChatPromptTemplate.fromMessages([
  [
    "system",
    `以我提供的已知参考资料为主，简洁和专业的回答用户问题。参考资料:{context}。`,
  ],
  ["human", "请回答用户提问: {input}"],
]);

// 构建带历史上下文的提示模板
function buildPromptWithHistory(history = []) {
  const messages = [
    [
      "system",
      `基于以下参考材料和对话历史回答问题。
参考材料：{context}
对话历史：{history}`,
    ],
  ];

  // 添加历史消息（最近的历史优先）
  const recentHistory = history.slice(-10); // 最多10条历史消息
  recentHistory.forEach(msg => {
    if (msg.role === 'user') {
      messages.push(["human", msg.content]);
    } else if (msg.role === 'ai' || msg.role === 'assistant') {
      messages.push(["ai", msg.content]);
    }
  });

  // 添加当前用户输入
  messages.push(["human", "请回答用户提问: {input}"]);

  return ChatPromptTemplate.fromMessages(messages);
}

export class RagService {
  constructor(vectorStore) {
    this.vectorStore = vectorStore; // 关键：外部传入，已经初始化好

    this.chatmodel = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      configuration: {
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      },
      model: "qwen3-max",
      streaming: true,
    });

    this.basePromptTem = basePromptTem;
    this.baseChain = this.getChain(); // 无历史的链（向后兼容）
  }

  getChain(history = []) {
    const retriever = this.vectorStore.getRetriever();

    // 格式化上下文
    const formatContext = (docs) => {
      return docs.map((item) => item.pageContent).join("\n\n");
    };

    // 格式化历史
    const formatHistory = () => {
      if (history.length === 0) return '无';
      return history.map(msg => `${msg.role === 'user' ? '用户' : '助手'}: ${msg.content}`).join('\n');
    };

    // 根据历史选择提示模板
    const promptTemplate = history.length > 0
      ? buildPromptWithHistory(history)
      : this.basePromptTem;

    // 构建链
    return RunnableSequence.from([
      {
        input: new RunnablePassthrough(),
        context: retriever.pipe(formatContext),
        ...(history.length > 0 ? { history: formatHistory() } : {}),
      },
      promptTemplate,
      this.chatmodel,
      new StringOutputParser(),
    ]);
  }

  // 调用问答（支持历史）
  async askStream(question, history = []) {
    const chain = this.getChain(history);
    return await chain.stream(question);
  }

  // 向后兼容：无历史问答
  async askStreamWithoutHistory(question) {
    return await this.baseChain.stream(question);
  }
}