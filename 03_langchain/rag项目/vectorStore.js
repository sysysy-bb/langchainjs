import { Chroma } from "@langchain/community/vectorstores/chroma";
import { OpenAIEmbeddings } from "@langchain/openai";

export class VectorStore {
  constructor(embeddings) {
    this.embeddings = embeddings;
    this.vectorStore = null;
  }

  // 初始化向量库（必须调用！）
  async init() {
    this.vectorStore = await Chroma.fromExistingCollection(this.embeddings, {
      collectionName: "rag",
      url: "http://127.0.0.1:8000",
    });
  }

  // 获取检索器
  getRetriever() {
    return this.vectorStore.asRetriever({ k: 3 });
  }

  // 测试检索
  async testSearch(query) {
    const retriever = this.getRetriever();
    const docs = await retriever.invoke(query);
    console.log("🔍 检索结果：", docs);
    return docs;
  }
}